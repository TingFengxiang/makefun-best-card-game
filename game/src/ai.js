import { endTurn, forecastClash, playCard, playError, rows, nextTide, rowScore, maxRounds } from './state.js';
import { random } from './rng.js';

// Search only plays from the exposed hand. Even if a draw reveals something
// better later, Vale honours every move in the banner, in order.
function candidateScore(position, difficulty, noise) {
  const { change, battles } = forecastClash(position);
  let value = change.vale - change.you;
  for (const { diff } of battles) {
    // A lead of one is easy to overturn. Reward a buffer, with diminishing
    // returns so the whole hand rarely goes into one uncontested row.
    value += Math.tanh(-diff / 5) * (difficulty === 2 ? 2.4 : 1.4);
  }
  value -= position.vale.ink * 0.22;
  return value + random(noise) * [5, 1.4, 0.25][difficulty];
}

function planningCopy(state, id, side = 'vale') {
  const player = state[side];
  // Only the played card, moving arrays and shuffle cursor can be mutated.
  return {
    ...state,
    stream: { ...state.stream },
    [side]: {
      ...player,
      hand: player.hand.map(c => c.id === id ? { ...c } : c),
      lanes: player.lanes.map(lane => lane.slice()),
      deck: player.deck.slice(),
      discard: player.discard.slice(),
    },
  };
}

export function planIntent(state) {
  if (state.phase !== 'play') return [];
  const { difficulty } = state;
  const noise = { cursor: state.seed ^ Math.imul(state.round, 3967) };
  const exposed = state.vale.hand.map(c => c.id);
  const initial = { ...state };
  endTurn(initial);
  let frontier = [{ position: initial, moves: [] }];
  let best = null;
  const shortlist = [];
  const depth = [2, 3, 3][difficulty];
  const width = [1, 4, 12][difficulty];
  for (let step = 0; step < depth; step++) {
    const candidates = [];
    for (const { position, moves } of frontier) {
      for (const id of exposed) {
        for (let row = 0; row < rows.length; row++) {
          if (playError(position, 'vale', id, row)) continue;
          const next = planningCopy(position, id);
          playCard(next, 'vale', id, row);
          const score = candidateScore(next, difficulty, noise);
          candidates.push({ position: next, score, moves: [...moves, { id, row }] });
        }
      }
    }
    frontier = candidates.sort((a, b) => b.score - a.score).slice(0, width);
    if (!frontier.length) break;
    if (difficulty === 2) shortlist.push(...frontier);
    if (!best || frontier[0].score > best.score) best = frontier[0];
  }
  if (shortlist.length) best = anticipateReplies(state, shortlist);
  state.intent = best?.moves ?? [];
  return state.intent;
}

// Admiral evaluates the board that will remain after the next tide change.
// Only cards played this round will still be there. Their arrival effects expire.
function lastingStrength(position) {
  if (position.round === maxRounds) return 0;
  const keep = lane => lane.filter(card => card.round === position.round);
  const future = {
    round: position.round + 1,
    tides: position.tides.map(nextTide),
    you: { lanes: position.you.lanes.map(keep) },
    vale: { lanes: position.vale.lanes.map(keep) },
  };
  let advantage = 0;
  for (const [row] of rows.entries()) {
    const diff = rowScore(future, 'vale', row) - rowScore(future, 'you', row);
    advantage += Math.tanh(diff / 4);
  }
  return advantage;
}

function testReply(state, moves) {
  // Restore play order. For instance a Blue Whale can change which ally
  // Undertow pulls by removing the strength bonus from a matching card.
  let result = { ...state };
  endTurn(result);
  for (const { id, row } of moves) {
    result = planningCopy(result, id);
    playCard(result, 'vale', id, row);
  }
  const { change } = forecastClash(result);
  const vale = result.vale.life + change.vale;
  const you = result.you.life + change.you;
  const lethal = vale <= 0 || you <= 0;
  const value = change.vale - change.you;
  return value + (lethal ? Math.sign(vale - you) * 12 : lastingStrength(result));
}

function strongestReply(state, moves) {
  let frontier = [state];
  let worst = testReply(state, moves);
  const visible = new Set(state.you.hand.map(card => card.id));
  for (let depth = 0; depth < 2; depth++) {
    const replies = [];
    for (const position of frontier) {
      for (const id of visible) {
        for (const [row] of rows.entries()) {
          if (playError(position, 'you', id, row)) continue;
          const reply = planningCopy(position, id, 'you');
          playCard(reply, 'you', id, row);
          const score = testReply(reply, moves);
          worst = Math.min(worst, score);
          replies.push({ reply, score });
        }
      }
    }
    frontier = replies.sort((a, b) => a.score - b.score).slice(0, 2).map(r => r.reply);
  }
  return worst;
}

function anticipateReplies(state, shortlist) {
  const considered = new Set();
  let best;
  let high = -Infinity;
  for (const plan of shortlist.sort((a, b) => b.score - a.score)) {
    // Different play orders can yield the same layout. Spend the search
    // budget on distinct final positions.
    const signature = plan.position.vale.lanes.map(lane => lane.map(c => c.key).join()).join('/');
    if (considered.has(signature)) continue;
    considered.add(signature);
    const value = strongestReply(state, plan.moves) + plan.score * .22;
    if (value > high) {
      best = plan;
      high = value;
    }
    if (considered.size >= 8) break;
  }
  return best;
}
