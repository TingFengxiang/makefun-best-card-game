import { artDefinitions } from './art.js';
import { newGame, playCard, playError, startRound, endTurn, answerNext, resolveClash, rows } from './state.js';
import { planIntent } from './ai.js';
import { sound, toggleMute } from './audio.js';
import { bindInput } from './input.js';
import { render, message } from './render.js';
import { seedNumber } from './rng.js';
import { shotState } from './shots.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const ui = {
  level: 1,
  selected: null,
  played: null,
  row: 0,
  modal: null,
  muted: false,
  deal: false,
  settled: !!shot,
};
let state = shotState(shot, seedNumber(params.get('seed')));
let timer;

function resize() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  document.querySelector('#stage').style.setProperty('--fit', scale);
}

function paint() {
  render(ui, state);
  ui.played = null;
  ui.deal = false;
}

function reset(toTitle) {
  clearTimeout(timer);
  message();
  Object.assign(ui, { modal: null, selected: null, row: 0, deal: !toTitle });
  state = toTitle ? null : newGame(seedNumber(params.get('seed')), ui.level);
  if (state) {
    planIntent(state);
    sound('deal');
  }
  paint();
}

// One timer drives the opponent, clash feedback and refill. An overlay
// suspends this sequence, and a reset always cancels it.
function advance() {
  if (ui.modal) return;
  if (state.phase === 'answer' && state.intent.length) {
    ui.played = state.intent[0].id;
    answerNext(state);
    sound('play');
    timer = setTimeout(advance, 570);
  } else if (state.phase === 'answer') {
    resolveClash(state);
    sound('hit');
    if (state.winner) {
      sound(state.winner === 'you' ? 'win' : 'loss');
    } else {
      timer = setTimeout(advance, 1140);
    }
  } else if (state.phase === 'clash') {
    startRound(state);
    planIntent(state);
    ui.deal = true;
    sound('deal');
  }
  paint();
}

function modal(type, data = {}) {
  clearTimeout(timer);
  message();
  ui.modal = type;
  ui.side = data.side;
  ui.pile = data.pile;
  if (!type && ['answer', 'clash'].includes(state?.phase)) timer = setTimeout(advance, 440);
  paint();
}

function select(id) {
  const card = state.you.hand.find(c => c.id === id);
  if (!card) return;
  if (card.cost > state.you.ink) return message('Not enough ink · ' + card.detail);
  ui.selected = ui.selected === id ? null : id;
  if (ui.selected && playError(state, 'you', id, ui.row)) {
    ui.row = rows.findIndex((_, i) => !playError(state, 'you', id, i));
    if (ui.row < 0) {
      ui.row = 0;
      ui.selected = null;
      return message('Chart full · end your turn');
    }
  }
  sound('select');
  paint();
}

function chart(row) {
  if (!ui.selected) {
    ui.row = row;
    return modal('row');
  }
  const error = playError(state, 'you', ui.selected, row);
  if (error) return message(error);
  playCard(state, 'you', ui.selected, row);
  ui.row = row;
  ui.played = ui.selected;
  ui.selected = null;
  sound('play');
  paint();
}

function dispatch(action, data = {}) {
  ui.settled = false;
  message();
  if (action === 'sound') {
    ui.muted = toggleMute();
    sound('select');
    return paint();
  }
  if (action === 'restart' || action === 'start') return reset(false);
  if (action === 'title') return reset(true);
  if (action === 'history' && state) return modal('history');
  if (action === 'help') return modal(ui.modal === 'help' ? null : 'help');
  if (action === 'forecast' && ui.modal === 'forecast') return modal(null);
  if (ui.modal) {
    if (['escape', 'close', 'confirm'].includes(action)) modal(null);
    return;
  }
  const step = action === 'previous' ? -1 : action === 'next' ? 1 : 0;
  if (!state || state.winner) {
    if (action === 'confirm') return reset(false);
    if (state && action === 'escape') return reset(true);
    if (!state && (step || action === 'level')) {
      ui.level = step ? (ui.level + step + 3) % 3 : Number(data.index);
      sound('select');
      paint();
    }
    return;
  }
  if (action === 'pause' || action === 'escape') {
    if (ui.selected && action === 'escape') return select(ui.selected);
    return modal('pause');
  }
  if (action === 'pile') return modal('pile', data);
  if (state.phase !== 'play') return;
  if (action === 'forecast') {
    const error = ui.selected && playError(state, 'you', ui.selected, ui.row);
    if (error) return message(error);
    return modal('forecast');
  }
  if (action === 'inspect') {
    const card = state.vale.hand.find(c => c.id === data.id);
    return message(card.name + ' · ' + card.detail);
  }
  if (action === 'select') return select(data.id ?? state.you.hand[data.index]?.id);
  if (step) {
    ui.row = (ui.row + step + rows.length) % rows.length;
    paint();
  }
  if (action === 'row' || action === 'confirm') chart(Number(data.row ?? ui.row));
  if (action === 'end') {
    ui.selected = null;
    endTurn(state);
    advance();
  }
}

document.querySelector('#art').innerHTML = artDefinitions();
window.addEventListener('resize', resize);
resize();
bindInput(dispatch);
paint();
