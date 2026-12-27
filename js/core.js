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
  return `<img src="./assets/coin.png" alt="Koin" width="${size}" height="${size}" class="inline-block shrink-0 ${cls}" style="width:${size}px;height:${size}px;object-fit:contain;vertical-align:-0.2em;pointer-events:none" draggable="false" />`;
}
function starSVG(size = 16) {
  return `<img src="./assets/ui_star.png" alt="Bintang" width="${size}" height="${size}" class="inline-block shrink-0" style="width:${size}px;height:${size}px;object-fit:contain;vertical-align:-0.2em;pointer-events:none" draggable="false" />`;
}
function eggSVG(color = '#DCE9DB', spot = '#6E9475', size = 44) {
  const map = {
    '#DCE9DB': 'bronto', '#F4DDD5': 'trex', '#E9EEDC': 'stego', '#DCEAF2': 'tricera',
    '#EAE2F0': 'ptero', '#EFE4D7': 'ankylo', '#D7EBE8': 'spino', '#DCE5F0': 'diplo',
    '#EFEAE1': 'trex', '#F4EFE6': 'trex'
  };
  const key = map[String(color).toUpperCase()] || map[color] || 'bronto';
  return `<img src="./assets/egg_${key}.png" alt="Telur ${key}" width="${size}" height="${size}" style="width:${size}px;height:${size}px;object-fit:contain;display:inline-block;pointer-events:none" draggable="false" />`;
}
function lockSVG(size = 15) {
  return `<img src="./assets/ui_lock.png" alt="Terkunci" width="${size}" height="${size}" class="inline-block shrink-0" style="width:${size}px;height:${size}px;object-fit:contain;vertical-align:-0.2em;pointer-events:none" draggable="false" />`;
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
  const safeId = ['bronto','trex','stego','tricera','ptero','ankylo','spino','diplo'].includes(id) ? id : 'bronto';
  // Explicit per-accessory anchors (% inside square object-fit:contain box)
  // w = fraction of container size, r = rotation deg
  const DINO_IMG_ANCHOR = {
    bronto: {
      hat:     { x: 82,   y: 13.0, w: 0.24, r: 6 },
      crown:   { x: 82,   y: 10.5, w: 0.20, r: 6 },
      glasses: { x: 83.5, y: 21.0, w: 0.18, r: 0 },
      amber:   { x: 78,   y: 45.0, w: 0.15, r: 0 }
    },
    trex: {
      hat:     { x: 72.5, y: 11.5, w: 0.28, r: 10 },
      crown:   { x: 72.5, y: 9.0,  w: 0.24, r: 10 },
      glasses: { x: 75.5, y: 21.0, w: 0.21, r: 2 },
      amber:   { x: 70,   y: 46.0, w: 0.17, r: 0 }
    },
    stego: {
      hat:     { x: 82,   y: 40.5, w: 0.22, r: 8 },
      crown:   { x: 82,   y: 38.0, w: 0.18, r: 8 },
      glasses: { x: 84,   y: 49.0, w: 0.16, r: 2 },
      amber:   { x: 74,   y: 57.0, w: 0.15, r: 0 }
    },
    tricera: {
      hat:     { x: 73,   y: 31.0, w: 0.25, r: 8 },
      crown:   { x: 73,   y: 28.5, w: 0.22, r: 8 },
      glasses: { x: 78,   y: 44.5, w: 0.19, r: 4 },
      amber:   { x: 69,   y: 60.5, w: 0.16, r: 0 }
    },
    ptero: {
      hat:     { x: 50,   y: 24.5, w: 0.24, r: 8 },
      crown:   { x: 50,   y: 22.0, w: 0.20, r: 8 },
      glasses: { x: 55.0, y: 36.0, w: 0.19, r: -4 },
      amber:   { x: 50,   y: 54.5, w: 0.16, r: 0 }
    },
    ankylo: {
      hat:     { x: 80,   y: 35.5, w: 0.23, r: 10 },
      crown:   { x: 80,   y: 33.5, w: 0.20, r: 10 },
      glasses: { x: 83,   y: 46.0, w: 0.18, r: 4 },
      amber:   { x: 72,   y: 59.5, w: 0.15, r: 0 }
    },
    spino: {
      hat:     { x: 74.5, y: 17.0, w: 0.25, r: 12 },
      crown:   { x: 74.5, y: 14.5, w: 0.21, r: 12 },
      glasses: { x: 78,   y: 25.8, w: 0.19, r: 4 },
      amber:   { x: 71,   y: 48.5, w: 0.16, r: 0 }
    },
    diplo: {
      hat:     { x: 82,   y: 8.0,  w: 0.22, r: 8 },
      crown:   { x: 82,   y: 5.5,  w: 0.18, r: 8 },
      glasses: { x: 85,   y: 16.0, w: 0.17, r: 0 },
      amber:   { x: 77,   y: 42.5, w: 0.15, r: 0 }
    }
  };
  const cfg = DINO_IMG_ANCHOR[safeId][accId];
  let accHtml = '';
  if (cfg && ['hat','glasses','crown','amber'].includes(accId)) {
    const px = (size * cfg.w).toFixed(1);
    const st = `position:absolute;left:${cfg.x}%;top:${cfg.y}%;width:${px}px;height:${px}px;object-fit:contain;transform:translate(-50%,-50%) rotate(${cfg.r || 0}deg);pointer-events:none`;
    accHtml = `<img src="./assets/acc_${accId}.png" alt="${accId}" style="${st}" draggable="false" />`;
  }
  return `<span style="position:relative;display:inline-flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;flex-shrink:0"><img src="./assets/dino_${safeId}.png" alt="${safeId}" style="width:100%;height:100%;object-fit:contain;pointer-events:none" draggable="false" />${accHtml}</span>`;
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
  { id: 'crown',   name: 'Mahkota Emas',   cost: 60 },
  { id: 'amber',   name: 'Kalung Amber',   cost: 80 }
];

// Hewan purba rahasia (TIDAK bisa dibeli pakai koin — hanya dari Hitung 1–20 di tiap habitat)
const SECRET_ANIMALS = [
  { id: 'dodo',       hab: 'fern',    name: 'Burung Dodo',    fact: 'Burung purba ramah yang suka tinggal di padang pakis.' },
  { id: 'sarco',      hab: 'swamp',   name: 'Buaya Purba',    fact: 'Sarcosuchus raksasa yang ahli berenang di rawa purba.' },
  { id: 'saber',      hab: 'canyon',  name: 'Sabertooth',     fact: 'Harimau purba bertaring panjang dari ngarai berbatu.' },
  { id: 'dimetro',    hab: 'volcano', name: 'Dimetrodon',     fact: 'Reptil purba berlayar punggung yang suka berjemur hangat.' },
  { id: 'archelon',   hab: 'beach',   name: 'Penyu Purba',    fact: 'Archelon, penyu laut raksasa sahabat pantai fosil.' },
  { id: 'mammoth',    hab: 'ice',     name: 'Mammoth',        fact: 'Gajah purba berbulu tebal dari hutan pinus es.' },
  { id: 'glypto',     hab: 'amber',   name: 'Glyptodon',      fact: 'Armadillo purba bercangkang kuat penjaga gua amber.' },
  { id: 'argentavis', hab: 'sky',     name: 'Elang Purba',    fact: 'Burung raksasa Argentavis penguasa puncak awan dino.' }
];

function getSecretByHabitat(habId) {
  return SECRET_ANIMALS.find(x => x.hab === habId) || SECRET_ANIMALS[0];
}

function secretAnimalSVG(id, size = 60, locked = false) {
  const safe = SECRET_ANIMALS.some(x => x.id === id) ? id : 'dodo';
  const filt = locked ? 'filter:brightness(0) opacity(0.24);' : '';
  return `<img src="./assets/secret_${safe}.png" alt="${safe}" width="${size}" height="${size}" style="width:${size}px;height:${size}px;object-fit:contain;display:inline-block;pointer-events:none;${filt}" draggable="false" />`;
}

const PRELOAD_IMAGES = [
  ...['trex_gold','tricera_set','stego_set','ptero_set','bronto_set'].map(k => `./assets/fossil_${k}.png`),
  ...['bronto','trex','stego','tricera','ptero','ankylo','spino','diplo'].map(k => `./assets/dino_${k}.png`),
  ...['bronto','trex','stego','tricera','ptero','ankylo','spino','diplo'].map(k => `./assets/egg_${k}.png`),
  ...SECRET_ANIMALS.map(s => `./assets/secret_${s.id}.png`),
  ...['fern','rock','pine','nest','volcano','pond'].map(k => `./assets/deco_${k}.png`),
  ...['hat','glasses','crown','amber'].map(k => `./assets/acc_${k}.png`),
  ...[0,1,2,3,4,5].map(i => `./assets/bone_${i}.png`),
  ...['apple','ball','bird','book','cat','chair','cup','dog','fish','frog','leaf','lion','sun','table','turtle'].map(k => `./assets/en_${k}.png`),
  ...['lembah','baca','hitung','english','fosil','taman','profile','star','voice','parent','lock'].map(k => `./assets/ui_${k}.png`),
  './assets/coin.png'
];

function decoSVG(id, size = 48) {
  if (id === 'skeleton') return fossilSkeletonHTML('trex_gold', size);
  const safeId = ['fern','rock','pine','nest','volcano','pond'].includes(id) ? id : 'fern';
  return `<img src="./assets/deco_${safeId}.png" alt="${safeId}" style="width:${size}px;height:${size}px;object-fit:contain;display:inline-block;pointer-events:none" draggable="false" />`;
}
function fossilSkeletonHTML(setId, width = 120, isGray = false) {
  const safe = ['trex_gold','tricera_set','stego_set','ptero_set','bronto_set'].includes(setId) ? setId : 'trex_gold';
  const filt = isGray ? 'filter:grayscale(1) opacity(0.35);' : '';
  return `<img src="./assets/fossil_${safe}.png" alt="${safe}" style="width:${width}px;height:auto;max-height:${Math.round(width * 0.78)}px;object-fit:contain;display:inline-block;pointer-events:none;${filt}" draggable="false" />`;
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

const FOSSIL_PART_CLIPS = {
  trex_gold:   [
    'polygon(68% 0%, 100% 0%, 100% 42%, 68% 42%)',   // 0: Kepala
    'polygon(58% 12%, 75% 12%, 75% 42%, 58% 42%)',  // 1: Leher
    'polygon(32% 18%, 68% 18%, 68% 58%, 32% 58%)',  // 2: Badan
    'polygon(62% 40%, 88% 40%, 88% 72%, 62% 72%)',  // 3: Tangan
    'polygon(32% 52%, 66% 52%, 66% 100%, 32% 100%)',// 4: Kaki
    'polygon(0% 18%, 36% 18%, 36% 65%, 0% 65%)'     // 5: Ekor
  ],
  tricera_set: [
    'polygon(60% 0%, 100% 0%, 100% 68%, 60% 68%)',  // 0: Kepala
    'polygon(52% 18%, 68% 18%, 68% 68%, 52% 68%)',  // 1: Leher
    'polygon(24% 14%, 58% 14%, 58% 68%, 24% 68%)',  // 2: Badan
    'polygon(54% 60%, 82% 60%, 82% 100%, 54% 100%)',// 3: Tangan
    'polygon(22% 58%, 54% 58%, 54% 100%, 22% 100%)',// 4: Kaki
    'polygon(0% 35%, 28% 35%, 28% 82%, 0% 82%)'     // 5: Ekor
  ],
  stego_set: [
    'polygon(76% 32%, 100% 32%, 100% 72%, 76% 72%)',// 0: Kepala
    'polygon(66% 32%, 82% 32%, 82% 72%, 66% 72%)',  // 1: Leher
    'polygon(24% 0%, 72% 0%, 72% 68%, 24% 68%)',    // 2: Badan
    'polygon(56% 60%, 82% 60%, 82% 100%, 56% 100%)',// 3: Tangan
    'polygon(26% 60%, 56% 60%, 56% 100%, 26% 100%)',// 4: Kaki
    'polygon(0% 24%, 28% 24%, 28% 85%, 0% 85%)'     // 5: Ekor
  ],
  ptero_set: [
    'polygon(36% 0%, 70% 0%, 70% 42%, 36% 42%)',    // 0: Kepala
    'polygon(40% 32%, 60% 32%, 60% 52%, 40% 52%)',  // 1: Leher
    'polygon(34% 40%, 66% 40%, 66% 76%, 34% 76%)',  // 2: Badan
    'polygon(0% 18%, 38% 18%, 38% 82%, 0% 82%), polygon(62% 18%, 100% 18%, 100% 82%, 62% 82%)', // 3: Tangan/Sayap
    'polygon(32% 70%, 68% 70%, 68% 100%, 32% 100%)',// 4: Kaki
    'polygon(42% 62%, 58% 62%, 58% 88%, 42% 88%)'   // 5: Ekor
  ],
  bronto_set: [
    'polygon(68% 0%, 100% 0%, 100% 28%, 68% 28%)',  // 0: Kepala
    'polygon(54% 12%, 82% 12%, 82% 58%, 54% 58%)',  // 1: Leher
    'polygon(24% 38%, 64% 38%, 64% 72%, 24% 72%)',  // 2: Badan
    'polygon(48% 62%, 76% 62%, 76% 100%, 48% 100%)',// 3: Tangan
    'polygon(24% 62%, 50% 62%, 50% 100%, 24% 100%)',// 4: Kaki
    'polygon(0% 52%, 28% 52%, 28% 95%, 0% 95%)'     // 5: Ekor
  ]
};

function renderLayeredFossilHTML(setId, owned = null) {
  const safe = ['trex_gold','tricera_set','stego_set','ptero_set','bronto_set'].includes(setId) ? setId : 'trex_gold';
  const src = `./assets/fossil_${safe}.png`;
  const count = !owned ? 6 : owned.length;
  const imgStyle = 'position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;object-fit:contain;pointer-events:none';
  if (count >= 6) {
    return `<div style="position:relative;width:100%;height:100%"><img src="${src}" alt="${safe}" style="${imgStyle}" draggable="false" /></div>`;
  }
  const pct = Math.min(100, Math.round((count / 6) * 100));
  const softEnd = Math.min(100, pct + 8);
  const mask = count === 0
    ? 'linear-gradient(to left, transparent 0%, transparent 100%)'
    : `linear-gradient(to left, #000 0%, #000 ${pct}%, transparent ${softEnd}%)`;
  return `<div style="position:relative;width:100%;height:100%">` +
    `<img src="${src}" alt="${safe}" style="${imgStyle};filter:grayscale(1) contrast(0.8) opacity(0.3)" draggable="false" />` +
    (count > 0
      ? `<img src="${src}" alt="" style="${imgStyle};-webkit-mask-image:${mask};mask-image:${mask}" draggable="false" />`
      : '') +
    `</div>`;
}

const FOSSIL_SETS = [
  { id: 'trex_gold',   name: 'T-Rex Emas',    color: '#E9C45A', stroke: '#8C6214', bones: ['Kepala','Leher','Badan','Tangan','Kaki','Ekor'], svg: (c, s, owned = null) => renderLayeredFossilHTML('trex_gold', owned) },
  { id: 'tricera_set', name: 'Triceratops',   color: '#8BB2CC', stroke: '#3B5C73', bones: ['Kepala','Leher','Badan','Tangan','Kaki','Ekor'], svg: (c, s, owned = null) => renderLayeredFossilHTML('tricera_set', owned) },
  { id: 'stego_set',   name: 'Stegosaurus',   color: '#89A87E', stroke: '#3F5C36', bones: ['Kepala','Leher','Badan','Tangan','Kaki','Ekor'], svg: (c, s, owned = null) => renderLayeredFossilHTML('stego_set', owned) },
  { id: 'ptero_set',   name: 'Pteranodon',    color: '#B59BC7', stroke: '#5B4270', bones: ['Kepala','Leher','Badan','Tangan','Kaki','Ekor'], svg: (c, s, owned = null) => renderLayeredFossilHTML('ptero_set', owned) },
  { id: 'bronto_set',  name: 'Brachiosaurus', color: '#7CA89E', stroke: '#365C54', bones: ['Kepala','Leher','Badan','Tangan','Kaki','Ekor'], svg: (c, s, owned = null) => renderLayeredFossilHTML('bronto_set', owned) }
];

function fossilPartSVG(partIdx, col = '#E9C45A', st = '#8C6214', size = 40) {
  const safeIdx = Math.max(0, Math.min(5, Number(partIdx) || 0));
  const tint = col === '#EFEAE1' ? 'filter:saturate(0.45) brightness(1.04);' : '';
  return `<img src="./assets/bone_${safeIdx}.png" alt="Bagian fosil ${safeIdx + 1}" width="${size}" height="${size}" style="width:${size}px;height:${size}px;object-fit:contain;display:inline-block;pointer-events:none;${tint}" draggable="false" />`;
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

function tamanBackdropSVG(id) {
  const clouds = `<g fill="#FFFFFF" opacity="0.62"><ellipse cx="115" cy="54" rx="46" ry="16"/><ellipse cx="145" cy="48" rx="30" ry="13"/><ellipse cx="420" cy="44" rx="52" ry="17"/><ellipse cx="452" cy="39" rx="34" ry="12"/><ellipse cx="565" cy="76" rx="36" ry="12"/></g>`;
  const scenes = {
    fern: `<rect width="640" height="300" fill="#DCE9DB"/><circle cx="536" cy="64" r="34" fill="#F2D784" opacity="0.9"/>${clouds}
      <path d="M0 182 Q130 122 270 174 Q420 112 560 168 Q605 154 640 164 V300 H0 Z" fill="#A6C4A8"/>
      <path d="M0 198 Q180 172 350 202 Q510 176 640 194 V300 H0 Z" fill="#7CA382"/>
      <rect y="206" width="640" height="94" fill="#638A6A"/>
      <g stroke="#44674B" stroke-width="4" stroke-linecap="round" opacity="0.45">
        <path d="M58 214 V168 M58 182 Q36 174 28 190 M58 182 Q80 174 88 190 M58 194 Q38 190 32 204 M58 194 Q78 190 84 204"/>
        <path d="M582 216 V164 M582 178 Q560 170 552 186 M582 178 Q604 170 612 186"/>
      </g>
      <g fill="#517558" opacity="0.5"><ellipse cx="140" cy="248" rx="46" ry="10"/><ellipse cx="470" cy="264" rx="58" ry="12"/></g>`,
    swamp: `<rect width="640" height="300" fill="#CFE3E0"/><circle cx="510" cy="66" r="28" fill="#EFE4B8" opacity="0.85"/>${clouds}
      <path d="M0 172 Q160 128 320 170 Q490 124 640 168 V300 H0 Z" fill="#8FB5AF"/>
      <rect y="186" width="640" height="114" fill="#5B8F89"/>
      <rect y="196" width="640" height="104" fill="#4B7B76"/>
      <g stroke="#B8D9D5" stroke-width="3" stroke-linecap="round" opacity="0.55">
        <path d="M40 226 Q90 218 140 226"/><path d="M290 250 Q355 240 420 250"/><path d="M490 222 Q545 214 595 222"/>
      </g>
      <g fill="#6E9A7B" opacity="0.8"><ellipse cx="110" cy="236" rx="34" ry="10"/><ellipse cx="525" cy="258" rx="38" ry="11"/><ellipse cx="260" cy="212" rx="26" ry="7"/></g>`,
    canyon: `<rect width="640" height="300" fill="#F2E2CE"/><circle cx="112" cy="68" r="36" fill="#EFC873"/>${clouds}
      <path d="M0 198 L44 128 H140 L176 198 H250 L292 108 H402 L442 198 H520 L558 134 H640 V300 H0 Z" fill="#D59A7E"/>
      <path d="M0 202 L72 152 H164 L208 202 H330 L372 146 H468 L516 202 H640 V300 H0 Z" fill="#C27B60"/>
      <rect y="204" width="640" height="96" fill="#AE644C"/>
      <path d="M0 238 Q190 220 390 242 Q530 226 640 238 V300 H0 Z" fill="#99533D" opacity="0.55"/>`,
    volcano: `<rect width="640" height="300" fill="#E6D3CA"/>
      <g fill="#C9B3A9" opacity="0.55"><circle cx="320" cy="58" r="34"/><circle cx="366" cy="40" r="24"/><circle cx="408" cy="30" r="16"/><circle cx="288" cy="70" r="22"/></g>
      <path d="M0 192 Q120 156 230 190 Q470 150 640 188 V300 H0 Z" fill="#99786E"/>
      <polygon points="188,204 282,78 362,78 456,204" fill="#73554D"/>
      <path d="M282 78 L312 62 L338 74 L362 78 Z" fill="#D9745E"/>
      <path d="M308 78 Q318 118 298 148 Q326 128 334 156 Q344 122 332 78 Z" fill="#E8A25A" opacity="0.9"/>
      <rect y="200" width="640" height="100" fill="#634840"/>
      <path d="M0 236 Q190 220 370 242 Q520 228 640 240 V300 H0 Z" fill="#523A34" opacity="0.55"/>`,
    beach: `<rect width="640" height="300" fill="#D4E8F2"/><circle cx="516" cy="64" r="32" fill="#F2D784"/>${clouds}
      <path d="M0 162 Q170 144 340 162 Q500 146 640 162 V210 H0 Z" fill="#72A4C4"/>
      <path d="M0 176 Q140 164 280 176 Q440 162 640 176 V210 H0 Z" fill="#5D90B5"/>
      <path d="M0 196 Q160 178 340 198 Q510 184 640 196 V300 H0 Z" fill="#E5D1A8"/>
      <path d="M0 202 Q160 188 340 204 Q510 192 640 202" fill="none" stroke="#FFFFFF" stroke-width="5" opacity="0.55"/>
      <g fill="#D1B98A" opacity="0.65"><ellipse cx="140" cy="252" rx="48" ry="10"/><ellipse cx="500" cy="246" rx="42" ry="9"/></g>`,
    ice: `<rect width="640" height="300" fill="#DCEAF2"/><circle cx="510" cy="62" r="28" fill="#FFF7DC" opacity="0.9"/>${clouds}
      <polygon points="0,200 112,84 232,200" fill="#B5D1E3"/>
      <polygon points="160,200 296,68 430,200" fill="#9EC2D9"/>
      <polygon points="360,200 508,82 640,200" fill="#B5D1E3"/>
      <g fill="#FFFFFF" opacity="0.82"><polygon points="112,84 146,120 122,116 112,126 98,116 78,120"/><polygon points="296,68 338,110 310,104 296,116 280,104 254,110"/><polygon points="508,82 544,118 518,114 508,124 494,114 472,118"/></g>
      <rect y="198" width="640" height="102" fill="#EAF2F7"/>
      <path d="M0 232 Q190 212 380 234 Q540 216 640 232 V300 H0 Z" fill="#D5E4EE" opacity="0.7"/>`,
    amber: `<rect width="640" height="300" fill="#EFE4CE"/>
      <path d="M0 300 V88 Q170 8 320 76 Q470 8 640 88 V300 Z" fill="#C9AD7D"/>
      <path d="M0 300 V128 Q160 58 320 116 Q480 58 640 128 V300 Z" fill="#B0905D"/>
      <g opacity="0.88">
        <polygon points="84,210 116,114 148,210" fill="#E69E45" stroke="#8C5314" stroke-width="3"/>
        <polygon points="132,212 152,152 172,212" fill="#F2C94C" stroke="#8C6214" stroke-width="2.5"/>
        <polygon points="482,212 518,108 552,212" fill="#E69E45" stroke="#8C5314" stroke-width="3"/>
        <polygon points="534,214 556,148 578,214" fill="#F2C94C" stroke="#8C6214" stroke-width="2.5"/>
      </g>
      <rect y="202" width="640" height="98" fill="#8E6A3E"/>`,
    sky: `<rect width="640" height="300" fill="#E2DFEE"/>
      <g fill="none" stroke-linecap="round" opacity="0.65">
        <path d="M90 198 Q200 72 320 112 Q440 72 550 198" stroke="#D97766" stroke-width="14"/>
        <path d="M114 198 Q210 92 320 126 Q430 92 526 198" stroke="#E8C972" stroke-width="14"/>
        <path d="M138 198 Q222 112 320 140 Q418 112 502 198" stroke="#7EA886" stroke-width="12"/>
        <path d="M160 198 Q232 130 320 154 Q408 130 480 198" stroke="#6FA3C7" stroke-width="12"/>
      </g>
      <path d="M0 206 Q80 162 170 198 Q270 154 370 198 Q470 158 560 196 Q610 176 640 190 V300 H0 Z" fill="#F7F5F0"/>
      <path d="M0 232 Q130 204 260 232 Q420 198 540 230 Q600 218 640 226 V300 H0 Z" fill="#FFFFFF" opacity="0.9"/>`
  };
  return `<svg viewBox="0 0 640 300" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0" aria-hidden="true">${scenes[id] || scenes.fern}</svg>`;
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
  dinoAccs: {},
  ownedDecos: ['fern'],
  ownedSecrets: [],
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
      ownedAccs: Array.isArray(p.ownedAccs) ? p.ownedAccs.filter(x => x !== 'scarf') : ['none'],
      activeAcc: (p.activeAcc && p.activeAcc !== 'scarf') ? p.activeAcc : 'none',
      dinoAccs: (() => {
        const clean = {};
        if (p.dinoAccs && typeof p.dinoAccs === 'object') {
          Object.keys(p.dinoAccs).forEach(k => {
            if (p.dinoAccs[k] && p.dinoAccs[k] !== 'scarf') clean[k] = p.dinoAccs[k];
          });
        }
        return clean;
      })(),
      ownedDecos: Array.isArray(p.ownedDecos) ? p.ownedDecos : ['fern'],
      ownedSecrets: Array.isArray(p.ownedSecrets) ? p.ownedSecrets : [],
      parkItems: Array.isArray(p.parkItems) ? p.parkItems : DEFAULT_STATE.parkItems.slice(),
      foundFossils: Array.isArray(p.foundFossils) ? p.foundFossils : [],
      collectedBones: (p.collectedBones && typeof p.collectedBones === 'object') ? p.collectedBones : {},
      assembledSets: Array.isArray(p.assembledSets) ? p.assembledSets : [],
      dinoFed: (p.dinoFed && typeof p.dinoFed === 'object') ? p.dinoFed : {},
      incubatingEggs: Array.isArray(p.incubatingEggs) ? p.incubatingEggs : [],
      habitatSteps: (p.habitatSteps && typeof p.habitatSteps === 'object') ? p.habitatSteps : {},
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

function getDinoAcc(dinoId) {
  const map = (state.dinoAccs && typeof state.dinoAccs === 'object') ? state.dinoAccs : {};
  if (Object.prototype.hasOwnProperty.call(map, dinoId)) {
    return (map[dinoId] && map[dinoId] !== 'scarf') ? map[dinoId] : 'none';
  }
  return dinoId === state.activeDino ? (state.activeAcc || 'none') : 'none';
}

function updateHeader() {
  const s = document.getElementById('hdr-stars');
  const c = document.getElementById('hdr-coins');
  const n = document.getElementById('hdr-profile-label');
  const p = document.getElementById('hdr-dino-icon');
  if (s) s.textContent = String(state.stars);
  if (c) c.textContent = String(state.coins);
  if (n) n.textContent = state.childName || 'Nama';
  if (p) p.innerHTML = dinoSVG(state.activeDino, 32, getDinoAcc(state.activeDino));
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
