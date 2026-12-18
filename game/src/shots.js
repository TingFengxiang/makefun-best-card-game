import { newGame, resolveClash } from './state.js';

// Deal actual copies out of the shuffled deck, retaining a playable draw pile
// and discard. The rest of the match uses the normal rules and seed.
function arrange(player, hand, chart, discarded) {
  player.deck.push(...player.hand.splice(0));
  const take = key => {
    const index = player.deck.findIndex(c => c.key === key);
    if (index < 0) throw new Error('Missing card ' + key);
    return player.deck.splice(index, 1)[0];
  };
  player.hand = hand.map(take);
  player.lanes = chart.map(keys => keys.map(key => ({ ...take(key), round: 4 })));
  player.discard = player.deck.splice(0, discarded);
  player.played = discarded + chart.flat().length;
  player.ink = 7;
}

function tableShot(seed) {
  const state = newGame(seed);
  state.round = 5;
  state.tides = ['anchor', 'star', 'wave'];
  arrange(state.you,
    ['cutter', 'iron', 'current', 'kraken', 'beacon'],
    [['haven'], ['chart', 'swell'], ['whale']], 6);
  arrange(state.vale,
    ['whale', 'twin', 'bearing', 'haven', 'armada'],
    [['cutter', 'hook'], ['comet'], ['current', 'chart']], 5);
  Object.assign(state.you, { life: 16, wins: 6 });
  Object.assign(state.vale, { life: 13, wins: 5 });
  state.intent = [
    { id: state.vale.hand[1].id, row: 1 },
    { id: state.vale.hand[4].id, row: 0 },
  ];
  return state;
}

export function shotState(shot, seed) {
  if (!['table', 'win', 'loss'].includes(shot)) return null;
  const state = tableShot(seed);
  if (shot === 'table') return state;
  const winning = shot === 'win';
  const victor = winning ? state.you : state.vale;
  const other = winning ? state.vale : state.you;
  state.phase = 'answer';
  state.intent = [];
  state.round = 8;
  other.life = 4;
  victor.life = winning ? 9 : 6;
  victor.wins = 12;
  other.wins = 8;
  victor.played = 17;
  other.played = 16;
  other.lanes = [[], [], []];
  resolveClash(state);
  return state;
}
