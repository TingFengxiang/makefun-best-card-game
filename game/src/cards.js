import { shuffle } from './rng.js';

export const suits = {
  compass: { name: 'Compass', ink: '#603813', paint: '#bb661a', sky: '#f1b23e', light: '#fff0ae' },
  anchor:  { name: 'Anchor',  ink: '#073e43', paint: '#128178', sky: '#46c6ab', light: '#c3f6d5' },
  wave:    { name: 'Wave',    ink: '#0b3158', paint: '#2265a7', sky: '#56ace2', light: '#cff2ff' },
  star:    { name: 'Star',    ink: '#382455', paint: '#754c9a', sky: '#b28ae1', light: '#f6d9ff' },
};

export const tideCycle = Object.keys(suits);

export const abilities = {
  guard: ['Shield row', 'Block all damage from losing this row this round.'],
  tow: ['Pull an ally', 'Bring the strongest ally from the row above here if there’s space. Harbour pulls from Open Sea.'],
  draw: ['Draw 1 card', 'Draw a card immediately.'],
  study: ['Draw 2 cards', 'Draw two cards now, up to a hand of seven.'],
  drain: ['Drain 1 life', 'Steal 1 life at clash, even through a shield.'],
  leech: ['Drain 2 life', 'Steal 2 life at clash, even through a shield.'],
  echo: ['Double Stars', 'Double the base strength of all your Stars here this round. Does not stack.'],
  calm: ['Clear tide', 'Cancel the tide bonus for both sides here this round.'],
  surge: ['+2 on tide', 'Gain an extra 2 strength while matching the tide.'],
  lone: ['+2 if alone', 'Gain 2 strength while this is your only card here.'],
  fleet: ['+1 per ally', 'Gain 1 strength per other friendly card in this row.'],
  heal: ['Heal 2 life', 'Restore 2 life at clash, up to the starting 20.'],
  mark: ['+2 with ally', 'Gain 2 strength while another ally is in this row.'],
};

// Card faces share a plate for each motif. Each copy in a deck has its own id.
function define(suit, name, cost, power, effect, plate) {
  const [line, detail] = abilities[effect];
  return { suit, name, cost, power, effect, plate, line, detail };
}

export const cards = {
  bearing: define('compass', 'True North', 1, 1, 'study', 'rose'),
  cutter: define('compass', 'Sun Cutter', 2, 3, 'lone', 'ship'),
  beacon: define('compass', 'High Beacon', 3, 4, 'draw', 'tower'),
  armada: define('compass', 'Gold Fleet', 4, 6, 'fleet', 'fleet'),

  hook: define('anchor', 'Grapnel', 1, 2, 'tow', 'anchor'),
  haven: define('anchor', 'Safe Haven', 2, 2, 'guard', 'tower'),
  iron: define('anchor', 'Ironclad', 3, 4, 'guard', 'anchor'),
  oak: define('anchor', 'Royal Oak', 4, 5, 'heal', 'ship'),

  swell: define('wave', 'Swell', 1, 2, 'surge', 'wave'),
  current: define('wave', 'Undertow', 2, 3, 'tow', 'wave'),
  whale: define('wave', 'Blue Whale', 3, 5, 'calm', 'whale'),
  breaker: define('wave', 'Breakwater', 4, 6, 'mark', 'wave'),

  comet: define('star', 'Nightfall', 1, 1, 'drain', 'moon'),
  chart: define('star', 'Star Chart', 2, 3, 'study', 'rose'),
  twin: define('star', 'Twin Moons', 3, 2, 'echo', 'moon'),
  kraken: define('star', 'Kraken', 4, 5, 'leech', 'kraken'),
};

export function buildDeck(side, stream) {
  const deck = [];
  for (const [key, face] of Object.entries(cards)) {
    for (let i = 0; i < 2; i++) {
      deck.push({ ...face, key, id: side + '-' + key + i });
    }
  }
  return shuffle(deck, stream);
}
