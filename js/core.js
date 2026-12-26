'use strict';
// =========================================================================
// LEMBAH DINO — CORE ENGINE (STATE, SVG CATALOGS, AUDIO, COIN ECONOMY)
// =========================================================================
function formatDateDDMMYYYY(d = new Date()) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

function ensureCanvasSize(canvas, ctx) {
  if (!canvas || !ctx) return null;
  const r = canvas.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.round(r.width * dpr);
  const h = Math.round(r.height * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w: r.width, h: r.height };
}

// Inline SVG Icon Kit (100% Huawei / older-Android safe, zero missing emojis!)
function coinSVG(size = 16, cls = '') {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" class="inline-block shrink-0 ${cls}" style="vertical-align:-0.18em" aria-hidden="true">` +
    `<circle cx="12" cy="12" r="10" fill="#E9C45A" stroke="#8C6214" stroke-width="2"/>` +
    `<circle cx="12" cy="12" r="6.7" fill="none" stroke="#B88B23" stroke-width="1.3"/>` +
    `<path d="M12 7 L13.4 10.2 L16.8 10.5 L14.2 12.8 L15 16.2 L12 14.4 L9 16.2 L9.8 12.8 L7.2 10.5 L10.6 10.2 Z" fill="#8C6214" opacity="0.72"/>` +
    `</svg>`;
}
function starSVG(size = 16) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" class="inline-block shrink-0" style="vertical-align:-0.18em" aria-hidden="true">` +
    `<polygon points="12,2.5 14.9,8.4 21.4,9.3 16.7,13.9 17.8,20.4 12,17.3 6.2,20.4 7.3,13.9 2.6,9.3 9.1,8.4" fill="#E8C25B" stroke="#8F6719" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
}
function eggSVG(color = '#EFEAE1', spot = '#D4846A', size = 40) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" class="inline-block shrink-0" aria-hidden="true">` +
    `<path d="M24 5 C14 5 8 18 8 29 C8 38 15 43 24 43 C33 43 40 38 40 29 C40 18 34 5 24 5 Z" fill="${color}" stroke="#2F3B34" stroke-width="2.6"/>` +
    `<circle cx="19" cy="24" r="3.4" fill="${spot}"/><circle cx="30" cy="30" r="4" fill="${spot}"/><circle cx="24" cy="15" r="2.2" fill="${spot}"/></svg>`;
}
function lockSVG(size = 15) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" class="inline-block shrink-0" style="vertical-align:-0.16em" aria-hidden="true">` +
    `<rect x="5" y="11" width="14" height="10" rx="2.5" fill="#B8B0A0" stroke="#2F3B34" stroke-width="1.9"/>` +
    `<path d="M8 11 V8 A4 4 0 0 1 16 8 V11" fill="none" stroke="#2F3B34" stroke-width="2" stroke-linecap="round"/></svg>`;
}

// =========================================================================
// CATALOGS (ALL INLINE SVG, STRICT COIN ECONOMY WITH HIGH PROGRESSION COSTS)
// =========================================================================
const HABITATS = [
  { id: 'fern',    name: 'Padang Pakis',         cost: 0,   sky: '#DCE9DB', horizon: '#BFD6BE', ground: '#6E9475', accent: '#4C7053' },
  { id: 'swamp',   name: 'Rawa Purba',           cost: 25,  sky: '#CFE3E0', horizon: '#9BC1BB', ground: '#4D7D78', accent: '#365E5A' },
  { id: 'canyon',  name: 'Ngarai Merah',         cost: 40,  sky: '#F0DEC9', horizon: '#D9B191', ground: '#B86E56', accent: '#8F4E3A' },
  { id: 'volcano', name: 'Lembah Gunung Berapi', cost: 60,  sky: '#E6D6CE', horizon: '#C9A497', ground: '#735750', accent: '#C86D4E' },
  { id: 'beach',   name: 'Pantai Fosil',         cost: 80,  sky: '#D4E6EE', horizon: '#A7CBD9', ground: '#DECAA2', accent: '#5D90B5' },
  { id: 'ice',     name: 'Hutan Pinus Es',       cost: 100, sky: '#DCEAF2', horizon: '#B8D4E6', ground: '#EEF5F9', accent: '#628EA8' },
  { id: 'amber',   name: 'Gua Kristal Amber',    cost: 125, sky: '#EFE5D1', horizon: '#DFC592', ground: '#8F6A3C', accent: '#D6993E' },
  { id: 'sky',     name: 'Puncak Awan Dino',     cost: 155, sky: '#E3E0EE', horizon: '#C9C4DC', ground: '#E9E5DC', accent: '#887CA8' }
];

function dinoSVG(id, size = 56, accId = 'none') {
  const bodies = {
    bronto:  `<path d="M12 48 Q4 44 2 35 Q8 42 18 42 Z" fill="#7EA886" stroke="#2F3B34" stroke-width="2.4"/><path d="M18 48 V36 Q18 28 32 28 Q38 28 41 16 Q43 10 52 12 Q57 14 54 20 Q50 23 46 23 Q46 36 46 48 H39 V41 H25 V48 Z" fill="#7EA886" stroke="#2F3B34" stroke-width="2.4" stroke-linejoin="round"/><circle cx="49" cy="16" r="1.8" fill="#2F3B34"/><circle cx="28" cy="34" r="3" fill="#5B8263"/><circle cx="37" cy="35" r="2.5" fill="#5B8263"/>`,
    trex:    `<path d="M14 42 Q6 42 4 32 Q12 36 22 36 Z" fill="#C9745E" stroke="#2F3B34" stroke-width="2.4"/><path d="M20 48 V32 Q20 22 34 22 L36 12 Q46 10 54 16 L54 24 L42 25 L43 32 L49 32 L49 36 L42 36 L42 48 H35 V40 H27 V48 Z" fill="#C9745E" stroke="#2F3B34" stroke-width="2.4" stroke-linejoin="round"/><circle cx="44" cy="17" r="1.9" fill="#2F3B34"/><path d="M44 23 L46 25 L48 23 L50 25" stroke="#FFFFFF" stroke-width="1.6"/>`,
    stego:   `<polygon points="22,28 26,16 30,28" fill="#D49A4A" stroke="#2F3B34" stroke-width="1.8"/><polygon points="30,26 35,14 40,26" fill="#D49A4A" stroke="#2F3B34" stroke-width="1.8"/><polygon points="39,28 43,19 46,30" fill="#D49A4A" stroke="#2F3B34" stroke-width="1.8"/><path d="M12 46 Q6 44 4 37 Q10 40 16 40 Z" fill="#8A9E74" stroke="#2F3B34" stroke-width="2.3"/><path d="M16 48 V38 Q16 26 34 26 Q46 26 50 36 L55 37 Q56 42 50 43 L46 43 V48 H39 V43 H24 V48 Z" fill="#8A9E74" stroke="#2F3B34" stroke-width="2.4" stroke-linejoin="round"/><circle cx="51" cy="39" r="1.5" fill="#2F3B34"/>`,
    tricera: `<path d="M14 46 H46 V38 Q46 26 30 26 Q14 26 14 38 Z" fill="#6F94AD" stroke="#2F3B34" stroke-width="2.4"/><path d="M40 28 L46 14 Q56 18 52 34 Z" fill="#5D8096" stroke="#2F3B34" stroke-width="2.2"/><path d="M48 34 L58 29 M46 27 L55 20" stroke="#F5F1E6" stroke-width="3" stroke-linecap="round"/><circle cx="48" cy="32" r="1.7" fill="#2F3B34"/><rect x="19" y="42" width="7" height="7" rx="2" fill="#6F94AD" stroke="#2F3B34" stroke-width="2"/><rect x="35" y="42" width="7" height="7" rx="2" fill="#6F94AD" stroke="#2F3B34" stroke-width="2"/>`,
    ptero:   `<path d="M32 30 Q18 14 4 22 Q16 32 28 36 Z M32 30 Q46 14 60 22 Q48 32 36 36 Z" fill="#9E82B3" stroke="#2F3B34" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="32" cy="34" rx="9" ry="7" fill="#B59BC7" stroke="#2F3B34" stroke-width="2"/><polygon points="32,27 28,17 36,19" fill="#E6C567" stroke="#2F3B34" stroke-width="1.8"/><polygon points="32,37 29,48 35,44" fill="#E6C567" stroke="#2F3B34" stroke-width="1.8"/><circle cx="30" cy="31" r="1.5" fill="#2F3B34"/><circle cx="34" cy="31" r="1.5" fill="#2F3B34"/>`,
    ankylo:  `<ellipse cx="32" cy="38" rx="21" ry="12" fill="#9C846E" stroke="#2F3B34" stroke-width="2.4"/><path d="M18 31 L22 25 L26 31 M29 29 L33 23 L37 29 M40 31 L44 25 L48 31" fill="#D49A4A" stroke="#2F3B34" stroke-width="1.8"/><circle cx="10" cy="40" r="5" fill="#D49A4A" stroke="#2F3B34" stroke-width="2"/><circle cx="52" cy="37" r="6" fill="#9C846E" stroke="#2F3B34" stroke-width="2"/><circle cx="54" cy="36" r="1.6" fill="#2F3B34"/>`,
    spino:   `<path d="M16 28 Q26 6 40 28 Z" fill="#D98B68" stroke="#2F3B34" stroke-width="2.2"/><path d="M10 46 Q4 40 6 33 Q12 38 18 38 Z" fill="#5D928B" stroke="#2F3B34" stroke-width="2.2"/><path d="M18 48 V34 Q18 26 34 26 L44 19 L56 22 L56 27 L44 28 L42 36 V48 H35 V41 H25 V48 Z" fill="#5D928B" stroke="#2F3B34" stroke-width="2.4" stroke-linejoin="round"/><circle cx="46" cy="23" r="1.6" fill="#2F3B34"/>`,
    diplo:   `<path d="M8 46 Q2 42 2 34 Q8 42 20 42 Z" fill="#6F8FAD" stroke="#2F3B34" stroke-width="2.2"/><path d="M18 48 V36 Q18 29 30 29 Q36 29 44 12 Q47 8 53 10 Q56 13 52 17 Q46 18 44 21 Q44 34 44 48 H37 V42 H25 V48 Z" fill="#6F8FAD" stroke="#2F3B34" stroke-width="2.4" stroke-linejoin="round"/><circle cx="50" cy="13" r="1.6" fill="#2F3B34"/>`
  };
  const DINO_ACC_ANCHOR = {
    bronto:  { hx: 49, hy: 15, bx: 44, by: 26, s: 1.0 },
    trex:    { hx: 44, hy: 16, bx: 38, by: 26, s: 1.05 },
    stego:   { hx: 51, hy: 38, bx: 44, by: 41, s: 0.72 },
    tricera: { hx: 48, hy: 31, bx: 42, by: 38, s: 0.85 },
    ptero:   { hx: 32, hy: 30, bx: 32, by: 36, s: 0.78 },
    ankylo:  { hx: 53, hy: 35, bx: 45, by: 40, s: 0.78 },
    spino:   { hx: 46, hy: 22, bx: 40, by: 30, s: 0.88 },
    diplo:   { hx: 50, hy: 12, bx: 43, by: 24, s: 0.92 }
  };
  const anc = DINO_ACC_ANCHOR[id] || DINO_ACC_ANCHOR.bronto;
  const s = anc.s;
  const accs = {
    none: '',
    hat:     `<g transform="translate(${anc.hx},${anc.hy - 5 * s}) scale(${s})"><path d="M-9 2 Q0 -8 9 2 Z" fill="#D97766" stroke="#2F3B34" stroke-width="1.8"/><rect x="-11" y="1" width="22" height="3" rx="1.5" fill="#B85D4E" stroke="#2F3B34" stroke-width="1.2"/></g>`,
    glasses: `<g transform="translate(${anc.hx},${anc.hy}) scale(${s})"><rect x="-7.5" y="-3" width="6.5" height="5" rx="1.4" fill="#232B38"/><rect x="1" y="-3" width="6.5" height="5" rx="1.4" fill="#232B38"/><line x1="-1" y1="-0.5" x2="1" y2="-0.5" stroke="#232B38" stroke-width="1.8"/></g>`,
    scarf:   `<g transform="translate(${anc.bx},${anc.by}) scale(${s})"><rect x="-7" y="-2.5" width="14" height="5" rx="2" fill="#E6C567" stroke="#2F3B34" stroke-width="1.5"/><path d="M2 1 L7 8 L2 9 Z" fill="#D97766" stroke="#2F3B34" stroke-width="1.3"/></g>`,
    crown:   `<g transform="translate(${anc.hx},${anc.hy - 6 * s}) scale(${s})"><path d="M-7 2 L-6 -5 L-2 -1 L0 -7 L2 -1 L6 -5 L7 2 Z" fill="#F2C94C" stroke="#8C6214" stroke-width="1.5" stroke-linejoin="round"/></g>`,
    amber:   `<g transform="translate(${anc.bx},${anc.by + 2 * s}) scale(${s})"><circle cx="0" cy="0" r="4.5" fill="#E69E45" stroke="#8C5314" stroke-width="1.6"/><circle cx="-1" cy="-1" r="1.2" fill="#FFF7DC"/></g>`
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 60" fill="none" aria-hidden="true">${bodies[id] || bodies.bronto}${accs[accId] || ''}</svg>`;
}

const DINOS = [
  { id: 'bronto',  name: 'Bronto',  cost: 0,   egg: '#DCE9DB', spot: '#6E9475' },
  { id: 'trex',    name: 'T-Rex',   cost: 25,  egg: '#F4DDD5', spot: '#C9745E' },
  { id: 'stego',   name: 'Stego',   cost: 35,  egg: '#E9EEDC', spot: '#8A9E74' },
  { id: 'tricera', name: 'Tricera', cost: 50,  egg: '#DCEAF2', spot: '#6F94AD' },
  { id: 'ptero',   name: 'Ptero',   cost: 65,  egg: '#EAE2F0', spot: '#9E82B3' },
  { id: 'ankylo',  name: 'Ankylo',  cost: 85,  egg: '#EFE4D7', spot: '#9C846E' },
  { id: 'spino',   name: 'Spino',   cost: 110, egg: '#D7EBE8', spot: '#5D928B' },
  { id: 'diplo',   name: 'Diplo',   cost: 140, egg: '#DCE5F0', spot: '#6F8FAD' }
];

const ACCESSORIES = [
  { id: 'none',    name: 'Polos',          cost: 0 },
  { id: 'hat',     name: 'Topi Rimba',     cost: 20 },
  { id: 'glasses', name: 'Kacamata Keren', cost: 30 },
  { id: 'scarf',   name: 'Syal Petualang', cost: 35 },
  { id: 'crown',   name: 'Mahkota Emas',   cost: 60 },
  { id: 'amber',   name: 'Kalung Amber',   cost: 80 }
];

function decoSVG(id, size = 48) {
  const m = {
    fern:    '<line x1="24" y1="44" x2="24" y2="20" stroke="#4C7053" stroke-width="3.5"/><path d="M24 22 Q10 18 8 30 Q18 30 24 22 Z M24 22 Q38 18 40 30 Q30 30 24 22 Z M24 30 Q12 28 10 38 Q18 36 24 30 Z M24 30 Q36 28 38 38 Q30 36 24 30 Z" fill="#6E9475" stroke="#2F3B34" stroke-width="1.8"/>',
    rock:    '<polygon points="10,38 16,22 30,18 40,28 38,40 14,42" fill="#9E978B" stroke="#2F3B34" stroke-width="2.2"/><circle cx="24" cy="30" r="3" fill="#7D766B"/>',
    volcano: '<polygon points="6,42 18,16 30,16 42,42" fill="#735750" stroke="#2F3B34" stroke-width="2.2"/><path d="M18 16 L24 10 L30 16 Z" fill="#D97766"/><path d="M20 16 L22 28 L26 24 L28 16" fill="#E09F5A"/>',
    pond:    '<ellipse cx="24" cy="32" rx="19" ry="10" fill="#74A9C4" stroke="#2F3B34" stroke-width="2"/><path d="M14 31 Q20 28 26 31 M22 35 Q28 33 34 35" stroke="#DCEEF8" stroke-width="2" stroke-linecap="round"/>',
    nest:    '<ellipse cx="24" cy="35" rx="17" ry="8" fill="#B58D5E" stroke="#2F3B34" stroke-width="2"/><ellipse cx="19" cy="28" rx="6" ry="8" fill="#EFEAE1" stroke="#2F3B34" stroke-width="1.8"/><ellipse cx="29" cy="29" rx="6" ry="7.5" fill="#DCE9DB" stroke="#2F3B34" stroke-width="1.8"/>',
    pine:    '<rect x="20" y="34" width="8" height="10" fill="#8A6852" stroke="#2F3B34" stroke-width="1.8"/><polygon points="24,8 38,24 10,24" fill="#5D8768" stroke="#2F3B34" stroke-width="2"/><polygon points="24,18 40,35 8,35" fill="#6E9475" stroke="#2F3B34" stroke-width="2"/>',
    skeleton:'<rect x="8" y="38" width="32" height="6" rx="2" fill="#8C6214"/><path d="M12 36 Q16 20 30 20 L34 12 L42 15 L40 22 L32 23 L32 36 M22 21 V36 M18 26 H28" fill="none" stroke="#E9C45A" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="37" cy="16" r="1.4" fill="#2F3B34"/>'
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true">${m[id] || m.fern}</svg>`;
}
const DECOS = [
  { id: 'fern',    name: 'Pakis Purba',   cost: 0 },
  { id: 'rock',    name: 'Batu Purba',    cost: 15 },
  { id: 'pine',    name: 'Pohon Pinus',   cost: 25 },
  { id: 'nest',    name: 'Sarang Telur',  cost: 30 },
  { id: 'volcano', name: 'Gunung Mini',   cost: 35 },
  { id: 'pond',    name: 'Kolam Purba',   cost: 45 }
];

const FOSSILS = [
  { id: 'skull',  name: 'Tengkorak T-Rex',  reward: 8,  fact: 'Gigi T-Rex sangat besar dan kuat!', svg: '<svg viewBox="0 0 64 64" width="52" height="52"><path d="M12 36 Q12 18 32 16 Q52 16 54 30 L50 38 L34 38 L30 46 L18 46 Z" fill="#EFEAE1" stroke="#3B352D" stroke-width="2.6"/><circle cx="38" cy="26" r="5" fill="#6B5B4A"/><circle cx="26" cy="28" r="3" fill="#6B5B4A"/><path d="M36 38 L40 42 L44 38 L48 42" fill="none" stroke="#3B352D" stroke-width="2.2"/></svg>' },
  { id: 'rib',    name: 'Tulang Rusuk',     reward: 6,  fact: 'Melindungi jantung dino yang besar.', svg: '<svg viewBox="0 0 64 64" width="52" height="52"><line x1="32" y1="10" x2="32" y2="54" stroke="#EFEAE1" stroke-width="6" stroke-linecap="round"/><path d="M14 20 Q32 26 50 20 M12 32 Q32 38 52 32 M16 44 Q32 50 48 44" fill="none" stroke="#EFEAE1" stroke-width="5" stroke-linecap="round"/><path d="M14 20 Q32 26 50 20 M12 32 Q32 38 52 32 M16 44 Q32 50 48 44" fill="none" stroke="#3B352D" stroke-width="1.6" stroke-linecap="round"/></svg>' },
  { id: 'claw',   name: 'Cakar Raptor',     reward: 7,  fact: 'Cakar melengkung tajam milik Raptor.', svg: '<svg viewBox="0 0 64 64" width="52" height="52"><path d="M16 48 Q20 18 50 14 Q36 30 30 50 Z" fill="#EFEAE1" stroke="#3B352D" stroke-width="2.6" stroke-linejoin="round"/></svg>' },
  { id: 'print',  name: 'Jejak Kaki Purba', reward: 6,  fact: 'Jejak kaki dino yang mengeras di batu.', svg: '<svg viewBox="0 0 64 64" width="52" height="52"><ellipse cx="32" cy="40" rx="13" ry="11" fill="#C7BEB0" stroke="#3B352D" stroke-width="2.4"/><ellipse cx="18" cy="22" rx="5" ry="9" transform="rotate(-20 18 22)" fill="#C7BEB0" stroke="#3B352D" stroke-width="2.2"/><ellipse cx="32" cy="18" rx="5" ry="10" fill="#C7BEB0" stroke="#3B352D" stroke-width="2.2"/><ellipse cx="46" cy="22" rx="5" ry="9" transform="rotate(20 46 22)" fill="#C7BEB0" stroke="#3B352D" stroke-width="2.2"/></svg>' },
  { id: 'ammon',  name: 'Kerang Amonit',    reward: 9,  fact: 'Kerang laut spiral dari zaman purba.', svg: '<svg viewBox="0 0 64 64" width="52" height="52"><circle cx="32" cy="32" r="20" fill="#E6D8C3" stroke="#3B352D" stroke-width="2.5"/><path d="M32 32 m-3 0 a3 3 0 1 0 6 0 a6 6 0 1 0 -12 0 a10 10 0 1 0 20 0 a14 14 0 1 0 -28 0" fill="none" stroke="#3B352D" stroke-width="2.2"/></svg>' },
  { id: 'eggf',   name: 'Telur Fosil',      reward: 10, fact: 'Telur dino yang menjadi batu jutaan tahun.', svg: '<svg viewBox="0 0 64 64" width="52" height="52"><path d="M32 10 C18 10 12 26 12 38 C12 50 20 56 32 56 C44 56 52 50 52 38 C52 26 46 10 32 10 Z" fill="#E6D8C3" stroke="#3B352D" stroke-width="2.6"/><path d="M22 30 L30 34 L36 28 L44 35" fill="none" stroke="#6B5B4A" stroke-width="2.4"/></svg>' }
];

const FOSSIL_SETS = [
  {
    id: 'trex_gold', name: 'T-Rex Emas', color: '#E9C45A', stroke: '#8C6214',
    bones: ['Kepala', 'Leher', 'Badan', 'Tangan', 'Kaki', 'Ekor'],
    svg: (col = '#EFEAE1', st = '#3B352D', owned = null) => {
      const c = i => (!owned || owned.includes(i)) ? col : '#D8D3C8';
      const s = i => (!owned || owned.includes(i)) ? st : '#969084';
      return `<svg viewBox="0 0 240 160" class="w-full h-full" fill="none" aria-hidden="true">
      <path d="M40 106 Q18 96 10 74 Q32 88 68 88" stroke="${s(5)}" stroke-width="8" stroke-linecap="round"/><path d="M40 106 Q18 96 10 74 Q32 88 68 88" stroke="${c(5)}" stroke-width="4" stroke-linecap="round"/>
      <path d="M68 90 Q98 70 132 76" stroke="${s(2)}" stroke-width="10" stroke-linecap="round"/><path d="M68 90 Q98 70 132 76" stroke="${c(2)}" stroke-width="5" stroke-linecap="round"/>
      <path d="M84 78 Q88 106 94 114 M102 76 Q106 108 112 114 M120 78 Q124 106 128 112" stroke="${s(2)}" stroke-width="7" stroke-linecap="round"/><path d="M84 78 Q88 106 94 114 M102 76 Q106 108 112 114 M120 78 Q124 106 128 112" stroke="${c(2)}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M132 76 L146 46" stroke="${s(1)}" stroke-width="10" stroke-linecap="round"/><path d="M132 76 L146 46" stroke="${c(1)}" stroke-width="5" stroke-linecap="round"/>
      <path d="M138 40 Q158 22 192 32 L196 46 L168 48 L190 58 L160 62 L144 52 Z" fill="${c(0)}" stroke="${s(0)}" stroke-width="4" stroke-linejoin="round"/><circle cx="164" cy="36" r="5" fill="${s(0)}"/>
      <path d="M88 98 L76 128 L94 146 M112 98 L122 126 L138 146" stroke="${s(4)}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M88 98 L76 128 L94 146 M112 98 L122 126 L138 146" stroke="${c(4)}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="138" y1="88" x2="156" y2="96" stroke="${s(3)}" stroke-width="6" stroke-linecap="round"/><line x1="138" y1="88" x2="156" y2="96" stroke="${c(3)}" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
    }
  },
  {
    id: 'tricera_set', name: 'Triceratops', color: '#8BB2CC', stroke: '#3B5C73',
    bones: ['Kepala', 'Leher', 'Badan', 'Tangan', 'Kaki', 'Ekor'],
    svg: (col = '#EFEAE1', st = '#3B352D', owned = null) => {
      const c = i => (!owned || owned.includes(i)) ? col : '#D8D3C8';
      const s = i => (!owned || owned.includes(i)) ? st : '#969084';
      return `<svg viewBox="0 0 240 160" class="w-full h-full" fill="none" aria-hidden="true">
      <path d="M36 102 Q18 98 14 82 Q34 90 66 90" stroke="${s(5)}" stroke-width="9" stroke-linecap="round"/><path d="M36 102 Q18 98 14 82 Q34 90 66 90" stroke="${c(5)}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M62 88 Q98 62 132 76" stroke="${s(2)}" stroke-width="11" stroke-linecap="round"/><path d="M62 88 Q98 62 132 76" stroke="${c(2)}" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M78 82 Q82 114 90 118 M98 76 Q102 114 110 118 M118 78 Q122 112 128 116" stroke="${s(2)}" stroke-width="7" stroke-linecap="round"/><path d="M78 82 Q82 114 90 118 M98 76 Q102 114 110 118 M118 78 Q122 112 128 116" stroke="${c(2)}" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="126" y1="74" x2="144" y2="78" stroke="${s(1)}" stroke-width="11" stroke-linecap="round"/><line x1="126" y1="74" x2="144" y2="78" stroke="${c(1)}" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M136 80 L152 38 Q186 44 176 92 Z" fill="${c(0)}" stroke="${s(0)}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M168 62 L212 46 M166 78 L210 72" stroke="${s(0)}" stroke-width="7" stroke-linecap="round"/><path d="M168 62 L212 46 M166 78 L210 72" stroke="${c(0)}" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="164" cy="70" r="4.5" fill="${s(0)}"/>
      <path d="M74 96 L70 144 M94 96 L94 144" stroke="${s(4)}" stroke-width="9" stroke-linecap="round"/><path d="M74 96 L70 144 M94 96 L94 144" stroke="${c(4)}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M124 96 L124 144 M142 96 L146 144" stroke="${s(3)}" stroke-width="9" stroke-linecap="round"/><path d="M124 96 L124 144 M142 96 L146 144" stroke="${c(3)}" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`;
    }
  },
  {
    id: 'stego_set', name: 'Stegosaurus', color: '#89A87E', stroke: '#3F5C36',
    bones: ['Kepala', 'Leher', 'Badan', 'Tangan', 'Kaki', 'Ekor'],
    svg: (col = '#EFEAE1', st = '#3B352D', owned = null) => {
      const c = i => (!owned || owned.includes(i)) ? col : '#D8D3C8';
      const s = i => (!owned || owned.includes(i)) ? st : '#969084';
      return `<svg viewBox="0 0 240 160" class="w-full h-full" fill="none" aria-hidden="true">
      <polygon points="74,78 86,44 98,74" fill="${c(2)}" stroke="${s(2)}" stroke-width="3.5" stroke-linejoin="round"/>
      <polygon points="98,72 112,34 126,70" fill="${c(2)}" stroke="${s(2)}" stroke-width="3.5" stroke-linejoin="round"/>
      <polygon points="124,72 138,40 150,76" fill="${c(2)}" stroke="${s(2)}" stroke-width="3.5" stroke-linejoin="round"/>
      <polygon points="50,92 58,64 68,84" fill="${c(5)}" stroke="${s(5)}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M22 92 L12 68 M34 94 L22 72" stroke="${s(5)}" stroke-width="5" stroke-linecap="round"/>
      <path d="M26 102 Q48 88 70 86" stroke="${s(5)}" stroke-width="11" stroke-linecap="round"/><path d="M26 102 Q48 88 70 86" stroke="${c(5)}" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M68 86 Q106 66 154 90" stroke="${s(2)}" stroke-width="11" stroke-linecap="round"/><path d="M68 86 Q106 66 154 90" stroke="${c(2)}" stroke-width="5.5" stroke-linecap="round"/>
      <line x1="152" y1="90" x2="176" y2="104" stroke="${s(1)}" stroke-width="10" stroke-linecap="round"/><line x1="152" y1="90" x2="176" y2="104" stroke="${c(1)}" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="188" cy="106" rx="18" ry="11" fill="${c(0)}" stroke="${s(0)}" stroke-width="4"/><circle cx="192" cy="104" r="3.5" fill="${s(0)}"/>
      <path d="M84 96 L82 144 M104 96 L104 144" stroke="${s(4)}" stroke-width="9" stroke-linecap="round"/><path d="M84 96 L82 144 M104 96 L104 144" stroke="${c(4)}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M136 96 L136 144 M154 96 L156 144" stroke="${s(3)}" stroke-width="9" stroke-linecap="round"/><path d="M136 96 L136 144 M154 96 L156 144" stroke="${c(3)}" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`;
    }
  },
  {
    id: 'ptero_set', name: 'Pteranodon', color: '#B59BC7', stroke: '#5B4270',
    bones: ['Kepala', 'Leher', 'Badan', 'Tangan', 'Kaki', 'Ekor'],
    svg: (col = '#EFEAE1', st = '#3B352D', owned = null) => {
      const c = i => (!owned || owned.includes(i)) ? col : '#D8D3C8';
      const s = i => (!owned || owned.includes(i)) ? st : '#969084';
      return `<svg viewBox="0 0 240 160" class="w-full h-full" fill="none" aria-hidden="true">
      <path d="M120 82 Q68 28 16 56 Q56 84 108 92 Z" fill="${c(3)}" stroke="${s(3)}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M120 82 Q172 28 224 56 Q184 84 132 92 Z" fill="${c(3)}" stroke="${s(3)}" stroke-width="4" stroke-linejoin="round"/>
      <ellipse cx="120" cy="90" rx="18" ry="14" fill="${c(2)}" stroke="${s(2)}" stroke-width="4"/>
      <line x1="120" y1="78" x2="120" y2="66" stroke="${s(1)}" stroke-width="8" stroke-linecap="round"/><line x1="120" y1="78" x2="120" y2="66" stroke="${c(1)}" stroke-width="4" stroke-linecap="round"/>
      <path d="M120 76 L104 36 L134 52 Z" fill="${c(0)}" stroke="${s(0)}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="120" cy="64" r="3.5" fill="${s(0)}"/>
      <path d="M120 104 L114 118 L126 118 Z" fill="${c(5)}" stroke="${s(5)}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M120 92 L106 138 M120 92 L134 138" stroke="${s(4)}" stroke-width="7" stroke-linecap="round"/><path d="M120 92 L106 138 M120 92 L134 138" stroke="${c(4)}" stroke-width="3.5" stroke-linecap="round"/>
    </svg>`;
    }
  },
  {
    id: 'bronto_set', name: 'Brachiosaurus', color: '#7CA89E', stroke: '#365C54',
    bones: ['Kepala', 'Leher', 'Badan', 'Tangan', 'Kaki', 'Ekor'],
    svg: (col = '#EFEAE1', st = '#3B352D', owned = null) => {
      const c = i => (!owned || owned.includes(i)) ? col : '#D8D3C8';
      const s = i => (!owned || owned.includes(i)) ? st : '#969084';
      return `<svg viewBox="0 0 240 160" class="w-full h-full" fill="none" aria-hidden="true">
      <path d="M26 122 Q44 106 76 102" stroke="${s(5)}" stroke-width="10" stroke-linecap="round"/><path d="M26 122 Q44 106 76 102" stroke="${c(5)}" stroke-width="5" stroke-linecap="round"/>
      <path d="M74 102 Q104 82 134 86" stroke="${s(2)}" stroke-width="12" stroke-linecap="round"/><path d="M74 102 Q104 82 134 86" stroke="${c(2)}" stroke-width="6" stroke-linecap="round"/>
      <path d="M88 94 Q92 120 98 124 M106 88 Q110 120 116 124 M124 88 Q128 118 134 122" stroke="${s(2)}" stroke-width="7" stroke-linecap="round"/><path d="M88 94 Q92 120 98 124 M106 88 Q110 120 116 124 M124 88 Q128 118 134 122" stroke="${c(2)}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M134 86 Q152 60 172 28" stroke="${s(1)}" stroke-width="12" stroke-linecap="round"/><path d="M134 86 Q152 60 172 28" stroke="${c(1)}" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="188" cy="26" rx="18" ry="12" fill="${c(0)}" stroke="${s(0)}" stroke-width="4"/><circle cx="192" cy="24" r="3.5" fill="${s(0)}"/>
      <path d="M78 102 L76 148 M96 102 L96 148" stroke="${s(4)}" stroke-width="9" stroke-linecap="round"/><path d="M78 102 L76 148 M96 102 L96 148" stroke="${c(4)}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M128 96 L128 148 M142 96 L146 148" stroke="${s(3)}" stroke-width="9" stroke-linecap="round"/><path d="M128 96 L128 148 M142 96 L146 148" stroke="${c(3)}" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`;
    }
  }
];

function fossilPartSVG(partIdx, col = '#E9C45A', st = '#8C6214', size = 40) {
  const parts = [
    // 0: Kepala
    `<path d="M8 22 Q10 10 26 11 L38 15 L40 23 L26 24 L36 30 L18 32 L10 27 Z" fill="${col}" stroke="${st}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="24" cy="18" r="2.8" fill="${st}"/>`,
    // 1: Leher
    `<path d="M12 36 Q18 22 30 12" stroke="${st}" stroke-width="10" stroke-linecap="round"/><path d="M12 36 Q18 22 30 12" stroke="${col}" stroke-width="5.5" stroke-linecap="round"/><line x1="15" y1="27" x2="21" y2="30" stroke="${st}" stroke-width="2" stroke-linecap="round"/><line x1="21" y1="19" x2="27" y2="22" stroke="${st}" stroke-width="2" stroke-linecap="round"/>`,
    // 2: Badan (tulang rusuk)
    `<path d="M10 22 Q24 14 38 22" stroke="${st}" stroke-width="5" stroke-linecap="round"/><path d="M10 22 Q24 14 38 22" stroke="${col}" stroke-width="2.6" stroke-linecap="round"/><path d="M14 20 Q16 32 20 34 M24 17 Q26 32 29 34 M34 20 Q36 31 38 33" stroke="${st}" stroke-width="4.5" stroke-linecap="round"/><path d="M14 20 Q16 32 20 34 M24 17 Q26 32 29 34 M34 20 Q36 31 38 33" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/>`,
    // 3: Tangan / Cakar depan
    `<path d="M12 16 L24 22 L32 30" stroke="${st}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 16 L24 22 L32 30" stroke="${col}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 30 L39 29 M32 30 L36 36" stroke="${st}" stroke-width="2.4" stroke-linecap="round"/>`,
    // 4: Kaki belakang
    `<path d="M18 9 L14 24 L26 36 L36 38" stroke="${st}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 9 L14 24 L26 36 L36 38" stroke="${col}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>`,
    // 5: Ekor
    `<path d="M39 28 Q22 30 9 14" stroke="${st}" stroke-width="7.5" stroke-linecap="round"/><path d="M39 28 Q22 30 9 14" stroke="${col}" stroke-width="3.8" stroke-linecap="round"/>`
  ];
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true">${parts[partIdx] || parts[0]}</svg>`;
}

function habitatSceneSVG(id) {
  const scenes = {
    fern:    `<rect width="160" height="84" fill="#DCE9DB"/><circle cx="132" cy="20" r="10" fill="#E8C972"/><path d="M0 54 Q40 34 86 52 Q126 36 160 52 V84 H0 Z" fill="#8FB594"/><path d="M0 64 Q56 56 112 66 Q140 60 160 64 V84 H0 Z" fill="#5E8565"/><path d="M24 62 V38 M24 44 Q14 40 12 48 M24 44 Q34 40 36 48 M118 62 V42 M118 48 Q109 44 107 52 M118 48 Q127 44 129 52" stroke="#3D5C43" stroke-width="3" stroke-linecap="round"/>`,
    swamp:   `<rect width="160" height="84" fill="#CFE3E0"/><path d="M0 48 Q45 36 92 48 Q125 38 160 48 V84 H0 Z" fill="#7EA8A2"/><rect y="56" width="160" height="28" fill="#4D7D78"/><path d="M20 66 Q38 62 56 66 M94 72 Q114 68 134 72" stroke="#A7CCC8" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="42" cy="60" rx="10" ry="3.5" fill="#6E9475"/><ellipse cx="118" cy="64" rx="11" ry="3.5" fill="#6E9475"/>`,
    canyon:  `<rect width="160" height="84" fill="#F0DEC9"/><circle cx="30" cy="22" r="11" fill="#E8C972"/><path d="M0 58 L22 34 H50 L62 58 H88 L104 28 H138 L152 58 H160 V84 H0 Z" fill="#C97F66"/><path d="M0 64 Q55 58 110 66 Q138 62 160 66 V84 H0 Z" fill="#A65E47"/>`,
    volcano: `<rect width="160" height="84" fill="#E6D6CE"/><circle cx="80" cy="18" r="12" fill="#C8B6AE" opacity=".6"/><circle cx="94" cy="12" r="8" fill="#C8B6AE" opacity=".45"/><polygon points="44,68 70,26 94,26 120,68" fill="#735750"/><path d="M70 26 L82 18 L94 26 Z" fill="#D97766"/><path d="M76 26 L78 44 L84 38 L88 26" fill="#E6A15C"/><rect y="64" width="160" height="20" fill="#5A423C"/>`,
    beach:   `<rect width="160" height="84" fill="#D4E6EE"/><circle cx="128" cy="20" r="10" fill="#E8C972"/><rect y="48" width="160" height="18" fill="#5D90B5"/><path d="M0 62 Q40 54 80 62 Q120 70 160 60 V84 H0 Z" fill="#DECAA2"/><circle cx="48" cy="70" r="6" fill="#E6D8C3" stroke="#8C7B66" stroke-width="1.5"/>`,
    ice:     `<rect width="160" height="84" fill="#DCEAF2"/><polygon points="10,64 38,24 66,64" fill="#B8D4E6"/><polygon points="88,64 118,20 148,64" fill="#A7C8DD"/><rect y="62" width="160" height="22" fill="#F2F7FA"/><polygon points="28,64 42,38 56,64" fill="#628EA8"/><polygon points="116,64 128,42 140,64" fill="#628EA8"/>`,
    amber:   `<rect width="160" height="84" fill="#EFE5D1"/><path d="M0 84 V32 Q45 8 80 28 Q120 8 160 32 V84 Z" fill="#C9AE7F"/><polygon points="34,70 46,34 58,70" fill="#E69E45" stroke="#8C5314" stroke-width="1.6"/><polygon points="70,72 84,26 98,72" fill="#F2C94C" stroke="#8C6214" stroke-width="1.6"/><polygon points="106,70 116,42 126,70" fill="#D6863E" stroke="#8C5314" stroke-width="1.6"/><rect y="66" width="160" height="18" fill="#8F6A3C"/>`,
    sky:     `<rect width="160" height="84" fill="#E3E0EE"/><path d="M18 52 Q36 30 70 48 Q106 28 142 52" fill="none" stroke="#D97766" stroke-width="5"/><path d="M26 56 Q44 38 72 52 Q100 36 134 56" fill="none" stroke="#E8C972" stroke-width="5"/><path d="M34 60 Q52 46 74 56 Q96 44 126 60" fill="none" stroke="#6FA3C7" stroke-width="4"/><path d="M0 68 Q22 52 44 64 Q76 50 108 66 Q134 52 160 64 V84 H0 Z" fill="#FFFFFF"/>`
  };
  return `<svg viewBox="0 0 160 84" class="w-full h-full block" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scenes[id] || scenes.fern}</svg>`;
}

// =========================================================================
// PERSISTENT STATE
// =========================================================================
const STORAGE_KEY = 'lembah_dino_calistung_v1';
const DEFAULT_STATE = {
  childName: '',
  childAge: '',
  stars: 0,
  coins: 10,
  voiceEnabled: true,
  voiceMode: 'mp3',
  unlockAll: false,
  activeHabitat: 'fern',
  ownedHabitats: ['fern'],
  activeDino: 'bronto',
  ownedDinos: ['bronto'],
  activeAcc: 'none',
  ownedAccs: ['none'],
  ownedDecos: ['fern'],
  parkItems: [
    { uid: 1, kind: 'dino', id: 'bronto', x: 0.45, y: 0.66 },
    { uid: 2, kind: 'deco', id: 'fern',   x: 0.20, y: 0.72 }
  ],
  foundFossils: [],
  fossilBonusClaimed: false,
  fossilSetIdx: 0,
  collectedBones: {},
  assembledSets: [],
  dinoFood: 0,
  dinoFed: {},
  eggWarmth: 0,
  incubatingEggs: [],
  mathLevel: 1,
  mathStep: 0,
  scores: {
    read:    { ok: 0, total: 0 },
    math:    { ok: 0, total: 0 },
    english: { ok: 0, total: 0 },
    fosil:   { ok: 0, total: 0 }
  },
  stats: { readCount: 0, writeCount: 0, mathCount: 0, englishCount: 0, digCount: 0 }
};

function footprintSVG(label, isMissing = false) {
  const fill = isMissing ? 'rgba(201,116,94,0.12)' : 'rgba(78,115,86,0.16)';
  const stroke = isMissing ? '#B8624C' : '#4E7356';
  const dash = isMissing ? ' stroke-dasharray="4 3"' : '';
  return `<svg width="68" height="74" viewBox="0 0 64 70" fill="none" aria-label="${label}">
    <ellipse cx="16" cy="20" rx="6" ry="11" transform="rotate(-18 16 20)" fill="${fill}" stroke="${stroke}" stroke-width="2"${dash}/>
    <ellipse cx="32" cy="14" rx="6.5" ry="12" fill="${fill}" stroke="${stroke}" stroke-width="2"${dash}/>
    <ellipse cx="48" cy="20" rx="6" ry="11" transform="rotate(18 48 20)" fill="${fill}" stroke="${stroke}" stroke-width="2"${dash}/>
    <path d="M14 44 C14 31, 50 31, 50 44 C50 58, 41 64, 32 64 C23 64, 14 58, 14 44 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.2"${dash}/>
    <text x="32" y="51" text-anchor="middle" font-family="Fredoka, system-ui, sans-serif" font-size="20" font-weight="600" fill="${isMissing ? '#9E4E3A' : '#252E28'}">${label}</text>
  </svg>`;
}

let state = loadState();
function loadState() {
  try {
    const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!p) return JSON.parse(JSON.stringify(DEFAULT_STATE));
    const baseScores = JSON.parse(JSON.stringify(DEFAULT_STATE.scores));
    const savedScores = p.scores || {};
    Object.keys(baseScores).forEach(k => {
      if (savedScores[k]) {
        baseScores[k] = {
          ok: Number(savedScores[k].ok) || 0,
          total: Number(savedScores[k].total) || 0
        };
      }
    });
    return {
      ...JSON.parse(JSON.stringify(DEFAULT_STATE)),
      ...p,
      ownedHabitats: Array.isArray(p.ownedHabitats) ? p.ownedHabitats : ['fern'],
      ownedDinos: Array.isArray(p.ownedDinos) ? p.ownedDinos : ['bronto'],
      ownedAccs: Array.isArray(p.ownedAccs) ? p.ownedAccs : ['none'],
      ownedDecos: Array.isArray(p.ownedDecos) ? p.ownedDecos : ['fern'],
      parkItems: Array.isArray(p.parkItems) ? p.parkItems : DEFAULT_STATE.parkItems.slice(),
      foundFossils: Array.isArray(p.foundFossils) ? p.foundFossils : [],
      collectedBones: (p.collectedBones && typeof p.collectedBones === 'object') ? p.collectedBones : {},
      assembledSets: Array.isArray(p.assembledSets) ? p.assembledSets : [],
      dinoFed: (p.dinoFed && typeof p.dinoFed === 'object') ? p.dinoFed : {},
      incubatingEggs: Array.isArray(p.incubatingEggs) ? p.incubatingEggs : [],
      scores: baseScores,
      stats: { ...DEFAULT_STATE.stats, ...(p.stats || {}) }
    };
  } catch (_) {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
}

function recordScore(area, isCorrect) {
  if (!state.scores) state.scores = JSON.parse(JSON.stringify(DEFAULT_STATE.scores));
  if (!state.scores[area]) state.scores[area] = { ok: 0, total: 0 };
  state.scores[area].total += 1;
  if (isCorrect) state.scores[area].ok += 1;
  saveState();
}

function getScoreSummary() {
  const areas = [
    { key: 'read',    label: 'Baca & Tulis', color: '#4E7356' },
    { key: 'math',    label: 'Hitung 1–20',  color: '#B8624C' },
    { key: 'english', label: 'English',      color: '#4B7A9E' },
    { key: 'fosil',   label: 'Memori Fosil', color: '#9A7222' }
  ];
  let sumOk = 0, sumTotal = 0;
  const rows = areas.map(a => {
    const s = (state.scores && state.scores[a.key]) || { ok: 0, total: 0 };
    sumOk += s.ok; sumTotal += s.total;
    const pct = s.total > 0 ? Math.round((s.ok / s.total) * 100) : null;
    return { ...a, ok: s.ok, total: s.total, pct };
  });
  const overall = sumTotal > 0 ? Math.round((sumOk / sumTotal) * 100) : null;
  let grade = 'Belum ada nilai';
  if (overall !== null) {
    if (overall >= 90) grade = 'Sangat Baik';
    else if (overall >= 75) grade = 'Baik';
    else if (overall >= 60) grade = 'Cukup';
    else grade = 'Perlu Latihan';
  }
  return { overall, grade, sumOk, sumTotal, rows };
}
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  updateHeader();
}

// =========================================================================
// AUDIO ENGINE (SFX + BUNDLED MP3 id-ID / en-US + TTS FALLBACK)
// =========================================================================
let audioCtx = null;
function playTone(freq, dur = 0.14, type = 'sine', vol = 0.1, delay = 0) {
  if (!state.voiceEnabled) return;
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    const t = audioCtx.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  } catch (_) {}
}
const sfx = {
  pop()     { playTone(520, 0.09, 'sine', 0.09); },
  softNo()  { playTone(260, 0.16, 'triangle', 0.09); playTone(215, 0.2, 'triangle', 0.08, 0.1); },
  coin()    { playTone(784, 0.09, 'sine', 0.09); playTone(1046, 0.18, 'sine', 0.1, 0.08); },
  success() { playTone(523, 0.11, 'triangle', 0.1); playTone(659, 0.13, 'triangle', 0.1, 0.09); playTone(784, 0.2, 'triangle', 0.11, 0.18); },
  hatch()   { playTone(440, 0.1, 'triangle', 0.1); playTone(587, 0.12, 'triangle', 0.1, 0.1); playTone(880, 0.28, 'sine', 0.12, 0.22); }
};

let activeAudio = null;
function stopActiveAudio() {
  if (activeAudio) {
    try { activeAudio.pause(); activeAudio.currentTime = 0; } catch (_) {}
    activeAudio = null;
  }
  if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (_) {} }
}

function playMp3File(src, onEnd) {
  stopActiveAudio();
  if (!state.voiceEnabled) { if (onEnd) setTimeout(onEnd, 350); return; }
  const a = new Audio(src);
  activeAudio = a;
  let done = false;
  const finish = () => { if (!done) { done = true; activeAudio = null; if (onEnd) onEnd(); } };
  a.onended = finish;
  a.onerror = () => { activeAudio = null; if (onEnd) onEnd(); };
  const p = a.play();
  if (p && p.catch) p.catch(() => finish());
}

function playMp3Seq(files, onEnd) {
  stopActiveAudio();
  const list = files.filter(Boolean);
  if (!list.length || !state.voiceEnabled) { if (onEnd) setTimeout(onEnd, 300); return; }
  let i = 0;
  function next() {
    if (i >= list.length || !state.voiceEnabled) { activeAudio = null; if (onEnd) onEnd(); return; }
    const a = new Audio(list[i++]);
    activeAudio = a;
    a.onended = () => setTimeout(next, 90);
    a.onerror = () => next();
    const p = a.play();
    if (p && p.catch) p.catch(() => next());
  }
  next();
}

function speak(text, opts = {}) {
  const lang = opts.lang || 'id-ID';
  const onEnd = opts.onEnd;
  if (!state.voiceEnabled) { if (onEnd) setTimeout(onEnd, 350); return; }

  const lower = String(text || '').toLowerCase().trim();
  if (state.voiceMode === 'mp3') {
    if (opts.mp3) return playMp3File(opts.mp3, onEnd);
    if (lang === 'en-US') {
      const slug = lower.replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
      return playMp3File(`./audio/en/${slug}.mp3`, onEnd);
    }
    if (/kurang tepat/.test(lower)) return playMp3File('./audio/fx/kurang_tepat.mp3', onEnd);
    if (/benar sekali|hebat/.test(lower)) return playMp3File('./audio/fx/benar.mp3', onEnd);
    const fossilHit = FOSSILS.find(f => lower.includes(f.name.toLowerCase()));
    if (fossilHit) return playMp3File(`./audio/fx/got_${fossilHit.id}.mp3`, onEnd);
    if (/fosil/.test(lower)) return playMp3File('./audio/fx/fosil.mp3', onEnd);
    const mathToks = lower.match(/\b(\d{1,2}|tambah|kurang)\b/g);
    if (mathToks && /tambah|kurang/.test(lower)) {
      const files = [];
      mathToks.forEach(tok => {
        if (tok === 'tambah') files.push('./audio/op/tambah.mp3');
        else if (tok === 'kurang') files.push('./audio/op/kurang.mp3');
        else { const n = parseInt(tok, 10); if (n >= 0 && n <= 20) files.push(`./audio/num/${n}.mp3`); }
      });
      files.push('./audio/op/samadengan.mp3');
      return playMp3Seq(files, onEnd);
    }
  }

  if (!('speechSynthesis' in window)) { if (onEnd) setTimeout(onEnd, 450); return; }
  try {
    stopActiveAudio();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = lang === 'en-US' ? 0.88 : 0.9;
    u.pitch = 1.08;
    const vs = window.speechSynthesis.getVoices();
    const hit = vs.find(v => v.lang && v.lang.toLowerCase().startsWith(lang.slice(0, 2)));
    if (hit) u.voice = hit;
    if (onEnd) {
      let called = false;
      const done = () => { if (!called) { called = true; onEnd(); } };
      u.onend = done; u.onerror = done;
      setTimeout(done, 4200);
    }
    window.speechSynthesis.speak(u);
  } catch (_) {
    if (onEnd) onEnd();
  }
}

// =========================================================================
// REWARDS, TOAST, FLOATING POPUPS, HEADER & TAB NAVIGATION
// =========================================================================
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast-banner');
  if (!el) return;
  document.getElementById('toast-text').textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3400);
}

function spawnFloat(anchorId, label, color = '#9A6B16', delay = 0) {
  setTimeout(() => {
    const a = document.getElementById(anchorId);
    if (!a) return;
    const r = a.getBoundingClientRect();
    if (!r.width) return;
    const pop = document.createElement('div');
    pop.className = 'float-gain-pop';
    pop.style.color = color;
    pop.style.left = `${Math.min(window.innerWidth - 90, Math.max(8, r.right - 26))}px`;
    pop.style.top = `${Math.max(8, r.top - 8)}px`;
    pop.innerHTML = label;
    document.body.appendChild(pop);
    setTimeout(() => pop.remove(), 1250);
  }, delay);
}

function awardCoins(stars = 1, coins = 3) {
  state.stars += stars;
  state.coins += coins;
  saveState();
  if (stars > 0) spawnFloat('hdr-stars-pill', `+${stars} ${starSVG(13)}`, '#8F6719', 0);
  if (coins > 0) spawnFloat('hdr-coins-pill', `+${coins} ${coinSVG(13)}`, '#8C6214', 110);
}

function updateHeader() {
  const s = document.getElementById('hdr-stars');
  const c = document.getElementById('hdr-coins');
  const n = document.getElementById('hdr-profile-label');
  const p = document.getElementById('hdr-dino-icon');
  if (s) s.textContent = String(state.stars);
  if (c) c.textContent = String(state.coins);
  if (n) n.textContent = state.childName || 'Nama';
  if (p) p.innerHTML = dinoSVG(state.activeDino, 32, state.activeAcc);
}

let activeTab = 'lembah';
function switchTab(tab) {
  if (activeTab === 'baca' && tab !== 'baca' && typeof stopBacaMic === 'function') stopBacaMic();
  activeTab = tab;
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
  const target = document.getElementById(`tab-${tab}`);
  if (target) target.classList.remove('hidden');
  document.querySelectorAll('.nav-tab').forEach(btn => {
    const on = btn.dataset.tab === tab;
    btn.style.background = on ? 'rgba(110, 148, 117, 0.24)' : 'var(--card)';
    btn.style.borderColor = on ? '#5C8263' : 'var(--border)';
  });
  sfx.pop();
  requestAnimationFrame(() => {
    if (tab === 'lembah' && typeof renderLembah === 'function') renderLembah();
    if (tab === 'baca' && typeof renderBacaTab === 'function') renderBacaTab();
    if (tab === 'hitung' && typeof renderHitungTab === 'function') renderHitungTab();
    if (tab === 'english' && typeof renderEnglishTab === 'function') renderEnglishTab();
    if (tab === 'fosil' && typeof initFosilDig === 'function') initFosilDig(false);
    if (tab === 'taman' && typeof renderTamanTab === 'function') renderTamanTab();
  });
}
