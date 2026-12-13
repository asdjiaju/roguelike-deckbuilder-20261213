// Lanternfall art: every visual is generated SVG — painted gradient scenes,
// bold silhouettes with amber rim-light, card motifs and UI icons. No assets.

const uid = (() => { let n = 0; return () => 'g' + (++n); })();

// ---------- scenes ----------
export function sceneCombat(floor = 1) {
  const g = uid();
  const hue = floor >= 9 ? ['#1a1030', '#3a1c3f', '#120a24'] : floor >= 5 ? ['#0d2438', '#173f4a', '#081826'] : ['#0e2c40', '#175263', '#081826'];
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%">
  <defs>
    <linearGradient id="${g}a" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${hue[0]}"/><stop offset=".55" stop-color="${hue[1]}"/><stop offset="1" stop-color="${hue[2]}"/>
    </linearGradient>
    <radialGradient id="${g}b" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffe9bd" stop-opacity=".95"/><stop offset=".35" stop-color="#ffbe62" stop-opacity=".5"/>
      <stop offset="1" stop-color="#ffbe62" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${g}c" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1d4a5c"/><stop offset="1" stop-color="#06121e"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#${g}a)"/>
  ${[150, 420, 700, 980].map(x => `
  <g opacity=".9">
    <path d="M${x} 470 L${x} 190 Q${x} 96 ${x + 78} 96 Q${x + 156} 96 ${x + 156} 190 L${x + 156} 470 Z" fill="#0a1e30"/>
    <path d="M${x + 14} 470 L${x + 14} 196 Q${x + 14} 112 ${x + 78} 112 Q${x + 142} 112 ${x + 142} 196 L${x + 142} 470 Z" fill="#2b6a7d" opacity=".55"/>
    <path d="M${x + 78} 112 L${x + 78} 470 M${x + 14} 268 L${x + 142} 268" stroke="#0a1e30" stroke-width="9"/>
  </g>`).join('')}
  <circle cx="1058" cy="150" r="52" fill="#f4ead0" opacity=".92"/>
  <circle cx="1058" cy="150" r="120" fill="url(#${g}b)" opacity=".55"/>
  <circle cx="215" cy="330" r="215" fill="url(#${g}b)" opacity=".8"/>
  ${[330, 620, 905].map((x, i) => `
  <g>
    <line x1="${x}" y1="0" x2="${x}" y2="${118 + i * 26}" stroke="#06121e" stroke-width="4"/>
    <circle cx="${x}" cy="${150 + i * 26}" r="58" fill="url(#${g}b)"/>
    <rect x="${x - 13}" y="${128 + i * 26}" width="26" height="38" rx="7" fill="#2a1a08" stroke="#d9a24f" stroke-width="2.5"/>
    <circle cx="${x}" cy="${147 + i * 26}" r="8" fill="#ffd98c"/>
  </g>`).join('')}
  <rect y="470" width="1280" height="250" fill="url(#${g}c)"/>
  <ellipse cx="215" cy="492" rx="230" ry="17" fill="#ffbe62" opacity=".28"/>
  <ellipse cx="920" cy="492" rx="300" ry="15" fill="#9fd4e8" opacity=".16"/>
  ${Array.from({ length: 26 }, (_, i) => {
    const x = (i * 173) % 1280, y = 492 + ((i * 61) % 190), w = 26 + (i % 5) * 13;
    return `<rect x="${x}" y="${y}" width="${w}" height="3.5" rx="2" fill="#bfe6f2" opacity="${0.1 + (i % 4) * 0.07}"/>`;
  }).join('')}
  <path d="M0 470 L1280 470 L1280 486 L0 486 Z" fill="#04101c" opacity=".65"/>
  </svg>`;
}

export function sceneTitle() {
  const g = uid();
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%">
  <defs>
    <linearGradient id="${g}a" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0b2036"/><stop offset=".6" stop-color="#16404f"/><stop offset="1" stop-color="#06121e"/>
    </linearGradient>
    <radialGradient id="${g}b" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffe9bd"/><stop offset=".4" stop-color="#ffbe62" stop-opacity=".55"/>
      <stop offset="1" stop-color="#ffbe62" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#${g}a)"/>
  <circle cx="640" cy="205" r="96" fill="#f4ead0"/>
  <circle cx="640" cy="205" r="230" fill="url(#${g}b)" opacity=".7"/>
  ${Array.from({ length: 70 }, (_, i) => `<circle cx="${(i * 197) % 1280}" cy="${(i * 89) % 330}" r="${1 + (i % 3) * 0.7}" fill="#d8ecf4" opacity="${0.35 + (i % 5) * 0.12}"/>`).join('')}
  <path d="M520 720 L560 300 L600 210 L640 150 L680 210 L720 300 L760 720 Z" fill="#07182a"/>
  <path d="M596 300 L684 300 L676 720 L604 720 Z" fill="#0a2236"/>
  ${[0, 1, 2, 3, 4, 5].map(i => {
    const y = 330 + i * 62, x = 640 + (i % 2 ? 26 : -26);
    return `<circle cx="${x}" cy="${y}" r="34" fill="url(#${g}b)"/><rect x="${x - 7}" y="${y - 11}" width="14" height="22" rx="4" fill="#2a1a08" stroke="#d9a24f" stroke-width="2"/><circle cx="${x}" cy="${y}" r="4.5" fill="#ffd98c"/>`;
  }).join('')}
  <path d="M640 150 l-16 -44 h32 Z" fill="#07182a"/>
  <circle cx="640" cy="98" r="46" fill="url(#${g}b)"/>
  <rect x="628" y="82" width="24" height="34" rx="6" fill="#2a1a08" stroke="#ffd98c" stroke-width="2.5"/>
  <circle cx="640" cy="99" r="7" fill="#ffe9bd"/>
  <path d="M0 720 L0 560 Q240 505 420 560 L520 720 Z" fill="#051220"/>
  <path d="M1280 720 L1280 545 Q1030 495 860 560 L760 720 Z" fill="#051220"/>
  <rect y="648" width="1280" height="72" fill="#0d2c3e"/>
  ${Array.from({ length: 22 }, (_, i) => `<rect x="${(i * 211) % 1280}" y="${660 + (i * 37) % 48}" width="${30 + (i % 4) * 16}" height="3.5" rx="2" fill="#ffcf87" opacity="${0.14 + (i % 4) * 0.08}"/>`).join('')}
  </svg>`;
}

export function scenePanel(kind) {
  const palettes = {
    reward: ['#2a1c10', '#57401c', '#140d06'], shop: ['#14261c', '#274a34', '#08130d'],
    rest: ['#1c1428', '#3c2a4a', '#0d0817'], event: ['#0d2438', '#1d4a5c', '#081826'],
    victory: ['#3a2a12', '#8a5c1e', '#1c1206'], death: ['#0a0f18', '#16202e', '#04070c'],
    map: ['#0a1e30', '#14384a', '#06121e'],
  };
  const [top, mid, bot] = palettes[kind] || palettes.event;
  const g = uid();
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%">
  <defs>
    <linearGradient id="${g}a" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${top}"/><stop offset=".58" stop-color="${mid}"/><stop offset="1" stop-color="${bot}"/>
    </linearGradient>
    <radialGradient id="${g}b" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffe9bd" stop-opacity=".9"/><stop offset=".45" stop-color="#ffbe62" stop-opacity=".4"/>
      <stop offset="1" stop-color="#ffbe62" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#${g}a)"/>
  ${[90, 360, 760, 1030].map(x => `
  <path d="M${x} 720 L${x} 250 Q${x} 140 ${x + 82} 140 Q${x + 164} 140 ${x + 164} 250 L${x + 164} 720 Z" fill="#000" opacity=".26"/>`).join('')}
  <circle cx="640" cy="330" r="330" fill="url(#${g}b)" opacity="${kind === 'death' ? 0.25 : 0.75}"/>
  ${kind === 'victory' ? '<circle cx="640" cy="300" r="92" fill="#ffe9bd"/><circle cx="640" cy="300" r="200" fill="url(#' + g + 'b)"/>' : ''}
  ${kind === 'rest' ? `<g><ellipse cx="640" cy="612" rx="190" ry="30" fill="#000" opacity=".4"/>
    <path d="M640 470 Q690 545 664 600 Q640 632 616 600 Q592 545 640 470Z" fill="#f5a83c"/>
    <path d="M640 522 Q668 565 652 600 Q640 618 628 600 Q614 565 640 522Z" fill="#ffe9bd"/>
    <path d="M560 618 L720 592 M565 592 L715 618" stroke="#4a2c14" stroke-width="17" stroke-linecap="round"/></g>` : ''}
  <rect y="640" width="1280" height="80" fill="#000" opacity=".32"/>
  </svg>`;
}

// ---------- actors (bold silhouettes, amber rim light, glowing eyes) ----------
const RIM = 'stroke="#e8a34f" stroke-width="3" stroke-linejoin="round"';
const DARK = '#101c28';
const eyes = (x, y, gap, color = '#ffd98c', r = 4.5) =>
  `<circle cx="${x - gap}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x + gap}" cy="${y}" r="${r}" fill="${color}"/>`;

export function actorArt(kind) {
  const bodies = {
    player: `<svg viewBox="0 0 200 260">
      <path d="M100 30 Q132 44 130 86 L146 236 Q100 252 54 236 L70 86 Q68 44 100 30Z" fill="#1d3a4a" ${RIM}/>
      <path d="M100 30 Q124 42 124 74 Q100 88 76 74 Q76 42 100 30Z" fill="#0c1a26"/>
      ${eyes(100, 62, 11)}
      <path d="M70 120 Q100 134 130 120 L134 160 Q100 174 66 160Z" fill="#d9a24f" opacity=".85"/>
      <line x1="138" y1="66" x2="152" y2="196" stroke="#5a3d1c" stroke-width="7" stroke-linecap="round"/>
      <circle cx="140" cy="58" r="42" fill="#ffbe62" opacity=".38"/>
      <rect x="126" y="38" width="28" height="42" rx="8" fill="#2a1a08" stroke="#ffd98c" stroke-width="3"/>
      <circle cx="140" cy="59" r="9" fill="#ffe9bd"/>
      <path d="M62 236 Q100 224 138 236 L142 252 L58 252Z" fill="#0c1a26"/>
    </svg>`,
    moth: `<svg viewBox="0 0 200 260">
      <ellipse cx="48" cy="105" rx="52" ry="86" fill="#33505e" ${RIM} transform="rotate(24 48 105)"/>
      <ellipse cx="152" cy="105" rx="52" ry="86" fill="#33505e" ${RIM} transform="rotate(-24 152 105)"/>
      <ellipse cx="52" cy="112" rx="30" ry="56" fill="#7fb6c9" opacity=".5" transform="rotate(24 52 112)"/>
      <ellipse cx="148" cy="112" rx="30" ry="56" fill="#7fb6c9" opacity=".5" transform="rotate(-24 148 112)"/>
      <circle cx="46" cy="82" r="11" fill="#ffd98c" opacity=".85"/><circle cx="154" cy="82" r="11" fill="#ffd98c" opacity=".85"/>
      <path d="M100 62 Q124 92 118 160 Q112 224 100 238 Q88 224 82 160 Q76 92 100 62Z" fill="#22303c" ${RIM}/>
      <path d="M92 64 Q66 26 44 22 M108 64 Q134 26 156 22" stroke="#e8a34f" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${eyes(100, 88, 13, '#ffe9bd', 6)}
      <path d="M84 150 Q100 160 116 150 M84 182 Q100 192 116 182" stroke="#7fb6c9" stroke-width="4" fill="none" opacity=".7"/>
    </svg>`,
    husk: `<svg viewBox="0 0 200 260">
      <path d="M52 252 L58 140 L44 96 Q44 58 100 52 Q156 58 156 96 L142 140 L148 252Z" fill="#3a3f45" ${RIM}/>
      <path d="M58 52 Q30 30 22 6 Q52 14 66 38Z M142 52 Q170 30 178 6 Q148 14 134 38Z" fill="#565d63" ${RIM}/>
      <rect x="66" y="44" width="68" height="58" rx="16" fill="#2c3138" ${RIM}/>
      <rect x="76" y="72" width="48" height="9" rx="4" fill="#0c1218"/>
      ${eyes(100, 76, 13, '#ff9a5c', 4)}
      <path d="M64 128 Q100 142 136 128 L140 176 Q100 190 60 176Z" fill="#8a4a26" opacity=".8"/>
      <path d="M150 130 L188 226 L172 234 L140 152Z" fill="#9fb4c0" ${RIM}/>
      <circle cx="88" cy="150" r="7" fill="#c96a2e"/><circle cx="118" cy="196" r="9" fill="#c96a2e" opacity=".8"/>
    </svg>`,
    wraith: `<svg viewBox="0 0 200 260">
      <path d="M100 18 Q146 34 142 104 L156 238 L128 214 L112 244 L96 212 L78 242 L64 212 L44 238 L58 104 Q54 34 100 18Z" fill="#274b5e" ${RIM}/>
      <path d="M100 34 Q128 46 126 84 Q100 100 74 84 Q72 46 100 34Z" fill="#06121e"/>
      ${eyes(100, 68, 12, '#aee6ff', 5.5)}
      <path d="M58 128 Q22 150 14 196 Q40 186 62 162Z M142 128 Q178 150 186 196 Q160 186 138 162Z" fill="#1d3a4a" ${RIM}/>
      <path d="M76 150 Q100 164 124 150" stroke="#aee6ff" stroke-width="4" fill="none" opacity=".65"/>
    </svg>`,
    acolyte: `<svg viewBox="0 0 200 260">
      <path d="M100 26 Q134 40 132 92 L148 248 Q100 260 52 248 L68 92 Q66 40 100 26Z" fill="#43335c" ${RIM}/>
      <path d="M100 26 Q126 38 124 72 Q100 86 76 72 Q74 38 100 26Z" fill="#140e22"/>
      ${eyes(100, 60, 11, '#d8c8ff')}
      <path d="M68 118 Q100 132 132 118 L136 150 Q100 164 64 150Z" fill="#d9a24f" opacity=".8"/>
      <line x1="140" y1="110" x2="140" y2="132" stroke="#d9a24f" stroke-width="5"/>
      <path d="M140 130 Q162 146 158 176 L122 176 Q118 146 140 130Z" fill="#c9973f" ${RIM}/>
      <circle cx="140" cy="186" r="8" fill="#8a5c1e"/>
      <circle cx="140" cy="158" r="30" fill="#ffbe62" opacity=".3"/>
    </svg>`,
    golem: `<svg viewBox="0 0 200 260">
      <path d="M44 252 L40 150 L56 96 L144 96 L160 150 L156 252Z" fill="#4a4238" ${RIM}/>
      <rect x="62" y="52" width="76" height="56" rx="14" fill="#5a5044" ${RIM}/>
      ${eyes(100, 82, 15, '#ffb84d', 5.5)}
      <path d="M100 8 Q118 30 106 48 Q100 56 94 48 Q82 30 100 8Z" fill="#ffb84d"/>
      <circle cx="100" cy="32" r="30" fill="#ffbe62" opacity=".35"/>
      <path d="M40 150 L8 216 L34 228 L56 176Z M160 150 L192 216 L166 228 L144 176Z" fill="#3d362e" ${RIM}/>
      <path d="M70 140 L92 178 L80 214 M126 132 L112 168 L130 206" stroke="#ffb84d" stroke-width="4" fill="none" opacity=".85"/>
      <path d="M58 108 Q100 120 142 108" stroke="#2c2620" stroke-width="6" fill="none"/>
    </svg>`,
    knight: `<svg viewBox="0 0 200 260">
      <path d="M56 252 L64 128 L52 84 Q54 44 100 40 Q146 44 148 84 L136 128 L144 252Z" fill="#232c38" ${RIM}/>
      <path d="M100 8 Q126 26 122 44 L78 44 Q74 26 100 8Z" fill="#7a2e2e" ${RIM}/>
      <rect x="70" y="40" width="60" height="54" rx="15" fill="#39434f" ${RIM}/>
      <rect x="80" y="64" width="40" height="8" rx="4" fill="#0c1218"/>
      ${eyes(100, 68, 11, '#ff8a6b', 4)}
      <path d="M64 122 Q100 136 136 122 L140 168 Q100 182 60 168Z" fill="#57626e"/>
      <circle cx="100" cy="146" r="13" fill="#d9a24f"/>
      <path d="M148 108 L190 238 L172 246 L138 140Z" fill="#b8c9d4" ${RIM}/>
      <path d="M52 96 Q18 150 26 248 L58 248 L62 130Z" fill="#4a1f24" opacity=".92"/>
    </svg>`,
    sister: `<svg viewBox="0 0 200 260">
      <path d="M100 34 Q138 48 134 110 L154 250 Q100 262 46 250 L66 110 Q62 48 100 34Z" fill="#1e1a24" ${RIM}/>
      <path d="M100 34 Q128 46 126 82 Q100 96 74 82 Q72 46 100 34Z" fill="#e8dcc4"/>
      ${eyes(100, 66, 11, '#241a10', 4)}
      <path d="M88 84 Q100 90 112 84" stroke="#8a2e2e" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${[-34, -17, 0, 17, 34].map(dx => `<rect x="${96 + dx}" y="${14 + Math.abs(dx) / 3}" width="8" height="26" rx="3" fill="#e8dcc4"/><circle cx="${100 + dx}" cy="${10 + Math.abs(dx) / 3}" r="5" fill="#ffb84d"/>`).join('')}
      <path d="M64 150 Q100 166 136 150 L142 200 Q100 216 58 200Z" fill="#332b3d"/>
      <path d="M58 128 Q24 158 20 204 Q46 192 64 164Z M142 128 Q176 158 180 204 Q154 192 136 164Z" fill="#171320" ${RIM}/>
    </svg>`,
    bell: `<svg viewBox="0 0 200 260">
      <line x1="40" y1="0" x2="66" y2="52" stroke="#39434f" stroke-width="8"/>
      <line x1="160" y1="0" x2="134" y2="52" stroke="#39434f" stroke-width="8"/>
      <path d="M100 34 Q150 48 152 118 L168 196 Q100 220 32 196 L48 118 Q50 48 100 34Z" fill="#8a6a2e" ${RIM}/>
      <path d="M100 34 Q138 46 142 104 L52 104 Q58 46 100 34Z" fill="#a8823c"/>
      <path d="M40 178 Q100 200 160 178 L168 196 Q100 220 32 196Z" fill="#5f4718"/>
      ${eyes(100, 122, 24, '#ffe9bd', 7)}
      <path d="M72 158 Q100 142 128 158" stroke="#2a1a08" stroke-width="7" fill="none" stroke-linecap="round"/>
      <circle cx="100" cy="222" r="17" fill="#39434f" ${RIM}/>
      <path d="M48 118 Q14 150 10 202 Q36 188 50 158Z M152 118 Q186 150 190 202 Q164 188 150 158Z" fill="#6b5322" ${RIM}/>
      <path d="M66 66 Q100 56 134 66" stroke="#ffd98c" stroke-width="5" fill="none" opacity=".8"/>
    </svg>`,
  };
  return bodies[kind] || bodies.moth;
}

// ---------- card art motifs ----------
const GLYPHS = {
  flame: '<path d="M50 8 Q74 40 62 66 Q54 84 50 88 Q46 84 38 66 Q26 40 50 8Z" fill="#ffb84d"/><path d="M50 44 Q62 60 56 74 Q50 84 44 74 Q38 60 50 44Z" fill="#ffe9bd"/>',
  shield: '<path d="M50 8 L84 20 L84 48 Q84 78 50 94 Q16 78 16 48 L16 20Z" fill="#7fb6c9"/><path d="M50 18 L74 27 L74 48 Q74 70 50 82 Q26 70 26 48 L26 27Z" fill="#2e6a7d"/>',
  lantern: '<circle cx="50" cy="52" r="40" fill="#ffbe62" opacity=".45"/><rect x="34" y="26" width="32" height="52" rx="9" fill="#2a1a08" stroke="#ffd98c" stroke-width="4"/><circle cx="50" cy="52" r="11" fill="#ffe9bd"/><path d="M50 8 L50 26" stroke="#d9a24f" stroke-width="5"/>',
  sparks: '<path d="M30 14 L44 48 L26 48 L48 88 L40 56 L58 56Z" fill="#ffd98c"/><path d="M66 10 L78 38 L64 38 L82 70 L76 44 L90 44Z" fill="#ffb84d"/>',
  hammer: '<rect x="44" y="38" width="12" height="52" rx="5" fill="#8a5c34" transform="rotate(24 50 64)"/><path d="M18 22 Q50 6 84 22 L78 44 Q50 32 24 44Z" fill="#9fb4c0"/>',
  wave: '<path d="M6 66 Q28 34 50 58 Q72 82 94 46 L94 92 L6 92Z" fill="#3d8fa8"/><path d="M6 52 Q28 24 50 44 Q72 64 94 32" stroke="#ffe9bd" stroke-width="6" fill="none"/>',
  twig: '<path d="M50 92 L50 34 M50 54 Q30 44 22 24 M50 44 Q70 34 78 14" stroke="#8a5c34" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="50" cy="26" r="13" fill="#ffb84d"/>',
  bellows: '<path d="M16 30 L66 44 L66 60 L16 74Z" fill="#a8823c"/><path d="M66 44 L90 52 L66 60Z" fill="#39434f"/><path d="M16 30 L8 20 M16 74 L8 84" stroke="#8a5c34" stroke-width="7" stroke-linecap="round"/>',
  veil: '<path d="M22 12 Q50 2 78 12 L84 88 Q50 74 16 88Z" fill="#9fd4e8" opacity=".65"/><path d="M34 16 L38 80 M50 12 L50 78 M66 16 L62 80" stroke="#eaf6ff" stroke-width="4" opacity=".8"/>',
  hand: '<path d="M32 88 L32 44 Q32 32 42 32 L42 22 Q42 12 50 12 Q58 12 58 22 L58 30 Q68 26 70 38 L74 62 Q76 88 54 88Z" fill="#e8c39a"/>',
  crack: '<path d="M50 6 L42 34 L60 46 L44 66 L56 94" stroke="#ffe9bd" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M20 20 L42 34 M80 26 L60 46 M24 78 L44 66" stroke="#ffb84d" stroke-width="5"/>',
  brand: '<rect x="44" y="40" width="12" height="52" rx="5" fill="#5a3d1c" transform="rotate(-18 50 66)"/><circle cx="62" cy="30" r="19" fill="#e86a4a"/><circle cx="62" cy="30" r="10" fill="#ffe9bd"/>',
  chimney: '<path d="M34 92 L40 26 Q50 14 60 26 L66 92Z" fill="#bfe6f2" opacity=".55"/><path d="M50 34 Q64 54 56 70 Q50 80 44 70 Q36 54 50 34Z" fill="#ffb84d"/>',
  stoke: '<path d="M28 92 Q14 54 38 30 Q40 52 52 40 Q54 18 72 8 Q70 34 84 48 Q92 78 70 92Z" fill="#e86a4a"/><path d="M50 92 Q40 68 54 52 Q66 68 60 92Z" fill="#ffe9bd"/>',
  bolt: '<path d="M56 4 L22 56 L44 56 L36 96 L78 40 L54 40Z" fill="#ffd98c"/>',
  cross: '<path d="M42 14 L58 14 L58 38 L82 38 L82 54 L58 54 L58 88 L42 88 L42 54 L18 54 L18 38 L42 38Z" fill="#a8e6a1"/>',
  mirror: '<ellipse cx="50" cy="42" rx="28" ry="34" fill="#bfe6f2"/><ellipse cx="50" cy="42" rx="20" ry="26" fill="#5e93a8"/><rect x="45" y="74" width="10" height="20" rx="4" fill="#a8823c"/>',
  ricochet: '<path d="M12 78 L44 30 L62 66 L88 18" stroke="#ffb84d" stroke-width="6" fill="none" stroke-linejoin="round"/><circle cx="88" cy="18" r="10" fill="#ffe9bd"/><circle cx="44" cy="30" r="6" fill="#ffd98c"/>',
  smoke: '<circle cx="36" cy="66" r="22" fill="#8a97a3" opacity=".8"/><circle cx="62" cy="52" r="26" fill="#a8b4be" opacity=".8"/><circle cx="48" cy="32" r="19" fill="#c3ced6" opacity=".85"/>',
  oil: '<path d="M50 8 Q78 46 78 66 Q78 90 50 90 Q22 90 22 66 Q22 46 50 8Z" fill="#3d8fa8"/><path d="M50 40 Q62 56 56 70 Q50 80 44 70 Q38 56 50 40Z" fill="#ffb84d"/>',
  sun: '<circle cx="50" cy="50" r="24" fill="#ffe9bd"/>' + Array.from({ length: 8 }, (_, i) => {
    const a = i * Math.PI / 4, x1 = 50 + Math.cos(a) * 32, y1 = 50 + Math.sin(a) * 32;
    const x2 = 50 + Math.cos(a) * 45, y2 = 50 + Math.sin(a) * 45;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#ffb84d" stroke-width="7" stroke-linecap="round"/>`;
  }).join(''),
  eternal: '<circle cx="50" cy="52" r="42" fill="#ffbe62" opacity=".4"/><path d="M50 14 Q72 44 60 68 Q54 82 50 86 Q46 82 40 68 Q28 44 50 14Z" fill="#ffd98c"/><path d="M50 48 Q60 62 54 74 Q50 81 46 74 Q40 62 50 48Z" fill="#fff6dd"/>',
  phoenix: '<path d="M50 88 Q30 60 44 38 Q34 30 30 12 Q48 22 52 34 Q58 16 76 8 Q70 28 78 40 Q88 66 66 86 Q58 92 50 88Z" fill="#e86a4a"/><circle cx="56" cy="36" r="5" fill="#ffe9bd"/>',
  conflag: '<path d="M14 92 Q8 50 30 34 Q30 56 44 44 Q46 16 66 6 Q64 34 82 44 Q94 70 84 92Z" fill="#c73e2e"/><path d="M34 92 Q30 64 48 52 Q50 70 60 58 Q72 74 66 92Z" fill="#ffb84d"/>',
  sunrise: '<path d="M14 78 A36 36 0 0 1 86 78Z" fill="#ffd98c"/><rect x="6" y="78" width="88" height="6" rx="3" fill="#2e6a7d"/><path d="M50 22 L50 8 M24 36 L15 26 M76 36 L85 26" stroke="#ffb84d" stroke-width="6" stroke-linecap="round"/>',
};
const MOTIF_BG = {
  attack: ['#4a2018', '#7a3420'], skill: ['#17384a', '#256077'], power: ['#3a2a52', '#5c4482'],
};

export function cardArt(motif, type) {
  const [a, b] = MOTIF_BG[type] || MOTIF_BG.skill;
  const g = uid();
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient></defs>
    <rect width="100" height="100" fill="url(#${g})"/>
    <circle cx="50" cy="52" r="40" fill="#ffe9bd" opacity=".14"/>
    ${GLYPHS[motif] || GLYPHS.flame}
  </svg>`;
}

// ---------- icons ----------
const ICONS = {
  heart: '<path d="M12 21 Q2 14 4 7 Q6 2 12 6 Q18 2 20 7 Q22 14 12 21Z" fill="#e86a4a"/>',
  coin: '<circle cx="12" cy="12" r="9" fill="#f5c04a" stroke="#a8741a" stroke-width="2"/><circle cx="12" cy="12" r="5" fill="none" stroke="#a8741a" stroke-width="2"/>',
  sword: '<path d="M5 19 L15 5 L19 5 L19 9 L9 19Z" fill="#dfeaf2"/><path d="M4 16 L8 20 L6 22 L2 18Z" fill="#a8823c"/><path d="M15 5 L19 5 L19 9" fill="none" stroke="#8a97a3" stroke-width="2"/>',
  swords: '<path d="M4 20 L14 4 L18 4 L18 8 L8 20Z" fill="#dfeaf2"/><path d="M20 20 L10 4 L6 4 L6 8 L16 20Z" fill="#b8c9d4"/>',
  shield: '<path d="M12 2 L20 5 L20 11 Q20 18 12 22 Q4 18 4 11 L4 5Z" fill="#7fb6c9" stroke="#cfeaff" stroke-width="1.6"/>',
  up: '<path d="M12 3 L20 13 L15 13 L15 21 L9 21 L9 13 L4 13Z" fill="#a8e6a1"/>',
  spiral: '<path d="M12 12 m0 -2 a2 2 0 0 1 2 2 a4 4 0 0 1 -4 4 a7 7 0 0 1 -7 -7 a10 10 0 0 1 10 -10" fill="none" stroke="#d8a8ff" stroke-width="2.6" stroke-linecap="round"/>',
  bell: '<path d="M12 3 Q18 6 18 13 L20 18 L4 18 L6 13 Q6 6 12 3Z" fill="#e8b34f"/><circle cx="12" cy="20.5" r="2.4" fill="#a8741a"/>',
  flame: '<path d="M12 2 Q18 9 15.5 15 Q14 19 12 20 Q10 19 8.5 15 Q6 9 12 2Z" fill="#ffb84d"/>',
  deck: '<rect x="5" y="3" width="14" height="18" rx="2.5" fill="#274b63" stroke="#ffd98c" stroke-width="1.8"/><circle cx="12" cy="12" r="3.4" fill="#ffd98c"/>',
  skull: '<path d="M12 3 Q20 3 20 11 Q20 16 16 17 L16 21 L8 21 L8 17 Q4 16 4 11 Q4 3 12 3Z" fill="#e8dcc4"/><circle cx="8.6" cy="11.5" r="2.3" fill="#241a10"/><circle cx="15.4" cy="11.5" r="2.3" fill="#241a10"/>',
  campfire: '<path d="M12 3 Q17 9 15 14 Q13.6 17 12 17.6 Q10.4 17 9 14 Q7 9 12 3Z" fill="#ffb84d"/><path d="M4 20 L20 16 M4 16 L20 20" stroke="#8a5c34" stroke-width="3" stroke-linecap="round"/>',
  question: '<text x="12" y="19" font-size="19" font-weight="bold" text-anchor="middle" fill="#ffd98c" font-family="Georgia,serif">?</text>',
  bag: '<path d="M6 8 L18 8 L20 21 L4 21Z" fill="#a8823c"/><path d="M9 8 Q9 3 12 3 Q15 3 15 8" fill="none" stroke="#ffd98c" stroke-width="2.4"/>',
  star: '<path d="M12 2 L14.8 8.6 L22 9.3 L16.7 14 L18.2 21 L12 17.4 L5.8 21 L7.3 14 L2 9.3 L9.2 8.6Z" fill="#ffd98c"/>',
  drop: '<path d="M12 2 Q19 11 19 15.5 Q19 21 12 21 Q5 21 5 15.5 Q5 11 12 2Z" fill="#6fb6dd"/>',
  eye: '<path d="M2 12 Q12 3 22 12 Q12 21 2 12Z" fill="#eaf6ff"/><circle cx="12" cy="12" r="4.4" fill="#20506e"/>',
  wick: '<path d="M12 2 Q17 8 15 13 Q13.8 16 12 16.6 Q10.2 16 9 13 Q7 8 12 2Z" fill="#ffb84d"/><rect x="8" y="17" width="8" height="5" rx="1.6" fill="#a8823c"/>',
  jar: '<rect x="6" y="7" width="12" height="14" rx="3" fill="#9fd4e8" opacity=".8"/><rect x="5" y="4" width="14" height="4" rx="2" fill="#a8823c"/><circle cx="12" cy="14" r="3" fill="#ffe9bd"/>',
  flask: '<path d="M10 3 L14 3 L14 9 L19 19 Q20 22 16 22 L8 22 Q4 22 5 19 L10 9Z" fill="#e86a4a"/>',
  lens: '<circle cx="10.5" cy="10.5" r="7" fill="#bfe6f2" opacity=".75" stroke="#d9a24f" stroke-width="2.4"/><line x1="15.5" y1="15.5" x2="21" y2="21" stroke="#a8823c" stroke-width="3.4" stroke-linecap="round"/>',
  cloak: '<path d="M12 3 Q19 6 18 12 L20 21 L4 21 L6 12 Q5 6 12 3Z" fill="#5c6a78"/>',
  flint: '<path d="M6 20 L9 6 L17 3 L20 12 L14 21Z" fill="#8a97a3"/><path d="M17 3 L20 12 L14 21" fill="none" stroke="#ffd98c" stroke-width="2"/>',
  drum: '<ellipse cx="12" cy="7" rx="8" ry="3.4" fill="#e8dcc4"/><path d="M4 7 L4 17 Q12 20.4 20 17 L20 7 Q12 10.4 4 7Z" fill="#8a3a2e"/>',
  ash: '<path d="M12 3 Q17 9 15 14 Q13.6 17 12 17.6 Q10.4 17 9 14 Q7 9 12 3Z" fill="#c3ced6"/><ellipse cx="12" cy="20" rx="7" ry="2.2" fill="#8a97a3"/>',
  sound: '<path d="M4 9 L8 9 L14 4 L14 20 L8 15 L4 15Z" fill="#f3e5c3"/><path d="M17 9 Q20 12 17 15" fill="none" stroke="#f3e5c3" stroke-width="2.2" stroke-linecap="round"/>',
  mute: '<path d="M4 9 L8 9 L14 4 L14 20 L8 15 L4 15Z" fill="#8a97a3"/><path d="M17 9 L22 15 M22 9 L17 15" stroke="#e86a4a" stroke-width="2.4" stroke-linecap="round"/>',
};
export const iconPaths = name => ICONS[name] || ICONS.star;
export const icon = (name, size) =>
  `<svg viewBox="0 0 24 24" ${size ? `width="${size}" height="${size}"` : ''}>${iconPaths(name)}</svg>`;
