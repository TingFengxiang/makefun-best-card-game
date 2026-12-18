// Original printing plates shared by the cards, chart and frontispiece.
import { suits } from './cards.js';
import { random } from './rng.js';

export function repeat(count, draw) {
  return Array.from({ length: count }, (_, i) => draw(i)).join('');
}

export function icon(name, cls = '') {
  return `<svg class="icon ${cls}" aria-hidden="true"><use href="#${name}"/></svg>`;
}

function emblems() {
  const paths = {
    compass: 'M16 0 30 16 16 32 2 16ZM16 6 8 16H16V26L24 16H16Z',
    anchor: 'M14 12a6 6 0 1 1 4 0v3h5v3h-5v8q5-1 7-6l-3-1 9-5-1 11-2-2q-4 7-12 9Q8 30 4 23l-2 2L1 14l9 5-3 1q2 5 7 6v-8H9v-3h5ZM16 4a2.5 2.5 0 1 0 .1 0Z',
    wave: 'M0 20C8 21 9 4 20 4Q29 4 32 13C21 4 19 24 32 17Q28 24 20 21C9 16 7 28 0 20ZM0 25C9 31 10 20 18 24Q24 27 32 23C26 34 17 27 14 28Q5 32 0 25Z',
    star: 'M16 0 20 11 32 12 23 20 26 31 16 25 6 31 9 20 0 12 12 11Z',
    heart: 'M16 30Q-3 17 1 9Q5-1 16 7Q27-1 31 9Q35 17 16 30Z',
    cost: 'M16 0C12 8 4 14 4 20A12 12 0 0 0 28 20C28 14 20 8 16 0Z',
    ink: 'M16 0C12 8 4 14 4 20A12 12 0 0 0 28 20C28 14 20 8 16 0ZM9 18Q10 26 18 27Q8 29 9 18Z',
    shield: 'M2 4 16 0 30 4V15Q29 26 16 32Q3 26 2 15Z',
    sound: 'M2 10h6l9-8v28l-9-8H2ZM20 10q7 6 0 12l2 2q9-8 0-16ZM24 5q12 11 0 22l2 2q14-13 0-26Z',
    mute: 'M1 10h6l9-8v28l-9-8H1ZM19 12l2-2 4 4 4-4 2 2-4 4 4 4-2 2-4-4-4 4-2-2 4-4Z',
    pause: 'M6 4H13V28H6ZM19 4H26V28H19Z',
    restart: 'M4 10V2L9 7A13 13 0 1 1 4 21L8 20A9 9 0 1 0 12 10L17 15H4Z',
    arrow: 'M1 14H24L16 6H22L32 16 22 26H16L24 18H1Z',
    spark: 'M16 0 19 13 32 16 19 19 16 32 13 19 0 16 13 13Z',
    swords: 'M1 1 7 3 24 20 27 17 29 19 26 23 31 28 28 31 23 26 19 29 17 27 20 24 3 7ZM31 1 29 7 21 15 17 11 25 3ZM11 17 15 21 12 24 15 27 13 29 9 26 4 31 1 28 6 23 3 19 5 17 8 20Z',
  };
  return Object.entries(paths).map(([id, d]) =>
    `<symbol id="${id}" viewBox="0 0 32 32"><path fill="currentColor" fill-rule="evenodd" d="${d}"/></symbol>`
  ).join('');
}

export function compassRose(x, y, size, ink, light) {
  return `<g transform="translate(${x} ${y}) scale(${size / 100})" fill="none" stroke="${ink}">
    <circle r="74" stroke-width="3"/><circle r="68"/><circle r="53"/>
    ${repeat(72, i => `<path transform="rotate(${5 * i})" d="M0 -68v${i % 3 ? 5 : 12}" stroke-width="2"/>`)}
    ${repeat(8, i => `<g transform="rotate(${45 * i + 45}) scale(${i % 2 ? 1 : .69})" stroke-width="2">
      <path fill="${light}" d="M0 -100 16 -16 0 0 -16 -16Z"/>
      <path fill="${ink}" d="M0 -100V0L-16 -16Z"/>
    </g>`)}
    <circle r="12" fill="${light}" stroke-width="4"/><circle r="6" fill="${ink}"/>
  </g>`;
}

// A three-masted barque. Each sail has a shadowed leech, seams and reef points.
function squareSail(x, y, w, h, torn) {
  return `<g transform="translate(${x} ${y}) scale(${w / 100} ${h / 100})">
    <path fill="var(--shade)" stroke="var(--line)" stroke-width="1.5"
      d="M-46 0H46Q20 54 53 94Q6 77 -64 100Q-31 57 -46 0"/>
    <path fill="var(--sail)" d="M-44 2H44Q7 51 29 83Q-20 76 -61 97Q-29 40 -44 2"/>
    <path fill="var(--shine)" d="M-43 3H36Q16 13 -40 10ZM-37 50Q-3 40 18 48L19 62Q-13 57 -45 73Z" opacity=".55"/>
    <g fill="none" stroke="var(--line)" opacity=".45" stroke-width=".8">
      ${repeat(6, i => `<path d="M${i * 14 - 37} 1q${10 - i * 4} 42 -15 ${87 - Math.min(i, 3) * 2}"/>`)}
      <path d="M-41 26Q0 19 33 25M-46 67Q0 51 35 62" stroke-dasharray="3 2"/>
    </g>
    ${torn ? '<path d="M-45 97 -31 57 -31 89 -10 78 0 38 10 83 20 74 32 93Z" fill="var(--torn)"/>' : ''}
    <path stroke="var(--line)" stroke-width="4" d="M-52 0H52"/>
  </g>`;
}

export function barque(torn = false) {
  const masts = [[94, 97, 82, 191], [195, 21, 127, 237], [306, 75, 96, 186]];
  return `<g stroke-linejoin="round">
    <g stroke="var(--line)" stroke-width="1.8" fill="none">
      <path d="M27 284 94 99 195 23 306 76 428 260M50 305 195 25 365 296M25 285 183 90 303 79 288 299M245 298 307 79 396 273M2 248 91 114 207 32 310 100 395 274M30 275 93 160 194 45Q225 128 314 88L423 262"/>
      ${masts.map(([x, y]) => `<path stroke-width="6" d="M${x} ${y}V310"/>
        ${repeat(6, i => `<path d="M${x} ${y + 56}L${x - 57 + 11 * i} 310"/>`)}
        <path fill="var(--flag)" d="M${x} ${y + 3}c-30 8-28-17-82-1 37-2 39 30 82 18Z"/>
        <path stroke-width="4" d="M${x - 13} ${y + 26}h26l-6 5h-14Z"/>`).join('')}
    </g>
    <path fill="var(--sail)" stroke="var(--line)" stroke-width="2" d="M316 115Q320 200 391 248L408 243ZM347 195Q362 246 345 263L389 255Z"/>
    ${masts.map(([x, y, w, h]) => squareSail(x, y + 36, w * .6, h * .22, false)
      + squareSail(x, y + 36 + h * .22, w * .85, h * .32, torn)
      + squareSail(x, y + 36 + h * .54, w, h * .46, torn)).join('')}
    <g fill="var(--line)" stroke="var(--line)" stroke-width="3">
      <path d="M4 259 82 272 99 296Q236 318 322 278L372 267Q357 335 303 367H90L34 336Z"/>
      <path d="M303 304 437 243M306 317 421 253" stroke-width="6"/>
      <path d="M12 267 7 242M23 268 20 246M35 270 31 248M46 272 42 250M58 273 54 252M71 275 67 254M0 242 77 255 95 293"/>
    </g>
    <g fill="none" stroke="var(--gold)" stroke-width="4">
      <path d="M10 264 80 276 98 300Q242 322 359 278M28 308Q211 354 350 297M36 330Q227 379 336 320"/>
      <path stroke-width="8" stroke-dasharray="9 9" d="M26 292 80 301M46 321Q222 368 341 309"/>
      <path d="M37 312 23 271 74 281 88 317M338 289q34-38 34-7t-15 0"/>
    </g>
  </g>`;
}

const tower = `<g stroke="var(--ink)" stroke-width="1.8" fill="var(--light)">
  <path fill="var(--ink)" d="M15 92 44 75 82 68 122 83 142 99H13Z"/>
  <path d="M64 78 73 24H87L96 78Z"/>
  <path fill="var(--paint)" d="M70 40 88 32 90 43 68 52ZM66 64 92 54 94 66 65 77Z" stroke="none"/>
  <path fill="var(--ink)" d="M83 25 87 27 97 77H89ZM65 25H95L88 30H72ZM66 12 80 3 94 12Z"/>
  <path d="M71 12H89V24H71ZM80 0V6M76 12V24M84 12V24M66 25V20H94V25M55 78V66H67V78Z"/>
  <path fill="var(--ink)" d="M51 67 62 58 71 67ZM76 78V68Q80 62 84 68V78Z"/>
</g>`;

const crestedWave = `<path fill="var(--ink)" d="M-5 90C48 90 35 0 100 9Q136 14 121 43Q113 23 101 41C84 75 134 81 167 67V108H-5Z"/>
  <path fill="var(--paint)" d="M0 98Q28 84 50 44L37 79Q61 20 101 16Q64 28 53 78Q75 27 100 32Q52 77 128 91L112 102Z"/>
  <path fill="var(--light)" d="M21 72C58 51 41 7 99 5Q138 6 128 39Q126 30 116 27Q128 40 116 48Q120 35 108 37L110 42Q94 37 96 53Q89 43 80 52L87 39Q72 40 66 58L71 34Q59 39 54 55L56 42Q36 69 21 72"/>
  <path stroke="var(--sky)" fill="none" stroke-width="2" d="M31 78Q65 50 72 23M34 89Q67 67 78 40M56 100Q59 67 90 43M83 52Q67 86 117 95M90 51Q79 80 151 86"/> `;

const plates = {
  rose: compassRose(80, 48, 49, 'var(--ink)', 'var(--light)'),
  tower,
  wave: crestedWave,
  ship: '<use href="#vessel" transform="translate(25 3) scale(.244)"/>',
  fleet: '<use href="#vessel" transform="translate(4 37) scale(.13)"/><use href="#vessel" transform="translate(105 36) scale(.13)"/><use href="#vessel" transform="translate(30 0) scale(.243)"/>',
  anchor: `<g transform="rotate(14 80 48)">
    <path fill="none" stroke="var(--ink)" stroke-width="12" d="M80 24V86M55 34H105M39 55Q78 120 121 55"/>
    <path fill="var(--ink)" d="M30 73 31 41 61 53 40 59ZM130 73 129 41 99 53 120 59Z"/>
    <circle fill="none" stroke="var(--ink)" stroke-width="7" cx="80" cy="15" r="10"/>
    <path fill="none" stroke="var(--light)" stroke-width="2" d="M77 8Q68 12 75 20M77 27V81M57 31H103M33 62V45L51 53M127 62V45L109 53M44 68Q80 114 116 68"/>
    <path fill="none" stroke="var(--paint)" stroke-width="4" d="M105 5Q53 21 96 49C137 80 18 66 55 94"/>
  </g>`,
  moon: `<path fill="var(--light)" stroke="var(--ink)" stroke-width="2" d="M83 4A39 39 0 1 0 117 54Q61 67 83 4Z"/>
    <circle cx="101" cy="28" r="15" fill="var(--ink)" stroke="var(--light)"/>
    <path fill="var(--light)" d="M99 15Q126 28 99 41Q115 28 99 15Z"/>
    ${repeat(9, i => `<use href="#spark" x="${13 + i * 17}" y="${8 + (i * 29) % 61}" width="10" height="10" color="var(--light)"/>`)}`,
  whale: `<path fill="var(--ink)" d="M-1 70Q21 71 27 50Q-1 40 12 18Q30 20 34 36Q44 18 59 26Q58 45 38 47C39 75 74 48 93 30Q122 6 143 36Q160 71 118 84Q48 108 -1 70Z"/>
    <path fill="var(--light)" d="M88 66Q129 67 144 42Q144 83 89 85L52 73Z"/>
    <path fill="var(--paint)" d="M63 65Q103 14 129 30Q111 19 80 59ZM55 69Q77 51 85 68Q69 91 44 87Z"/>
    <circle cx="89" cy="56" r="3" fill="var(--light)"/>
    <path fill="none" stroke="var(--ink)" d="M84 71Q120 71 141 52M84 75Q123 77 142 57M85 79Q122 82 141 61"/>
    <path fill="none" stroke="var(--light)" stroke-width="3" d="M94 26Q92 6 72 13M95 27Q96 5 110 7M91 23Q84 15 80 20"/> `,
  kraken: `<path fill="var(--ink)" d="M80 4Q48 4 58 44Q50 71 78 68Q110 75 102 44Q111 4 80 4Z"/>
    ${repeat(2, i => `<g transform="${i ? 'translate(160) scale(-1 1)' : ''}">
      <path fill="none" stroke="var(--ink)" stroke-width="10" d="M75 53C22 94 11 18 38 31Q49 37 35 43M74 54Q79 79 43 77Q13 74 12 58M77 56Q88 79 62 92"/>
      <path fill="none" stroke="var(--light)" stroke-dasharray="2 3" stroke-width="2" d="M58 64Q8 79 25 30M71 64Q56 90 20 72M80 62Q80 82 65 88"/>
      <path fill="var(--light)" d="M62 45 75 50Q62 58 62 45ZM62 36Q58 14 81 9Q65 14 62 36"/>
    </g>`)}
  </g>`,
};

function cardScene(plate) {
  const stream = { cursor: 81 };
  const night = ['moon', 'kraken'].includes(plate);
  const sunrise = ['ship', 'tower', 'wave', 'fleet', 'whale'].includes(plate);
  return `<symbol id="plate-${plate}" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice">
    <rect width="160" height="100" fill="var(--sky)"/>
    <rect width="160" height="100" fill="url(#haze)"/>
    ${sunrise ? '<circle cx="59" cy="46" r="32" fill="var(--light)"/>' : ''}
    ${night ? '' : repeat(28, () => `<rect x="${random(stream) * 192 - 36}" y="${random(stream) * 70}" width="${random(stream) * 54}" height="1.4" fill="var(--light)" opacity=".65"/>`)}
    ${repeat(44, () => `<circle cx="${random(stream) * 160}" cy="${random(stream) * 80}" r="${random(stream) * 1.35}" fill="var(--light)"/>`)}
    <path fill="var(--paint)" opacity=".8" d="M0 45 20 56 29 53 57 74 109 70 146 48 160 51V100H0Z"/>
    <path fill="var(--ink)" opacity=".65" d="M0 56 50 75 108 74 143 62 160 64V100H0Z"/>
    ${sunrise ? '<path fill="none" stroke="var(--ink)" stroke-width="1.7" d="M34 26q6-1 9 4 1-7 9-8M108 19q4 0 7 4 2-6 8-6"/>' : ''}
    ${plates[plate]}
    ${repeat(3, i => `<g transform="translate(0 ${82 + i * 7})">
      <path d="M-30 0${repeat(8, j => 'q12 ' + (j % 2 ? -9 + i : 9 - i) + ' 30 0')}V30H-30Z"
       fill="${i === 1 ? 'var(--paint)' : 'var(--ink)'}" stroke="var(--light)" stroke-width="1.4"/>
      ${repeat(12, () => `<path d="M${random(stream) * 160} ${random(stream) * 10}h${random(stream) * 19}" stroke="var(--sky)"/>`)}
    </g>`)}
  </symbol>`;
}

export function suitStyle(suit) {
  const { ink, paint, sky, light } = suits[suit];
  return `--ink:${ink};--paint:${paint};--sky:${sky};--light:${light};--line:${ink};--sail:${light};--shine:#fffce2;--shade:${sky};--gold:${sky};--flag:${paint}`;
}

// Printed busts of the two cartographers.
function portrait(rival) {
  const dark = '#081c2a';
  const gold = '#ffc568';
  const coat = rival ? '#ad393e' : '#137d82';
  const skin = rival ? '#f6b57a' : '#ce7848';
  const hair = rival ? '#fce7bb' : '#172b37';
  return `<symbol id="${rival ? 'vale' : 'you'}" viewBox="0 0 120 120">
    <circle r="60" cx="60" cy="60" fill="${rival ? '#d8644c' : '#40b9a6'}"/>
    ${repeat(24, i => `<path transform="rotate(${15 * i} 60 60)" fill="#ffeb9d" opacity=".28" d="M60 60 55 0H65Z"/>`)}
    <g stroke="${dark}" stroke-width="2.4" stroke-linejoin="round" transform="${rival ? '' : 'translate(120) scale(-1 1)'}">
      <path fill="${hair}" d="M29 90Q6 84 25 62Q14 50 33 37L74 31Q108 48 94 65Q109 73 93 91L58 109Z"/>
      <path fill="${coat}" d="M1 120Q4 91 40 88L21 70 92 67 85 88Q113 93 119 120Z"/>
      <path fill="${skin}" d="M47 58 77 70 70 94 53 109 39 94Z"/>
      <path fill="#803b32" d="M44 69 73 74 70 93 43 81Z"/>
      <path fill="${skin}" d="M35 48 44 31 85 39 81 55 88 65 80 67 78 78Q75 88 62 84L45 74 39 62Q24 62 29 49Z"/>
      <path fill="#833730" stroke="none" opacity=".6" d="M38 56 43 40 82 44 82 50 55 47 47 62 53 74 38 62Z"/>
      <path fill="${dark}" d="M55 50 69 54 68 55ZM76 53 83 51M60 57 68 57M78 56H81"/>
      <circle cx="65" cy="58" r="1.5"/><circle cx="79" cy="57" r="1"/>
      <path fill="none" stroke-width="1.6" d="M65 71Q71 74 77 70M74 58 74 64 78 65"/>
      ${rival ? `<path fill="${hair}" d="M62 34Q56 48 43 50Q43 62 49 68Q36 65 32 55Q38 81 12 79Q23 72 21 50L29 34Z"/>
        <path fill="${coat}" stroke="none" d="M63 71 77 70Q72 79 63 71Z"/>
        <circle cx="36" cy="65" r="4" fill="${gold}"/>`
      : `<path fill="${hair}" d="M33 47 45 43Q41 71 60 68L70 65 79 68 81 80 67 94 45 81Z"/>
        <path stroke="${skin}" fill="none" d="M61 72Q69 76 76 72"/>
        <path stroke="#527381" d="M45 65 50 75M51 72 58 81M65 78 68 87M70 78V84"/>`}
      <path fill="${dark}" d="M27 49Q10 49 3 20Q21 36 32 25L54 6Q62 0 73 10L93 27 115 16Q111 42 87 47Q58 37 27 49Z"/>
      <path fill="none" stroke="${gold}" stroke-width="3" d="M9 28Q21 36 34 29L55 11Q61 6 71 14L91 31 109 24M26 45Q55 32 88 43"/>
      <use href="#${rival ? 'star' : 'anchor'}" x="53" y="17" width="17" height="17" color="${gold}" stroke="none"/>
      <path fill="${coat}" d="M33 37Q2 40 4 3Q16 8 25 21L23 9Q32 16 33 37Z"/>
      <path fill="${dark}" d="M14 120 34 98 26 78 57 110 87 77 80 99 99 120Z"/>
      <path stroke="${gold}" fill="none" stroke-width="3" d="M9 106 32 98M86 95 116 106M27 83 54 112 85 83"/>
      <circle cx="55" cy="111" r="5" fill="${gold}"/>
    </g>
  </symbol>`;
}

function chartCoast(row) {
  const shapes = [
    `<g transform="translate(-32 -5) scale(1.1)">${tower}</g>
      <path fill="var(--ink)" d="M0 60 16 46 26 54 35 48 40 53V91H0Z"/>`,
    `<circle cx="68" cy="36" r="24" fill="var(--light)"/>
      <path fill="var(--ink)" d="M0 32 18 41 38 68 55 57 82 73 140 47V100H0Z"/>
      ${repeat(5, i => `<path transform="translate(${4 + i * 19} ${83 + i % 2 * 17}) rotate(${i * 15 - 31})" fill="none" stroke="${i % 2 ? '#ee8662' : '#ffad6e'}" stroke-width="5" stroke-linecap="round" d="M0 10V-49M0-10Q20-16 20-38M0-22Q-15-24-12-45M13-20 12-32M-9-29-20-34"/>`)}`,
    `<g transform="translate(-18 2) scale(.98)">${crestedWave}</g>`,
  ];
  return `<symbol id="coast${row}" viewBox="0 0 224 90" preserveAspectRatio="xMinYMid slice">
    <rect width="224" height="90" fill="var(--sky)"/>
    <rect width="224" height="90" fill="url(#haze)"/>
    <path fill="var(--paint)" d="M0 38 36 53 64 46 80 58 130 23 175 48 200 41 223 60V90H0Z"/>
    ${repeat(10, i => `<path d="M${i * 43 % 100} ${i * 37 % 46}h48" stroke="var(--light)" opacity=".7"/>`)}
    ${shapes[row]}
    ${repeat(4, i => `<path d="M0 ${72 + 6 * i}q25 -9 50 0t50 0t50 0V98H0" stroke="var(--sky)" stroke-width="2" fill="var(--ink)"/>`)}
  </symbol>`;
}

export function artDefinitions() {
  return `<svg width="0" height="0" style="position:absolute"><defs>
    <linearGradient id="haze" x2="0" y2="1">
      <stop stop-color="var(--paint)" stop-opacity=".6"/>
      <stop offset=".62" stop-color="#fff9cb" stop-opacity=".46"/>
    </linearGradient>
    ${emblems()}
    <g id="vessel">${barque()}</g>
    ${Object.keys(plates).map(cardScene).join('')}
    ${portrait(true)}${portrait(false)}
    ${repeat(3, chartCoast)}
    <symbol id="rose" viewBox="0 0 200 200">${compassRose(100, 100, 99, '#e7b564', '#102638')}</symbol>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".68" numOctaves="3" stitchTiles="stitch"/></filter>
  </defs></svg>`;
}
