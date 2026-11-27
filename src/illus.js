// Symbolic construction drawings (no photos available). Line art in currentColor, accents in --signal.
const L = (x1, y1, x2, y2, c = '') => `<path${c ? ` class="${c}"` : ''} d="M${x1} ${y1}L${x2} ${y2}"/>`;
const R = (x, y, w, h, c = '', f = false) => `<rect${c ? ` class="${c}"` : ''} x="${x}" y="${y}" width="${w}" height="${h}"${f ? ' style="fill:var(--il-bg,transparent)"' : ''}/>`;

function bricks(x, y, w, h, step = 14) {
  let s = '';
  let row = 0;
  for (let yy = y; yy < y + h; yy += step, row++) {
    if (yy > y) s += L(x, yy, x + w, yy, 'th');
    const off = row % 2 ? 22 : 0;
    for (let xx = x + 22 + off; xx < x + w; xx += 44) if (yy + step <= y + h) s += L(xx, yy, xx, Math.min(yy + step, y + h), 'th');
  }
  return s;
}
let hid = 0;
function hatch(x, y, w, h, gap = 10) {
  const id = `h${++hid}`;
  let s = '';
  for (let k = -h; k < w; k += gap) s += L(x + k, y + h, x + k + h, y, 'th');
  return `<clipPath id="${id}">${R(x, y, w, h)}</clipPath><g clip-path="url(#${id})">${s}</g>`;
}
const house = (ox = 0) => `<g transform="translate(${ox} 0)">${R(60, 130, 200, 110)}<path d="M48 130L160 58L272 130"/>${R(145, 188, 32, 52)}${R(80, 158, 36, 34)}${R(204, 158, 36, 34)}${L(98, 158, 98, 192, 'th')}${L(222, 158, 222, 192, 'th')}</g>`;
const ground = L(16, 240, 384, 240);
const svg = (inner, vb = '0 0 400 300', label = '') => `<svg class="il" viewBox="${vb}" role="img" aria-label="${label}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter">${inner}</svg>`;

export function illus(kind) {
  switch (kind) {
    case 'rohbau':
      return svg(`${R(50, 50, 300, 190)}${bricks(50, 50, 300, 190)}${R(100, 90, 50, 56, '', true)}${R(250, 90, 50, 56, '', true)}${R(170, 160, 60, 80, '', true)}${R(40, 40, 320, 10, 'ac')}${ground}`, '0 0 400 300', 'Zeichnung: Mauerwerk im Verband mit Wandöffnungen');
    case 'neubau':
      return svg(`${house(40)}${ground}${L(100, 266, 300, 266)}${L(100, 258, 100, 274)}${L(300, 258, 300, 274)}<path class="ac" d="M88 266h24M288 266h24"/>`, '0 0 400 300', 'Zeichnung: Neubau Einfamilienhaus mit Maßlinie');
    case 'doppel':
      return svg(`<g transform="translate(10 62) scale(.62)">${house(0)}</g><g transform="translate(200 62) scale(.62)">${house(0)}</g>${ground}${L(16, 216, 384, 216)}`.replace(L(16, 240, 384, 240), ''), '0 0 400 300', 'Zeichnung: Doppelhaushälfte');
    case 'anbau':
      return svg(`${house(0)}<g class="ac" stroke-dasharray="6 6">${R(272, 158, 100, 82)}<path d="M266 158L322 120L378 158"/></g>${ground}${L(272, 266, 372, 266)}${L(272, 258, 272, 274)}${L(372, 258, 372, 274)}`, '0 0 400 300', 'Zeichnung: Haus mit gestricheltem Anbau');
    case 'sanierung':
      return svg(`${house(20)}<g class="th">${hatch(80, 130, 200, 110, 14)}</g>${L(30, 60, 30, 240, 'ac')}${L(300, 60, 300, 240, 'ac')}${[90, 130, 170, 210].map((y) => L(30, y, 300, y, 'ac')).join('')}${L(30, 210, 300, 130, 'ac')}${ground}`, '0 0 400 300', 'Zeichnung: Altbau mit Gerüst und schraffierter Fassade');
    case 'beton':
      return svg(`${L(16, 110, 384, 110)}${R(100, 110, 200, 26)}${R(170, 40, 60, 70)}${[120, 140, 160, 180, 200, 220, 240, 260, 280].map((x) => `<circle class="ac" cx="${x}" cy="124" r="3.5"/>`).join('')}${hatch(16, 136, 368, 130, 16)}${L(100, 278, 300, 278)}${L(100, 270, 100, 286)}${L(300, 270, 300, 286)}`, '0 0 400 300', 'Zeichnung: Fundamentschnitt mit Bewehrung');
    default:
      return '';
  }
}

// Hero: construction elevation with tower crane. Paths are drawn by GSAP (hero-draw).
export function heroDrawing() {
  let crane = L(520, 470, 520, 70) + L(540, 470, 540, 70);
  for (let y = 470; y > 90; y -= 30) crane += L(520, y, 540, y - 30) + L(540, y, 520, y - 30);
  crane += `${L(300, 70, 640, 70)}${L(300, 70, 300, 86)}${L(300, 86, 640, 86)}<path d="M520 70L430 44L340 70M520 70L560 40L620 70"/>${R(560, 76, 54, 36)}<path d="M380 86L380 190"/>`;
  const wall = `${R(60, 330, 320, 140)}${bricks(60, 330, 320, 140, 14)}${R(100, 360, 44, 52, '', true)}${R(200, 360, 44, 52, '', true)}${R(290, 400, 50, 70, '', true)}`;
  const upper = `<g stroke-dasharray="5 7" class="th">${R(60, 230, 320, 100)}${R(100, 258, 44, 44)}${R(200, 258, 44, 44)}</g>`;
  const scaff = `${L(30, 200, 30, 470, 'ac')}${L(410, 200, 410, 470, 'ac')}${[230, 290, 350, 410].map((y) => L(30, y, 410, y, 'ac')).join('')}${L(30, 410, 410, 350, 'ac')}`;
  const load = `${R(350, 190, 60, 18, 'ac')}${L(380, 190, 360, 170)}${L(380, 190, 400, 170)}${L(360, 170, 400, 170)}`;
  return svg(`<g data-d>${L(0, 470, 640, 470)}${crane}${wall}${upper}${scaff}${load}</g>`, '0 0 640 500', 'Zeichnung: Rohbau mit Turmdrehkran und Gerüst');
}

// Section cut for the interactive service finder. Highlights are driven by CSS via svg[data-active].
export function sectionCut() {
  const walls = (y0, y1) => `${R(160, y0, 14, y1 - y0)}${R(466, y0, 14, y1 - y0)}`;
  return `<svg class="cut" id="cut" viewBox="0 0 660 470" role="img" aria-label="Schnittzeichnung eines Hauses: Fundament, Rohbau, Dach, Anbau und Sanierung" fill="none" stroke="currentColor" stroke-width="2" data-active="neubau">
  <g class="soil">${hatch(0, 340, 660, 130, 18)}</g>
  <path d="M0 240H660"/>
  <g data-g="beton">${R(130, 350, 380, 18)}${R(150, 368, 40, 16)}${R(450, 368, 40, 16)}${[150, 170, 190, 210, 230, 250, 270, 290, 310, 330, 350, 370, 390, 410, 430, 450, 470, 490].map((x) => `<circle cx="${x}" cy="359" r="3"/>`).join('')}</g>
  <g data-g="rohbau">${walls(240, 350)}${walls(150, 240)}${walls(70, 138)}${R(150, 138, 340, 12)}${R(150, 228, 340, 12)}${R(150, 62, 340, 8)}${R(260, 240, 12, 110)}${L(174, 150, 466, 150, 'th')}${L(176, 316, 262, 240, 'th')}</g>
  <g data-g="neubau"><path d="M130 70L320 -4L510 70"/>${R(300, 160, 40, 70)}${R(204, 168, 36, 34)}${R(400, 168, 36, 34)}${R(204, 84, 36, 34)}${R(400, 84, 36, 34)}</g>
  <g data-g="anbau" class="ext">${R(490, 150, 130, 90)}<path d="M484 150L555 108L626 150"/>${R(520, 176, 36, 34)}</g>
  <g data-g="sanierung">${[110, 160, 200].map((y) => L(100, y + 30, 130, y + 30)).join('')}${L(100, 80, 100, 240)}${L(120, 80, 120, 240)}${L(100, 140, 120, 120)}${L(100, 200, 120, 180)}<g class="th">${hatch(160, 150, 14, 90, 8)}</g></g>
  <text x="14" y="232" class="lbl">GOK</text>
  <text x="14" y="404" class="lbl">UK Bodenplatte</text>
</svg>`;
}

export const LOGO = `<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true" focusable="false"><rect width="40" height="40" fill="#12161A"/><path d="M6 31h28M6 31V19h10v-6h10v6h8v12" fill="none" stroke="#D8D4CB" stroke-width="2"/><path d="M6 25q5-4 9 0t9 0t10 0" fill="none" stroke="#F0B323" stroke-width="2.4"/></svg>`;
