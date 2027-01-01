'use strict';
// =========================================================================
// TAB MAIN: 4 MINI-GAME TEMA DINO (USIA 6–7 TAHUN)
// 1. Jembatan Pola (Pola Bilangan & Pola Simbol Kompleks)
// 2. Logika Angka (Bandingkan Operasi < = >, Timbangan Seimbang, Urutan Nilai)
// 3. Puzzle Dino (3×3)
// 4. Susun Bentuk Dino (Engine Drag & Drop 1:1 + 5 Blueprint Detail)
// =========================================================================
let activeMiniGame = 'jembatan';
let bridgeTimer = null;
let scaleTimer = null;
let puzzleTimer = null;
let bentukTimer = null;

function clearMiniTimers() {
  if (bridgeTimer) { clearTimeout(bridgeTimer); bridgeTimer = null; }
  if (scaleTimer) { clearTimeout(scaleTimer); scaleTimer = null; }
  if (puzzleTimer) { clearTimeout(puzzleTimer); puzzleTimer = null; }
  if (bentukTimer) { clearTimeout(bentukTimer); bentukTimer = null; }
}

function awardMiniReward(coins = 4) {
  if (typeof awardCoins === 'function') {
    awardCoins(1, coins);
  } else {
    state.coins = (state.coins || 0) + coins;
    if (typeof saveState === 'function') saveState();
  }
  if (typeof recordScore === 'function') recordScore('math', true);
}

function switchMiniGame(mini) {
  clearMiniTimers();
  if (typeof stopActiveAudio === 'function') stopActiveAudio();
  activeMiniGame = mini;
  document.querySelectorAll('.mini-tab-btn').forEach(b => {
    const on = b.dataset.mini === mini;
    b.style.background = on ? 'rgba(92,130,99,0.22)' : 'var(--card)';
    b.style.borderColor = on ? '#4E7356' : 'var(--border)';
  });
  document.querySelectorAll('.mini-panel').forEach(p => {
    p.classList.toggle('hidden', p.id !== `mini-${mini}`);
  });
  if (mini === 'jembatan') initBridgeGame();
  else if (mini === 'timbang') initScaleGame();
  else if (mini === 'puzzle') initPuzzleGame(false);
  else if (mini === 'bentuk') initBentukGame(false);
}

function renderDinoMainHub() {
  switchMiniGame(activeMiniGame || 'jembatan');
}
function renderMainTab() {
  renderDinoMainHub();
}

// =========================================================================
// 1. JEMBATAN POLA (TINGKAT 6–7 TAHUN: POLA BILANGAN & POLA SIMBOL KOMPLEKS)
// =========================================================================
const BRIDGE_ITEMS = [
  { id: 'trex',    name: 'T-Rex',        img: './assets/dino_trex.png',    bg: '#F8DFD6' },
  { id: 'bronto',  name: 'Brontosaurus', img: './assets/dino_bronto.png',  bg: '#DFEFE0' },
  { id: 'tricera', name: 'Triceratops',  img: './assets/dino_tricera.png', bg: '#DCEAF5' },
  { id: 'stego',   name: 'Stegosaurus',  img: './assets/dino_stego.png',   bg: '#F5ECCB' },
  { id: 'ptero',   name: 'Pteranodon',   img: './assets/dino_ptero.png',   bg: '#E8DFF2' },
  { id: 'ankylo',  name: 'Ankylosaurus', img: './assets/dino_ankylo.png',  bg: '#E3ECE2' },
  { id: 'volcano', name: 'Gunung Api',   img: './assets/deco_volcano.png', bg: '#F7E0D4' },
  { id: 'fern',    name: 'Daun Pakis',   img: './assets/en_leaf.png',      bg: '#E1F0DC' }
];

let bridgeState = null;
let bridgeLocked = false;
let bridgeRoundCount = 0;

function _genNumberPattern() {
  const kinds = ['skip2', 'skip3', 'skip4', 'skip5', 'down2', 'down3', 'growing'];
  const kind = kinds[Math.floor(Math.random() * kinds.length)];
  const seq = [];
  let hintText = '';

  if (kind === 'skip2') {
    const start = 2 + Math.floor(Math.random() * 11);
    for (let i = 0; i < 6; i++) seq.push(start + i * 2);
    hintText = 'Loncat +2';
  } else if (kind === 'skip3') {
    const start = 1 + Math.floor(Math.random() * 7);
    for (let i = 0; i < 6; i++) seq.push(start + i * 3);
    hintText = 'Loncat +3';
  } else if (kind === 'skip4') {
    const start = 2 + Math.floor(Math.random() * 5);
    for (let i = 0; i < 6; i++) seq.push(start + i * 4);
    hintText = 'Loncat +4';
  } else if (kind === 'skip5') {
    const start = [5, 10, 15, 2, 3][Math.floor(Math.random() * 5)];
    for (let i = 0; i < 6; i++) seq.push(start + i * 5);
    hintText = 'Loncat +5';
  } else if (kind === 'down2') {
    const start = 14 + Math.floor(Math.random() * 11);
    for (let i = 0; i < 6; i++) seq.push(start - i * 2);
    hintText = 'Mundur -2';
  } else if (kind === 'down3') {
    const start = 18 + Math.floor(Math.random() * 10);
    for (let i = 0; i < 6; i++) seq.push(start - i * 3);
    hintText = 'Mundur -3';
  } else {
    const start = 1 + Math.floor(Math.random() * 5);
    let cur = start;
    seq.push(cur);
    for (let i = 1; i < 6; i++) { cur += i; seq.push(cur); }
    hintText = 'Bertingkat (+1, +2, +3...)';
  }

  const missingIdx = [2, 3, 4, 5][Math.floor(Math.random() * 4)];
  const answer = seq[missingIdx];
  const choiceSet = new Set([answer]);
  const offsets = [-3, -2, -1, 1, 2, 3, 4, -4].sort(() => Math.random() - 0.5);
  for (const off of offsets) {
    if (choiceSet.size >= 4) break;
    const cand = answer + off;
    if (cand > 0 && cand !== answer) choiceSet.add(cand);
  }
  const choices = Array.from(choiceSet).sort(() => Math.random() - 0.5);
  return { mode: 'number', seq, missingIdx, answer, choices, hintText };
}

function _genSymbolPattern() {
  const shuffled = [...BRIDGE_ITEMS].sort(() => Math.random() - 0.5);
  const [A, B, C, D] = shuffled;
  const templates = [
    [A, B, C, D, A, B, C, D],
    [A, B, C, B, A, B, C, B],
    [A, A, B, C, A, A, B, C],
    [A, B, B, C, A, B, B, C],
    [A, B, C, C, A, B, C, C]
  ];
  const seq = templates[Math.floor(Math.random() * templates.length)];
  const missingIdx = [4, 5, 6, 7][Math.floor(Math.random() * 4)];
  const answer = seq[missingIdx];
  const choices = [A, B, C, D].sort(() => Math.random() - 0.5);
  return { mode: 'symbol', seq, missingIdx, answer, choices, hintText: 'Pola berulang' };
}

function initBridgeGame() {
  if (bridgeTimer) { clearTimeout(bridgeTimer); bridgeTimer = null; }
  bridgeLocked = false;
  bridgeRoundCount++;
  const useNumber = (bridgeRoundCount % 5 !== 2 && bridgeRoundCount % 5 !== 4);
  bridgeState = useNumber ? _genNumberPattern() : _genSymbolPattern();

  const titleEl = document.getElementById('bridge-title');
  const stageLbl = document.getElementById('bridge-stage-label');
  if (titleEl) titleEl.textContent = useNumber ? 'Pola Bilangan Jembatan Purba' : 'Pola Rahasia Jembatan Purba';
  if (stageLbl) stageLbl.textContent = useNumber ? 'Tebak Angka Hilang' : 'Tebak Urutan Dino';

  renderBridgeBoard(false);
  const fb = document.getElementById('bridge-feedback');
  if (fb) {
    fb.textContent = useNumber
      ? 'Amati selisih antar angkanya lalu lengkapi kotak ?'
      : 'Amati urutan gambarnya lalu lengkapi kotak ?';
    fb.style.color = 'var(--muted-foreground)';
  }
}

function renderBridgeBoard(filled) {
  const row = document.getElementById('bridge-pattern-row');
  const chBox = document.getElementById('bridge-choices');
  if (!row || !chBox || !bridgeState) return;
  row.innerHTML = '';

  bridgeState.seq.forEach((item, idx) => {
    const tile = document.createElement('div');
    tile.className = 'bridge-tile';
    if (idx === bridgeState.missingIdx && !filled) {
      tile.style.background = '#FEF5D4';
      tile.style.borderStyle = 'dashed';
      tile.style.borderColor = '#C78E22';
      tile.style.borderWidth = '2.5px';
      tile.innerHTML = '<span style="font-size:20px;font-weight:900;color:#9B6D12">?</span>';
    } else if (bridgeState.mode === 'number') {
      tile.style.background = (idx === bridgeState.missingIdx) ? '#E2F3E5' : '#FFFDF7';
      tile.style.borderColor = (idx === bridgeState.missingIdx) ? '#4E7356' : 'rgba(255,255,255,0.88)';
      tile.innerHTML = `<span style="font-size:clamp(15px,3.8vw,22px);font-weight:900;color:#24382A">${item}</span>`;
    } else {
      tile.style.background = item.bg;
      tile.innerHTML = `<img src="${item.img}" alt="${item.name}" draggable="false" />`;
    }
    row.appendChild(tile);
  });

  chBox.innerHTML = '';
  bridgeState.choices.forEach(opt => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'game-btn rounded-2xl border-2 flex items-center justify-center';
    btn.style.width = '68px';
    btn.style.height = '68px';
    btn.style.padding = '6px';
    if (bridgeState.mode === 'number') {
      btn.style.background = '#FFFDF7';
      btn.innerHTML = `<span style="font-size:24px;font-weight:900;color:#24382A;font-variant-numeric:tabular-nums">${opt}</span>`;
    } else {
      btn.style.background = opt.bg;
      btn.innerHTML = `<img src="${opt.img}" alt="${opt.name}" style="width:100%;height:100%;object-fit:contain;pointer-events:none" draggable="false" />`;
    }
    btn.addEventListener('click', () => handleBridgeAnswer(opt, btn));
    chBox.appendChild(btn);
  });
}

function handleBridgeAnswer(opt, btn) {
  if (bridgeLocked || !bridgeState) return;
  const isRight = bridgeState.mode === 'number'
    ? (opt === bridgeState.answer)
    : (opt.id === bridgeState.answer.id);
  const fb = document.getElementById('bridge-feedback');
  if (isRight) {
    bridgeLocked = true;
    sfx.success();
    renderBridgeBoard(true);
    awardMiniReward(4);
    if (fb) {
      fb.textContent = `Hebat! Polanya pas (${bridgeState.hintText})! (+4 Koin)`;
      fb.style.color = '#3F7D55';
    }
    let done = false;
    const next = () => {
      if (done) return;
      done = true;
      if (activeTab === 'main' && activeMiniGame === 'jembatan') initBridgeGame();
    };
    bridgeTimer = setTimeout(next, 2400);
    speak('Hebat sekali! Polanya benar!', {
      mp3: './audio/fx/hebat.mp3',
      onEnd: () => { if (bridgeTimer) clearTimeout(bridgeTimer); bridgeTimer = setTimeout(next, 750); }
    });
  } else {
    bridgeLocked = true;
    sfx.softNo();
    btn.classList.add('anim-wobble');
    setTimeout(() => btn.classList.remove('anim-wobble'), 360);
    if (fb) {
      fb.textContent = 'Kurang tepat. Lanjut soal berikutnya!';
      fb.style.color = '#C86455';
    }
    let done = false;
    const next = () => {
      if (done) return;
      done = true;
      if (activeTab === 'main' && activeMiniGame === 'jembatan') initBridgeGame();
    };
    bridgeTimer = setTimeout(next, 3200);
    speak('Kurang tepat, coba lihat lagi polanya!', {
      mp3: './audio/fx/salah_pola.mp3',
      onEnd: () => { if (bridgeTimer) clearTimeout(bridgeTimer); bridgeTimer = setTimeout(next, 700); }
    });
  }
}

// =========================================================================
// 2. LOGIKA ANGKA DINO (USIA 6–7 TAHUN — PENGGANTI BANDINGKAN BESAR/KECIL)
//    Tipe A: Bandingkan 2 Operasi Hitung (<, =, >)
//    Tipe B: Timbangan Seimbang (Cari Angka Hilang: a + b = c + ?)
//    Tipe C: Pilih Hasil Operasi Terbesar / Terkecil (3 kartu operasi)
// =========================================================================
let scaleState = null;
let scaleLocked = false;
let scaleRoundIdx = 0;

function _randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function _makeSimpleExpr(targetVal = null) {
  const useSub = Math.random() < 0.42;
  if (targetVal !== null) {
    if (!useSub && targetVal >= 4) {
      const a = _randInt(2, targetVal - 2);
      const b = targetVal - a;
      return { text: `${a} + ${b}`, val: targetVal };
    }
    const b = _randInt(2, 8);
    const a = targetVal + b;
    return { text: `${a} − ${b}`, val: targetVal };
  }
  if (!useSub) {
    const a = _randInt(3, 12);
    const b = _randInt(2, 9);
    return { text: `${a} + ${b}`, val: a + b };
  }
  const b = _randInt(2, 9);
  const res = _randInt(4, 15);
  return { text: `${res + b} − ${b}`, val: res };
}

function _genCompareOpsQuestion() {
  const forceEq = Math.random() < 0.34;
  const left = _makeSimpleExpr();
  let right;
  if (forceEq) {
    let tries = 0;
    do { right = _makeSimpleExpr(left.val); tries++; } while (right.text === left.text && tries < 8);
  } else {
    const delta = [1, 2, 3, -1, -2, -3][Math.floor(Math.random() * 6)];
    const rVal = Math.max(3, left.val + delta);
    right = _makeSimpleExpr(rVal);
  }
  const ans = left.val < right.val ? '<' : (left.val > right.val ? '>' : '=');
  return { type: 'compare_ops', left, right, ans };
}

function _genBalanceQuestion() {
  const total = _randInt(10, 20);
  const a = _randInt(3, total - 3);
  const b = total - a;
  let c = _randInt(3, total - 2);
  if (c === a || c === b) c = Math.max(2, Math.min(total - 2, c + 1));
  const ans = total - c;
  const choiceSet = new Set([ans]);
  const offs = [-3, -2, -1, 1, 2, 3, 4].sort(() => Math.random() - 0.5);
  for (const off of offs) {
    if (choiceSet.size >= 4) break;
    const cand = ans + off;
    if (cand > 0 && cand !== ans) choiceSet.add(cand);
  }
  return {
    type: 'balance',
    leftText: `${a} + ${b}`,
    rightKnown: c,
    total,
    ans,
    choices: Array.from(choiceSet).sort(() => Math.random() - 0.5)
  };
}

function _genExtremumQuestion() {
  const askMax = Math.random() < 0.5;
  const base = _randInt(8, 16);
  const vals = [base - _randInt(2, 4), base, base + _randInt(2, 4)].sort(() => Math.random() - 0.5);
  const cards = vals.map(v => _makeSimpleExpr(v));
  const targetVal = askMax ? Math.max(...vals) : Math.min(...vals);
  const ansIdx = cards.findIndex(c => c.val === targetVal);
  return { type: 'extremum', askMax, cards, ansIdx };
}

function initScaleGame() {
  if (scaleTimer) { clearTimeout(scaleTimer); scaleTimer = null; }
  scaleLocked = false;
  const modePick = scaleRoundIdx % 3;
  scaleRoundIdx++;

  if (modePick === 0) scaleState = _genCompareOpsQuestion();
  else if (modePick === 1) scaleState = _genBalanceQuestion();
  else scaleState = _genExtremumQuestion();

  const promptEl = document.getElementById('scale-prompt');
  const badgeEl = document.getElementById('scale-badge');
  const stageEl = document.getElementById('scale-stage');
  const chEl = document.getElementById('scale-choices');
  const fb = document.getElementById('scale-feedback');
  if (!stageEl || !chEl) return;

  stageEl.innerHTML = '';
  chEl.innerHTML = '';

  if (scaleState.type === 'compare_ops') {
    if (promptEl) promptEl.textContent = 'Pilih Tanda yang Tepat!';
    if (badgeEl) badgeEl.textContent = 'Bandingkan Operasi (< = >)';
    stageEl.innerHTML = `
      <div class="logika-compare-row">
        <div class="logika-card">
          <span class="text-[11px] font-bold muted">Sisi Kiri</span>
          <span class="logika-expr">${scaleState.left.text}</span>
        </div>
        <div id="logika-mid-slot" class="logika-mid-slot">?</div>
        <div class="logika-card">
          <span class="text-[11px] font-bold muted">Sisi Kanan</span>
          <span class="logika-expr">${scaleState.right.text}</span>
        </div>
      </div>`;
    const ops = [
      { sym: '<', lbl: 'Lebih Kecil' },
      { sym: '=', lbl: 'Sama Dengan' },
      { sym: '>', lbl: 'Lebih Besar' }
    ];
    ops.forEach(op => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'logika-op-btn game-btn';
      b.innerHTML = `<span style="font-size:26px;font-weight:900;line-height:1;color:#232B38">${op.sym}</span><span style="font-size:10.5px;font-weight:700;color:var(--muted-foreground)">${op.lbl}</span>`;
      b.addEventListener('click', () => handleScaleChoice(op.sym, b));
      chEl.appendChild(b);
    });
    if (fb) { fb.textContent = 'Hitung hasil kiri dan kanan, lalu pilih tanda < , = , atau >!'; fb.style.color = 'var(--muted-foreground)'; }
  } else if (scaleState.type === 'balance') {
    if (promptEl) promptEl.textContent = 'Seimbangkan Neraca Dino!';
    if (badgeEl) badgeEl.textContent = 'Cari Angka Hilang';
    stageEl.innerHTML = `
      <div class="neraca-wrap">
        <div class="neraca-pans">
          <div class="neraca-pan-col">
            <div class="logika-card" style="border-color:#5C8263;background:rgba(110,148,117,0.12);min-height:80px;padding:12px 8px">
              <span class="text-[11px] font-bold" style="color:#3C5D43">Piringan Kiri</span>
              <span class="logika-expr">${scaleState.leftText}</span>
            </div>
            <div class="neraca-pan-dish"></div>
            <div class="neraca-pan-stem"></div>
          </div>
          <div style="display:flex;align-items:center;justify-content:center;padding-bottom:26px;font-size:26px;font-weight:900;color:#4E7356">=</div>
          <div class="neraca-pan-col">
            <div class="logika-card" style="border-color:#C78E22;background:rgba(232,201,114,0.16);min-height:80px;padding:12px 8px">
              <span class="text-[11px] font-bold" style="color:#8C6214">Piringan Kanan</span>
              <span class="logika-expr">${scaleState.rightKnown} + <span id="logika-bal-slot" style="display:inline-block;min-width:30px;padding:0 6px;border-radius:8px;background:#FEF5D4;border:2px dashed #C78E22;color:#9B6D12">?</span></span>
            </div>
            <div class="neraca-pan-dish"></div>
            <div class="neraca-pan-stem"></div>
          </div>
        </div>
        <div class="neraca-beam"></div>
        <div class="neraca-fulcrum"></div>
        <div class="neraca-base"></div>
      </div>`;
    scaleState.choices.forEach(num => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'logika-op-btn game-btn';
      b.style.minWidth = '68px';
      b.innerHTML = `<span style="font-size:24px;font-weight:900;color:#232B38;font-variant-numeric:tabular-nums">${num}</span>`;
      b.addEventListener('click', () => handleScaleChoice(num, b));
      chEl.appendChild(b);
    });
    if (fb) { fb.textContent = 'Pilih angka yang tepat agar neraca kanan dan kiri seimbang!'; fb.style.color = 'var(--muted-foreground)'; }
  } else {
    if (promptEl) promptEl.textContent = scaleState.askMax ? 'Mana Hasil yang PALING BESAR?' : 'Mana Hasil yang PALING KECIL?';
    if (badgeEl) badgeEl.textContent = 'Urutkan Nilai';
    const grid = document.createElement('div');
    grid.className = 'logika-extremum-grid';
    scaleState.cards.forEach((c, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'logika-card game-btn cursor-pointer';
      b.style.minHeight = '104px';
      b.innerHTML = `<span class="text-[11px] font-bold muted">Kartu ${idx + 1}</span><span class="logika-expr">${c.text}</span><span class="logika-reveal text-xs font-bold" style="color:#4E7356;min-height:16px"></span>`;
      b.addEventListener('click', () => handleScaleChoice(idx, b));
      grid.appendChild(b);
    });
    stageEl.appendChild(grid);
    if (fb) { fb.textContent = 'Hitung ketiga kartu lalu pilih hasil yang diminta!'; fb.style.color = 'var(--muted-foreground)'; }
  }
}

function handleScaleChoice(val, btn) {
  if (scaleLocked || !scaleState) return;
  let isRight = false;
  let successMsg = '';
  if (scaleState.type === 'compare_ops') {
    isRight = (val === scaleState.ans);
    successMsg = `Benar! ${scaleState.left.text} = ${scaleState.left.val} ${scaleState.ans} ${scaleState.right.text} = ${scaleState.right.val} (+4 Koin)`;
  } else if (scaleState.type === 'balance') {
    isRight = (val === scaleState.ans);
    successMsg = `Seimbang! ${scaleState.leftText} = ${scaleState.rightKnown} + ${scaleState.ans} = ${scaleState.total} (+4 Koin)`;
  } else {
    isRight = (val === scaleState.ansIdx);
    const chosen = scaleState.cards[scaleState.ansIdx];
    successMsg = `Benar! ${chosen.text} = ${chosen.val} paling ${scaleState.askMax ? 'besar' : 'kecil'} (+4 Koin)`;
  }

  const fb = document.getElementById('scale-feedback');
  if (isRight) {
    scaleLocked = true;
    sfx.success();
    awardMiniReward(4);
    btn.style.borderColor = '#4E7356';
    btn.style.background = 'rgba(110,148,117,0.22)';
    if (scaleState.type === 'compare_ops') {
      const slot = document.getElementById('logika-mid-slot');
      if (slot) { slot.textContent = scaleState.ans; slot.style.borderStyle = 'solid'; slot.style.borderColor = '#4E7356'; slot.style.background = '#E2F3E5'; slot.style.color = '#2E4C34'; }
    } else if (scaleState.type === 'balance') {
      const slot = document.getElementById('logika-bal-slot');
      if (slot) { slot.textContent = String(scaleState.ans); slot.style.borderStyle = 'solid'; slot.style.borderColor = '#4E7356'; slot.style.background = '#E2F3E5'; slot.style.color = '#2E4C34'; }
    } else {
      document.querySelectorAll('#scale-stage .logika-reveal').forEach((el, i) => {
        if (scaleState.cards[i]) el.textContent = `= ${scaleState.cards[i].val}`;
      });
    }
    if (fb) { fb.textContent = successMsg; fb.style.color = '#3F7D55'; }
    let done = false;
    const next = () => {
      if (done) return;
      done = true;
      if (activeTab === 'main' && activeMiniGame === 'timbang') initScaleGame();
    };
    scaleTimer = setTimeout(next, 2400);
    speak('Hebat sekali!', {
      mp3: './audio/fx/hebat.mp3',
      onEnd: () => { if (scaleTimer) clearTimeout(scaleTimer); scaleTimer = setTimeout(next, 750); }
    });
  } else {
    scaleLocked = true;
    sfx.softNo();
    btn.style.borderColor = '#C86455';
    btn.classList.add('anim-wobble');
    setTimeout(() => btn.classList.remove('anim-wobble'), 360);
    if (fb) { fb.textContent = 'Kurang tepat. Lanjut soal berikutnya!'; fb.style.color = '#C86455'; }
    let done = false;
    const next = () => {
      if (done) return;
      done = true;
      if (activeTab === 'main' && activeMiniGame === 'timbang') initScaleGame();
    };
    scaleTimer = setTimeout(next, 3200);
    speak('Kurang tepat, coba bandingkan lagi!', {
      mp3: './audio/fx/salah_timbang.mp3',
      onEnd: () => { if (scaleTimer) clearTimeout(scaleTimer); scaleTimer = setTimeout(next, 700); }
    });
  }
}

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

// =========================================================================
// 4. SUSUN BENTUK DINO (ENGINE DRAG & DROP 1:1 GAYA MISI ANTARIKSA)
// =========================================================================
const BENTUK_BOARD_SIZE = 240;

const BENTUK_BLUEPRINTS = [
  {
    id: 'bronto',
    title: 'Rakit Brontosaurus',
    bgDecor: `<line x1="26" y1="204" x2="214" y2="204" stroke="#CEC5B2" stroke-width="2" stroke-linecap="round"/>`,
    doneExtra: `
      <path d="M188 76 Q204 72 212 62 Q204 82 190 83 Z" fill="#6E9475" stroke="#232B38" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M44 46 L46.5 51.5 L52 54 L46.5 56.5 L44 62 L41.5 56.5 L36 54 L41.5 51.5 Z" fill="#E5BE5B"/>
      <path d="M204 38 L206 42.5 L210.5 44.5 L206 46.5 L204 51 L202 46.5 L197.5 44.5 L202 42.5 Z" fill="#E5BE5B"/>
    `,
    slots: [
      {
        id: 'tail', shapeKey: 'bronto_tail', shapeLabel: 'Segitiga', partLabel: 'Ekor',
        layer: 0, color: '#6E9475', bbox: { x: 24, y: 124, w: 46, h: 32 },
        geom: { kind: 'poly', points: '70,124 70,156 24,148' },
        detail: `<line x1="65" y1="131" x2="36" y2="145" stroke="rgba(255,255,255,0.4)" stroke-width="2.4" stroke-linecap="round"/>`
      },
      {
        id: 'leg1', shapeKey: 'bronto_leg', shapeLabel: 'Persegi Panjang', partLabel: 'Kaki Belakang',
        layer: 0, color: '#587E60', bbox: { x: 76, y: 162, w: 24, h: 42 },
        geom: { kind: 'rect', x: 76, y: 162, w: 24, h: 42, rx: 5 },
        detail: `<line x1="81" y1="168" x2="81" y2="195" stroke="rgba(255,255,255,0.32)" stroke-width="2.4" stroke-linecap="round"/><path d="M80 202 Q83 197 86 202 M90 202 Q93 197 96 202" stroke="#F4E9C9" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
      },
      {
        id: 'leg2', shapeKey: 'bronto_leg', shapeLabel: 'Persegi Panjang', partLabel: 'Kaki Depan',
        layer: 0, color: '#587E60', bbox: { x: 124, y: 162, w: 24, h: 42 },
        geom: { kind: 'rect', x: 124, y: 162, w: 24, h: 42, rx: 5 },
        detail: `<line x1="129" y1="168" x2="129" y2="195" stroke="rgba(255,255,255,0.32)" stroke-width="2.4" stroke-linecap="round"/><path d="M128 202 Q131 197 134 202 M138 202 Q141 197 144 202" stroke="#F4E9C9" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
      },
      {
        id: 'body', shapeKey: 'bronto_body', shapeLabel: 'Persegi Panjang', partLabel: 'Badan',
        layer: 0, color: '#7EA886', bbox: { x: 68, y: 108, w: 90, h: 56 },
        geom: { kind: 'rect', x: 68, y: 108, w: 90, h: 56, rx: 16 },
        detail: `<path d="M80 116 L142 116" stroke="rgba(255,255,255,0.45)" stroke-width="3" stroke-linecap="round"/><path d="M78 154 Q113 161 148 154" stroke="#BBD6B5" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.65"/>`
      },
      {
        id: 'neck', shapeKey: 'bronto_neck', shapeLabel: 'Trapesium', partLabel: 'Leher Panjang',
        layer: 0, color: '#7EA886', bbox: { x: 134, y: 58, w: 42, h: 56 },
        geom: { kind: 'poly', points: '134,114 156,114 176,62 154,58' },
        detail: `<line x1="142" y1="106" x2="158" y2="66" stroke="rgba(255,255,255,0.42)" stroke-width="2.6" stroke-linecap="round"/>`
      },
      {
        id: 'head', shapeKey: 'bronto_head', shapeLabel: 'Lingkaran', partLabel: 'Kepala',
        layer: 1, color: '#91B896', bbox: { x: 152, y: 38, w: 40, h: 40 },
        geom: { kind: 'circle', cx: 172, cy: 58, r: 20 },
        detail: `<circle cx="179" cy="54" r="3.5" fill="#232B38"/><circle cx="180.2" cy="52.8" r="1.2" fill="#FFFFFF"/><path d="M174 65 Q182 69 187 64" stroke="#232B38" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="164" cy="48" r="2.2" fill="rgba(255,255,255,0.5)"/>`
      },
      {
        id: 'spot', shapeKey: 'bronto_spot', shapeLabel: 'Lingkaran', partLabel: 'Corak Punggung',
        layer: 1, color: '#E8C972', bbox: { x: 95, y: 120, w: 28, h: 28 },
        geom: { kind: 'circle', cx: 109, cy: 134, r: 14 },
        detail: `<circle cx="109" cy="134" r="8" fill="#F4DD96" opacity="0.75"/>`
      }
    ]
  },
  {
    id: 'volcano',
    title: 'Rakit Gunung Berapi Purba',
    bgDecor: `<line x1="22" y1="196" x2="218" y2="196" stroke="#CEC5B2" stroke-width="2" stroke-linecap="round"/>`,
    doneExtra: `
      <circle cx="114" cy="46" r="11" fill="#E6E1D5" stroke="#232B38" stroke-width="2"/>
      <circle cx="129" cy="36" r="14" fill="#EFEBE1" stroke="#232B38" stroke-width="2"/>
      <circle cx="145" cy="44" r="9" fill="#E6E1D5" stroke="#232B38" stroke-width="2"/>
      <path d="M108 72 L103 58 M132 72 L138 56" stroke="#E88B52" stroke-width="2.4" stroke-linecap="round"/>
    `,
    slots: [
      {
        id: 'sun', shapeKey: 'volc_sun', shapeLabel: 'Lingkaran', partLabel: 'Matahari',
        layer: 0, color: '#F0C85B', bbox: { x: 168, y: 26, w: 40, h: 40 },
        geom: { kind: 'circle', cx: 188, cy: 46, r: 20 },
        detail: `<circle cx="188" cy="46" r="13" fill="#F9DF8C" opacity="0.7"/><path d="M180 39 A10 10 0 0 1 193 36" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="2.4" stroke-linecap="round"/>`
      },
      {
        id: 'cloud', shapeKey: 'volc_cloud', shapeLabel: 'Setengah Lingkaran', partLabel: 'Awan Purba',
        layer: 0, color: '#DCE8F2', bbox: { x: 26, y: 42, w: 56, h: 28 },
        geom: { kind: 'path', d: 'M 26 70 A 28 28 0 0 1 82 70 Z' },
        detail: `<path d="M34 64 A20 20 0 0 1 58 49" fill="none" stroke="rgba(255,255,255,0.8)" stroke-width="2.6" stroke-linecap="round"/>`
      },
      {
        id: 'hillL', shapeKey: 'volc_hill', shapeLabel: 'Segitiga', partLabel: 'Bukit Kiri',
        layer: 0, color: '#6E9475', bbox: { x: 24, y: 138, w: 62, h: 58 },
        geom: { kind: 'poly', points: '55,138 86,196 24,196' },
        detail: `<line x1="54" y1="148" x2="36" y2="188" stroke="rgba(255,255,255,0.34)" stroke-width="2.6" stroke-linecap="round"/>`
      },
      {
        id: 'hillR', shapeKey: 'volc_hill', shapeLabel: 'Segitiga', partLabel: 'Bukit Kanan',
        layer: 0, color: '#6E9475', bbox: { x: 154, y: 138, w: 62, h: 58 },
        geom: { kind: 'poly', points: '185,138 216,196 154,196' },
        detail: `<line x1="184" y1="148" x2="166" y2="188" stroke="rgba(255,255,255,0.34)" stroke-width="2.6" stroke-linecap="round"/>`
      },
      {
        id: 'cone', shapeKey: 'volc_cone', shapeLabel: 'Trapesium', partLabel: 'Gunung Utama',
        layer: 0, color: '#8A6B58', bbox: { x: 54, y: 80, w: 132, h: 116 },
        geom: { kind: 'poly', points: '96,80 144,80 186,196 54,196' },
        detail: `<line x1="99" y1="90" x2="68" y2="184" stroke="rgba(255,255,255,0.28)" stroke-width="3" stroke-linecap="round"/><path d="M90 156 L108 144 L126 156" fill="none" stroke="#6B4F3E" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`
      },
      {
        id: 'lava', shapeKey: 'volc_lava', shapeLabel: 'Trapesium', partLabel: 'Aliran Lava',
        layer: 1, color: '#E07A52', bbox: { x: 96, y: 80, w: 48, h: 42 },
        geom: { kind: 'poly', points: '96,80 144,80 134,122 106,122' },
        detail: `<path d="M108 86 L112 114 M124 86 L122 110" stroke="#F6C85F" stroke-width="3" stroke-linecap="round"/>`
      },
      {
        id: 'crater', shapeKey: 'volc_crater', shapeLabel: 'Persegi Panjang', partLabel: 'Bibir Kawah',
        layer: 1, color: '#D95D48', bbox: { x: 92, y: 68, w: 56, h: 14 },
        geom: { kind: 'rect', x: 92, y: 68, w: 56, h: 14, rx: 6 },
        detail: `<line x1="100" y1="73" x2="140" y2="73" stroke="#F8D775" stroke-width="2.4" stroke-linecap="round"/>`
      }
    ]
  },
  {
    id: 'stego',
    title: 'Rakit Stegosaurus',
    bgDecor: `<line x1="24" y1="196" x2="216" y2="196" stroke="#CEC5B2" stroke-width="2" stroke-linecap="round"/>`,
    doneExtra: `
      <polygon points="104,76 116,56 128,76" fill="#D97B59" stroke="#232B38" stroke-width="2" stroke-linejoin="round"/>
      <path d="M198 46 L200.5 51.5 L206 54 L200.5 56.5 L198 62 L195.5 56.5 L190 54 L195.5 51.5 Z" fill="#E5BE5B"/>
    `,
    slots: [
      {
        id: 'plate1', shapeKey: 'stego_plate', shapeLabel: 'Belah Ketupat', partLabel: 'Lempeng Kiri',
        layer: 0, color: '#E09A5A', bbox: { x: 74, y: 58, w: 30, h: 36 },
        geom: { kind: 'poly', points: '89,58 104,76 89,94 74,76' },
        detail: `<line x1="89" y1="64" x2="80" y2="76" stroke="rgba(255,255,255,0.45)" stroke-width="2.2" stroke-linecap="round"/>`
      },
      {
        id: 'plate2', shapeKey: 'stego_plate', shapeLabel: 'Belah Ketupat', partLabel: 'Lempeng Kanan',
        layer: 0, color: '#E09A5A', bbox: { x: 128, y: 58, w: 30, h: 36 },
        geom: { kind: 'poly', points: '143,58 158,76 143,94 128,76' },
        detail: `<line x1="143" y1="64" x2="134" y2="76" stroke="rgba(255,255,255,0.45)" stroke-width="2.2" stroke-linecap="round"/>`
      },
      {
        id: 'tail', shapeKey: 'stego_tail', shapeLabel: 'Segitiga', partLabel: 'Ekor Berduri',
        layer: 0, color: '#6E9475', bbox: { x: 22, y: 120, w: 46, h: 34 },
        geom: { kind: 'poly', points: '68,120 68,154 22,144' },
        detail: `<path d="M36 138 L30 128 M46 135 L42 125" stroke="#F4E3B2" stroke-width="2.6" stroke-linecap="round"/>`
      },
      {
        id: 'body', shapeKey: 'stego_body', shapeLabel: 'Setengah Lingkaran', partLabel: 'Punggung',
        layer: 0, color: '#7EA886', bbox: { x: 60, y: 84, w: 112, h: 72 },
        geom: { kind: 'path', d: 'M 60 156 A 56 56 0 0 1 172 156 Z' },
        detail: `<path d="M74 142 A42 42 0 0 1 124 98" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="3" stroke-linecap="round"/><circle cx="104" cy="134" r="5" fill="#5D8465" opacity="0.55"/><circle cx="132" cy="130" r="6" fill="#5D8465" opacity="0.55"/>`
      },
      {
        id: 'head', shapeKey: 'stego_head', shapeLabel: 'Trapesium', partLabel: 'Kepala',
        layer: 0, color: '#91B896', bbox: { x: 168, y: 122, w: 44, h: 34 },
        geom: { kind: 'poly', points: '168,124 202,128 212,156 168,156' },
        detail: `<circle cx="192" cy="138" r="3.2" fill="#232B38"/><circle cx="193" cy="137" r="1.1" fill="#FFFFFF"/><path d="M192 148 Q200 151 206 147" stroke="#232B38" stroke-width="2" fill="none" stroke-linecap="round"/>`
      },
      {
        id: 'leg1', shapeKey: 'stego_leg', shapeLabel: 'Persegi Panjang', partLabel: 'Kaki Belakang',
        layer: 1, color: '#587E60', bbox: { x: 74, y: 156, w: 26, h: 40 },
        geom: { kind: 'rect', x: 74, y: 156, w: 26, h: 40, rx: 6 },
        detail: `<line x1="80" y1="162" x2="80" y2="188" stroke="rgba(255,255,255,0.34)" stroke-width="2.4" stroke-linecap="round"/>`
      },
      {
        id: 'leg2', shapeKey: 'stego_leg', shapeLabel: 'Persegi Panjang', partLabel: 'Kaki Depan',
        layer: 1, color: '#587E60', bbox: { x: 132, y: 156, w: 26, h: 40 },
        geom: { kind: 'rect', x: 132, y: 156, w: 26, h: 40, rx: 6 },
        detail: `<line x1="138" y1="162" x2="138" y2="188" stroke="rgba(255,255,255,0.34)" stroke-width="2.4" stroke-linecap="round"/>`
      }
    ]
  },
  {
    id: 'sarang',
    title: 'Rakit Sarang Telur Dino',
    bgDecor: `<line x1="30" y1="198" x2="210" y2="198" stroke="#CEC5B2" stroke-width="2" stroke-linecap="round"/>`,
    doneExtra: `
      <path d="M111 106 L116 113 L121 107 L126 114 L131 106" fill="none" stroke="#232B38" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M46 52 L48.5 57.5 L54 60 L48.5 62.5 L46 68 L43.5 62.5 L38 60 L43.5 57.5 Z" fill="#E5BE5B"/>
      <path d="M194 48 L196 52.5 L200.5 54.5 L196 56.5 L194 61 L192 56.5 L187.5 54.5 L192 52.5 Z" fill="#E5BE5B"/>
    `,
    slots: [
      {
        id: 'leafL', shapeKey: 'nest_leaf_l', shapeLabel: 'Segitiga', partLabel: 'Pakis Kiri',
        layer: 0, color: '#6E9475', bbox: { x: 26, y: 112, w: 46, h: 66 },
        geom: { kind: 'poly', points: '26,112 72,152 46,178' },
        detail: `<line x1="34" y1="122" x2="58" y2="160" stroke="#BBD6B5" stroke-width="2.4" stroke-linecap="round"/>`
      },
      {
        id: 'leafR', shapeKey: 'nest_leaf_r', shapeLabel: 'Segitiga', partLabel: 'Pakis Kanan',
        layer: 0, color: '#6E9475', bbox: { x: 168, y: 112, w: 46, h: 66 },
        geom: { kind: 'poly', points: '214,112 168,152 194,178' },
        detail: `<line x1="206" y1="122" x2="182" y2="160" stroke="#BBD6B5" stroke-width="2.4" stroke-linecap="round"/>`
      },
      {
        id: 'eggL', shapeKey: 'nest_egg', shapeLabel: 'Setengah Lingkaran', partLabel: 'Telur Biru',
        layer: 0, color: '#8BBBD9', bbox: { x: 58, y: 98, w: 44, h: 48 },
        geom: { kind: 'path', d: 'M 58 146 C 58 96 102 96 102 146 Z' },
        detail: `<circle cx="74" cy="122" r="4.5" fill="#4B7A9E" opacity="0.65"/><circle cx="88" cy="132" r="3.5" fill="#4B7A9E" opacity="0.65"/>`
      },
      {
        id: 'eggR', shapeKey: 'nest_egg', shapeLabel: 'Setengah Lingkaran', partLabel: 'Telur Kuning',
        layer: 0, color: '#F0CF75', bbox: { x: 138, y: 98, w: 44, h: 48 },
        geom: { kind: 'path', d: 'M 138 146 C 138 96 182 96 182 146 Z' },
        detail: `<circle cx="154" cy="126" r="4.5" fill="#C78E22" opacity="0.65"/><circle cx="168" cy="118" r="3.5" fill="#C78E22" opacity="0.65"/>`
      },
      {
        id: 'eggC', shapeKey: 'nest_egg_big', shapeLabel: 'Lingkaran', partLabel: 'Telur Utama',
        layer: 0, color: '#F5E7CE', bbox: { x: 96, y: 80, w: 48, h: 66 },
        geom: { kind: 'path', d: 'M 96 146 C 96 80 144 80 144 146 Z' },
        detail: `<circle cx="114" cy="124" r="5" fill="#D97766" opacity="0.72"/><circle cx="129" cy="134" r="4" fill="#7EA886" opacity="0.75"/>`
      },
      {
        id: 'bowl', shapeKey: 'nest_bowl', shapeLabel: 'Trapesium', partLabel: 'Mangkuk Sarang',
        layer: 1, color: '#B07D4F', bbox: { x: 46, y: 142, w: 148, h: 54 },
        geom: { kind: 'poly', points: '46,142 194,142 174,196 66,196' },
        detail: `<line x1="56" y1="154" x2="184" y2="154" stroke="#8C5D34" stroke-width="2.6" stroke-linecap="round"/><line x1="64" y1="170" x2="176" y2="170" stroke="#D1A172" stroke-width="2.4" stroke-linecap="round"/><line x1="72" y1="184" x2="168" y2="184" stroke="#8C5D34" stroke-width="2.4" stroke-linecap="round"/>`
      }
    ]
  },
  {
    id: 'jeep',
    title: 'Rakit Mobil Ekspedisi Dino',
    bgDecor: `<line x1="24" y1="188" x2="216" y2="188" stroke="#CEC5B2" stroke-width="2" stroke-linecap="round"/>`,
    doneExtra: `
      <polygon points="198,126 228,114 228,148 198,140" fill="#F4D36E" opacity="0.48"/>
      <line x1="54" y1="112" x2="54" y2="74" stroke="#232B38" stroke-width="2.4" stroke-linecap="round"/>
      <polygon points="54,74 78,82 54,90" fill="#D96B5C" stroke="#232B38" stroke-width="1.8" stroke-linejoin="round"/>
    `,
    slots: [
      {
        id: 'rack', shapeKey: 'jeep_rack', shapeLabel: 'Setengah Lingkaran', partLabel: 'Lampu Atap',
        layer: 0, color: '#E5BE5B', bbox: { x: 96, y: 48, w: 46, h: 24 },
        geom: { kind: 'path', d: 'M 96 72 A 23 23 0 0 1 142 72 Z' },
        detail: `<path d="M104 66 A15 15 0 0 1 124 55" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="2.4" stroke-linecap="round"/>`
      },
      {
        id: 'cabin', shapeKey: 'jeep_cabin', shapeLabel: 'Trapesium', partLabel: 'Kabin Kaca',
        layer: 0, color: '#8AC0E0', bbox: { x: 64, y: 72, w: 108, h: 40 },
        geom: { kind: 'poly', points: '78,72 156,72 172,112 64,112' },
        detail: `<line x1="118" y1="73" x2="118" y2="111" stroke="#232B38" stroke-width="2" opacity="0.45"/><line x1="84" y1="78" x2="110" y2="78" stroke="rgba(255,255,255,0.65)" stroke-width="2.4" stroke-linecap="round"/>`
      },
      {
        id: 'spare', shapeKey: 'jeep_spare', shapeLabel: 'Persegi Panjang', partLabel: 'Ban Cadangan',
        layer: 0, color: '#526275', bbox: { x: 28, y: 118, w: 14, h: 34 },
        geom: { kind: 'rect', x: 28, y: 118, w: 14, h: 34, rx: 4 },
        detail: `<line x1="33" y1="124" x2="33" y2="146" stroke="rgba(255,255,255,0.35)" stroke-width="2" stroke-linecap="round"/>`
      },
      {
        id: 'chassis', shapeKey: 'jeep_body', shapeLabel: 'Persegi Panjang', partLabel: 'Badan Safari',
        layer: 0, color: '#7EA886', bbox: { x: 42, y: 112, w: 156, h: 48 },
        geom: { kind: 'rect', x: 42, y: 112, w: 156, h: 48, rx: 8 },
        detail: `<line x1="50" y1="119" x2="188" y2="119" stroke="rgba(255,255,255,0.55)" stroke-width="2.6" stroke-linecap="round"/><rect x="46" y="132" width="148" height="10" rx="3" fill="#F4E3B2" stroke="#232B38" stroke-width="1.6"/>`
      },
      {
        id: 'bumper', shapeKey: 'jeep_bumper', shapeLabel: 'Segitiga', partLabel: 'Pelindung Depan',
        layer: 0, color: '#DF8E52', bbox: { x: 198, y: 132, w: 18, h: 26 },
        geom: { kind: 'poly', points: '198,132 216,158 198,158' },
        detail: `<line x1="201" y1="138" x2="210" y2="154" stroke="rgba(255,255,255,0.45)" stroke-width="2" stroke-linecap="round"/>`
      },
      {
        id: 'wheelL', shapeKey: 'jeep_wheel', shapeLabel: 'Lingkaran', partLabel: 'Roda Belakang',
        layer: 1, color: '#465463', bbox: { x: 56, y: 140, w: 46, h: 46 },
        geom: { kind: 'circle', cx: 79, cy: 163, r: 23 },
        detail: `<circle cx="79" cy="163" r="10" fill="#E8E1CF" stroke="#232B38" stroke-width="2"/><circle cx="79" cy="163" r="3" fill="#465463"/>`
      },
      {
        id: 'wheelR', shapeKey: 'jeep_wheel', shapeLabel: 'Lingkaran', partLabel: 'Roda Depan',
        layer: 1, color: '#465463', bbox: { x: 138, y: 140, w: 46, h: 46 },
        geom: { kind: 'circle', cx: 161, cy: 163, r: 23 },
        detail: `<circle cx="161" cy="163" r="10" fill="#E8E1CF" stroke="#232B38" stroke-width="2"/><circle cx="161" cy="163" r="3" fill="#465463"/>`
      }
    ]
  }
];

let bentukIdx = 0;
let bentukPlacedSlots = new Set();
let bentukUsedPieces = new Set();
let bentukTrayPieces = [];
let bentukSelectedPieceId = null;
let bentukHoverSlotId = null;
let bentukLastPlacedId = null;

function _bentukGeomEl(geom, attrs) {
  if (geom.kind === 'poly') return `<polygon points="${geom.points}" ${attrs}/>`;
  if (geom.kind === 'rect') return `<rect x="${geom.x}" y="${geom.y}" width="${geom.w}" height="${geom.h}" rx="${geom.rx || 0}" ${attrs}/>`;
  if (geom.kind === 'circle') return `<circle cx="${geom.cx}" cy="${geom.cy}" r="${geom.r}" ${attrs}/>`;
  if (geom.kind === 'path') return `<path d="${geom.d}" ${attrs}/>`;
  return '';
}

function _renderBentukCavity(slot, isHover) {
  const fill = isHover
    ? (slot.layer === 1 ? '#D6ECDB' : 'rgba(92, 130, 99, 0.24)')
    : (slot.layer === 1 ? '#EAE2CF' : '#EAE3D2');
  const stroke = isHover ? '#4E7356' : (slot.layer === 1 ? '#647489' : '#738296');
  const sw = isHover ? '3' : '2.2';
  const dash = isHover ? '' : 'stroke-dasharray="6 4"';
  const halo = (slot.layer === 1 && !isHover)
    ? _bentukGeomEl(slot.geom, `fill="none" stroke="#FAF7F0" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`)
    : '';
  const main = _bentukGeomEl(
    slot.geom,
    `fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${dash} stroke-linejoin="round" stroke-linecap="round"`
  );
  return `<g class="bentuk-slot-group" data-slot-id="${slot.id}" style="cursor:pointer">${halo}${main}</g>`;
}

function _renderBentukBlock(slot, animatePop = false, strokeWidth = 2.6) {
  const cx = slot.bbox.x + slot.bbox.w / 2;
  const cy = slot.bbox.y + slot.bbox.h / 2;
  const shape = _bentukGeomEl(
    slot.geom,
    `fill="${slot.color}" stroke="#232B38" stroke-width="${strokeWidth}" stroke-linejoin="round" stroke-linecap="round"`
  );
  const cls = animatePop ? ' class="anim-pop"' : '';
  const origin = animatePop ? ` style="transform-origin:${cx}px ${cy}px"` : '';
  return `<g${cls}${origin}>${shape}${slot.detail || ''}</g>`;
}

function _renderBentukPieceSVG(slot, maxW, maxH) {
  const pad = 6;
  const vx = slot.bbox.x - pad;
  const vy = slot.bbox.y - pad;
  const vw = slot.bbox.w + pad * 2;
  const vh = slot.bbox.h + pad * 2;
  const scale = Math.min(maxW / vw, maxH / vh, 0.78);
  const w = Math.max(24, Math.round(vw * scale));
  const h = Math.max(22, Math.round(vh * scale));
  const sw = Math.min(5.2, Math.max(2.4, 2.15 / scale)).toFixed(2);
  return `<svg viewBox="${vx} ${vy} ${vw} ${vh}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" fill="none" style="display:block;pointer-events:none;overflow:visible">${_renderBentukBlock(slot, false, sw)}</svg>`;
}

function _buildBentukTray(bp) {
  const raw = bp.slots.map((slot, i) => ({
    pieceId: `bp_${bp.id}_${i}`,
    slotRef: slot,
    shapeKey: slot.shapeKey,
    shapeLabel: slot.shapeLabel,
    partLabel: slot.partLabel
  }));
  for (let attempt = 0; attempt < 12; attempt++) {
    for (let i = raw.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [raw[i], raw[j]] = [raw[j], raw[i]];
    }
    const unchanged = raw.filter((p, idx) => p.slotRef.id === bp.slots[idx].id).length;
    if (unchanged <= 1) break;
  }
  return raw;
}

function initBentukGame(advance = false, stepDelta = 1) {
  if (bentukTimer) { clearTimeout(bentukTimer); bentukTimer = null; }
  if (advance) {
    bentukIdx = (bentukIdx + stepDelta + BENTUK_BLUEPRINTS.length) % BENTUK_BLUEPRINTS.length;
  }
  const bp = BENTUK_BLUEPRINTS[bentukIdx];
  bentukPlacedSlots = new Set();
  bentukUsedPieces = new Set();
  bentukSelectedPieceId = null;
  bentukHoverSlotId = null;
  bentukLastPlacedId = null;
  bentukTrayPieces = _buildBentukTray(bp);

  const titleEl = document.getElementById('bentuk-title');
  if (titleEl) titleEl.textContent = bp.title;
  const idxEl = document.getElementById('bentuk-index-label');
  if (idxEl) idxEl.textContent = `${bentukIdx + 1} / ${BENTUK_BLUEPRINTS.length}`;
  const fbEl = document.getElementById('bentuk-feedback');
  if (fbEl) {
    fbEl.textContent = 'Seret balok bentuk ke cekungan yang pas';
    fbEl.style.color = 'var(--muted-foreground)';
  }
  _syncBentukProgress();
  renderBentukBoard();
  renderBentukTray();
}

function _syncBentukProgress() {
  const bp = BENTUK_BLUEPRINTS[bentukIdx];
  const pill = document.getElementById('bentuk-progress-pill');
  if (pill && bp) {
    pill.textContent = `${bentukPlacedSlots.size} / ${bp.slots.length} balok`;
  }
}

function renderBentukBoard() {
  const wrap = document.getElementById('bentuk-board-wrap');
  if (!wrap) return;
  const bp = BENTUK_BLUEPRINTS[bentukIdx];
  const allDone = bp.slots.every(s => bentukPlacedSlots.has(s.id));

  const ordered = bp.slots.slice().sort((a, b) => a.layer - b.layer);
  const layersSvg = ordered.map(slot => {
    if (bentukPlacedSlots.has(slot.id)) {
      return _renderBentukBlock(slot, bentukLastPlacedId === slot.id);
    }
    return _renderBentukCavity(slot, bentukHoverSlotId === slot.id);
  }).join('\n');

  wrap.innerHTML = `
    <svg id="bentuk-board-svg" viewBox="0 0 ${BENTUK_BOARD_SIZE} ${BENTUK_BOARD_SIZE}" width="100%" height="100%" fill="none" style="display:block;user-select:none;-webkit-user-select:none;touch-action:none">
      ${bp.bgDecor || ''}
      ${layersSvg}
      ${allDone ? `<g class="anim-pop" style="transform-origin:120px 120px">${bp.doneExtra || ''}</g>` : ''}
    </svg>`;

  const svgEl = document.getElementById('bentuk-board-svg');
  if (svgEl && !allDone) {
    svgEl.addEventListener('pointerdown', e => {
      if (!bentukSelectedPieceId) return;
      const piece = bentukTrayPieces.find(p => p.pieceId === bentukSelectedPieceId);
      if (!piece || bentukUsedPieces.has(piece.pieceId)) return;
      const pt = _clientToBentukBoard(e.clientX, e.clientY);
      if (!pt) return;
      const hit = _findMatchingBentukSlot(bp, piece.shapeKey, pt.x, pt.y, 36);
      if (hit) {
        e.preventDefault();
        _commitBentukPlacement(bp, piece, hit);
      } else {
        const anyUnfilled = bp.slots.some(s => !bentukPlacedSlots.has(s.id) && _distToSlotBox(s, pt.x, pt.y) <= 18);
        if (anyUnfilled) _feedbackBentukWrong(null);
      }
    });
  }
}

function renderBentukTray() {
  const tray = document.getElementById('bentuk-tray');
  if (!tray) return;
  const bp = BENTUK_BLUEPRINTS[bentukIdx];
  tray.innerHTML = '';

  bentukTrayPieces.forEach(piece => {
    const done = bentukUsedPieces.has(piece.pieceId);
    const selected = !done && bentukSelectedPieceId === piece.pieceId;
    const card = document.createElement('div');
    card.className = `bentuk-piece-card${done ? ' is-done' : ''}${selected ? ' is-selected' : ''}`;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${piece.shapeLabel} - ${piece.partLabel}`);

    const checkIcon = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#5B8C68" opacity="0.18"/><path d="M7.5 12.5 L10.5 15.5 L16.5 9" stroke="#3F7D55" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    card.innerHTML = `
      <div class="bentuk-piece-preview">
        ${done ? checkIcon : _renderBentukPieceSVG(piece.slotRef, 68, 46)}
      </div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:1px;pointer-events:none">
        <span class="bentuk-piece-title">${piece.shapeLabel}</span>
        <span class="bentuk-piece-sub">${piece.partLabel}</span>
      </div>`;

    if (!done) _attachBentukPieceDrag(card, piece, bp);
    tray.appendChild(card);
  });
}

function _clientToBentukBoard(clientX, clientY) {
  const svg = document.getElementById('bentuk-board-svg');
  if (!svg) return null;
  const r = svg.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  return {
    x: ((clientX - r.left) / r.width) * BENTUK_BOARD_SIZE,
    y: ((clientY - r.top) / r.height) * BENTUK_BOARD_SIZE,
    insideBoard: clientX >= r.left - 24 && clientX <= r.right + 24 && clientY >= r.top - 24 && clientY <= r.bottom + 24,
    pxPerUnit: r.width / BENTUK_BOARD_SIZE
  };
}

function _distToSlotBox(slot, bx, by) {
  const dx = Math.max(slot.bbox.x - bx, 0, bx - (slot.bbox.x + slot.bbox.w));
  const dy = Math.max(slot.bbox.y - by, 0, by - (slot.bbox.y + slot.bbox.h));
  return Math.hypot(dx, dy);
}

function _findMatchingBentukSlot(bp, shapeKey, bx, by, snapRadius = 44) {
  const candidates = bp.slots.filter(s => !bentukPlacedSlots.has(s.id) && s.shapeKey === shapeKey);
  let best = null;
  let bestScore = Infinity;
  candidates.forEach(s => {
    const cx = s.bbox.x + s.bbox.w / 2;
    const cy = s.bbox.y + s.bbox.h / 2;
    const cDist = Math.hypot(bx - cx, by - cy);
    const bDist = _distToSlotBox(s, bx, by);
    if (cDist <= snapRadius || bDist <= 18) {
      const score = cDist - s.layer * 3;
      if (score < bestScore) { bestScore = score; best = s; }
    }
  });
  return best;
}

function _commitBentukPlacement(bp, piece, targetSlot) {
  bentukPlacedSlots.add(targetSlot.id);
  bentukUsedPieces.add(piece.pieceId);
  bentukSelectedPieceId = null;
  bentukHoverSlotId = null;
  bentukLastPlacedId = targetSlot.id;

  sfx.pop();
  _syncBentukProgress();
  renderBentukBoard();
  renderBentukTray();

  const fbEl = document.getElementById('bentuk-feedback');
  const allDone = bp.slots.every(s => bentukPlacedSlots.has(s.id));

  if (allDone) {
    if (fbEl) {
      fbEl.textContent = `Hore! ${bp.title} selesai dirakit! (+5 Koin)`;
      fbEl.style.color = '#3F7D55';
    }
    sfx.hatch();
    awardMiniReward(5);

    let advanced = false;
    const goNext = () => {
      if (advanced) return;
      advanced = true;
      if (bentukTimer) { clearTimeout(bentukTimer); bentukTimer = null; }
      if (activeTab === 'main' && activeMiniGame === 'bentuk') initBentukGame(true, 1);
    };
    bentukTimer = setTimeout(goNext, 2500);
    speak('Keren sekali, semua bentuk terpasang!', {
      mp3: './audio/fx/keren_puzzle.mp3',
      onEnd: () => {
        if (bentukTimer) { clearTimeout(bentukTimer); bentukTimer = null; }
        bentukTimer = setTimeout(goNext, 700);
      }
    });
  } else if (fbEl) {
    const rem = bp.slots.length - bentukPlacedSlots.size;
    fbEl.textContent = `Pas! ${piece.shapeLabel} terpasang (${rem} lagi)`;
    fbEl.style.color = '#3F7D55';
  }
}

function _feedbackBentukWrong(cardEl) {
  sfx.softNo();
  const fbEl = document.getElementById('bentuk-feedback');
  if (fbEl) {
    fbEl.textContent = 'Kurang tepat, coba cocokkan bentuknya!';
    fbEl.style.color = '#C86455';
  }
  if (cardEl) {
    cardEl.classList.add('anim-wobble');
    setTimeout(() => cardEl.classList.remove('anim-wobble'), 360);
  }
  speak('Kurang tepat, coba bentuk yang lain!', { mp3: './audio/fx/salah_puzzle.mp3' });
}

function _attachBentukPieceDrag(cardEl, piece, bp) {
  cardEl.addEventListener('pointerdown', e => {
    e.preventDefault();
    e.stopPropagation();
    try { cardEl.setPointerCapture(e.pointerId); } catch (_) {}

    const startX = e.clientX;
    const startY = e.clientY;
    const liftY = e.pointerType === 'touch' ? 18 : 0;
    let moved = false;

    const boardInfo = _clientToBentukBoard(e.clientX, e.clientY);
    const pxPerUnit = boardInfo ? boardInfo.pxPerUnit : 1;
    const pad = 6;
    const slot = piece.slotRef;
    const vx = slot.bbox.x - pad;
    const vy = slot.bbox.y - pad;
    const vw = slot.bbox.w + pad * 2;
    const vh = slot.bbox.h + pad * 2;
    const gw = Math.round(vw * pxPerUnit);
    const gh = Math.round(vh * pxPerUnit);

    const ghost = document.createElement('div');
    ghost.innerHTML = `<svg viewBox="${vx} ${vy} ${vw} ${vh}" width="${gw}" height="${gh}" fill="none" style="display:block;overflow:visible">${_renderBentukBlock(slot, false)}</svg>`;
    ghost.style.position = 'fixed';
    ghost.style.left = `${e.clientX - gw / 2}px`;
    ghost.style.top = `${e.clientY - liftY - gh / 2}px`;
    ghost.style.width = `${gw}px`;
    ghost.style.height = `${gh}px`;
    ghost.style.zIndex = '9999';
    ghost.style.pointerEvents = 'none';
    ghost.style.touchAction = 'none';
    ghost.style.filter = 'drop-shadow(0 8px 14px rgba(35, 43, 56, 0.24))';
    ghost.style.opacity = '0.96';
    document.body.appendChild(ghost);

    function preventTouchScroll(ev) { ev.preventDefault(); }

    function onMove(ev) {
      ev.preventDefault();
      if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) >= 7) {
        moved = true;
      }
      ghost.style.left = `${ev.clientX - gw / 2}px`;
      ghost.style.top = `${ev.clientY - liftY - gh / 2}px`;

      const pt = _clientToBentukBoard(ev.clientX, ev.clientY - liftY);
      const hit = (pt && pt.insideBoard) ? _findMatchingBentukSlot(bp, piece.shapeKey, pt.x, pt.y, 44) : null;
      const nextHover = hit ? hit.id : null;
      if (nextHover !== bentukHoverSlotId) {
        bentukHoverSlotId = nextHover;
        bentukLastPlacedId = null;
        renderBentukBoard();
      }
    }

    function cleanup() {
      document.removeEventListener('touchmove', preventTouchScroll, { passive: false });
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onCancel);
      ghost.remove();
    }

    function onCancel() {
      cleanup();
      if (bentukHoverSlotId) { bentukHoverSlotId = null; renderBentukBoard(); }
    }

    function onUp(ev) {
      cleanup();
      if (!moved) {
        if (bentukHoverSlotId) { bentukHoverSlotId = null; renderBentukBoard(); }
        bentukSelectedPieceId = (bentukSelectedPieceId === piece.pieceId) ? null : piece.pieceId;
        sfx.pop();
        renderBentukTray();
        const fbEl = document.getElementById('bentuk-feedback');
        if (fbEl) {
          fbEl.textContent = bentukSelectedPieceId
            ? `${piece.shapeLabel} dipilih · ketuk cekungan yang cocok di papan atas`
            : 'Seret balok bentuk ke cekungan yang pas';
          fbEl.style.color = bentukSelectedPieceId ? '#4E7356' : 'var(--muted-foreground)';
        }
        return;
      }

      const pt = _clientToBentukBoard(ev.clientX, ev.clientY - liftY);
      if (!pt || !pt.insideBoard) {
        if (bentukHoverSlotId) { bentukHoverSlotId = null; renderBentukBoard(); }
        return;
      }

      const hit = _findMatchingBentukSlot(bp, piece.shapeKey, pt.x, pt.y, 44);
      if (hit) {
        _commitBentukPlacement(bp, piece, hit);
      } else {
        if (bentukHoverSlotId) { bentukHoverSlotId = null; renderBentukBoard(); }
        _feedbackBentukWrong(cardEl);
      }
    }

    document.addEventListener('touchmove', preventTouchScroll, { passive: false });
    document.addEventListener('pointermove', onMove, { passive: false });
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onCancel);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.mini-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => { sfx.pop(); switchMiniGame(btn.dataset.mini); });
  });
  const pr = document.getElementById('puzzle-reset-btn');
  if (pr) pr.addEventListener('click', () => { sfx.pop(); initPuzzleGame(true); });
  const bpPrev = document.getElementById('bentuk-prev-btn');
  if (bpPrev) bpPrev.addEventListener('click', () => { sfx.pop(); initBentukGame(true, -1); });
  const bpNext = document.getElementById('bentuk-next-btn');
  if (bpNext) bpNext.addEventListener('click', () => { sfx.pop(); initBentukGame(true, 1); });
});
