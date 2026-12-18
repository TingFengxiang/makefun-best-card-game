import { random } from './rng.js';
import { repeat, compassRose, barque } from './art.js';

function stars(stream, count) {
  const rand = () => random(stream);
  return repeat(count, i => {
    const x = rand() * 1280;
    const y = rand() * 700;
    const r = 3 + rand() * 13;
    return i % 6
      ? `<circle cx="${x}" cy="${y}" r="${rand() * 1.5}" fill="#ffe0a4" opacity="${rand()}"/>`
      : `<use href="#spark" x="${x}" y="${y}" width="${r}" height="${r}" color="#ffd481"/>`;
  });
}

export function seaChart() {
  const stream = { cursor: 1337 };
  return `<svg class="backdrop" viewBox="0 0 1280 800" aria-hidden="true">
    <defs>
      <pattern id="net" patternUnits="userSpaceOnUse" width="58" height="58">
        <path fill="none" stroke="#85b9bb" d="M0 58V0H58M54 0H58V4"/>
      </pattern>
    </defs>
    <rect width="1280" height="800" fill="url(#net)" opacity=".19"/>
    <g opacity=".27">
      ${stars(stream, 120)}
      ${repeat(2, i => `<g transform="translate(${i * 1280} ${i ? 740 : 85})">
        ${compassRose(0, 0, 324, '#90a796', '#253e44')}
        ${repeat(24, j => `<path stroke="#e3c487" transform="rotate(${j * 15})" d="M0 240V1400"/>`)}
      </g>`)}
    </g>
    ${repeat(14, i => `<path transform="translate(0 ${i * 7})" fill="none" stroke="#7dc8c0" opacity=".14" d="M0 653q82 -63 168 -51t112 -111q11 -65 106 -55t111 -101Q513 130 689 141T1071 42L1212 -150"/>`)}
  </svg>`;
}

function sunAndClouds(stream, loss) {
  const rand = () => random(stream);
  return `<g transform="translate(945 343)" stroke="var(--sun)">
    <circle r="244" fill="none" opacity=".7"/>
    <circle r="254" stroke-width="5" stroke-dasharray="1 7" fill="none"/>
    ${repeat(120, i => `<path opacity="${i % 2 ? .3 : .7}" transform="rotate(${i * 3})" d="M0 264v${i % 5 ? 5 + rand() * 33 : 78}"/>`)}
    <circle r="231" fill="url(#sundisc)"/>
    ${repeat(22, i => {
      const y = 18 + i * 9;
      const w = Math.sqrt(231 ** 2 - y ** 2);
      return `<path d="M-${w} ${y}h${2 * w}" stroke="var(--horizon)" stroke-width="${i / 4}" opacity=".6"/>`;
    })}
  </g>
  ${repeat(15, i => {
    const x = (i % 2 ? 595 : 1130) + rand() * 130;
    const y = 165 + rand() * 320;
    return `<path transform="translate(${x} ${y}) scale(${rand() + .45})"
      d="M-91 0H91Q74-4 56-4 32-24 10-13Q-22-53-43-12L-48-8Q-62-8-72-3Z"
      fill="var(--cloud)" opacity="${.25 + rand() * .6}"/>`;
  })}
  ${loss
    ? `<g fill="#ffdda0"><path d="M1150 0 1070 151 1102 144 1048 271 1138 118 1100 126 1178 0Z"/>
      <path d="M792 0 706 171 733 161 665 276 760 137 734 150 810 0Z"/></g>`
    : repeat(8, i => `<path transform="translate(${i % 2 ? 1090 + rand() * 143 : 688 + rand() * 123} ${114 + rand() * 219}) rotate(${rand() * 56 - 28}) scale(${.5 + rand()})" fill="#081e2b" d="M-20-5Q-9-9 0 0Q7-9 21-7Q7-4 0 6Q-8-3-20-5"/>`)}
  `;
}

// Cubic strokes along each crest keep the foam tied to the shape of the swell.
function swellLayer(stream, top, height, period, colour, foam) {
  const rand = () => random(stream);
  const wave = x => top + height * (Math.sin(x / period) + .32 * Math.cos(x / 22 + top));
  const line = (x, width, dy) => {
    let d = 'M' + x + ' ' + (wave(x) + dy);
    for (let j = x + 6; j <= x + width; j += 6) d += 'L' + j + ' ' + (wave(j) + dy);
    return d;
  };
  return `<path d="${line(-5, 1296, 0)}V850H-5Z" fill="${colour}" stroke="${foam}" stroke-width="3"/>
    ${repeat(130, () => `<path d="${line(rand() * 1290 - 50, 7 + rand() * 150, rand() * 90)}"
      fill="none" stroke="${foam}" opacity="${.18 + rand() * .43}" stroke-width="${.7 + rand() * 2.5}"/>`)}
    ${repeat(64, () => {
      const x = rand() * 1280;
      return `<circle cx="${x}" cy="${wave(x) - rand() * 6}" r="${rand() * 4}" fill="${foam}"/>`;
    })}`;
}

function breaker(stream, x, y, scale) {
  const rand = () => random(stream);
  return `<g transform="translate(${x} ${y}) scale(${scale} ${Math.abs(scale)})">
    <path fill="#061c32" d="M-210 161C75 158 10-52 199-32Q279-19 261 50Q181 23 161 95Q144 168 414 195L432 320H-210Z"/>
    ${repeat(24, i => `<path d="M${-119 + i * 14} 251Q${22 + i * 4} ${176 - i * 2} ${47 + i * 5} ${104 + i * 2}T203 -17"
      stroke="${i % 3 ? '#146384' : '#349caa'}" stroke-width="${3 + rand() * 6}" fill="none"/>`)}
    <path fill="#419ea6" d="M-150 163Q-5 164 36 74L24 118Q64 28 99 19Q41 94 59 145Q75 37 138 38L109 76Q168 15 199 19Q209-17 258 41Q260-19 194-29Q89-44 28 51Q-25 140-150 163Z"/>
    <path fill="#f9edc8" d="M-130 147Q-29 142 41 32Q90-34 148-35Q173-54 199-37Q235-40 248-16Q285-2 261 49Q259 25 241 26L245 42Q224 20 217 58Q202 54 211 32Q184 22 178 61L178 28Q146 43 134 86Q121 57 150 19Q99 29 86 87Q79 45 100 28Q55 57 41 102L45 68Q-5 140-130 147Z"/>
    ${repeat(105, i => {
      const dx = rand() * 300;
      const dy = Math.pow(dx - 173, 2) / 182 - 31;
      return `<circle cx="${dx}" cy="${dy + rand() * 78 - 49}" r="${rand() * (i % 3 ? 4 : 9)}" fill="#f9edc8"/>`;
    })}
  </g>`;
}

export function frontispiece(scene) {
  const loss = scene === 'loss';
  const stream = { cursor: 11 };
  return `<svg class="backdrop ocean ${scene}" viewBox="0 0 1280 800" aria-hidden="true">
    <defs>
      <radialGradient id="evening" cx=".77" cy=".58" r=".71">
        <stop stop-color="var(--horizon)"/>
        <stop offset=".56" stop-color="var(--skyline)"/>
        <stop offset="1" stop-color="#061926"/>
      </radialGradient>
      <linearGradient id="sundisc" x2="0" y2="1">
        <stop stop-color="var(--sun)"/><stop offset="1" stop-color="var(--dusk)"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="800" fill="url(#evening)"/>
    <g opacity=".15">${compassRose(330, 316, 390, '#e4ba68', '#0a1d2d')}</g>
    ${stars(stream, 297)}
    ${sunAndClouds(stream, loss)}
    ${swellLayer(stream, 525, 12, 58, '#17506a', '#f9dfa8')}
    ${swellLayer(stream, 572, 23, 61, '#0a364e', '#40a8ae')}
    <g transform="${loss ? 'translate(758 239) rotate(25 204 252) scale(1.16)' : 'translate(682 151) rotate(-8 221 299) scale(1.26)'}">
      ${barque(loss)}
    </g>
    ${swellLayer(stream, 593, 32, 71, '#117288', '#bce5d7')}
    ${breaker(stream, 1345, 515, -1.25)}
    ${swellLayer(stream, 644, 43, 94, '#07364c', '#3d9aa7')}
    ${breaker(stream, -128, 562, .96)}
    ${breaker(stream, 605, 660, .82)}
    ${swellLayer(stream, 731, 45, 70, '#092438', '#3e8b95')}
    ${swellLayer(stream, 785, 42, 101, '#061a2b', '#20586b')}
  </svg>`;
}
