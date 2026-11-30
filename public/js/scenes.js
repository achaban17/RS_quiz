// Анімовані сцени з маскотом Бріком для питань (векторні «гіфки»).
// Scenes.svg(id) → <svg>, Scenes.list → [{id, title}], Scenes.pick(seed) → id
(function (global) {
  const B = '#0A44DC', BD = '#062E9C', OUT = '#9DB4FF', W = '#fff';
  const BG = {
    sky: ['#E3F2FF', '#BFE0FF'], mint: ['#DFFBF1', '#B5F0DA'], lav: ['#EEE8FF', '#D6CCFF'], peach: ['#FFF0E3', '#FFD9BE'],
    sun: ['#FFF8D6', '#FFE89A'], pink: ['#FFE9F3', '#FFCDE3'], night: ['#1E1B4B', '#3B3496'], space: ['#0B1640', '#1E2A78'],
    lab: ['#E6FAFF', '#BCEBF7'], grass: ['#E9FBE3', '#C4EFB4'], snow: ['#EEF6FF', '#D7E8FA'], sunset: ['#FFE3D6', '#FFC3D9'],
  };

  // ── Маскот ──
  function eyes(t) {
    const L = [92, 126], R = [148, 124];
    const both = f => f(L[0], L[1]) + f(R[0], R[1]);
    switch (t) {
      case 'happy': return both((x, y) => `<path d="M${x - 9} ${y + 3} Q${x} ${y - 9} ${x + 9} ${y + 3}" stroke="${W}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`);
      case 'closed': return both((x, y) => `<path d="M${x - 9} ${y} Q${x} ${y + 6} ${x + 9} ${y}" stroke="${W}" stroke-width="4" fill="none" stroke-linecap="round"/>`);
      case 'tired': return both((x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="${W}"/><circle cx="${x}" cy="${y + 3}" r="3.5" fill="${B}"/><path d="M${x - 10} ${y - 1} H${x + 10} V${y - 11} H${x - 10}Z" fill="${B}"/><line x1="${x - 10}" y1="${y - 1}" x2="${x + 10}" y2="${y - 1}" stroke="${W}" stroke-width="2.5" stroke-linecap="round"/>`);
      case 'wide': return both((x, y) => `<circle cx="${x}" cy="${y}" r="12" fill="${W}"/><circle cx="${x}" cy="${y}" r="3.5" fill="${B}"/>`);
      case 'star': return both((x, y) => star(x, y, 11, '#FFD23F'));
      case 'swirl': return both((x, y) => `<g class="a-spin"><path d="M${x} ${y} m-2 0 a2 2 0 1 1 4 0 a4 4 0 1 1 -8 0 a6 6 0 1 1 12 0 a8 8 0 1 1 -16 0" stroke="${W}" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`);
      case 'up': return both((x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="${W}"/><circle cx="${x + 1}" cy="${y - 4}" r="3.6" fill="${B}"/>`);
      case 'side': return both((x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="${W}"/><circle cx="${x + 4}" cy="${y + 1}" r="3.6" fill="${B}"/>`);
      case 'down': return both((x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="${W}"/><circle cx="${x + 1}" cy="${y + 4}" r="3.6" fill="${B}"/>`);
      case 'love': return both((x, y) => heart(x, y, 1.05, '#FF5A8A'));
      case 'focus': return both((x, y) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="5" fill="${W}"/><circle cx="${x + 2}" cy="${y}" r="3" fill="${B}"/>`);
      case 'cool': return `<path d="M74 116 H166 V124 Q166 140 148 140 Q130 140 126 128 H114 Q110 140 92 140 Q74 140 74 124Z" fill="#111827"/><path d="M82 122 l8 0" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`;
      default: return `<g class="a-blink">${both((x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="${W}"/><circle cx="${x + 2}" cy="${y + 1}" r="3.6" fill="${B}"/>`)}</g>`;
    }
  }
  function mouth(t) {
    const s = `stroke="${W}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
    switch (t) {
      case 'grin': return `<path d="M108 140 Q120 141 132 140 Q131 154 120 154 Q109 154 108 140Z" fill="${W}"/><path d="M113 149 Q120 145 127 149 Q124 153 120 153 Q116 153 113 149Z" fill="#FF7EA8"/>`;
      case 'o': return `<ellipse cx="120" cy="147" rx="5" ry="6.5" fill="${W}"/>`;
      case 'yawn': return `<ellipse cx="120" cy="148" rx="8" ry="10" fill="${W}"/><ellipse cx="120" cy="152" rx="5" ry="4" fill="#FF7EA8"/>`;
      case 'flat': return `<path d="M112 145 H128" ${s}/>`;
      case 'wavy': return `<path d="M108 146 q3 -4 6 0 t6 0 t6 0 t6 0" ${s}/>`;
      case 'tongue': return `<path d="M110 142 Q120 151 130 142" ${s}/><path d="M121 147 q0 8 5 8 q5 0 4 -9" fill="#FF7EA8"/>`;
      case 'smirk': return `<path d="M110 146 Q122 148 130 140" ${s}/>`;
      case 'sad': return `<path d="M111 150 Q120 142 129 150" ${s}/>`;
      case 'chew': return `<g class="a-chew"><ellipse cx="120" cy="146" rx="7" ry="4" fill="${W}"/></g>`;
      default: return `<path d="M111 141 Q120 150 129 141" ${s}/>`;
    }
  }
  const arm = (d, hx, hy, cls = '') => `<g class="${cls}"><path d="${d}" stroke="${OUT}" stroke-width="19" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${W}" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="12" fill="${W}" stroke="${OUT}" stroke-width="4"/></g>`;
  const ARMS = {
    down: [arm('M42 140 Q22 156 24 180', 24, 184), arm('M178 140 Q198 156 196 180', 196, 184)],
    wave: [arm('M42 140 Q22 156 24 180', 24, 184), arm('M176 120 Q200 100 198 70', 198, 66, 'a-wave')],
    cheer: [arm('M44 120 Q20 100 22 70', 22, 66, 'a-cheerL'), arm('M176 120 Q200 100 198 70', 198, 66, 'a-cheerR')],
    type: [null, null, arm('M44 134 Q16 190 78 204', 82, 204, 'a-tapL'), arm('M176 134 Q204 190 142 204', 138, 204, 'a-tapR')],
    chin: [arm('M42 140 Q22 156 24 180', 24, 184), null, null, arm('M178 136 Q206 190 146 164', 142, 162)],
    hold: [null, null, arm('M44 132 Q22 176 80 176', 84, 176), arm('M176 132 Q198 176 140 176', 136, 176)],
    head: [arm('M44 118 Q14 70 64 40', 66, 38), arm('M176 118 Q206 70 156 40', 154, 38)],
    point: [arm('M42 140 Q22 156 24 180', 24, 184), arm('M178 128 Q206 120 228 118', 232, 118)],
    shrug: [arm('M44 130 Q16 130 14 106', 14, 102), arm('M176 130 Q204 130 206 106', 206, 102)],
    holdR: [arm('M42 140 Q22 156 24 180', 24, 184), null, null, arm('M176 132 Q206 160 188 176', 186, 178)],
    up1: [arm('M42 140 Q22 156 24 180', 24, 184), arm('M176 120 Q196 90 194 54', 194, 50)],
  };
  function legs(t) {
    if (t === 'run') return `<g class="a-legA"><rect x="70" y="190" width="28" height="36" rx="11" fill="#C9D6FF"/><ellipse cx="80" cy="226" rx="20" ry="9" fill="#1F2937"/></g><g class="a-legB"><rect x="122" y="190" width="28" height="36" rx="11" fill="#C9D6FF"/><ellipse cx="140" cy="226" rx="20" ry="9" fill="#1F2937"/></g>`;
    if (t === 'sit') return `<rect x="70" y="186" width="60" height="26" rx="12" fill="#C9D6FF"/><rect x="120" y="186" width="60" height="26" rx="12" fill="#C9D6FF"/><ellipse cx="130" cy="204" rx="12" ry="14" fill="#1F2937"/><ellipse cx="182" cy="204" rx="12" ry="14" fill="#1F2937"/>`;
    if (t === 'none') return '';
    return `<rect x="70" y="190" width="28" height="36" rx="11" fill="#C9D6FF"/><rect x="122" y="190" width="28" height="36" rx="11" fill="#C9D6FF"/><ellipse cx="80" cy="226" rx="20" ry="9" fill="#1F2937"/><ellipse cx="140" cy="226" rx="20" ry="9" fill="#1F2937"/>`;
  }
  // x,y — точка між ногами; s — масштаб (1 = 240 px заввишки)
  function bot(o = {}) {
    const s = o.s || 0.55, x = o.x ?? 160, y = o.y ?? 222;
    const a = ARMS[o.arms || 'down'];
    const back = (a[0] || '') + (a[1] || ''), front = (a[2] || '') + (a[3] || '');
    const hat = o.hat || '';
    return `<g transform="translate(${(x - 110 * s).toFixed(1)} ${(y - 230 * s).toFixed(1)}) scale(${s})"><g class="${o.anim || 'a-bob'}">
      ${o.shadow === false ? '' : '<ellipse cx="110" cy="230" rx="66" ry="7" fill="rgba(0,0,0,.14)"/>'}
      ${legs(o.legs)}${back}
      <rect x="56" y="26" width="42" height="28" rx="6" fill="${W}" stroke="${OUT}" stroke-width="3"/><rect x="122" y="26" width="42" height="28" rx="6" fill="${W}" stroke="${OUT}" stroke-width="3"/>
      <rect x="34" y="46" width="152" height="150" rx="16" fill="${W}" stroke="${OUT}" stroke-width="3"/>
      <path d="M56 128 C50 104 92 96 130 94 C168 92 180 112 172 138 C164 164 122 172 92 168 C66 164 59 150 56 128 Z" fill="${B}"/>
      ${eyes(o.eyes)}${mouth(o.mouth)}
      <circle cx="74" cy="146" r="6" fill="#FF7EA8" opacity="${o.blush ? .9 : .55}"/><circle cx="166" cy="142" r="6" fill="#FF7EA8" opacity="${o.blush ? .9 : .55}"/>
      ${o.sweat ? `<path class="a-drip" d="M178 70 q8 12 0 16 q-8 -4 0 -16z" fill="#7DD3FC"/>` : ''}
      ${o.tear ? `<path class="a-drip" d="M96 140 q6 10 0 13 q-6 -3 0 -13z" fill="#7DD3FC"/>` : ''}
      ${hat}${front}${o.inner || ''}
    </g></g>`;
  }

  // ── Дрібні елементи ──
  function star(cx, cy, r, fill, cls = '') {
    const p = []; for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * .45 : r; const a = Math.PI / 5 * i - Math.PI / 2; p.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1)); }
    return `<polygon class="${cls}" points="${p.join(' ')}" fill="${fill}"/>`;
  }
  function heart(cx, cy, s, fill, cls = '') {
    return `<path class="${cls}" d="M${cx} ${cy + 7 * s} C ${cx - 13 * s} ${cy - 2 * s}, ${cx - 8 * s} ${cy - 11 * s}, ${cx} ${cy - 4 * s} C ${cx + 8 * s} ${cy - 11 * s}, ${cx + 13 * s} ${cy - 2 * s}, ${cx} ${cy + 7 * s} Z" fill="${fill}"/>`;
  }
  const g = (cls, inner, tr = '') => `<g${tr ? ` transform="${tr}"` : ''}><g class="${cls}">${inner}</g></g>`;
  const txt = (x, y, t, size = 16, fill = B, cls = '', extra = '') => `<text class="${cls}" x="${x}" y="${y}" font-family="Montserrat, Arial, sans-serif" font-weight="800" font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${t}</text>`;
  const sparkles = (pts, fill = '#FFD23F') => pts.map(([x, y, r], i) => g('a-twinkle', star(x, y, r, fill), '') .replace('class="a-twinkle"', `class="a-twinkle" style="animation-delay:${(i * 0.37).toFixed(2)}s"`)).join('');
  const floatUp = (items) => items.map(([x, y, inner], i) => `<g transform="translate(${x} ${y})"><g class="a-float" style="animation-delay:${(i * 0.6).toFixed(1)}s">${inner}</g></g>`).join('');
  const laptop = (x, y, screen = '') => `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="96" height="60" rx="7" fill="#1F2937"/><rect x="6" y="6" width="84" height="48" rx="3" fill="#0B1640"/><g clip-path="inset(0)">${screen}</g><rect x="-12" y="58" width="120" height="9" rx="4.5" fill="#374151"/><circle cx="48" cy="3.5" r="1.5" fill="#6B7280"/></g>`;
  const codeLines = (clr = ['#7CF5FF', '#FFD23F', '#FF7EC7', '#9DF59D']) => `<svg x="6" y="6" width="84" height="48" overflow="hidden"><g class="a-scroll">${Array.from({ length: 12 }, (_, i) => `<rect x="${6 + (i % 3) * 8}" y="${4 + i * 8}" width="${22 + ((i * 37) % 40)}" height="4" rx="2" fill="${clr[i % clr.length]}"/>`).join('')}</g></svg>`;
  const desk = (y = 196, c = '#C68A54') => `<rect x="20" y="${y}" width="280" height="12" rx="5" fill="${c}"/><rect x="40" y="${y + 10}" width="10" height="34" fill="${c}" opacity=".85"/><rect x="270" y="${y + 10}" width="10" height="34" fill="${c}" opacity=".85"/>`;
  const ground = (c = 'rgba(10,68,220,.12)') => `<ellipse cx="160" cy="226" rx="150" ry="14" fill="${c}"/>`;
  const bulb = (x, y, on = true, cls = 'a-pop') => `<g transform="translate(${x} ${y})"><g class="${cls}">${on ? '<circle cx="0" cy="-4" r="26" fill="#FFE066" opacity=".35"/>' : ''}<path d="M0 -22 a16 16 0 0 1 9 29 v6 h-18 v-6 a16 16 0 0 1 9 -29z" fill="${on ? '#FFD23F' : '#E5E7EB'}" stroke="#B45309" stroke-width="2.5"/><rect x="-8" y="13" width="16" height="7" rx="2" fill="#9CA3AF"/>${on ? '<path d="M-24 -26 l-6 -6 M24 -26 l6 -6 M0 -36 v-8 M-30 -4 h-8 M30 -4 h8" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>' : ''}</g></g>`;
  const qmark = (x, y, d = 0, c = B) => `<g transform="translate(${x} ${y})"><g class="a-float" style="animation-delay:${d}s">${txt(0, 0, '?', 30, c)}</g></g>`;
  const zzz = (x, y) => floatUp([[x, y, txt(0, 0, 'z', 18, B)], [x + 10, y - 6, txt(0, 0, 'Z', 24, B)], [x + 20, y - 14, txt(0, 0, 'z', 16, B)]]);
  const gear = (x, y, r, c, cls = 'a-spin') => {
    const pts = []; const n = 8;
    for (let i = 0; i < n * 2; i++) { const a = Math.PI / n * i; const rr = i % 2 ? r * .78 : r; const a1 = a - Math.PI / n / 2.6, a2 = a + Math.PI / n / 2.6; pts.push(`${(rr * Math.cos(a1)).toFixed(1)},${(rr * Math.sin(a1)).toFixed(1)}`, `${(rr * Math.cos(a2)).toFixed(1)},${(rr * Math.sin(a2)).toFixed(1)}`); }
    return `<g transform="translate(${x} ${y})"><g class="${cls}"><polygon points="${pts.join(' ')}" fill="${c}"/><circle r="${r * .3}" fill="#fff"/></g></g>`;
  };
  const cube = (x, y, s, cls = 'a-spinY', c1 = '#3EC5FF', c2 = '#1E7BFF', c3 = '#0A44DC') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><path d="M0 -20 L18 -10 L0 0 L-18 -10Z" fill="${c1}"/><path d="M-18 -10 L0 0 L0 22 L-18 12Z" fill="${c2}"/><path d="M18 -10 L0 0 L0 22 L18 12Z" fill="${c3}"/></g></g>`;
  const bugSm = (x, y, cls = 'a-crawl') => `<g transform="translate(${x} ${y})"><g class="${cls}"><ellipse cx="0" cy="0" rx="14" ry="10" fill="#7C3AED"/><circle cx="-12" cy="-4" r="7" fill="#7C3AED"/><circle cx="-14" cy="-6" r="2.5" fill="#fff"/><circle cx="-14.5" cy="-6" r="1.2" fill="#111"/><path d="M-6 8 l-4 6 M2 9 l0 7 M8 8 l4 6 M-16 -10 q-4 -8 -10 -8" stroke="#2D1B69" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="4" cy="-3" r="2.5" fill="#FDE047"/></g></g>`;
  const coffee = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-14 -20 h28 v22 a8 8 0 0 1 -8 8 h-12 a8 8 0 0 1 -8 -8z" fill="#FF8A3D"/><path d="M14 -14 a7 7 0 0 1 0 12" stroke="#FF8A3D" stroke-width="4" fill="none"/>${floatUp([[-6, -26, '<path d="M0 0 q-5 -6 0 -12 q5 -6 0 -12" stroke="#9CA3AF" stroke-width="3" fill="none" stroke-linecap="round"/>'], [6, -26, '<path d="M0 0 q-5 -6 0 -12 q5 -6 0 -12" stroke="#9CA3AF" stroke-width="3" fill="none" stroke-linecap="round"/>']])}</g>`;
  const rocketBig = (x, y, s = 1, cls = 'a-shake') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><path d="M0 -70 C26 -50 30 -10 22 20 H-22 C-30 -10 -26 -50 0 -70Z" fill="#fff" stroke="#1F2937" stroke-width="3"/><circle cx="0" cy="-22" r="11" fill="#3EC5FF" stroke="#1F2937" stroke-width="3"/><path d="M-22 0 L-38 26 L-20 20Z M22 0 L38 26 L20 20Z" fill="#FF5A5F"/><path d="M0 -70 C12 -60 18 -50 20 -44 H-20 C-18 -50 -12 -60 0 -70Z" fill="#FF5A5F"/><g class="a-flame"><path d="M-14 20 Q0 64 14 20Z" fill="#FFB020"/><path d="M-7 20 Q0 44 7 20Z" fill="#FFF3B0"/></g></g></g>`;
  const cloud = (x, y, s = 1, c = '#fff', cls = 'a-drift') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><path d="M-30 10 a14 14 0 0 1 4 -27 a20 20 0 0 1 38 -4 a14 14 0 0 1 18 31z" fill="${c}"/></g></g>`;
  const note = (x, y, d) => `<g transform="translate(${x} ${y})"><g class="a-float" style="animation-delay:${d}s"><path d="M0 0 v-22 l14 -4 v20" stroke="${B}" stroke-width="3.5" fill="none"/><ellipse cx="-4" cy="2" rx="6" ry="4.5" fill="${B}"/><ellipse cx="10" cy="-2" rx="6" ry="4.5" fill="${B}"/></g></g>`;
  const brickT = (x, y, c, cls = '') => `<g transform="translate(${x} ${y})"><g class="${cls}"><rect x="6" y="-6" width="12" height="7" rx="2" fill="${c}"/><rect x="30" y="-6" width="12" height="7" rx="2" fill="${c}"/><rect x="0" y="0" width="48" height="24" rx="4" fill="${c}"/><rect x="4" y="4" width="16" height="3.5" rx="1.75" fill="#fff" opacity=".35"/></g></g>`;
  const confetti = () => Array.from({ length: 16 }, (_, i) => `<rect class="a-confetti" style="animation-delay:${(i * 0.19).toFixed(2)}s" x="${20 + (i * 53) % 280}" y="-10" width="7" height="11" rx="2" fill="${['#FF5A5F', '#FFC93C', '#2ED3A0', '#3EC5FF', '#9B6CFF', '#FF7EC7'][i % 6]}"/>`).join('');
  const speedLines = (x, y) => `<g class="a-lines">${[0, 18, 36].map(o => `<line x1="${x}" y1="${y + o}" x2="${x - 50}" y2="${y + o}" stroke="${B}" stroke-width="4" stroke-linecap="round" opacity=".35"/>`).join('')}</g>`;
  const starsBg = (n = 18) => Array.from({ length: n }, (_, i) => `<circle class="a-twinkle" style="animation-delay:${(i * .23).toFixed(2)}s" cx="${(i * 71) % 320}" cy="${(i * 43) % 150}" r="${1 + (i % 3)}" fill="#fff"/>`).join('');
  const bubble = (x, y, w, h, inner) => `<g transform="translate(${x} ${y})"><g class="a-pop"><rect x="0" y="0" width="${w}" height="${h}" rx="16" fill="#fff" stroke="${OUT}" stroke-width="3"/><circle cx="-8" cy="${h + 8}" r="6" fill="#fff" stroke="${OUT}" stroke-width="3"/><circle cx="-18" cy="${h + 20}" r="3.5" fill="#fff" stroke="${OUT}" stroke-width="2.5"/>${inner}</g></g>`;

  // ── Сцени ──
  const S = [];
  const add = (id, title, bg, body) => S.push({ id, title, bg, body });

  add('newton', 'Яблуко Ньютона', 'grass', () => `${ground()}<path d="M20 120 Q40 40 110 50 Q160 20 200 60 Q250 50 250 110 Q240 140 180 130 Q120 150 70 135 Q20 150 20 120Z" fill="#7BD94A"/><rect x="200" y="110" width="22" height="110" rx="8" fill="#9A6B3F"/>
    ${bot({ x: 150, eyes: 'wide', mouth: 'o', arms: 'head', anim: 'a-ouch' })}
    <g class="a-apple"><circle cx="150" cy="70" r="13" fill="#FF4D5E"/><path d="M150 57 q2 -8 8 -9" stroke="#7A4A1F" stroke-width="3" fill="none"/><ellipse cx="157" cy="55" rx="6" ry="3.5" fill="#22C55E"/></g>
    ${bulb(222, 44, true, 'a-popLate')}`);
  add('coding', 'Пише код', 'lav', () => `${bot({ x: 112, y: 214, eyes: 'focus', mouth: 'smirk', arms: 'type', anim: 'a-sway' })}${desk(200)}${laptop(170, 140, codeLines())}
    ${floatUp([[240, 120, txt(0, 0, '{ }', 18, '#6D4AFF')], [270, 100, txt(0, 0, '&lt;/&gt;', 16, '#6D4AFF')]])}`);
  add('tired', 'Втомився', 'night', () => `${starsBg(10)}<circle cx="270" cy="40" r="18" fill="#FDE68A"/><circle cx="262" cy="34" r="16" fill="#1E1B4B"/>${desk(200, '#7C5A3A')}
    ${bot({ x: 130, y: 214, eyes: 'tired', mouth: 'yawn', arms: 'down', anim: 'a-slump' })}${coffee(236, 196)}${zzz(186, 70)}`);
  add('thinking', 'Думає', 'sky', () => `${ground()}${bot({ x: 120, eyes: 'up', mouth: 'flat', arms: 'chin', anim: 'a-sway' })}
    ${bubble(178, 24, 116, 74, `${gear(36, 38, 18, '#0A44DC')}${gear(70, 34, 12, '#FFB020', 'a-spinR')}${gear(92, 52, 9, '#2ED3A0')}`)}${qmark(40, 70, 0)}${qmark(62, 50, .8, '#9B6CFF')}`);
  add('eureka', 'Еврика!', 'sun', () => `${ground()}${bot({ x: 160, eyes: 'star', mouth: 'grin', arms: 'cheer', anim: 'a-jump' })}${bulb(160, 52, true, 'a-pulse')}${sparkles([[60, 60, 10], [262, 70, 12], [90, 130, 7], [240, 140, 8]])}`);
  add('debug', 'Шукає баг', 'mint', () => `${ground()}${bugSm(240, 210, 'a-crawl')}${bot({ x: 120, eyes: 'focus', mouth: 'smirk', arms: 'point', anim: 'a-lean' })}
    <g class="a-scan"><circle cx="228" cy="186" r="26" fill="rgba(255,255,255,.45)" stroke="#1F2937" stroke-width="6"/><line x1="210" y1="206" x2="196" y2="222" stroke="#1F2937" stroke-width="9" stroke-linecap="round"/></g>`);
  add('rocket', 'Політ на ракеті', 'space', () => `${starsBg(22)}<g class="a-rise">${rocketBig(160, 150, 1.05)}${bot({ x: 160, y: 120, s: .32, eyes: 'happy', mouth: 'grin', arms: 'cheer', anim: '', shadow: false })}</g>${cloud(60, 220, 1.4, '#E5E7EB', 'a-puff')}${cloud(250, 225, 1.2, '#E5E7EB', 'a-puff')}`);
  add('modeling', '3D-моделювання', 'lab', () => `${ground()}${bot({ x: 110, eyes: 'focus', mouth: 'tongue', arms: 'point', anim: 'a-sway' })}${cube(240, 120, 2.2, 'a-spinY')}
    <path d="M232 70 l0 -16 M248 70 l8 -12" stroke="#0A44DC" stroke-width="3" stroke-linecap="round" class="a-twinkle"/>${sparkles([[196, 80, 6], [282, 150, 7]], '#3EC5FF')}`);
  add('painting', 'Розфарбовує модель', 'peach', () => `${ground()}${cube(232, 150, 2.4, 'a-colorize')}${bot({ x: 110, eyes: 'happy', mouth: 'smile', arms: 'point', anim: 'a-sway' })}
    <g class="a-brush"><rect x="176" y="112" width="8" height="46" rx="3" fill="#B45309" transform="rotate(40 180 135)"/><path d="M190 104 q10 -6 12 4 l-8 8z" fill="#FF5A5F"/></g>
    ${[0, 1, 2].map(i => `<circle class="a-drop" style="animation-delay:${i * .5}s" cx="${222 + i * 12}" cy="180" r="4" fill="${['#FF5A5F', '#FFC93C', '#2ED3A0'][i]}"/>`).join('')}`);
  add('solder', 'Паяє плату', 'lab', () => `<rect x="150" y="160" width="140" height="56" rx="8" fill="#16A34A"/>${[0, 1, 2, 3].map(i => `<rect x="${166 + i * 30}" y="174" width="16" height="10" rx="2" fill="#1F2937"/>`).join('')}<path d="M160 200 h120 M180 168 v40 M240 168 v40" stroke="#FDE047" stroke-width="2.5" opacity=".7"/>
    ${bot({ x: 96, eyes: 'focus', mouth: 'tongue', arms: 'point', anim: 'a-lean', hat: '<rect x="44" y="96" width="132" height="26" rx="10" fill="#1F2937" opacity=".85"/>' })}
    <rect x="200" y="120" width="8" height="48" rx="3" fill="#6B7280" transform="rotate(-25 204 144)"/>${sparkles([[218, 176, 6], [230, 168, 4], [210, 162, 5]], '#FFB020')}`);
  add('build', 'Збирає робота', 'sun', () => `${ground()}${bot({ x: 100, eyes: 'focus', mouth: 'smile', arms: 'point', anim: 'a-sway' })}
    <g transform="translate(236 210)"><rect x="-26" y="-60" width="52" height="46" rx="10" fill="#B8C2D6"/><rect x="-18" y="-50" width="36" height="22" rx="5" fill="#16203F"/><circle cx="-8" cy="-39" r="4" fill="#7CF5FF"/><circle cx="8" cy="-39" r="4" fill="#7CF5FF"/><rect x="-20" y="-14" width="40" height="14" rx="5" fill="#94A3B8"/><line x1="0" y1="-60" x2="0" y2="-74" stroke="#475569" stroke-width="3"/><circle cx="0" cy="-76" r="4" fill="#FF5A5F" class="a-twinkle"/></g>
    <g class="a-wrench"><rect x="190" y="120" width="10" height="44" rx="4" fill="#94A3B8" stroke="#475569" stroke-width="2"/><path d="M186 122 q0 -14 9 -16 v9 h4 v-9 q9 2 9 16 q-4 7 -11 6 q-7 1 -11 -6z" fill="#94A3B8" stroke="#475569" stroke-width="2"/></g>`);
  add('juggle', 'Жонглює шестернями', 'pink', () => `${ground()}${bot({ x: 160, eyes: 'up', mouth: 'grin', arms: 'cheer', anim: 'a-bob' })}
    <g class="a-orbit">${gear(110, 60, 15, '#0A44DC', 'a-spin')}${gear(210, 60, 13, '#FFB020', 'a-spinR')}${gear(160, 26, 11, '#2ED3A0', 'a-spin')}</g>`);
  add('reading', 'Читає книжку', 'peach', () => `${ground()}${bot({ x: 140, eyes: 'down', mouth: 'smile', arms: 'hold', anim: 'a-sway', inner: `<g transform="translate(70 150)"><path d="M0 0 h40 v50 h-40z" fill="#FF5A5F"/><path d="M40 0 h40 v50 h-40z" fill="#E11D48"/><path class="a-page" d="M40 4 h34 v42 h-34z" fill="#fff"/></g>` })}${floatUp([[236, 90, txt(0, 0, 'A', 22, '#E11D48')], [256, 70, txt(0, 0, 'B', 18, '#0A44DC')], [228, 50, txt(0, 0, 'C', 16, '#16A34A')]])}`);
  add('sleep', 'Спить на парті', 'night', () => `${starsBg(14)}${desk(186, '#7C5A3A')}${bot({ x: 150, y: 210, eyes: 'closed', mouth: 'o', arms: 'down', anim: 'a-breath' })}${zzz(210, 80)}<g transform="translate(60 176)"><rect width="50" height="12" rx="3" fill="#3EC5FF"/><rect y="-10" width="44" height="10" rx="3" fill="#FFC93C"/></g>`);
  add('party', 'Святкує', 'sunset', () => `${confetti()}${ground()}${bot({ x: 160, eyes: 'happy', mouth: 'grin', arms: 'cheer', anim: 'a-jump', hat: '<polygon points="96,40 120,-14 144,40" fill="#9B6CFF"/><circle cx="120" cy="-16" r="8" fill="#FFC93C"/><path d="M104 22 h32" stroke="#FFC93C" stroke-width="5"/>' })}`);
  add('run', 'Біжить на урок', 'sky', () => `${ground()}<g class="a-ground-move">${[0, 1, 2, 3, 4].map(i => `<rect x="${i * 80}" y="232" width="40" height="5" rx="2.5" fill="rgba(10,68,220,.25)"/>`).join('')}</g>${speedLines(100, 140)}${bot({ x: 170, eyes: 'focus', mouth: 'grin', arms: 'cheer', legs: 'run', anim: 'a-runbob' })}`);
  add('music', 'Слухає музику', 'pink', () => `${ground()}${bot({ x: 160, eyes: 'closed', mouth: 'smile', arms: 'down', anim: 'a-groove', hat: '<path d="M38 110 Q38 22 120 22 Q202 22 202 110" stroke="#1F2937" stroke-width="12" fill="none"/><rect x="22" y="92" width="26" height="46" rx="11" fill="#FF5A5F"/><rect x="192" y="92" width="26" height="46" rx="11" fill="#FF5A5F"/>' })}${note(60, 90, 0)}${note(252, 70, .7)}${note(240, 140, 1.4)}`);
  add('vr', 'У VR-окулярах', 'lav', () => `${cube(60, 70, 1.2, 'a-float2')}${cube(260, 60, 1, 'a-float2')}${cube(250, 160, .8, 'a-float2')}${ground()}
    ${bot({ x: 150, eyes: 'happy', mouth: 'o', arms: 'shrug', anim: 'a-sway', inner: '<rect x="62" y="104" width="116" height="40" rx="18" fill="#6D4AFF" stroke="#2D1B69" stroke-width="4"/><rect x="74" y="112" width="92" height="8" rx="4" fill="#fff" opacity=".5"/>' })}`);
  add('jetpack', 'Летить із джетпаком', 'sky', () => `${cloud(60, 60, 1.1)}${cloud(260, 40, .8)}<g class="a-hover">${bot({ x: 160, y: 190, eyes: 'happy', mouth: 'grin', arms: 'cheer', anim: '', shadow: false, inner: '<rect x="-4" y="110" width="30" height="70" rx="10" fill="#94A3B8"/><rect x="194" y="110" width="30" height="70" rx="10" fill="#94A3B8"/><g class="a-flame"><path d="M2 180 Q11 230 20 180z" fill="#FFB020"/><path d="M200 180 Q209 230 218 180z" fill="#FFB020"/></g>' })}</g>`);
  add('fishing', 'Ловить багів', 'mint', () => `<rect x="0" y="180" width="320" height="60" fill="#7DD3FC"/><path d="M0 182 q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#fff" stroke-width="3" fill="none" class="a-wave2"/>
    ${bot({ x: 90, y: 190, eyes: 'focus', mouth: 'smile', arms: 'up1', anim: 'a-sway', legs: 'sit' })}<path d="M196 82 Q260 40 280 70" stroke="#7A4A1F" stroke-width="5" fill="none"/><line x1="280" y1="70" x2="280" y2="150" stroke="#475569" stroke-width="1.5" class="a-bobline"/>${bugSm(280, 160, 'a-dangle')}`);
  add('panic', 'Дедлайн!', 'peach', () => `${desk(200)}${laptop(180, 140, '<rect x="6" y="6" width="84" height="48" fill="#DC2626" class="a-flash"/>' + txt(48, 38, 'ERROR', 14, '#fff'))}${bot({ x: 110, y: 214, eyes: 'wide', mouth: 'wavy', arms: 'type', anim: 'a-shake', sweat: true })}${floatUp([[150, 120, '<circle r="8" fill="#D1D5DB"/>'], [170, 110, '<circle r="11" fill="#E5E7EB"/>']])}`);
  add('idea-flicker', 'Майже придумав', 'night', () => `${starsBg(8)}${ground('rgba(255,255,255,.08)')}${bot({ x: 150, eyes: 'up', mouth: 'flat', arms: 'chin', anim: 'a-sway' })}${bulb(150, 44, true, 'a-flicker')}`);
  add('tower', 'Будує вежу', 'sun', () => `${ground()}<g class="a-wobble">${brickT(206, 206, '#2F6BFF')}${brickT(210, 180, '#FFB020')}${brickT(204, 154, '#18B95C')}${brickT(208, 128, '#FF4D5E')}</g>${brickT(208, 40, '#9B6CFF', 'a-dropBrick')}${bot({ x: 110, eyes: 'up', mouth: 'o', arms: 'shrug', anim: 'a-sway' })}`);
  add('drone', 'Керує дроном', 'sky', () => `${cloud(260, 60, .9)}${ground()}<g class="a-hover2"><g transform="translate(230 70)"><rect x="-26" y="-6" width="52" height="16" rx="7" fill="#1F2937"/><circle cx="0" cy="2" r="4" fill="#7CF5FF"/><line x1="-36" y1="-10" x2="-16" y2="-10" stroke="#475569" stroke-width="4" class="a-prop"/><line x1="16" y1="-10" x2="36" y2="-10" stroke="#475569" stroke-width="4" class="a-prop"/></g></g>
    ${bot({ x: 110, eyes: 'up', mouth: 'grin', arms: 'hold', anim: 'a-sway', inner: '<rect x="80" y="156" width="60" height="34" rx="10" fill="#374151"/><circle cx="96" cy="172" r="6" fill="#FF5A5F"/><circle cx="124" cy="172" r="6" fill="#2ED3A0"/>' })}`);
  add('telescope', 'Дивиться на зорі', 'space', () => `${starsBg(26)}<circle cx="270" cy="50" r="22" fill="#FDBA74"/><path d="M246 58 q24 -10 48 -4" stroke="#FB923C" stroke-width="3" fill="none"/>${ground('rgba(255,255,255,.08)')}
    <g transform="rotate(-28 210 160)"><rect x="170" y="148" width="90" height="22" rx="8" fill="#E5E7EB"/><rect x="250" y="144" width="20" height="30" rx="5" fill="#94A3B8"/></g><path d="M200 172 l-20 50 M210 172 l20 50" stroke="#94A3B8" stroke-width="5"/>
    ${bot({ x: 120, eyes: 'side', mouth: 'o', arms: 'point', anim: 'a-sway' })}`);
  add('skate', 'Катається на скейті', 'pink', () => `${ground()}<g class="a-slide">${bot({ x: 160, y: 206, eyes: 'cool', mouth: 'smirk', arms: 'shrug', anim: 'a-bob' })}<rect x="112" y="208" width="96" height="9" rx="4.5" fill="#FF5A5F"/><circle cx="128" cy="222" r="7" fill="#1F2937"/><circle cx="192" cy="222" r="7" fill="#1F2937"/></g>`);
  add('dizzy', 'Запаморочилось', 'lav', () => `${ground()}${bot({ x: 160, eyes: 'swirl', mouth: 'wavy', arms: 'down', anim: 'a-dizzy' })}<g class="a-orbit">${star(120, 66, 9, '#FFD23F')}${star(200, 66, 9, '#FFD23F')}${star(160, 46, 7, '#FFD23F')}</g>`);
  add('surprise', 'Ого!', 'sun', () => `${ground()}${bot({ x: 150, eyes: 'wide', mouth: 'o', arms: 'shrug', anim: 'a-jump' })}${g('a-pop', `<rect x="232" y="40" width="18" height="56" rx="9" fill="#FF4D5E"/><circle cx="241" cy="112" r="10" fill="#FF4D5E"/>`)}`);
  add('pizza', 'Перерва на піцу', 'peach', () => `${ground()}${bot({ x: 150, eyes: 'happy', mouth: 'chew', arms: 'holdR', anim: 'a-bob', inner: '<g transform="translate(168 150) rotate(-20)"><path d="M0 0 L40 -14 Q44 0 40 14Z" fill="#FDBA74"/><path d="M4 0 L36 -10 Q38 0 36 10Z" fill="#FDE047"/><circle cx="20" cy="-2" r="4" fill="#DC2626"/><circle cx="30" cy="4" r="3" fill="#DC2626"/></g>' })}${heart(250, 80, 1.2, '#FF5A8A', 'a-pop')}`);
  add('charge', 'Заряджається', 'mint', () => `${ground()}${bot({ x: 120, eyes: 'closed', mouth: 'smile', arms: 'down', anim: 'a-breath' })}<path d="M190 200 Q220 230 250 200" stroke="#1F2937" stroke-width="5" fill="none"/>
    <g transform="translate(250 120)"><rect x="-20" y="-40" width="40" height="76" rx="8" fill="#fff" stroke="#1F2937" stroke-width="4"/><rect x="-8" y="-48" width="16" height="8" rx="2" fill="#1F2937"/><rect class="a-charge" x="-14" y="-34" width="28" height="64" rx="4" fill="#22C55E"/><path d="M4 -24 l-12 22 h10 l-6 20 l14 -24 h-10z" fill="#fff"/></g>`);
  add('magnet', 'Магніт і болти', 'sky', () => `${ground()}${bot({ x: 110, eyes: 'focus', mouth: 'smirk', arms: 'point', anim: 'a-sway', inner: '<g transform="translate(230 118) rotate(90)"><path d="M-18 -18 v18 a18 18 0 0 0 36 0 v-18 h-10 v18 a8 8 0 0 1 -16 0 v-18z" fill="#FF4D5E"/><rect x="-18" y="-24" width="10" height="8" fill="#E5E7EB"/><rect x="8" y="-24" width="10" height="8" fill="#E5E7EB"/></g>' })}
    ${[0, 1, 2].map(i => `<g class="a-pull" style="animation-delay:${i * .4}s"><g transform="translate(${236 + i * 20} ${150 + i * 18})"><polygon points="0,-7 6,-3.5 6,3.5 0,7 -6,3.5 -6,-3.5" fill="#94A3B8"/><circle r="2.5" fill="#fff"/></g></g>`).join('')}`);
  add('puzzle', 'Складає пазл', 'lav', () => `${ground()}${bot({ x: 110, eyes: 'focus', mouth: 'tongue', arms: 'point', anim: 'a-sway' })}
    <g transform="translate(210 120)"><path d="M0 0 h30 q0 -10 8 -10 q8 0 8 10 h30 v30 q10 0 10 8 q0 8 -10 8 v30 h-76z" fill="#3EC5FF"/></g><g class="a-snap"><g transform="translate(210 180)"><path d="M0 0 h76 v34 h-76z" fill="#FFB020"/></g></g>`);
  add('printer', '3D-принтер друкує', 'lab', () => `<g transform="translate(200 90)"><rect x="-50" y="-30" width="100" height="130" rx="10" fill="#E5E7EB" stroke="#475569" stroke-width="3"/><rect x="-40" y="-20" width="80" height="100" fill="#F8FAFC"/><g class="a-nozzle"><rect x="-10" y="-20" width="20" height="16" rx="3" fill="#475569"/><path d="M-4 -4 h8 l-4 8z" fill="#475569"/></g>
    <g class="a-printgrow">${[0, 1, 2, 3, 4].map(i => `<rect x="${-22 + i * 2}" y="${66 - i * 10}" width="${44 - i * 4}" height="10" rx="3" fill="${['#3EC5FF', '#1E7BFF', '#0A44DC', '#1E7BFF', '#3EC5FF'][i]}"/>`).join('')}</g><rect x="-40" y="78" width="80" height="6" fill="#475569"/></g>
    ${bot({ x: 76, eyes: 'wide', mouth: 'grin', arms: 'point', anim: 'a-sway' })}`);
  add('flag', 'Прапор на Марсі', 'space', () => `${starsBg(20)}<ellipse cx="160" cy="250" rx="220" ry="60" fill="#E2552C"/><circle cx="90" cy="226" r="8" fill="#C2410C"/><circle cx="250" cy="232" r="11" fill="#C2410C"/>
    ${bot({ x: 130, y: 214, eyes: 'happy', mouth: 'grin', arms: 'point', anim: 'a-bob', hat: '<circle cx="110" cy="110" r="96" fill="rgba(186,230,253,.35)" stroke="#BAE6FD" stroke-width="4"/>' })}<line x1="232" y1="214" x2="232" y2="110" stroke="#E5E7EB" stroke-width="5"/><g class="a-flagwave"><path d="M234 112 h44 l-8 14 l8 14 h-44z" fill="#FFC93C"/></g>`);
  add('rain', 'Сумна хмаринка', 'snow', () => `${ground()}${cloud(160, 52, 1.6, '#94A3B8', 'a-drift')}${[0, 1, 2, 3, 4].map(i => `<line class="a-rain" style="animation-delay:${i * .25}s" x1="${118 + i * 20}" y1="80" x2="${114 + i * 20}" y2="96" stroke="#3EC5FF" stroke-width="4" stroke-linecap="round"/>`).join('')}${bot({ x: 160, eyes: 'down', mouth: 'sad', arms: 'down', anim: 'a-sway', tear: true })}`);
  add('hello', 'Вітається', 'sky', () => `${ground()}${bot({ x: 130, eyes: 'happy', mouth: 'grin', arms: 'wave', anim: 'a-bob' })}${bubble(206, 40, 100, 50, txt(50, 33, 'Привіт!', 18, B))}`);
  add('hacker', 'Кібер-герой', 'night', () => `${Array.from({ length: 9 }, (_, i) => `<g class="a-matrix" style="animation-delay:${(i * .33).toFixed(2)}s">${txt(20 + i * 36, 0, i % 2 ? '1' : '0', 16, '#22C55E')}${txt(20 + i * 36, 24, i % 3 ? '0' : '1', 16, '#22C55E', '', 'opacity=".6"')}</g>`).join('')}${desk(200, '#334155')}${laptop(174, 140, codeLines(['#22C55E', '#86EFAC']))}${bot({ x: 110, y: 214, eyes: 'cool', mouth: 'smirk', arms: 'type', anim: 'a-sway' })}`);
  add('trophy', 'Переможець', 'sun', () => `${confetti()}${ground()}${bot({ x: 160, eyes: 'happy', mouth: 'grin', arms: 'cheer', anim: 'a-jump', inner: '<g transform="translate(184 4)"><path d="M0 0 h30 v12 q0 20 -15 22 q-15 -2 -15 -22z" fill="#FFC93C" stroke="#C98A0A" stroke-width="3"/><rect x="10" y="34" width="10" height="10" fill="#C98A0A"/><rect x="4" y="42" width="22" height="8" rx="3" fill="#C98A0A"/></g>' })}${sparkles([[60, 50, 10], [270, 130, 9], [80, 150, 7]])}`);
  add('gaming', 'Грає в гру', 'pink', () => `${ground()}<rect x="200" y="70" width="100" height="70" rx="10" fill="#1F2937"/><rect x="208" y="78" width="84" height="54" rx="4" fill="#3EC5FF"/><g class="a-gamejump"><rect x="236" y="104" width="12" height="12" rx="3" fill="#FFC93C"/></g><rect x="208" y="122" width="84" height="10" fill="#22C55E"/>
    ${bot({ x: 110, eyes: 'focus', mouth: 'tongue', arms: 'hold', anim: 'a-sway', inner: '<rect x="78" y="160" width="64" height="30" rx="14" fill="#374151"/><circle cx="96" cy="175" r="5" fill="#FF5A5F"/><circle cx="126" cy="175" r="5" fill="#2ED3A0"/>' })}`);
  add('balloons', 'Летить на кульках', 'sky', () => `${cloud(60, 180, 1.2)}${cloud(270, 200, 1)}<g class="a-hover">${[['#FF5A5F', 120, 30], ['#FFC93C', 160, 14], ['#2ED3A0', 200, 32], ['#9B6CFF', 146, 54]].map(([c, x, y]) => `<line x1="${x}" y1="${y + 22}" x2="160" y2="130" stroke="#64748B" stroke-width="1.5"/><ellipse cx="${x}" cy="${y}" rx="17" ry="21" fill="${c}"/>`).join('')}${bot({ x: 160, y: 236, eyes: 'happy', mouth: 'grin', arms: 'cheer', anim: '', shadow: false })}</g>`);
  add('winter', 'Зимовий день', 'snow', () => `${Array.from({ length: 14 }, (_, i) => `<circle class="a-snow" style="animation-delay:${(i * .31).toFixed(2)}s" cx="${(i * 47) % 320}" cy="-6" r="${2 + i % 3}" fill="#fff"/>`).join('')}<ellipse cx="160" cy="232" rx="170" ry="20" fill="#fff"/>
    ${bot({ x: 160, eyes: 'happy', mouth: 'smile', arms: 'wave', anim: 'a-bob', hat: '<path d="M52 56 Q54 6 110 4 Q166 6 168 56Z" fill="#E11D48"/><rect x="46" y="48" width="128" height="16" rx="8" fill="#fff"/><circle cx="110" cy="2" r="11" fill="#fff"/>', inner: '<path d="M60 186 Q110 202 160 186 L160 198 Q110 214 60 198Z" fill="#2ED3A0"/>' })}`);
  add('camera', 'Робить рендер-фото', 'lav', () => `${ground()}<circle class="a-flashbg" cx="230" cy="110" r="90" fill="#fff"/>${bot({ x: 130, eyes: 'focus', mouth: 'smile', arms: 'hold', anim: 'a-sway', inner: '<rect x="72" y="140" width="76" height="50" rx="10" fill="#1F2937"/><circle cx="110" cy="165" r="15" fill="#3EC5FF" stroke="#fff" stroke-width="4"/><rect x="82" y="134" width="20" height="8" rx="3" fill="#1F2937"/>' })}${cube(240, 150, 1.4, 'a-spinY')}`);
  add('measure', 'Вимірює деталь', 'peach', () => `${ground()}${bot({ x: 104, eyes: 'focus', mouth: 'flat', arms: 'point', anim: 'a-lean' })}<g transform="translate(200 170)"><rect width="100" height="20" rx="3" fill="#FFC93C" stroke="#B45309" stroke-width="2"/>${Array.from({ length: 11 }, (_, i) => `<line x1="${5 + i * 9}" y1="0" x2="${5 + i * 9}" y2="${i % 5 ? 7 : 12}" stroke="#B45309" stroke-width="2"/>`).join('')}</g>${cube(250, 150, 1, '')}${g('a-pop', txt(250, 110, '12 см', 16, B))}`);
  add('hammer', 'Майструє', 'sun', () => `${ground()}<rect x="210" y="196" width="80" height="26" rx="4" fill="#C68A54"/><rect x="246" y="174" width="6" height="24" fill="#6B7280"/>${bot({ x: 120, eyes: 'focus', mouth: 'tongue', arms: 'down', anim: 'a-sway', hat: '<path d="M48 58 Q48 10 110 10 Q172 10 172 58Z" fill="#FFC93C"/><rect x="40" y="50" width="140" height="12" rx="6" fill="#F59E0B"/>' })}
    <g class="a-hammer"><rect x="196" y="110" width="9" height="80" rx="4" fill="#B45309"/><rect x="186" y="100" width="40" height="20" rx="4" fill="#475569"/></g>${sparkles([[250, 168, 6]], '#FFB020')}`);
  add('science', 'Хімічний дослід', 'lab', () => `${ground()}${bot({ x: 110, eyes: 'wide', mouth: 'grin', arms: 'point', anim: 'a-sway' })}<g transform="translate(240 200)"><path d="M-12 -70 h24 v26 l28 50 a10 10 0 0 1 -9 14 h-62 a10 10 0 0 1 -9 -14 l28 -50z" fill="#fff" stroke="#475569" stroke-width="3"/><path d="M-30 -14 h60 l12 20 a6 6 0 0 1 -6 4 h-72 a6 6 0 0 1 -6 -4z" fill="#22C55E"/></g>
    ${floatUp([[230, 160, '<circle r="6" fill="#86EFAC"/>'], [248, 150, '<circle r="4" fill="#86EFAC"/>'], [240, 120, '<circle r="8" fill="#BBF7D0"/>']])}`);
  add('chill', 'Відпочиває', 'sunset', () => `<circle cx="260" cy="60" r="30" fill="#FFC93C"/><rect x="0" y="196" width="320" height="44" fill="#FDE68A"/><path d="M70 200 L200 160 L210 176 L90 214Z" fill="#3EC5FF"/>
    ${bot({ x: 150, y: 196, eyes: 'cool', mouth: 'smile', arms: 'head', anim: 'a-breath' })}${floatUp([[220, 120, '<path d="M0 0 q-5 -6 0 -12" stroke="#fff" stroke-width="3" fill="none"/>']])}`);
  add('calc', 'Рахує', 'mint', () => `${ground()}${bot({ x: 110, eyes: 'focus', mouth: 'flat', arms: 'point', anim: 'a-sway' })}<g transform="translate(240 150)"><rect x="-40" y="-60" width="80" height="110" rx="12" fill="#374151"/><rect x="-30" y="-50" width="60" height="22" rx="4" fill="#A7F3D0"/>${txt(0, -33, '2+2', 14, '#065F46')}${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${-28 + c * 20}" y="${-18 + r * 20}" width="16" height="16" rx="4" fill="${r === 2 && c === 2 ? '#FFB020' : '#9CA3AF'}"/>`).join('')).join('')}</g>${floatUp([[180, 70, txt(0, 0, '4', 22, B)], [200, 50, txt(0, 0, '+', 20, '#16A34A')]])}`);
  add('zen', 'Медитує', 'lav', () => `<circle cx="160" cy="110" r="80" fill="#fff" opacity=".35" class="a-pulse"/>${g('a-hover', bot({ x: 160, y: 206, eyes: 'closed', mouth: 'smile', arms: 'shrug', legs: 'sit', anim: 'a-breath', shadow: false }))}${sparkles([[70, 70, 7], [250, 60, 8], [262, 160, 6]], '#fff')}`);
  add('portal', 'Крізь портал', 'night', () => `${starsBg(12)}<g transform="translate(230 140)"><g class="a-spin"><ellipse rx="46" ry="70" fill="none" stroke="#9B6CFF" stroke-width="10" stroke-dasharray="20 12"/></g><ellipse rx="34" ry="58" fill="#3EC5FF" opacity=".55" class="a-pulse"/></g>${g('a-toPortal', bot({ x: 110, eyes: 'wide', mouth: 'grin', arms: 'cheer', legs: 'run', anim: 'a-runbob' }))}`);
  add('loading', 'Завантаження…', 'sky', () => `${ground()}${bot({ x: 160, y: 200, eyes: 'down', mouth: 'flat', arms: 'down', anim: 'a-breath' })}<rect x="60" y="34" width="200" height="22" rx="11" fill="#fff" stroke="${OUT}" stroke-width="3"/><rect class="a-load" x="64" y="38" width="192" height="14" rx="7" fill="${B}"/>${txt(160, 80, 'завантаження…', 14, B)}`);
  add('teacher', 'Пояснює біля дошки', 'grass', () => `<rect x="170" y="40" width="140" height="100" rx="8" fill="#14532D" stroke="#B45309" stroke-width="6"/>${txt(240, 82, 'E=mc²', 22, '#fff', 'a-chalk')}<path d="M190 110 h40 M190 122 h70" stroke="#fff" stroke-width="3" opacity=".7"/>${ground()}${bot({ x: 110, eyes: 'happy', mouth: 'grin', arms: 'point', anim: 'a-bob' })}`);
  add('wifi', 'Шукає Wi-Fi', 'sky', () => `${ground()}${bot({ x: 140, eyes: 'up', mouth: 'wavy', arms: 'up1', anim: 'a-sway', hat: '<line x1="110" y1="26" x2="110" y2="-6" stroke="#475569" stroke-width="5"/><circle cx="110" cy="-8" r="7" fill="#FF5A5F"/>' })}<g transform="translate(240 70)">${[0, 1, 2].map(i => `<path class="a-wifi" style="animation-delay:${i * .35}s" d="M${-12 - i * 12} ${-i * 10} a${16 + i * 16} ${16 + i * 16} 0 0 1 ${24 + i * 24} 0" stroke="${B}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}<circle cx="0" cy="12" r="5" fill="${B}"/></g>`);
  add('love-code', 'Любить програмування', 'pink', () => `${ground()}${bot({ x: 140, eyes: 'love', mouth: 'grin', arms: 'hold', anim: 'a-bob', blush: true, inner: '<rect x="72" y="146" width="76" height="46" rx="6" fill="#1F2937"/>' + `<text x="110" y="176" text-anchor="middle" font-family="monospace" font-weight="800" font-size="18" fill="#7CF5FF">&lt;/&gt;</text>` })}${floatUp([[240, 120, heart(0, 0, 1.2, '#FF5A8A')], [260, 80, heart(0, 0, .9, '#FF7EC7')], [220, 60, heart(0, 0, .7, '#FF5A8A')]])}`);
  add('robot-arm', 'Роборука', 'lab', () => `${ground()}<g transform="translate(240 220)"><rect x="-30" y="-14" width="60" height="14" rx="4" fill="#475569"/><g class="a-armswing"><rect x="-8" y="-90" width="16" height="78" rx="6" fill="#FFB020"/><circle cx="0" cy="-90" r="10" fill="#475569"/><g transform="translate(0 -90)"><g class="a-armswing2"><rect x="-6" y="-56" width="12" height="56" rx="5" fill="#FFB020"/><path d="M-12 -60 l-6 -12 M12 -60 l6 -12" stroke="#475569" stroke-width="5" stroke-linecap="round"/></g></g></g></g>${bot({ x: 100, eyes: 'wide', mouth: 'grin', arms: 'cheer', anim: 'a-bob' })}`);
  add('stretch', 'Зарядка', 'mint', () => `${ground()}${bot({ x: 160, eyes: 'happy', mouth: 'smile', arms: 'cheer', anim: 'a-squat' })}${sparkles([[70, 80, 7], [250, 90, 7]], '#fff')}`);

  // ── Рендер ──
  const byId = Object.fromEntries(S.map(s => [s.id, s]));
  const cache = {};
  let uid = 0;
  function svg(id, opts = {}) {
    const sc = byId[id] || S[0];
    if (!cache[sc.id]) cache[sc.id] = sc.body();
    const [c1, c2] = BG[sc.bg] || BG.sky;
    const gid = 'scg' + (++uid);
    return `<svg class="scene-svg ${opts.cls || ''}" viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${sc.title}">
      <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><clipPath id="${gid}c"><rect width="320" height="240" rx="22"/></clipPath></defs>
      <g clip-path="url(#${gid}c)"><rect width="320" height="240" fill="url(#${gid})"/>${cache[sc.id]}</g></svg>`;
  }
  // стабільний «випадковий» вибір сцени за id питання
  function pick(seed) {
    let h = 2166136261;
    for (const ch of String(seed || Math.random())) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    return S[Math.abs(h) % S.length].id;
  }
  global.Scenes = { svg, pick, list: S.map(s => ({ id: s.id, title: s.title })), bot, has: id => !!byId[id] };
})(window);
