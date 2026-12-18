import { suits, tideCycle } from './cards.js';
import { icon, repeat, suitStyle } from './art.js';
import { frontispiece, seaChart } from './seascape.js';
import {
  rows, levels, cardStrength, rowScore, shielded,
  playError, isCalm, inkLimit, maxRounds, simulateClash, nextTide, sides,
} from './state.js';

const screen = document.querySelector('#screen');
const overlay = document.querySelector('#overlay');
const stage = document.querySelector('#stage');
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;');

function toolbar(ui, table = false) {
  return `<nav class="tools">
    <button aria-label="${ui.muted ? 'Enable' : 'Mute'} sound" title="Sound · M" data-action="sound">${icon(ui.muted ? 'mute' : 'sound')}</button>
    <button aria-label="How to play" title="How to play · H" data-action="help">?</button>
    ${table ? `<button aria-label="Pause" title="Pause · Esc" data-action="pause">${icon('pause')}</button>` : ''}
  </nav>`;
}

function masthead() {
  return `<div class="brand">${icon('rose')}<span>Salt <em>&amp;</em> Sextant</span></div>`;
}

function titleMenu(ui) {
  return `<div class="menu title-menu">
    <h1><span>Salt <em>&amp;</em></span>Sextant</h1>
    <div class="subtitle">${icon('spark')} Duel of the Tide Charts ${icon('spark')}</div>
    <div class="difficulty">
      <h3 class="rule">Difficulty</h3>
      <div role="group" aria-label="Difficulty">${levels.map((level, index) => `
        <button data-action="level" data-index="${index}" aria-pressed="${ui.level === index}">${level}</button>`).join('')}
      </div>
    </div>
    <button class="primary" data-action="start">${icon('swords')} Start Duel</button>
    <button class="how" data-action="help">How to Play <kbd>H</kbd></button>
  </div>`;
}

function results(state) {
  const won = state.winner === 'you';
  const { you, vale, round, difficulty } = state;
  return `<div class="menu results">
    ${masthead()}
    <h1>${won ? 'Victory' : 'Defeat'}</h1>
    <div class="subtitle">${won ? 'The chart is yours' : 'Vale claims the chart'}</div>
    <section class="ledger">
      <h3 class="rule">${levels[difficulty]} &nbsp; · &nbsp; Round ${round}</h3>
      <div><strong>You</strong><span></span><strong>Vale</strong></div>
      ${[['life', 'Life remaining'], ['wins', 'Rows won'], ['played', 'Cards played']].map(([stat, label]) =>
        `<div><b>${you[stat]}</b><span>${label}</span><b>${vale[stat]}</b></div>`).join('')}
    </section>
    <button class="primary" data-action="start">${icon('restart')} Rematch</button>
    <button class="how" data-action="title">Main Menu</button>
  </div>`;
}

function celebration() {
  return `<div class="confetti">${repeat(48, i =>
    `<span style="left:${i * 73 % 100}%;top:${i * 37 % 100}%;--delay:-${i * .13}s;font-size:${12 + i * 43 % 32}px">${icon('spark')}</span>`
  )}</div>`;
}

function renderScene(ui, state) {
  const scene = !state ? 'title' : state.winner === 'you' ? 'win' : 'loss';
  return `<section class="scene ${scene}">
    ${frontispiece(scene)}
    ${scene === 'win' ? celebration() : ''}
    <div class="frame">${repeat(4, () => icon('spark'))}</div>
    ${toolbar(ui)}
    ${state ? results(state) : titleMenu(ui)}
  </section>`;
}

function cartographer(state, side) {
  const player = state[side];
  const label = side === 'you' ? 'You' : 'Vale';
  const delta = state.lastClash?.change[side];
  return `<div class="profile">
    <div class="portrait">${icon(side)}</div>
    <strong class="rule">${label}</strong>
    <div class="vitals">
      <span title="Life" aria-label="${player.life} life">${icon('heart')}${player.life}</span>
      <span title="Ink" aria-label="${player.ink} ink">${icon('ink')}${player.ink}<small>/${inkLimit(state.round)}</small></span>
    </div>
    ${state.phase === 'clash' && delta ? `<b class="damage ${delta > 0 ? 'healing' : ''}">${delta > 0 ? '+' : ''}${delta}</b>` : ''}
  </div>`;
}

function piles(state, side) {
  const player = state[side];
  return `<div class="supply">
    <div class="piles">
      ${['deck', 'discard'].map(pile => `<button data-action="pile" data-side="${side}" data-pile="${pile}" title="Inspect ${pile}">
        <span class="stack ${pile}">${icon('rose')}<b>${player[pile].length}</b></span>
        ${pile}
      </button>`).join('')}
    </div>
    ${side === 'you'
      ? `<button class="primary end" data-action="end" ${state.phase === 'play' ? '' : 'disabled'}>End Turn ${icon('arrow')}</button>`
      : ''}
  </div>`;
}

function cardHint(card) {
  return `${card.name} · ${suits[card.suit].name} · ${card.cost} ink · ${card.power} strength. ${card.detail}`;
}

function handCard(card, index, side, ui, state) {
  const selected = ui.selected === card.id;
  const expensive = card.cost > state[side].ink;
  const hint = escape(cardHint(card));
  return `<button class="card ${selected ? 'selected' : ''} ${expensive ? 'expensive' : ''}"
    data-action="${side === 'you' ? 'select' : 'inspect'}" data-id="${card.id}"
    aria-label="${hint}" title="${hint}" style="${suitStyle(card.suit)};--order:${index}">
    <span class="illustration">${icon('plate-' + card.plate)}</span>
    <span class="cost">${icon('cost')}<b>${card.cost}</b></span>
    <span class="strength">${icon('shield')}<b>${card.power}</b></span>
    <span class="sigil">${icon(card.suit)}</span>
    <strong>${card.name}</strong>
    <span class="ability">${card.line}</span>
    ${side === 'you' ? `<kbd>${index + 1}</kbd>` : ''}
  </button>`;
}

function hand(state, side, ui) {
  const hand = state[side].hand;
  return `<div class="player ${side}">
    ${cartographer(state, side)}
    <div class="hand ${hand.length > 5 ? 'crowded' : ''}">
      ${hand.map((card, index) => handCard(card, index, side, ui, state)).join('')}
      ${hand.length ? '' : '<span class="empty">Hand empty · refill next round</span>'}
    </div>
    ${piles(state, side)}
  </div>`;
}

function intentBanner(state) {
  const plans = state.intent.map(move => {
    const card = state.vale.hand.find(c => c.id === move.id);
    return `<span class="plan" style="${suitStyle(card.suit)}">${icon(card.suit)}${card.name} ${icon('arrow')} <b>${rows[move.row]}</b></span>`;
  });
  return `<div class="intent">
    <strong>${icon('swords')} Vale’s intent</strong>
    ${state.phase === 'play' ? '<button class="forecast-button" data-action="forecast">Forecast <kbd>F</kbd></button>' : ''}
    ${plans.join('<i>◆</i>') || (state.phase === 'play' ? 'Pass' : 'Resolving the chart')}
  </div>`;
}

function placedCard(state, side, row, card, ui) {
  const power = cardStrength(state, side, row, card);
  const hint = escape(cardHint(card) + ' Now ' + power + '. ' +
    (card.round < state.round ? 'Leaves after this clash.' : 'Stays for one more clash.'));
  return `<span class="placed ${ui.played === card.id ? 'snap' : ''}"
    title="${hint}" style="${suitStyle(card.suit)}" data-placed="${card.id}">
    <span class="illustration">${icon('plate-' + card.plate)}</span>
    <span class="mini-suit">${icon(card.suit)}</span>
    <b class="${power > card.power ? 'boost' : ''}">${power}</b>
    <strong>${card.name}</strong>
  </span>`;
}

function lane(state, side, row, ui) {
  const cards = state[side].lanes[row];
  const slots = repeat(3 - cards.length, () => `<span class="slot">${icon('spark')}</span>`);
  return `<span class="lane ${side}">
    ${cards.map(card => placedCard(state, side, row, card, ui)).join('')}${slots}
  </span>`;
}

function tally(state, side, row) {
  const power = rowScore(state, side, row);
  return `<span class="tally ${side}">
    <small>${side === 'you' ? 'You' : 'Vale'}</small>
    <b>${power}</b>
    ${shielded(state, side, row) ? icon('shield') : ''}
  </span>`;
}

function chartRow(state, row, ui) {
  const tide = state.tides[row];
  const calm = isCalm(state, row);
  const valid = ui.selected && !playError(state, 'you', ui.selected, row);
  const focus = ui.row === row && ui.selected;
  const result = state.phase === 'clash' && state.lastClash.battles[row];
  const coast = ['compass', 'anchor', 'wave'][row];
  return `<button class="chart-row ${focus ? 'target' : ''} ${valid ? 'valid' : ''}"
    data-action="row" data-row="${row}">
    <span class="region" style="${suitStyle(coast)}">${icon('coast' + row)}<strong>${rows[row]}</strong></span>
    <span class="tide" style="${suitStyle(tide)}" title="${calm ? 'Tide cancelled this round' : suits[tide].name + ' cards get +2 here'}">
      <small>Tide</small><span>${icon(tide)}${calm ? '–' : '+2'}</span>
    </span>
    ${lane(state, 'you', row, ui)}
    <span class="comparison">${tally(state, 'you', row)}${icon('swords')}${tally(state, 'vale', row)}</span>
    ${lane(state, 'vale', row, ui)}
    ${result ? `<span class="row-result ${result.winner}">${result.blocked ? 'Shielded' : result.winner ? (result.winner === 'you' ? 'Vale' : 'You') + ' −' + result.damage : 'Draw'}</span>` : ''}
  </button>`;
}

function instructions(state, ui) {
  const card = state.you.hand.find(c => c.id === ui.selected);
  let hint = 'Select a card, then a row';
  if (card) hint = card.name + ' · ' + card.detail;
  else if (!state.you.hand.some(c => c.cost <= state.you.ink)) hint = 'No affordable cards · end your turn';
  if (state.phase === 'answer') hint = 'Vale is playing the revealed cards';
  if (state.phase === 'clash') hint = 'Cards from the previous round now wash away';
  return `<div class="instructions">
    <strong>${icon('spark')} ${state.phase === 'play' ? 'Your turn' : state.phase === 'answer' ? 'Vale’s turn' : 'Clash'}</strong>
    <span>${hint}</span>
    <span class="shortcut"><kbd>Space</kbd> End turn</span>
  </div>`;
}

function renderTable(state, ui) {
  return `<section class="table ${ui.deal ? 'deal' : ''}">
    ${seaChart()}
    <header>
      ${masthead()}
      <button class="round rule" data-action="history" title="View round history">Round ${String(state.round).padStart(2, '0')}</button>
      ${toolbar(ui, true)}
    </header>
    ${hand(state, 'vale', ui)}
    ${intentBanner(state)}
    <section class="chart">${repeat(3, row => chartRow(state, row, ui))}</section>
    ${instructions(state, ui)}
    ${hand(state, 'you', ui)}
  </section>`;
}

function helpContents() {
  return `<h2>How to Play</h2>
    <div class="guide">
      <p><b>Outchart Vale.</b> Both start with 20 life. Pick a card, then a row. Click a row alone to inspect it. Spend the ink shown on the left. Play up to three cards per side in each row.</p>
      <p><b>End turn.</b> Vale follows the banner. Press F to preview. Each row compares total strength (the shield number). Win by 1–3 to deal 2 damage, or by 4+ to deal 3. Ties deal none.</p>
      <p><b>Read the tide.</b> Matching cards gain +2. The tide advances one suit each round, then wraps around.</p>
      <div class="cycle">${tideCycle.map(key => `<span style="${suitStyle(key)}">${icon(key)}${suits[key].name}</span>`).join(' → ')}</div>
      <p><b>Plan two clashes.</b> Cards leave after their second clash. Shield, drain, heal, double and clear tide only apply on arrival. Pull moves an ally from the row above, wrapping at Harbour.</p>
      <p><b>Refill.</b> Each round, draw up to five cards and refill ink from 3 to 7, growing by one. Empty decks recycle discards. At zero life or after round ${maxRounds}, higher life wins, then rows won, then you.</p>
    </div>
    <div class="keys">1–7 Select &nbsp; · &nbsp; Arrows Aim &nbsp; · &nbsp; Enter Play &nbsp; · &nbsp; Space End turn<br>
      F Forecast &nbsp; · &nbsp; H Help &nbsp; · &nbsp; Esc Pause / Back &nbsp; · &nbsp; M Sound &nbsp; · &nbsp; R Restart</div>
    <button class="primary" data-action="close">Got it</button>`;
}

function pileContents(state, ui) {
  const { side, pile } = ui;
  const list = [...state[side][pile]].sort((a, b) => a.name.localeCompare(b.name));
  return `<h2>${side === 'you' ? 'Your' : 'Vale’s'} ${pile}</h2>
    <div class="inventory">${list.map(card => `<span style="${suitStyle(card.suit)}">${icon(card.suit)} ${card.name}</span>`).join('') || 'Empty'}</div>
    <button class="primary" data-action="close">Back to Chart</button>`;
}

function inspectLane(state, side, row) {
  const lane = state[side].lanes[row];
  const total = rowScore(state, side, row);
  const label = side === 'you' ? 'You' : 'Vale';
  const summary = shielded(state, side, row) ? ' · shielded' : '';
  return `<section class="manifest ${side}">
    <h3>${label} · ${total} strength${summary}</h3>
    ${lane.map(card => {
      const value = cardStrength(state, side, row, card);
      const tide = !isCalm(state, row) && card.suit === state.tides[row];
      const age = card.round === state.round ? 'Stays next round' : 'Last clash';
      const arrives = ['study', 'draw', 'calm', 'guard', 'echo', 'heal', 'drain', 'leech', 'tow'];
      const expired = card.round < state.round && arrives.includes(card.effect);
      return `<div class="entry" style="${suitStyle(card.suit)}">
        ${icon('plate-' + card.plate)}
        <div>
          <strong>${icon(card.suit)}${card.name}</strong>
          <small>${age}</small>
        </div>
        <span class="${expired ? 'expired' : ''}">${card.line}</span>
        <b>${card.power} → ${value}${tide ? icon('wave') : ''}</b>
      </div>`;
    }).join('') || '<p class="empty">No cards here</p>'}
  </section>`;
}

function rowContents(state, row) {
  const tide = state.tides[row];
  const next = nextTide(tide);
  return `<h2>${rows[row]}</h2>
    <div class="cycle">
      <span style="${suitStyle(tide)}">${icon(tide)}${suits[tide].name} ${isCalm(state, row) ? '· cleared' : '+2'}</span>
      ${state.round < maxRounds ? `→ Next
        <span style="${suitStyle(next)}">${icon(next)}${suits[next].name}</span>` : ' · Final clash'}
    </div>
    ${sides.map(side => inspectLane(state, side, row)).join('')}
    <div class="keys">Base → current strength · A wave marks a tide bonus.<br>
      Crossed-out abilities have expired.</div>
    <button class="primary" data-action="close">Back to Chart</button>`;
}

function forecastContents(state, ui) {
  const card = state.you.hand.find(c => c.id === ui.selected);
  const projected = simulateClash(state, ui.selected, ui.row);
  const { battles } = projected.lastClash;
  const describe = battle => {
    if (!battle.winner) return 'Draw';
    if (battle.blocked) return 'Shielded';
    return (battle.winner === 'you' ? 'Vale' : 'You') + ' −' + battle.damage;
  };
  const outcome = projected.winner
    ? (projected.winner === 'you' ? 'You win the duel' : 'Vale wins the duel')
    : 'Life after this clash';
  return `<h2>Clash Forecast</h2>
    <p>${card ? 'If you play <b>' + card.name + '</b> at ' + rows[ui.row] + ' and end turn' : 'If you end your turn now'}</p>
    <div class="forecast-grid">
      <div><span>Row</span><span>You</span><span>Vale</span><span>Damage</span><span>Next tide</span></div>
      ${battles.map((battle, row) => {
        const tide = nextTide(state.tides[row]);
        return `<div>
          <strong>${battle.name}</strong>
          ${sides.map(side => `<b class="${side}">${rowScore(projected, side, row)}</b>`).join('')}
          <span>${describe(battle)}</span>
          <span style="${suitStyle(tide)}">${projected.winner ? '—' : icon(tide)}</span>
        </div>`;
      }).join('')}
    </div>
    <p>${outcome}</p>
    <div class="predicted-life">
      ${sides.map(side => `<b class="${side}">${side === 'you' ? 'You' : 'Vale'}
        ${state[side].life} → ${projected[side].life}</b>`).join('')}
    </div>
    <p>Includes Vale’s intent, healing and drain.</p>
    <button class="primary" data-action="close">Back to Chart</button>`;
}

function historyContents(state) {
  const signed = value => value > 0 ? '+' + value : String(value);
  const entries = [...state.history].reverse().map(entry => {
    const scores = entry.scores.map(([you, vale], row) => {
      const battle = entry.battles[row];
      const effect = battle.blocked ? 'Shielded' : battle.damage ? '−' + battle.damage : 'Tie';
      return `<span class="${battle.winner || ''}">${you}–${vale} <small>${effect}</small></span>`;
    });
    return `<div class="record">
      <strong>${entry.round}</strong>
      ${scores.join('')}
      <b class="you">${signed(entry.change.you)}</b>
      <b class="vale">${signed(entry.change.vale)}</b>
    </div>`;
  });
  return `<h2>Round History</h2>
    <div class="record legend">
      <span>No.</span>
      ${rows.map(name => `<span>${name}</span>`).join('')}
      <span>You</span>
      <span>Vale</span>
    </div>
    ${entries.join('') || '<p class="empty">Your first clash will appear here.</p>'}
    <div class="keys">Row scores show your strength first, then Vale’s.<br>
      The final columns show life changes including drain and healing.</div>
    <button class="primary" data-action="close">Back to Chart</button>`;
}

function pauseContents(state) {
  const { wins } = state.you;
  return `<h2>Paused</h2>
    <p>Round ${state.round} · ${levels[state.difficulty]} · ${wins} rows won</p>
    <button class="primary" data-action="close">Resume</button>
    <button data-action="history">Round History</button>
    <button data-action="help">How to Play</button>
    <button data-action="restart">Restart Duel</button>
    <button data-action="title">Main Menu</button>`;
}

export function render(ui, state) {
  stage.classList.toggle('settled', ui.settled);
  const onTable = state && state.phase !== 'over';
  screen.innerHTML = onTable ? renderTable(state, ui) : renderScene(ui, state);
  screen.inert = !!ui.modal;
  if (!ui.modal) {
    overlay.replaceChildren();
    return;
  }
  const contents = ui.modal === 'help' ? helpContents()
    : ui.modal === 'history' ? historyContents(state)
    : ui.modal === 'row' ? rowContents(state, ui.row)
    : ui.modal === 'forecast' ? forecastContents(state, ui)
    : ui.modal === 'pile' ? pileContents(state, ui) : pauseContents(state);
  overlay.innerHTML = `<div class="veil">
    <section class="panel ${ui.modal}" role="dialog" aria-modal="true">
      <button class="close" aria-label="Close" data-action="close">×</button>
      ${contents}
    </section>
  </div>`;
  overlay.querySelector('.primary').focus({ preventScroll: true });
}

let messageTimer;
export function message(text = '') {
  const box = document.querySelector('#message');
  box.textContent = text;
  clearTimeout(messageTimer);
  if (text) messageTimer = setTimeout(() => message(), 2100);
}
