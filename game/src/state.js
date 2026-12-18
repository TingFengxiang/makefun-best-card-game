import { buildDeck, tideCycle } from './cards.js';
import { shuffle } from './rng.js';

export const rows = ['Harbour', 'Reef', 'Open Sea'];
export const sides = ['you', 'vale'];
export const levels = ['Cadet', 'Captain', 'Admiral'];
export const maxRounds = 12;
export const capacity = 3;
export const maxLife = 20;

function cartographer(side, stream) {
  return {
    deck: buildDeck(side, stream),
    hand: [],
    discard: [],
    lanes: rows.map(() => []),
    ink: 0,
    life: maxLife,
    played: 0,
    wins: 0,
  };
}

export function newGame(seed, difficulty = 1) {
  const stream = { cursor: seed };
  const state = {
    seed, difficulty, stream,
    round: 0,
    phase: 'setup',
    winner: null,
    tides: shuffle([...tideCycle], stream).slice(0, 3),
    you: cartographer('you', stream),
    vale: cartographer('vale', stream),
    intent: [],
    lastClash: null,
    history: [],
  };
  startRound(state);
  return state;
}

export function inkLimit(round) {
  return Math.min(7, round + 2);
}

function draw(player, stream) {
  if (player.hand.length >= 7) return;
  if (!player.deck.length) {
    player.deck = shuffle(player.discard.splice(0), stream);
  }
  if (player.deck.length) player.hand.push(player.deck.pop());
}

function sweepChart(player, round) {
  for (const lane of player.lanes) {
    for (let i = lane.length - 1; i >= 0; i--) {
      if (lane[i].round < round - 1) {
        const [card] = lane.splice(i, 1);
        delete card.round;
        player.discard.push(card);
      }
    }
  }
}

export function nextTide(suit) {
  return tideCycle[(tideCycle.indexOf(suit) + 1) % tideCycle.length];
}

export function startRound(state) {
  if (!['setup', 'clash'].includes(state.phase)) return false;
  if (state.round) state.tides = state.tides.map(nextTide);
  state.round++;
  state.phase = 'play';
  state.intent = [];
  for (const side of sides) {
    const player = state[side];
    sweepChart(player, state.round);
    player.ink = inkLimit(state.round);
    while (player.hand.length < 5) draw(player, state.stream);
    // Guarantee an affordable opening without changing later draws.
    if (state.round === 1 && player.hand.every(c => c.cost > 3)) {
      const index = player.deck.findIndex(c => c.cost <= 2);
      [player.hand[0], player.deck[index]] = [player.deck[index], player.hand[0]];
    }
  }
  return true;
}

export function isCalm(state, row) {
  return sides.some(side => state[side].lanes[row].some(
    card => card.round === state.round && card.effect === 'calm'
  ));
}

export function cardStrength(state, side, row, card) {
  const lane = state[side].lanes[row];
  let value = card.power;
  if (card.suit === 'star' && lane.some(c => c.effect === 'echo' && c.round === state.round)) {
    value *= 2;
  }
  if (card.suit === state.tides[row] && !isCalm(state, row)) {
    value += card.effect === 'surge' ? 4 : 2;
  }
  if (card.effect === 'lone' && lane.length === 1) value += 2;
  if (card.effect === 'mark' && lane.length > 1) value += 2;
  if (card.effect === 'fleet') value += lane.length - 1;
  return value;
}

export function rowScore(state, side, row) {
  return state[side].lanes[row].reduce(
    (total, card) => total + cardStrength(state, side, row, card), 0
  );
}

export function shielded(state, side, row) {
  return state[side].lanes[row].some(c => c.round === state.round && c.effect === 'guard');
}

export function playError(state, side, id, row) {
  if (state.phase !== (side === 'you' ? 'play' : 'answer')) return 'Wait for your turn';
  const player = state[side];
  const card = player.hand.find(c => c.id === id);
  if (!card || !player.lanes[row]) return 'Select a card and a row';
  if (player.ink < card.cost) return 'Not enough ink';
  if (player.lanes[row].length >= capacity) return 'Row full · choose another';
  return '';
}

function pullAlly(state, side, row) {
  const target = state[side].lanes[row];
  const above = (row + rows.length - 1) % rows.length;
  const source = state[side].lanes[above];
  if (!source.length || target.length >= capacity) return;
  const strength = c => cardStrength(state, side, above, c);
  const best = source.reduce((a, b) => strength(a) >= strength(b) ? a : b);
  source.splice(source.indexOf(best), 1);
  target.push(best);
}

export function playCard(state, side, id, row) {
  if (playError(state, side, id, row)) return false;
  const player = state[side];
  const index = player.hand.findIndex(c => c.id === id);
  const [card] = player.hand.splice(index, 1);
  card.round = state.round;
  player.lanes[row].push(card);
  player.ink -= card.cost;
  player.played++;
  if (card.effect === 'study') draw(player, state.stream);
  if (['study', 'draw'].includes(card.effect)) draw(player, state.stream);
  if (card.effect === 'tow') pullAlly(state, side, row);
  return true;
}

export function endTurn(state) {
  if (state.phase !== 'play') return false;
  state.phase = 'answer';
  return true;
}

export function answerNext(state) {
  if (state.phase !== 'answer' || !state.intent.length) return false;
  const { id, row } = state.intent.shift();
  return playCard(state, 'vale', id, row);
}

function lifeEffects(state, side) {
  let drain = 0;
  let heal = 0;
  for (const card of state[side].lanes.flat()) {
    if (card.round !== state.round) continue;
    if (card.effect === 'drain') drain++;
    if (card.effect === 'leech') drain += 2;
    if (card.effect === 'heal') heal += 2;
  }
  return { drain, heal };
}

// Both sides score the same snapshot. A lethal first row cannot cancel a
// comeback from a later row. Drain and healing count once, on arrival.
export function forecastClash(state) {
  const you = lifeEffects(state, 'you');
  const vale = lifeEffects(state, 'vale');
  const change = {
    you: you.heal + you.drain - vale.drain,
    vale: vale.heal + vale.drain - you.drain,
  };
  const battles = rows.map((name, row) => {
    const diff = rowScore(state, 'you', row) - rowScore(state, 'vale', row);
    const winner = diff > 0 ? 'you' : diff < 0 ? 'vale' : null;
    const loser = diff > 0 ? 'vale' : 'you';
    const blocked = winner && shielded(state, loser, row);
    const damage = !winner || blocked ? 0 : Math.abs(diff) >= 4 ? 3 : 2;
    change[loser] -= damage;
    return { name, winner, damage, blocked, diff };
  });
  for (const side of sides) {
    change[side] = Math.min(change[side], maxLife - state[side].life);
  }
  return { change, battles };
}

export function resolveClash(state) {
  if (state.phase !== 'answer' || state.intent.length) return false;
  const clash = forecastClash(state);
  state.lastClash = clash;
  state.phase = 'clash';
  state.history.push({
    round: state.round,
    scores: rows.map((_, row) => sides.map(side => rowScore(state, side, row))),
    ...clash,
  });
  for (const battle of clash.battles) {
    if (battle.winner) state[battle.winner].wins++;
  }
  for (const side of sides) state[side].life += clash.change[side];
  const { you, vale } = state;
  if (you.life <= 0 || vale.life <= 0 || state.round >= maxRounds) {
    // Compare overkill before clamping the two life counters for display.
    const edge = you.life - vale.life || you.wins - vale.wins;
    state.winner = edge >= 0 ? 'you' : 'vale';
    state.phase = 'over';
    for (const side of sides) state[side].life = Math.max(0, state[side].life);
  }
  return true;
}

// Use the actual resolution path so forecasts include pulls, weather, life
// caps and tie-breakers. The live hand, turn and RNG cursor stay untouched.
export function simulateClash(state, id = null, row = 0) {
  const preview = structuredClone(state);
  if (id) playCard(preview, 'you', id, row);
  endTurn(preview);
  while (preview.intent.length) {
    if (!answerNext(preview)) throw new Error('Invalid intent');
  }
  resolveClash(preview);
  return preview;
}
