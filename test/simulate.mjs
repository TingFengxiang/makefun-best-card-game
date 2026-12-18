import assert from 'node:assert/strict';
import { cards } from '../game/src/cards.js';
import {
  newGame, playError, playCard, startRound, endTurn, answerNext, resolveClash,
  rowScore, forecastClash, simulateClash, nextTide, levels, rows, sides, maxRounds,
} from '../game/src/state.js';
import { planIntent } from '../game/src/ai.js';
import { shotState } from '../game/src/shots.js';

function verifyCards(state) {
  for (const side of sides) {
    const { deck, discard, lanes, hand, ink } = state[side];
    const all = [...deck, ...discard, ...lanes.flat(), ...hand];
    assert.equal(all.length, 2 * Object.keys(cards).length);
    assert.equal(new Set(all.map(card => card.id)).size, all.length);
    assert(lanes.every(lane => lane.length <= 3));
    assert(ink >= 0 && hand.length <= 7);
  }
}

function counterplay(state) {
  // Pick the most favorable one-card forecast, preferring cheaper plays.
  while (state.you.ink) {
    let best;
    for (const card of state.you.hand) {
      for (const [row] of rows.entries()) {
        if (playError(state, 'you', card.id, row)) continue;
        const preview = simulateClash(state, card.id, row);
        const { you, vale } = preview.lastClash.change;
        const value = you - vale - card.cost * .18 + card.power * .1;
        if (!best || value > best.value) best = { card, row, value };
      }
    }
    if (!best) return;
    assert(playCard(state, 'you', best.card.id, best.row));
    assert(!playCard(state, 'you', best.card.id, best.row));
  }
}

function duel(state, active) {
  while (!state.winner) {
    assert(state.round <= maxRounds);
    const before = structuredClone(state);
    if (!state.intent.length) planIntent(state);
    assert.deepEqual(state.vale, before.vale);
    assert.deepEqual(state.stream, before.stream);
    assert(state.intent.every(m => state.vale.hand.some(c => c.id === m.id)));
    if (active) counterplay(state);
    const projected = simulateClash(state);
    assert(endTurn(state));
    assert(!endTurn(state));
    while (state.intent.length) assert(answerNext(state));
    assert(resolveClash(state));
    assert.deepEqual(projected, state);
    verifyCards(state);
    if (!state.winner) {
      assert(startRound(state));
      assert.deepEqual(state.tides, before.tides.map(nextTide));
      assert(state.you.lanes.flat().every(c => c.round === state.round - 1));
    }
  }
  assert(!startRound(state));
  return state.winner;
}

const game = newGame(7);
assert.deepEqual(game, newGame(7));
assert.notDeepEqual(game, newGame(8));
function fixture(key) {
  return { ...cards[key], id: key, round: 1 };
}
game.tides = ['star', 'wave', 'anchor'];
game.you.lanes[0] = ['comet', 'twin'].map(fixture);
assert.equal(rowScore(game, 'you', 0), 10);
game.vale.lanes[0] = [fixture('whale')];
assert.equal(rowScore(game, 'you', 0), 6);
game.vale.lanes[0].push(fixture('armada'));
game.you.lanes[0].push(fixture('haven'));
assert.equal(forecastClash(game).battles[0].blocked, true);
assert.equal(forecastClash(game).battles[0].damage, 0);
game.you.hand = [fixture('hook'), fixture('bearing')];
assert(!playCard(game, 'you', 'hook', 0));
assert(playCard(game, 'you', 'hook', 1));
assert.equal(game.you.lanes[1][1].id, 'twin');
assert(playCard(game, 'you', 'bearing', 2));
assert.equal(game.you.hand.length, 2);

assert.equal(shotState('title', 7), null);
assert.equal(shotState('win', 7).winner, 'you');
assert.equal(shotState('loss', 7).winner, 'vale');
assert.equal(duel(shotState('table', 7), true), 'you');
assert.equal(duel(shotState('table', 7), false), 'vale');
for (const [difficulty, name] of levels.entries()) {
  let wins = 0;
  for (let seed = 1; seed <= 20; seed++) {
    if (duel(newGame(seed, difficulty), true) === 'you') wins++;
    assert.equal(duel(newGame(seed, difficulty), false), 'vale');
  }
  assert(wins > 0);
  console.log(name, wins, 'counterplay wins in 20 games, 20 passing losses');
}
console.log('All checks passed, including both continuations of the table shot.');
