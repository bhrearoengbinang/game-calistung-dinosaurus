'use strict';
// =========================================================================
// TAB MAIN — 4 MINI-GAME DINO (POLA, KOMPARASI, PUZZLE 3x3, SUSUN BENTUK)
// Tingkat kesulitan lebih tinggi (usia 6-7 tahun)
// =========================================================================
let activeMiniGame = 'jembatan';
let bridgeTimer = null;
let scaleTimer = null;
let puzzleTimer = null;
let bentukTimer = null;

function clearMiniTimers() {
  if (bridgeTimer) { clearTimeout(bridgeTimer); bridgeTimer = null; }
  if (scaleTimer)  { clearTimeout(scaleTimer);  scaleTimer = null; }
  if (puzzleTimer) { clearTimeout(puzzleTimer); puzzleTimer = null; }
  if (bentukTimer) { clearTimeout(bentukTimer); bentukTimer = null; }
}

function renderDinoMainHub() {
  switchMiniGame(activeMiniGame);
}

function switchMiniGame(name) {
  clearMiniTimers();
  activeMiniGame = name;
  document.querySelectorAll('.mini-panel').forEach(p => p.classList.add('hidden'));
  const target = document.getElementById(`mini-${name}`);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('.mini-tab-btn').forEach(btn => {
    const on = btn.dataset.mini === name;
    btn.style.background = on ? 'rgba(110, 148, 117, 0.26)' : 'var(--card)';
    btn.style.borderColor = on ? '#4E7356' : 'var(--border)';
  });

  if (name === 'jembatan') initJembatanGame();
  if (name === 'timbang') initTimbangGame();
  if (name === 'puzzle') initPuzzleGame(true);
  if (name === 'bentuk') initBentukGame(false);
}

function _dinoAssetImg(file, size = 38) {
  return `<img src="./assets/${file}" alt="" width="${size}" height="${size}" style="width:${size}px;height:${size}px;object-fit:contain;pointer-events:none" draggable="false" />`;
}

// -------------------------------------------------------------------------
// 1. JEMBATAN POLA PURBA (7 KOTAK, 4 PILIHAN, POLA LANJUTAN)
// -------------------------------------------------------------------------
const BRIDGE_ITEMS = [
  { id: 'trex',    img: 'dino_trex.png',    bg: '#F7E1D9' },
  { id: 'bronto',  img: 'dino_bronto.png',  bg: '#DCECD9' },
  { id: 'tricera', img: 'dino_tricera.png', bg: '#DCEAF4' },
  { id: 'ptero',   img: 'dino_ptero.png',   bg: '#EAE2F0' },
  { id: 'egg',     img: 'egg_trex.png',     bg: '#F9EED6' },
  { id: 'fern',    img: 'deco_fern.png',    bg: '#E0EFE0' },
  { id: 'volcano', img: 'deco_volcano.png', bg: '#F4DFD8' },
  { id: 'coin',    img: 'coin.png',         bg: '#FAF0C8' }
];
const BRIDGE_PATTERNS = [
  { id: 'abab', make: (a, b) => [a, b, a, b, a, b, a],         label: 'Selang-seling' },
  { id: 'aab',  make: (a, b) => [a, a, b, a, a, b, a],         label: 'Dua–Satu' },
  { id: 'abb',  make: (a, b) => [a, b, b, a, b, b, a],         label: 'Satu–Dua' },
  { id: 'abc',  make: (a, b, c) => [a, b, c, a, b, c, a],      label: 'Tiga Berulang' },
  { id: 'aabb', make: (a, b) => [a, a, b, b, a, a, b],         label: 'Kembar Dua' },
  { id: 'abbc', make: (a, b, c) => [a, b, b, c, a, b, b],      label: 'Pola Bertingkat' },
  { id: 'abcd', make: (a, b, c, d) => [a, b, c, d, a, b, c],   label: 'Empat Berulang' }
];
let bridgeAnswer = null;
let bridgeLocked = false;
let lastBridgePatternId = '';

function initJembatanGame() {
  if (bridgeTimer) { clearTimeout(bridgeTimer); bridgeTimer = null; }
  bridgeLocked = false;
  const rowEl = document.getElementById('bridge-pattern-row');
  const choicesEl = document.getElementById('bridge-choices');
  const fbEl = document.getElementById('bridge-feedback');
  if (!rowEl || !choicesEl) return;

  const pool = [...BRIDGE_ITEMS].sort(() => Math.random() - 0.5);
  const [a, b, c, d] = pool;
  const patPool = BRIDGE_PATTERNS.filter(p => p.id !== lastBridgePatternId);
  const pat = patPool[Math.floor(Math.random() * patPool.length)];
  lastBridgePatternId = pat.id;

  const fullSeq = pat.make(a, b, c, d);
  const possibleMissing = [6, 5, 4, 3];
  const missIdx = possibleMissing[Math.floor(Math.random() * possibleMissing.length)];
  bridgeAnswer = fullSeq[missIdx];

  rowEl.innerHTML = '';
  fullSeq.forEach((item, idx) => {
    const slot = document.createElement('div');
    if (idx === missIdx) {
      slot.id = 'bridge-missing-slot';
      slot.className = 'bridge-tile';
      slot.style.borderStyle = 'dashed';
      slot.style.borderColor = '#C28A1A';
      slot.style.background = '#FFF7D6';
      slot.innerHTML = '<span style="font-size:20px;font-weight:800;color:#B07814">?</span>';
    } else {
      slot.className = 'bridge-tile';
      slot.style.background = item.bg;
      slot.innerHTML = _dinoAssetImg(item.img, 36);
    }
    rowEl.appendChild(slot);
  });

  // 4 pilihan jawaban (lebih menantang)
  const opts = [bridgeAnswer, ...pool.filter(x => x.id !== bridgeAnswer.id).slice(0, 3)].sort(() => Math.random() - 0.5);
  choicesEl.innerHTML = '';
  if (fbEl) {
    fbEl.innerHTML = `Pola: <strong>${pat.label}</strong> · Lengkapi kotak <strong>?</strong> untuk menyambung jembatan!`;
    fbEl.style.color = '';
  }

  opts.forEach(opt => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'game-btn rounded-2xl border-2 flex items-center justify-center';
    btn.style.width = '68px';
    btn.style.height = '68px';
    btn.style.background = opt.bg;
    btn.innerHTML = _dinoAssetImg(opt.img, 46);
    btn.addEventListener('click', () => {
      if (bridgeLocked) return;
      if (opt.id === bridgeAnswer.id) {
        bridgeLocked = true;
        const miss = document.getElementById('bridge-missing-slot');
        if (miss) {
          miss.innerHTML = _dinoAssetImg(opt.img, 36);
          miss.style.borderStyle = 'solid';
          miss.style.borderColor = '#4E7356';
          miss.style.background = opt.bg;
        }
        sfx.success();
        if (fbEl) { fbEl.textContent = 'Jembatan purba tersambung! Hebat! (+2 Koin)'; fbEl.style.color = '#3F7D55'; }
        awardCoins(1, 2);
        let adv = false;
        const goNext = () => {
          if (adv) return; adv = true;
          if (bridgeTimer) { clearTimeout(bridgeTimer); bridgeTimer = null; }
          if (activeTab === 'main' && activeMiniGame === 'jembatan') initJembatanGame();
        };
        bridgeTimer = setTimeout(goNext, 1800);
        speak('Hebat!', { onEnd: () => { if (bridgeTimer) clearTimeout(bridgeTimer); bridgeTimer = setTimeout(goNext, 450); } });
      } else {
        bridgeLocked = true;
        sfx.softNo();
        btn.classList.add('anim-wobble');
        setTimeout(() => btn.classList.remove('anim-wobble'), 360);
        if (fbEl) { fbEl.textContent = 'Coba lihat lagi polanya!'; fbEl.style.color = '#C86455'; }
        let adv = false;
        const goNext = () => {
          if (adv) return; adv = true;
          if (bridgeTimer) { clearTimeout(bridgeTimer); bridgeTimer = null; }
          if (activeTab === 'main' && activeMiniGame === 'jembatan') initJembatanGame();
        };
        bridgeTimer = setTimeout(goNext, 3200);
        speak('Coba lihat lagi polanya', { onEnd: () => { if (bridgeTimer) clearTimeout(bridgeTimer); bridgeTimer = setTimeout(goNext, 550); } });
      }
    });
    choicesEl.appendChild(btn);
  });
}

// -------------------------------------------------------------------------
// 2. BANDINGKAN PURBA (KOMPARASI JUMLAH 4-12 SELISIH TIPIS & UKURAN)
// -------------------------------------------------------------------------
let scaleCorrectSide = 'left';
let scaleLocked = false;

function initTimbangGame() {
  if (scaleTimer) { clearTimeout(scaleTimer); scaleTimer = null; }
  scaleLocked = false;
  const promptEl = document.getElementById('scale-prompt');
  const leftEl = document.getElementById('scale-box-left');
  const rightEl = document.getElementById('scale-box-right');
  const fbEl = document.getElementById('scale-feedback');
  if (!leftEl || !rightEl) return;

  const isSizeMode = Math.random() < 0.30;
  const askMore = Math.random() < 0.5;
  const cargoPool = ['egg_trex.png', 'deco_fern.png', 'bone_0.png', 'en_apple.png', 'dino_stego.png', 'coin.png'];
  const cargoImg = cargoPool[Math.floor(Math.random() * cargoPool.length)];

  leftEl.style.borderColor = 'var(--border)';
  rightEl.style.borderColor = 'var(--border)';
  if (fbEl) { fbEl.textContent = 'Hitung baik-baik lalu pilih kotak yang benar!'; fbEl.style.color = ''; }

  if (isSizeMode) {
    const leftBig = Math.random() < 0.5;
    scaleCorrectSide = (askMore ? leftBig : !leftBig) ? 'left' : 'right';
    promptEl.textContent = askMore ? 'Mana yang lebih BESAR?' : 'Mana yang lebih KECIL?';
    leftEl.innerHTML = _dinoAssetImg(cargoImg, leftBig ? 78 : 42);
    rightEl.innerHTML = _dinoAssetImg(cargoImg, leftBig ? 42 : 78);
  } else {
    // Kesulitan lebih tinggi: 4..12 benda dengan selisih tipis 1 atau 2
    const base = 4 + Math.floor(Math.random() * 7); // 4..10
    const diff = Math.random() < 0.65 ? 1 : 2;
    const swap = Math.random() < 0.5;
    const a = swap ? base : base + diff;
    const b = swap ? base + diff : base;
    scaleCorrectSide = (askMore ? a > b : a < b) ? 'left' : 'right';
    promptEl.textContent = askMore ? 'Mana yang lebih BANYAK?' : 'Mana yang lebih SEDIKIT?';
    const sz = Math.max(a, b) > 9 ? 28 : 34;
    leftEl.innerHTML = `<div class="flex flex-wrap justify-center items-center gap-1.5">${Array(a).fill(_dinoAssetImg(cargoImg, sz)).join('')}</div>`;
    rightEl.innerHTML = `<div class="flex flex-wrap justify-center items-center gap-1.5">${Array(b).fill(_dinoAssetImg(cargoImg, sz)).join('')}</div>`;
  }

  if (activeTab === 'main') speak(promptEl.textContent);
}

function handleScalePick(side) {
  if (scaleLocked) return;
  const fbEl = document.getElementById('scale-feedback');
  const box = document.getElementById(side === 'left' ? 'scale-box-left' : 'scale-box-right');
  if (side === scaleCorrectSide) {
    scaleLocked = true;
    if (box) box.style.borderColor = '#4E7356';
    sfx.success();
    if (fbEl) { fbEl.textContent = 'Hebat! Jawabanmu tepat! (+2 Koin)'; fbEl.style.color = '#3F7D55'; }
    awardCoins(1, 2);
    let adv = false;
    const goNext = () => {
      if (adv) return; adv = true;
      if (scaleTimer) { clearTimeout(scaleTimer); scaleTimer = null; }
      if (activeTab === 'main' && activeMiniGame === 'timbang') initTimbangGame();
    };
    scaleTimer = setTimeout(goNext, 1800);
    speak('Hebat!', { onEnd: () => { if (scaleTimer) clearTimeout(scaleTimer); scaleTimer = setTimeout(goNext, 450); } });
  } else {
    scaleLocked = true;
    if (box) {
      box.style.borderColor = '#C86455';
      box.classList.add('anim-wobble');
      setTimeout(() => box.classList.remove('anim-wobble'), 360);
    }
    sfx.softNo();
    if (fbEl) { fbEl.textContent = 'Kurang tepat, coba bandingkan lagi!'; fbEl.style.color = '#C86455'; }
    let adv = false;
    const goNext = () => {
      if (adv) return; adv = true;
      if (scaleTimer) { clearTimeout(scaleTimer); scaleTimer = null; }
      if (activeTab === 'main' && activeMiniGame === 'timbang') initTimbangGame();
    };
    scaleTimer = setTimeout(goNext, 3200);
    speak('Kurang tepat, coba bandingkan lagi', { onEnd: () => { if (scaleTimer) clearTimeout(scaleTimer); scaleTimer = setTimeout(goNext, 550); } });
  }
}

// -------------------------------------------------------------------------
// 3. PUZZLE GAMBAR DINO 3x3 (DRAG & DROP / TAP-TO-PLACE)
// -------------------------------------------------------------------------
const PUZZLE_TEMPLATES = [
  { id: 'hab_fern',    title: 'Puzzle Padang Pakis',     img: './assets/hab_fern.jpg' },
  { id: 'hab_swamp',   title: 'Puzzle Rawa Purba',       img: './assets/hab_swamp.jpg' },
  { id: 'hab_canyon',  title: 'Puzzle Ngarai Berbatu',   img: './assets/hab_canyon.jpg' },
  { id: 'hab_volcano', title: 'Puzzle Lembah Gunung Api',img: './assets/hab_volcano.jpg' },
  { id: 'hab_beach',   title: 'Puzzle Pantai Fosil',     img: './assets/hab_beach.jpg' },
  { id: 'hab_ice',     title: 'Puzzle Hutan Pinus Es',   img: './assets/hab_ice.jpg' },
  { id: 'hab_amber',   title: 'Puzzle Gua Amber',        img: './assets/hab_amber.jpg' },
  { id: 'hab_sky',     title: 'Puzzle Puncak Awan Dino', img: './assets/hab_sky.jpg' }
];
const PUZZLE_GRID = 3;
const PUZZLE_QUADS = Array.from({ length: 9 }, (_, i) => ({
  id: `q${i}`, row: Math.floor(i / 3), col: i % 3, label: `${i + 1}`
}));
let puzzleTemplateIdx = Math.floor(Math.random() * PUZZLE_TEMPLATES.length);
let puzzlePlaced = new Set();
let _pzTrayOrder = PUZZLE_QUADS.map(q => q.id);
let _pzSliceCache = {};
let _pzSelectedId = null;

function _shufflePuzzleTray() {
  const arr = PUZZLE_QUADS.map(q => q.id);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  _pzTrayOrder = arr;
}

function _getPuzzleSlices(tpl, cb) {
  if (_pzSliceCache[tpl.id]) return cb(_pzSliceCache[tpl.id]);
  const img = new Image();
  img.onload = () => {
    const sz = 270;
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    const ctx = c.getContext('2d');
    const s = Math.min(img.width, img.height);
    const sx = (img.width - s) / 2;
    const sy = (img.height - s) / 2;
    ctx.drawImage(img, sx, sy, s, s, 0, 0, sz, sz);
    const slices = {};
    const step = sz / 3;
    PUZZLE_QUADS.forEach(q => {
      const pc = document.createElement('canvas');
      pc.width = step; pc.height = step;
      pc.getContext('2d').drawImage(c, q.col * step, q.row * step, step, step, 0, 0, step, step);
      slices[q.id] = pc.toDataURL('image/jpeg', 0.88);
    });
    _pzSliceCache[tpl.id] = slices;
    cb(slices);
  };
  img.onerror = () => cb(null);
  img.src = tpl.img;
}

function initPuzzleGame(randomize = false) {
  if (puzzleTimer) { clearTimeout(puzzleTimer); puzzleTimer = null; }
  if (randomize) {
    let next = Math.floor(Math.random() * PUZZLE_TEMPLATES.length);
    if (next === puzzleTemplateIdx) next = (next + 1) % PUZZLE_TEMPLATES.length;
    puzzleTemplateIdx = next;
  }
  puzzlePlaced = new Set();
  _pzSelectedId = null;
  _shufflePuzzleTray();
  const tpl = PUZZLE_TEMPLATES[puzzleTemplateIdx % PUZZLE_TEMPLATES.length];
  const titleEl = document.getElementById('puzzle-title');
  if (titleEl) titleEl.textContent = tpl.title;
  const fbEl = document.getElementById('puzzle-feedback');
  if (fbEl) { fbEl.textContent = 'Seret atau ketuk potongan gambar lalu pilih kotak angka yang cocok'; fbEl.style.color = ''; }
  renderPuzzleBoard();
  renderPuzzleTray();
}

function _placePuzzlePiece(pieceId, targetId) {
  const fbEl = document.getElementById('puzzle-feedback');
  if (pieceId === targetId) {
    puzzlePlaced.add(pieceId);
    _pzSelectedId = null;
    sfx.coin();
    renderPuzzleBoard();
    renderPuzzleTray();
    if (puzzlePlaced.size >= 9) {
      sfx.hatch();
      awardCoins(2, 5);
      if (fbEl) { fbEl.textContent = 'Keren sekali! Semua potongan puzzle terpasang! (+5 Koin)'; fbEl.style.color = '#3F7D55'; }
      speak('Keren sekali, semua bentuk terpasang!', {
        onEnd: () => {
          puzzleTimer = setTimeout(() => {
            if (activeTab === 'main' && activeMiniGame === 'puzzle') initPuzzleGame(true);
          }, 1200);
        }
      });
    } else if (fbEl) {
      fbEl.textContent = `Pas! (${puzzlePlaced.size}/9 potongan terpasang)`;
      fbEl.style.color = '#3F7D55';
    }
  } else {
    sfx.softNo();
    if (fbEl) { fbEl.textContent = 'Ups, kurang tepat... coba kotak yang lain ya!'; fbEl.style.color = '#C86455'; }
    speak('Coba pakai bentuk yang lain');
  }
}

function renderPuzzleBoard() {
  const wrap = document.getElementById('puzzle-svg-wrap');
  if (!wrap) return;
  const tpl = PUZZLE_TEMPLATES[puzzleTemplateIdx % PUZZLE_TEMPLATES.length];
  _getPuzzleSlices(tpl, slices => {
    wrap.innerHTML = '';
    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,80px);grid-template-rows:repeat(3,80px);gap:4px;';
    PUZZLE_QUADS.forEach(q => {
      const cell = document.createElement('div');
      cell.dataset.pzSlot = q.id;
      cell.style.cssText = 'width:80px;height:80px;border-radius:10px;border:2px dashed var(--border);display:flex;align-items:center;justify-content:center;overflow:hidden;background:var(--card);cursor:pointer;position:relative;';
      if (puzzlePlaced.has(q.id) && slices && slices[q.id]) {
        cell.style.borderStyle = 'solid';
        cell.style.borderColor = '#4E7356';
        cell.innerHTML = `<img src="${slices[q.id]}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;pointer-events:none" draggable="false"/>`;
      } else {
        cell.innerHTML = `<span style="font-size:18px;font-weight:800;opacity:0.45">${q.label}</span>`;
        cell.addEventListener('click', () => {
          if (_pzSelectedId) _placePuzzlePiece(_pzSelectedId, q.id);
        });
      }
      grid.appendChild(cell);
    });
    wrap.appendChild(grid);
  });
}

function renderPuzzleTray() {
  const tray = document.getElementById('puzzle-tray');
  if (!tray) return;
  const tpl = PUZZLE_TEMPLATES[puzzleTemplateIdx % PUZZLE_TEMPLATES.length];
  _getPuzzleSlices(tpl, slices => {
    tray.innerHTML = '';
    _pzTrayOrder.forEach(id => {
      const btn = document.createElement('div');
      btn.style.cssText = 'width:80px;height:80px;border-radius:10px;border:2px solid var(--border);overflow:hidden;background:var(--card);cursor:grab;touch-action:none;user-select:none;';
      if (puzzlePlaced.has(id)) {
        btn.style.opacity = '0.2';
        btn.style.pointerEvents = 'none';
      } else if (_pzSelectedId === id) {
        btn.style.borderColor = '#4E7356';
        btn.style.boxShadow = '0 0 0 3px rgba(78,115,86,0.28)';
      }
      if (slices && slices[id]) {
        btn.innerHTML = `<img src="${slices[id]}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;pointer-events:none" draggable="false"/>`;
      }
      if (!puzzlePlaced.has(id)) {
        let startX = 0, startY = 0, ghost = null, dragging = false;
        btn.addEventListener('pointerdown', e => {
          e.preventDefault();
          startX = e.clientX; startY = e.clientY; dragging = false;
          btn.setPointerCapture(e.pointerId);
        });
        btn.addEventListener('pointermove', e => {
          if (!btn.hasPointerCapture(e.pointerId)) return;
          if (!dragging && Math.hypot(e.clientX - startX, e.clientY - startY) > 6) {
            dragging = true;
            ghost = btn.cloneNode(true);
            ghost.style.cssText = 'position:fixed;z-index:999;width:80px;height:80px;border-radius:10px;pointer-events:none;opacity:0.9;box-shadow:0 8px 20px rgba(0,0,0,0.25);';
            document.body.appendChild(ghost);
          }
          if (ghost) {
            ghost.style.left = `${e.clientX - 40}px`;
            ghost.style.top = `${e.clientY - 40}px`;
          }
        });
        btn.addEventListener('pointerup', e => {
          if (ghost) { ghost.remove(); ghost = null; }
          if (dragging) {
            const el = document.elementFromPoint(e.clientX, e.clientY);
            const slot = el ? el.closest('[data-pz-slot]') : null;
            if (slot && !puzzlePlaced.has(slot.dataset.pzSlot)) {
              _placePuzzlePiece(id, slot.dataset.pzSlot);
            }
          } else {
            sfx.pop();
            _pzSelectedId = (_pzSelectedId === id) ? null : id;
            renderPuzzleTray();
          }
        });
      }
      tray.appendChild(btn);
    });
  });
}

// -------------------------------------------------------------------------
// 4. SUSUN BENTUK DINO (TANGRAM / GEOMETRI 7-8 BALOK PER PAPAN)
// -------------------------------------------------------------------------
const BENTUK_BLUEPRINTS = [
  {
    id: 'bronto_shape',
    title: 'Rakit Brontosaurus',
    slots: [
      { id: 'tail',  label: 'Ekor',    shape: 'Segitiga', color: '#6E9475', geom: { kind: 'poly', points: '24,148 72,126 72,158' } },
      { id: 'body',  label: 'Badan',   shape: 'Persegi Panjang', color: '#7EA886', geom: { kind: 'rect', x: 72, y: 112, w: 88, h: 50, rx: 8 } },
      { id: 'leg1',  label: 'Kaki 1',  shape: 'Persegi',  color: '#5C8263', geom: { kind: 'rect', x: 78, y: 162, w: 22, h: 36, rx: 4 } },
      { id: 'leg2',  label: 'Kaki 2',  shape: 'Persegi',  color: '#5C8263', geom: { kind: 'rect', x: 132, y: 162, w: 22, h: 36, rx: 4 } },
      { id: 'neck',  label: 'Leher',   shape: 'Trapesium',color: '#8BB392', geom: { kind: 'poly', points: '140,112 162,112 178,54 156,54' } },
      { id: 'head',  label: 'Kepala',  shape: 'Lingkaran',color: '#7EA886', geom: { kind: 'circle', cx: 176, cy: 48, r: 18 } },
      { id: 'spot',  label: 'Corak',   shape: 'Lingkaran',color: '#E8C972', geom: { kind: 'circle', cx: 116, cy: 136, r: 12 } }
    ]
  },
  {
    id: 'volcano_shape',
    title: 'Rakit Gunung Berapi Purba',
    slots: [
      { id: 'base',  label: 'Dasar',   shape: 'Trapesium', color: '#8E6D5B', geom: { kind: 'poly', points: '34,196 206,196 172,130 68,130' } },
      { id: 'mid',   label: 'Lereng',  shape: 'Trapesium', color: '#A37E69', geom: { kind: 'poly', points: '68,130 172,130 148,76 92,76' } },
      { id: 'lava',  label: 'Kawah',   shape: 'Trapesium', color: '#D97766', geom: { kind: 'poly', points: '92,76 148,76 138,56 102,56' } },
      { id: 'puff1', label: 'Awan 1',  shape: 'Lingkaran', color: '#E6DDD0', geom: { kind: 'circle', cx: 108, cy: 36, r: 14 } },
      { id: 'puff2', label: 'Awan 2',  shape: 'Lingkaran', color: '#EFE8DC', geom: { kind: 'circle', cx: 132, cy: 32, r: 16 } },
      { id: 'sun',   label: 'Matahari',shape: 'Lingkaran', color: '#E8C972', geom: { kind: 'circle', cx: 44, cy: 44, r: 16 } },
      { id: 'tree1', label: 'Pakis 1', shape: 'Segitiga',  color: '#6E9475', geom: { kind: 'poly', points: '38,148 56,196 20,196' } },
      { id: 'tree2', label: 'Pakis 2', shape: 'Segitiga',  color: '#5C8263', geom: { kind: 'poly', points: '202,148 220,196 184,196' } }
    ]
  },
  {
    id: 'stego_shape',
    title: 'Rakit Stegosaurus',
    slots: [
      { id: 'body',  label: 'Badan',   shape: 'Persegi Panjang', color: '#8A9E74', geom: { kind: 'rect', x: 66, y: 108, w: 104, h: 52, rx: 14 } },
      { id: 'head',  label: 'Kepala',  shape: 'Lingkaran', color: '#788E63', geom: { kind: 'circle', cx: 184, cy: 132, r: 16 } },
      { id: 'tail',  label: 'Ekor',    shape: 'Segitiga',  color: '#788E63', geom: { kind: 'poly', points: '22,138 66,118 66,150' } },
      { id: 'leg1',  label: 'Kaki 1',  shape: 'Persegi',   color: '#61754F', geom: { kind: 'rect', x: 78, y: 160, w: 22, h: 34, rx: 4 } },
      { id: 'leg2',  label: 'Kaki 2',  shape: 'Persegi',   color: '#61754F', geom: { kind: 'rect', x: 136, y: 160, w: 22, h: 34, rx: 4 } },
      { id: 'p1',    label: 'Sisik 1', shape: 'Segitiga',  color: '#E8C972', geom: { kind: 'poly', points: '88,76 102,108 74,108' } },
      { id: 'p2',    label: 'Sisik 2', shape: 'Segitiga',  color: '#DFB753', geom: { kind: 'poly', points: '118,70 134,108 102,108' } },
      { id: 'p3',    label: 'Sisik 3', shape: 'Segitiga',  color: '#E8C972', geom: { kind: 'poly', points: '148,76 162,108 134,108' } }
    ]
  }
];
let bentukIdx = 0;
let bentukPlaced = new Set();
let bentukSelected = null;

function _geomToSvg(geom, fill, stroke, dash = false) {
  const ds = dash ? 'stroke-dasharray="5 4"' : '';
  if (geom.kind === 'rect') return `<rect x="${geom.x}" y="${geom.y}" width="${geom.w}" height="${geom.h}" rx="${geom.rx || 0}" fill="${fill}" stroke="${stroke}" stroke-width="2.4" ${ds}/>`;
  if (geom.kind === 'circle') return `<circle cx="${geom.cx}" cy="${geom.cy}" r="${geom.r}" fill="${fill}" stroke="${stroke}" stroke-width="2.4" ${ds}/>`;
  return `<polygon points="${geom.points}" fill="${fill}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round" ${ds}/>`;
}

function initBentukGame(advance = false, step = 1) {
  if (bentukTimer) { clearTimeout(bentukTimer); bentukTimer = null; }
  if (advance) bentukIdx = (bentukIdx + step + BENTUK_BLUEPRINTS.length) % BENTUK_BLUEPRINTS.length;
  bentukPlaced = new Set();
  bentukSelected = null;
  const bp = BENTUK_BLUEPRINTS[bentukIdx];
  const titleEl = document.getElementById('bentuk-title');
  if (titleEl) titleEl.textContent = bp.title;
  const fbEl = document.getElementById('bentuk-feedback');
  if (fbEl) { fbEl.textContent = 'Ketuk balok di bawah lalu ketuk cekungan yang pas di papan!'; fbEl.style.color = ''; }
  renderBentukBoard();
  renderBentukTray();
}

function _commitBentukSlot(bp, slotId) {
  const fbEl = document.getElementById('bentuk-feedback');
  if (bentukSelected === slotId) {
    bentukPlaced.add(slotId);
    bentukSelected = null;
    sfx.coin();
    renderBentukBoard();
    renderBentukTray();
    if (bentukPlaced.size >= bp.slots.length) {
      sfx.hatch();
      awardCoins(2, 5);
      if (fbEl) { fbEl.textContent = `Keren! ${bp.title} selesai dirakit! (+5 Koin)`; fbEl.style.color = '#3F7D55'; }
      speak('Keren sekali, semua bentuk terpasang!', {
        onEnd: () => {
          bentukTimer = setTimeout(() => {
            if (activeTab === 'main' && activeMiniGame === 'bentuk') initBentukGame(true, 1);
          }, 1200);
        }
      });
    } else if (fbEl) {
      fbEl.textContent = `Pas! (${bentukPlaced.size}/${bp.slots.length} balok terpasang)`;
      fbEl.style.color = '#3F7D55';
    }
  } else {
    sfx.softNo();
    if (fbEl) { fbEl.textContent = 'Belum pas, coba pilih bentuk yang lain ya!'; fbEl.style.color = '#C86455'; }
    speak('Coba pakai bentuk yang lain');
  }
}

function renderBentukBoard() {
  const wrap = document.getElementById('bentuk-board-wrap');
  const pill = document.getElementById('bentuk-progress-pill');
  if (!wrap) return;
  const bp = BENTUK_BLUEPRINTS[bentukIdx];
  if (pill) pill.textContent = `${bentukPlaced.size} / ${bp.slots.length} balok`;

  let inner = '';
  bp.slots.forEach(s => {
    const done = bentukPlaced.has(s.id);
    const fill = done ? s.color : 'rgba(130, 145, 132, 0.14)';
    const stroke = done ? '#2F3B34' : '#8A968C';
    inner += `<g data-bentuk-slot="${s.id}" style="cursor:pointer">${_geomToSvg(s.geom, fill, stroke, !done)}</g>`;
  });
  wrap.innerHTML = `<svg viewBox="0 0 240 240" width="100%" height="100%" style="display:block">${inner}</svg>`;
  wrap.querySelectorAll('[data-bentuk-slot]').forEach(g => {
    g.addEventListener('click', () => {
      const sid = g.getAttribute('data-bentuk-slot');
      if (bentukPlaced.has(sid) || !bentukSelected) return;
      _commitBentukSlot(bp, sid);
    });
  });
}

function renderBentukTray() {
  const tray = document.getElementById('bentuk-tray');
  if (!tray) return;
  const bp = BENTUK_BLUEPRINTS[bentukIdx];
  tray.innerHTML = '';
  bp.slots.forEach(s => {
    const done = bentukPlaced.has(s.id);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `bentuk-piece-card${done ? ' is-done' : ''}${bentukSelected === s.id ? ' is-selected' : ''}`;
    card.disabled = done;
    card.innerHTML = `
      <div class="bentuk-piece-preview">
        <svg viewBox="0 0 240 240" width="40" height="40">${_geomToSvg(s.geom, s.color, '#2F3B34', false)}</svg>
      </div>
      <span class="bentuk-piece-title">${s.label}</span>
      <span class="bentuk-piece-sub">${s.shape}</span>
    `;
    card.addEventListener('click', () => {
      if (done) return;
      sfx.pop();
      bentukSelected = (bentukSelected === s.id) ? null : s.id;
      renderBentukTray();
    });
    tray.appendChild(card);
  });
}

// Wire up Main Tab controls on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.mini-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => { sfx.pop(); switchMiniGame(btn.dataset.mini); });
  });
  const sl = document.getElementById('scale-box-left');
  const sr = document.getElementById('scale-box-right');
  if (sl) sl.addEventListener('click', () => handleScalePick('left'));
  if (sr) sr.addEventListener('click', () => handleScalePick('right'));
  const pr = document.getElementById('puzzle-reset-btn');
  if (pr) pr.addEventListener('click', () => { sfx.pop(); initPuzzleGame(true); });
  const bp = document.getElementById('bentuk-prev-btn');
  const bn = document.getElementById('bentuk-next-btn');
  if (bp) bp.addEventListener('click', () => { sfx.pop(); initBentukGame(true, -1); });
  if (bn) bn.addEventListener('click', () => { sfx.pop(); initBentukGame(true, 1); });
});
