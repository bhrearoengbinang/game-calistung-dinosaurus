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
  ...['fern','swamp','canyon','volcano','beach','ice','amber','sky'].map(k => `./assets/hab_${k}.jpg`),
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
  const safe = ['fern','swamp','canyon','volcano','beach','ice','amber','sky'].includes(id) ? id : 'fern';
  return `<img src="./assets/hab_${safe}.jpg" alt="${safe}" class="w-full h-full block" style="width:100%;height:100%;object-fit:cover;object-position:center 60%;display:block;pointer-events:none" draggable="false" />`;
}

function tamanBackdropSVG(id) {
  const safe = ['fern','swamp','canyon','volcano','beach','ice','amber','sky'].includes(id) ? id : 'fern';
  return `<img src="./assets/hab_${safe}.jpg" alt="${safe}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 68%;opacity:0.68;pointer-events:none;z-index:0" draggable="false" />`;
}

// =========================================================================
// PERSISTENT STATE
// =========================================================================
const STORAGE_KEY = 'lembah_dino_calistung_v1';
const DEFAULT_STATE = {
  childName: '',
  childAge: '',
  parentPin: '',
  playDurationMin: 10,
  cooldownHours: 3,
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
  unlockedBadges: [],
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
  totalPlaySec: 0,
  stats: { readCount: 0, writeCount: 0, mathCount: 0, englishCount: 0, digCount: 0 }
};

function formatPlayDuration(totalSec) {
  const sec = Math.max(0, Math.floor(Number(totalSec) || 0));
  if (sec < 60) return `${sec} detik`;
  const totalMin = Math.floor(sec / 60);
  if (totalMin < 60) return `${totalMin} menit`;
  const hrs = Math.floor(totalMin / 60);
  const remMin = totalMin % 60;
  return remMin > 0 ? `${hrs} jam ${remMin} menit` : `${hrs} jam`;
}

function footprintSVG(label, isMissing = false) {
  const fill = isMissing ? 'rgba(201,116,94,0.12)' : 'rgba(78,115,86,0.16)';
  const stroke = isMissing ? '#B8624C' : '#4E7356';
  const dash = isMissing ? ' stroke-dasharray="4 3"' : '';
  return `<svg width="68" height="74" viewBox="0 0 64 70" fill="none" aria-label="${label}">
    <ellipse cx="16" cy="20" rx="6" ry="11" transform="rotate(-18 16 20)" fill="${fill}" stroke="${stroke}" stroke-width="2"${dash}/>
    <ellipse cx="32" cy="14" rx="6.5" ry="12" fill="${fill}" stroke="${stroke}" stroke-width="2"${dash}/>
    <ellipse cx="48" cy="20" rx="6" ry="11" transform="rotate(18 48 20)" fill="${fill}" stroke="${stroke}" stroke-width="2"${dash}/>
    <path d="M14 44 C14 31, 50 31, 50 44 C50 58, 41 64, 32 64 C23 64, 14 58, 14 44 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.2"${dash}/>
    <text x="32" y="48.5" text-anchor="middle" dominant-baseline="central" font-family="Fredoka, system-ui, sans-serif" font-size="19" font-weight="600" fill="${isMissing ? '#9E4E3A' : '#252E28'}">${label}</text>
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
      parentPin: /^\d{6}$/.test(String(p.parentPin || '')) ? String(p.parentPin) : '',
      unlockedBadges: Array.isArray(p.unlockedBadges) ? p.unlockedBadges : [],
      stats: { ...DEFAULT_STATE.stats, ...(p.stats || {}) }
    };
  } catch (_) {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
}

function recordScore(area, isCorrect) {
  if (window.AuthSync && typeof window.AuthSync.isDemoMode === 'function' && window.AuthSync.isDemoMode()) {
    if (isCorrect) window.AuthSync.checkDemoLimit(area);
    return;
  }
  if (!state.scores) state.scores = JSON.parse(JSON.stringify(DEFAULT_STATE.scores));
  if (!state.scores[area]) state.scores[area] = { ok: 0, total: 0 };
  state.scores[area].total += 1;
  if (isCorrect) state.scores[area].ok += 1;
  saveState();
}

function getScoreSummary() {
  const MIN_SAMPLE = 5;
  const areas = [
    { key: 'read',    label: 'Baca & Tulis', color: '#4E7356' },
    { key: 'math',    label: 'Hitung 1–20',  color: '#B8624C' },
    { key: 'english', label: 'English',      color: '#4B7A9E' },
    { key: 'fosil',   label: 'Memori Fosil', color: '#9A7222' }
  ];
  let sumOk = 0, sumTotal = 0;
  let weightedSum = 0;
  let triedAreas = 0;
  let completeAreas = 0;

  const rows = areas.map(a => {
    const s = (state.scores && state.scores[a.key]) || { ok: 0, total: 0 };
    sumOk += s.ok; sumTotal += s.total;
    const pct = s.total > 0 ? Math.round((s.ok / s.total) * 100) : null;
    const coverage = Math.min(1, s.total / MIN_SAMPLE);
    const credit = pct !== null ? Math.round(pct * coverage) : 0;
    weightedSum += credit;
    if (s.total > 0) triedAreas += 1;
    if (s.total >= MIN_SAMPLE) completeAreas += 1;
    let status = 'Belum dicoba';
    if (s.total >= MIN_SAMPLE) status = 'Lengkap';
    else if (s.total > 0) status = `Kurang data (${s.total}/${MIN_SAMPLE})`;
    return { ...a, ok: s.ok, total: s.total, pct, credit, coverage, status };
  });

  const accuracyPct = sumTotal > 0 ? Math.round((sumOk / sumTotal) * 100) : null;
  const overall = sumTotal > 0 ? Math.round(weightedSum / areas.length) : null;
  const isComplete = completeAreas === areas.length;

  let grade = 'Belum ada nilai';
  if (overall !== null) {
    if (!isComplete) {
      grade = `Belum Lengkap (${completeAreas}/${areas.length} bidang)`;
    } else if (overall >= 90) {
      grade = 'Sangat Baik';
    } else if (overall >= 75) {
      grade = 'Baik';
    } else if (overall >= 60) {
      grade = 'Cukup';
    } else {
      grade = 'Perlu Latihan';
    }
  }
  return { overall, accuracyPct, grade, isComplete, triedAreas, completeAreas, totalAreas: areas.length, minSample: MIN_SAMPLE, sumOk, sumTotal, rows };
}

const DINO_ACHIEVEMENTS = [
  { id: 'baca_5',     icon: './assets/cave_sun.png',       title: 'Pembaca Purba',       desc: 'Selesaikan 5 soal Baca & Tulis',     check: s => (s.stats.readCount || 0) >= 5 },
  { id: 'baca_15',    icon: './assets/ui_cave_main.png',   title: 'Jagoan Kalimat',      desc: 'Selesaikan 15 soal Baca & Tulis',    check: s => (s.stats.readCount || 0) >= 15 },
  { id: 'hitung_5',   icon: './assets/cave_footprint.png', title: 'Pelacak Pemula',      desc: 'Jawab 5 soal Hitung 1–20',           check: s => (s.stats.mathCount || 0) >= 5 },
  { id: 'hitung_20',  icon: './assets/cave_footprint.png', title: 'Ahli Hitung Dino',    desc: 'Jawab 20 soal Hitung 1–20',          check: s => (s.stats.mathCount || 0) >= 20 },
  { id: 'eng_5',      icon: './assets/cave_ptero.png',     title: 'Penjelajah English',  desc: 'Selesaikan 5 soal English Corner',   check: s => (s.stats.englishCount || 0) >= 5 },
  { id: 'fosil_1',    icon: './assets/cave_fossil.png',    title: 'Pemburu Fosil',       desc: 'Rakit 1 set fosil dinosaurus',       check: s => (s.assembledSets || []).length >= 1 },
  { id: 'fosil_all',  icon: './assets/cave_fossil.png',    title: 'Kolektor T-Rex Emas', desc: 'Rakit semua 5 set fosil dino',       check: s => (s.assembledSets || []).length >= 5 },
  { id: 'dino_3',     icon: './assets/cave_bronto.png',    title: 'Sahabat Dino',        desc: 'Miliki 3 jenis dinosaurus',          check: s => (s.ownedDinos || []).length >= 3 },
  { id: 'dino_all',   icon: './assets/cave_trex.png',      title: 'Raja Taman Dino',     desc: 'Kumpulkan semua 8 dinosaurus',       check: s => (s.ownedDinos || []).length >= 8 },
  { id: 'hab_4',      icon: './assets/cave_volcano.png',   title: 'Penjelajah Lembah',   desc: 'Buka 4 habitat prasejarah',          check: s => (s.ownedHabitats || []).length >= 4 },
  { id: 'hab_all',    icon: './assets/cave_volcano.png',   title: 'Penakluk 8 Habitat',  desc: 'Buka semua 8 habitat prasejarah',    check: s => (s.ownedHabitats || []).length >= 8 },
  { id: 'secret_3',   icon: './assets/ui_cave_main.png',   title: 'Pemburu Satwa Purba', desc: 'Temukan 3 hewan rahasia',            check: s => (s.ownedSecrets || []).length >= 3 }
];

function checkDinoAchievements() {
  if (!state) return;
  state.unlockedBadges = Array.isArray(state.unlockedBadges) ? state.unlockedBadges : [];
  let newly = [];
  DINO_ACHIEVEMENTS.forEach(a => {
    if (!state.unlockedBadges.includes(a.id) && a.check(state)) {
      state.unlockedBadges.push(a.id);
      state.coins = (Number(state.coins) || 0) + 5;
      newly.push(a);
    }
  });
  if (newly.length) {
    if (typeof renderLencanaTab === 'function') renderLencanaTab();
    if (typeof showToast === 'function') showToast(`Lencana Baru: ${newly[0].title}! (+${newly.length * 5} Koin)`);
    if (typeof sfx !== 'undefined' && sfx.success) sfx.success();
  }
}

function saveState() {
  if (typeof checkDinoAchievements === 'function') checkDinoAchievements();
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  updateHeader();
  if (window.AuthSync && typeof window.AuthSync.scheduleSync === 'function') {
    window.AuthSync.scheduleSync();
  }
}

function notifyLowCoins() {
  sfx.softNo();
  const msg = 'Koinmu belum cukup. Ayo belajar lagi untuk mendapatkan koin!';
  showToast(msg);
  speak(msg, { lang: 'id-ID', mp3: './audio/fx/koin_kurang.mp3' });
}

// =========================================================================
// AUDIO ENGINE (SFX + BUNDLED MP3 id-ID / en-US + TTS FALLBACK)
// =========================================================================
let audioCtx = null;
function getAudioCtx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}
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
// ElevenLabs MP3 SFX Engine with Web Audio GainNode (volume normalized below voice)
const SFX_CONFIG = {
  pop:     { src: './audio/sfx/pop.mp3',     gain: 0.75 },
  softNo:  { src: './audio/sfx/softNo.mp3',  gain: 0.35 },
  coin:    { src: './audio/sfx/coin.mp3',    gain: 0.35 },
  success: { src: './audio/sfx/success.mp3', gain: 0.38 },
  hatch:   { src: './audio/sfx/hatch.mp3',   gain: 0.38 }
};
const sfxBufferCache = {};
const sfxLoading = {};

function preloadSfxBuffer(name) {
  const cfg = SFX_CONFIG[name];
  if (!cfg || sfxBufferCache[name] || sfxLoading[name]) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  sfxLoading[name] = fetch(cfg.src)
    .then(r => (r.ok ? r.arrayBuffer() : null))
    .then(ab => (ab ? ctx.decodeAudioData(ab) : null))
    .then(buf => { if (buf) sfxBufferCache[name] = buf; })
    .catch(() => {})
    .finally(() => { delete sfxLoading[name]; });
}

function playSfxMp3(name, fallbackFn) {
  if (!state.voiceEnabled) return;
  const cfg = SFX_CONFIG[name];
  const ctx = getAudioCtx();
  if (cfg && ctx && sfxBufferCache[name]) {
    try {
      const src = ctx.createBufferSource();
      const gainNode = ctx.createGain();
      src.buffer = sfxBufferCache[name];
      gainNode.gain.setValueAtTime(cfg.gain, ctx.currentTime);
      src.connect(gainNode);
      gainNode.connect(ctx.destination);
      src.start(0);
      return;
    } catch (_) {}
  }
  if (cfg) {
    preloadSfxBuffer(name);
    try {
      const a = new Audio(cfg.src);
      a.volume = Math.min(1, cfg.gain);
      const p = a.play();
      if (p && typeof p.catch === 'function') p.catch(() => { if (fallbackFn) fallbackFn(); });
      return;
    } catch (_) {}
  }
  if (fallbackFn) fallbackFn();
}

window.addEventListener('pointerdown', function _warmSfxOnce() {
  Object.keys(SFX_CONFIG).forEach(preloadSfxBuffer);
  window.removeEventListener('pointerdown', _warmSfxOnce);
}, { passive: true });

const sfx = {
  pop()     { playSfxMp3('pop', () => { playTone(520, 0.09, 'sine', 0.09); }); },
  softNo()  { playSfxMp3('softNo', () => { playTone(260, 0.16, 'triangle', 0.09); }); },
  coin()    { playSfxMp3('coin', () => { playTone(784, 0.09, 'sine', 0.09); }); },
  success() { playSfxMp3('success', () => { playTone(523, 0.11, 'triangle', 0.1); }); },
  hatch()   { playSfxMp3('hatch', () => { playTone(440, 0.1, 'triangle', 0.1); }); }
};

let activeAudio = null;
let audioSeqToken = 0;
let audioSeqTimer = null;
function stopActiveAudio() {
  audioSeqToken += 1;
  if (audioSeqTimer) {
    clearTimeout(audioSeqTimer);
    audioSeqTimer = null;
  }
  if (activeAudio) {
    try {
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch (_) {}
    activeAudio = null;
  }
  if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (_) {} }
}

function playMp3File(src, onEnd) {
  stopActiveAudio();
  const tok = audioSeqToken;
  if (!state.voiceEnabled) { if (onEnd) setTimeout(() => { if (tok === audioSeqToken) onEnd(); }, 350); return; }
  const a = new Audio(src);
  activeAudio = a;
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    if (tok !== audioSeqToken) return;
    activeAudio = null;
    if (onEnd) onEnd();
  };
  a.onended = finish;
  a.onerror = finish;
  const p = a.play();
  if (p && p.catch) p.catch(() => finish());
}

function playMp3Seq(files, onEnd) {
  stopActiveAudio();
  const tok = audioSeqToken;
  const list = files.filter(Boolean);
  if (!list.length || !state.voiceEnabled) { if (onEnd) setTimeout(() => { if (tok === audioSeqToken) onEnd(); }, 300); return; }
  let i = 0;
  function next() {
    if (tok !== audioSeqToken) return;
    if (i >= list.length || !state.voiceEnabled) { activeAudio = null; if (onEnd) onEnd(); return; }
    const src = list[i++];
    const a = new Audio(src);
    activeAudio = a;
    const gapMs = src.includes('/audio/num/') ? 260 : 210;
    a.onended = () => {
      if (tok !== audioSeqToken) return;
      if (i >= list.length) {
        activeAudio = null;
        if (onEnd) onEnd();
      } else {
        audioSeqTimer = setTimeout(next, gapMs);
      }
    };
    a.onerror = () => { if (tok === audioSeqToken) next(); };
    const p = a.play();
    if (p && p.catch) p.catch(() => { if (tok === audioSeqToken) next(); });
  }
  next();
}

function speak(text, opts = {}) {
  const lang = opts.lang || 'id-ID';
  const onEnd = opts.onEnd;
  if (!state.voiceEnabled) { if (onEnd) setTimeout(onEnd, 350); return; }

  // 100% ElevenLabs MP3 mode (browser TTS disabled)
  const lower = String(text || '').toLowerCase().trim();
  if (opts.mp3) return playMp3File(opts.mp3, onEnd);
  if (lang === 'en-US') {
    const slug = lower.replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    return playMp3File(`./audio/en/${slug}.mp3`, onEnd);
  }
  if (/waktu habis|istirahat/.test(lower)) return playMp3File('./audio/fx/waktu_habis.mp3', onEnd);
  if (/lihat lagi polanya|salah pola/.test(lower)) return playMp3File('./audio/fx/salah_pola.mp3', onEnd);
  if (/bandingkan lagi|salah timbang/.test(lower)) return playMp3File('./audio/fx/salah_timbang.mp3', onEnd);
  if (/bentuk yang lain|salah puzzle/.test(lower)) return playMp3File('./audio/fx/salah_puzzle.mp3', onEnd);
  if (/semua bentuk terpasang|keren puzzle/.test(lower)) return playMp3File('./audio/fx/keren_puzzle.mp3', onEnd);
  if (/lebih banyak/.test(lower)) return playMp3File('./audio/fx/tanya_banyak.mp3', onEnd);
  if (/lebih sedikit/.test(lower)) return playMp3File('./audio/fx/tanya_sedikit.mp3', onEnd);
  if (/lebih besar/.test(lower)) return playMp3File('./audio/fx/tanya_besar.mp3', onEnd);
  if (/lebih kecil/.test(lower)) return playMp3File('./audio/fx/tanya_kecil.mp3', onEnd);
  if (/kurang tepat/.test(lower)) return playMp3File('./audio/fx/kurang_tepat.mp3', onEnd);
  if (/benar sekali/.test(lower)) return playMp3File('./audio/fx/benar.mp3', onEnd);
  if (/hebat/.test(lower)) return playMp3File('./audio/fx/hebat.mp3', onEnd);
  const fossilHit = FOSSILS.find(f => lower.includes(f.name.toLowerCase()));
  if (fossilHit) return playMp3File(`./audio/fx/got_${fossilHit.id}.mp3`, onEnd);
  if (/fosil/.test(lower)) return playMp3File('./audio/fx/fosil.mp3', onEnd);
  const mathToks = lower.match(/\b(\d{1,3}|tambah|kurang|kali|bagi)\b/g);
  if (mathToks && /tambah|kurang|kali|bagi/.test(lower)) {
    const files = [];
    const pushNumberAudio = (n) => {
      if (n >= 0 && n <= 20) {
        files.push(`./audio/num/${n}.mp3`);
      } else if (n === 100) {
        files.push('./audio/num/100.mp3');
      } else if (n > 20 && n < 100) {
        const tens = Math.floor(n / 10);
        const ones = n % 10;
        files.push(`./audio/num/${tens}.mp3`);
        files.push('./audio/op/puluh.mp3');
        if (ones > 0) files.push(`./audio/num/${ones}.mp3`);
      }
    };
    mathToks.forEach(tok => {
      if (tok === 'tambah') files.push('./audio/op/tambah.mp3');
      else if (tok === 'kurang') files.push('./audio/op/kurang.mp3');
      else if (tok === 'kali') files.push('./audio/op/kali.mp3');
      else if (tok === 'bagi') files.push('./audio/op/bagi.mp3');
      else pushNumberAudio(parseInt(tok, 10));
    });
    files.push('./audio/op/samadengan.mp3');
    return playMp3Seq(files, onEnd);
  }
  // Fallback if unmapped dynamic text
  if (onEnd) setTimeout(onEnd, 350);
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
function stopAllActiveGames() {
  if (typeof stopBacaMic === 'function') stopBacaMic();
  if (typeof clearBacaTimers === 'function') clearBacaTimers();
  if (typeof stopHitungGame === 'function') stopHitungGame();
  else if (typeof clearHitungTimers === 'function') clearHitungTimers();
  if (typeof stopEnglishGame === 'function') stopEnglishGame();
  else if (typeof clearEnglishTimers === 'function') clearEnglishTimers();
  if (typeof clearFosilTimers === 'function') clearFosilTimers();
  if (typeof clearMiniTimers === 'function') clearMiniTimers();
  if (typeof stopActiveAudio === 'function') stopActiveAudio();
}

function switchTab(tab) {
  if (window.AuthSync && typeof window.AuthSync.isDemoMode === 'function' && window.AuthSync.isDemoMode()) {
    if (tab === 'taman') {
      window.AuthSync.openDemoLimitModal('Taman Dino penuh hanya tersedia di versi Full Akses (sekali bayar Rp 49.000).');
      return;
    }
    const demoAreaMap = { baca: 'read', hitung: 'math', english: 'english', fosil: 'fosil' };
    const area = demoAreaMap[tab];
    if (area && typeof window.AuthSync.isDemoGameExhausted === 'function' && window.AuthSync.isDemoGameExhausted(area)) {
      window.AuthSync.showDemoExhausted(area);
      return;
    }
  }
  if (activeTab === 'baca' && tab !== 'baca' && typeof stopBacaMic === 'function') stopBacaMic();
  if (activeTab === 'hitung' && tab !== 'hitung' && typeof stopHitungGame === 'function') stopHitungGame();
  if (activeTab === 'english' && tab !== 'english' && typeof stopEnglishGame === 'function') stopEnglishGame();
  if (typeof clearBacaTimers === 'function') clearBacaTimers();
  if (typeof clearHitungTimers === 'function') clearHitungTimers();
  if (typeof clearEnglishTimers === 'function') clearEnglishTimers();
  if (typeof clearFosilTimers === 'function') clearFosilTimers();
  if (typeof clearMiniTimers === 'function') clearMiniTimers();
  if (typeof stopActiveAudio === 'function') stopActiveAudio();
  activeTab = tab;
  document.body.classList.toggle('tab-lembah-active', tab === 'lembah');
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
  const target = document.getElementById(`tab-${tab}`);
  if (target) target.classList.remove('hidden');
  document.querySelectorAll('.nav-tab').forEach(btn => {
    const isCenter = btn.classList.contains('nav-tab-center');
    const on = btn.dataset.tab === tab;
    if (isCenter) {
      const dm = document.getElementById('dino-center-diamond');
      if (dm) {
        dm.style.background = on
          ? 'linear-gradient(135deg, #528C5F 0%, #33613E 100%)'
          : 'linear-gradient(135deg, #7BAE86 0%, #568560 100%)';
        dm.style.boxShadow = on
          ? '0 7px 18px rgba(51, 97, 62, 0.42)'
          : '0 5px 12px rgba(55, 96, 65, 0.24)';
      }
      btn.style.color = on ? '#2C4F34' : '#526356';
    } else {
      btn.style.background = on ? 'rgba(110, 148, 117, 0.20)' : 'transparent';
      btn.style.borderColor = on ? '#5C8263' : 'transparent';
      btn.style.color = on ? '#2C4F34' : '';
    }
  });
  sfx.pop();
  window.scrollTo(0, 0);
  requestAnimationFrame(() => {
    if ((tab === 'lembah' || tab === 'habitat') && typeof renderLembah === 'function') renderLembah();
    if (tab === 'lencana' && typeof renderLencanaTab === 'function') renderLencanaTab();
    if (tab === 'main' && typeof renderDinoMainHub === 'function') renderDinoMainHub();
    if (tab === 'baca' && typeof renderBacaTab === 'function') renderBacaTab();
    if (tab === 'hitung' && typeof renderHitungTab === 'function') renderHitungTab();
    if (tab === 'english' && typeof renderEnglishTab === 'function') renderEnglishTab();
    if (tab === 'fosil' && typeof initFosilDig === 'function') initFosilDig(false);
    if (tab === 'taman' && typeof renderTamanTab === 'function') renderTamanTab();
  });
}
