'use strict';
// =========================================================================
// TAB 5: MEMORI FOSIL 3×4 (REVEAL DI BELAKANG KARTU + 5 SET RAKIT KERANGKA)
// =========================================================================
let memCards = [];
let memOpen = [];
let memLock = false;
let memPairsFound = 0;
let assemblyPlaced = new Set();
let lastGainedPart = -1;
let fosilNextTimer = null;

function clearFosilTimer() {
  if (fosilNextTimer) { clearTimeout(fosilNextTimer); fosilNextTimer = null; }
}

function getCurFossilSet() {
  const idx = Math.min(FOSSIL_SETS.length - 1, Number(state.fossilSetIdx) || 0);
  return FOSSIL_SETS[idx];
}

function getMemThemePool() {
  const dinoCards = DINOS.map(d => ({ key: `d_${d.id}`, name: d.name, svg: dinoSVG(d.id, 46) }));
  const natureCards = DECOS.map(x => ({ key: `n_${x.id}`, name: x.name, svg: decoSVG(x.id, 42) }));
  return [...dinoCards, ...natureCards];
}

function initFosilDig(forceNew = true) {
  if (forceNew || !memCards.length) {
    clearFosilTimer();
    lastGainedPart = -1;
    const pool = getMemThemePool();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const chosen = pool.slice(0, 6);
    const deck = [...chosen, ...chosen].map((item, i) => ({
      uid: i + 1,
      key: item.key,
      name: item.name,
      svg: item.svg,
      flipped: false,
      matched: false
    }));
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    memCards = deck;
    memOpen = [];
    memLock = false;
    memPairsFound = 0;
    const set = getCurFossilSet();
    const fb = document.getElementById('fosil-feedback');
    if (fb) fb.textContent = `Buka semua kartu untuk menyingkap 1 tulang ${set.name}`;
  }
  renderFosilBoard();
  renderFosilMuseum();
}

function renderFosilBoard() {
  const set = getCurFossilSet();
  const isAssembled = (state.assembledSets || []).includes(set.id);
  const owned = isAssembled ? [0, 1, 2, 3, 4, 5] : ((state.collectedBones && state.collectedBones[set.id]) || []);
  const bg = document.getElementById('fosil-reveal-bg');
  if (bg) bg.innerHTML = set.svg(set.color, set.stroke, owned);

  const board = document.getElementById('fosil-mem-grid');
  if (!board) return;
  board.innerHTML = '';
  memCards.forEach(card => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mem-card';
    if (card.matched) {
      // Disappear completely so the hidden fossil image underneath is revealed!
      btn.classList.add('is-gone');
      btn.disabled = true;
    } else if (card.flipped) {
      btn.classList.add('is-open');
      btn.innerHTML = `<div class="mem-face">${card.svg}</div>`;
    } else {
      btn.innerHTML = `<div class="mem-back"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 5 0c0 1.8-2.5 2-2.5 3.5"/><circle cx="12" cy="16.5" r=".6" fill="currentColor"/></svg></div>`;
    }
    btn.addEventListener('click', () => handleMemFlip(card));
    board.appendChild(btn);
  });

  const prog = document.getElementById('fosil-mem-prog');
  if (prog) prog.textContent = `Set ${(Number(state.fossilSetIdx) || 0) + 1}/5: ${set.name} · ${memPairsFound}/6 pasang terbuka`;
}

function awardBoneOnClear() {
  const set = getCurFossilSet();
  state.collectedBones = state.collectedBones || {};
  const arr = Array.isArray(state.collectedBones[set.id]) ? state.collectedBones[set.id] : [];
  const missingIdx = set.bones.map((_, i) => i).filter(i => !arr.includes(i));
  let gainedName = set.bones[0];
  let coinGain = 10;

  if (missingIdx.length > 0) {
    const pick = missingIdx[0];
    arr.push(pick);
    state.collectedBones[set.id] = arr;
    lastGainedPart = pick;
    gainedName = `${set.bones[pick]} ${set.name}`;
    coinGain = 14;
  } else {
    lastGainedPart = -1;
    gainedName = `Bonus Fosil ${set.name}`;
  }
  state.stats.digCount += 1;
  sfx.hatch();
  awardCoins(2, coinGain);
  // Immediately re-render so the newly gained body part lights up in full color!
  renderFosilBoard();
  renderFosilMuseum();
  const fb = document.getElementById('fosil-feedback');
  if (fb) fb.textContent = `Fosil ditemukan! Kamu mendapatkan ${gainedName} (+${coinGain} Koin)`;

  clearFosilTimer();
  let reshuffled = false;
  const doReshuffle = () => {
    if (reshuffled) return;
    reshuffled = true;
    clearFosilTimer();
    if (activeTab === 'fosil') initFosilDig(true);
  };
  fosilNextTimer = setTimeout(doReshuffle, 4200);
  speak('Fosil ditemukan!', {
    onEnd: () => {
      clearFosilTimer();
      fosilNextTimer = setTimeout(doReshuffle, 1400);
    }
  });
}

function handleMemFlip(card) {
  if (memLock || card.flipped || card.matched) return;
  card.flipped = true;
  memOpen.push(card);
  sfx.pop();
  renderFosilBoard();

  if (memOpen.length < 2) return;
  const [a, b] = memOpen;
  memOpen = [];

  if (a.key === b.key) {
    recordScore('fosil', true);
    memLock = true;
    setTimeout(() => {
      a.matched = true;
      b.matched = true;
      memPairsFound += 1;
      memLock = false;
      renderFosilBoard();
      if (memPairsFound >= 6) {
        awardBoneOnClear();
      } else {
        sfx.coin();
        awardCoins(0, 1);
        const fb = document.getElementById('fosil-feedback');
        if (fb) fb.textContent = `Cocok (${a.name}). Kartu terbuka, lihat gambar fosil di belakang`;
      }
    }, 420);
  } else {
    memLock = true;
    recordScore('fosil', false);
    sfx.softNo();
    const fb = document.getElementById('fosil-feedback');
    if (fb) fb.textContent = 'Belum sama. Coba ingat posisinya';
    setTimeout(() => {
      a.flipped = false;
      b.flipped = false;
      memLock = false;
      renderFosilBoard();
    }, 820);
  }
}

function renderFosilMuseum() {
  // 5 Set selector tabs
  const tabs = document.getElementById('fosil-set-tabs');
  if (tabs) {
    tabs.innerHTML = '';
    FOSSIL_SETS.forEach((s, idx) => {
      const done = (state.assembledSets || []).includes(s.id);
      const active = idx === (Number(state.fossilSetIdx) || 0);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'game-btn px-2.5 py-1.5 rounded-xl border text-xs font-semibold';
      b.style.borderColor = active ? '#4E7356' : done ? '#8C6214' : 'var(--border)';
      b.style.background = active ? 'rgba(78,115,86,0.16)' : done ? 'rgba(233,196,90,0.22)' : 'var(--card)';
      b.textContent = done ? `${s.name} ✓` : s.name;
      b.addEventListener('click', () => {
        state.fossilSetIdx = idx;
        assemblyPlaced = new Set();
        saveState(); sfx.pop();
        initFosilDig(true);
      });
      tabs.appendChild(b);
    });
  }

  const set = getCurFossilSet();
  const bones = (state.collectedBones && state.collectedBones[set.id]) || [];
  const isAssembled = (state.assembledSets || []).includes(set.id);

  // Bones grid
  const grid = document.getElementById('fosil-museum-grid');
  if (grid) {
    grid.innerHTML = '';
    set.bones.forEach((bName, bi) => {
      const got = bones.includes(bi) || isAssembled;
      const placed = isAssembled || assemblyPlaced.has(bi);
      const box = document.createElement('button');
      box.type = 'button';
      box.className = 'museum-item';
      const isNew = !isAssembled && bi === lastGainedPart;
      box.style.opacity = got ? '1' : '0.45';
      box.style.borderColor = isNew ? '#B8624C' : placed ? '#4E7356' : got ? '#C9A652' : 'var(--border)';
      box.style.background = isNew ? 'rgba(233,196,90,0.34)' : placed ? 'rgba(78,115,86,0.12)' : 'var(--surface)';
      box.style.boxShadow = isNew ? '0 0 0 2px rgba(201,116,94,0.35)' : 'none';
      const iconHtml = got
        ? fossilPartSVG(bi, (placed || isNew) ? set.color : '#EFEAE1', (placed || isNew) ? set.stroke : '#6B5B4A', 38)
        : `<div class="museum-q" style="font-size:0.9rem;border-style:dashed">?</div>`;
      box.innerHTML = `${iconHtml}<span class="museum-label">${bName}${isNew ? ' (BARU!)' : placed ? ' ✓' : ''}</span>`;
      if (got && !isAssembled && bones.length >= 6 && !assemblyPlaced.has(bi)) {
        box.addEventListener('click', () => {
          assemblyPlaced.add(bi);
          sfx.pop();
          if (assemblyPlaced.size >= 6) {
            const completedSet = set;
            state.assembledSets = state.assembledSets || [];
            if (!state.assembledSets.includes(set.id)) state.assembledSets.push(set.id);
            if (!state.ownedDecos.includes('skeleton')) state.ownedDecos.push('skeleton');
            state.parkItems.push({ uid: Date.now(), kind: 'deco', id: 'skeleton', x: 0.72, y: 0.66 });
            sfx.hatch();
            awardCoins(3, 30);
            assemblyPlaced = new Set();
            const nextIdx = FOSSIL_SETS.findIndex(x => !state.assembledSets.includes(x.id));
            if (nextIdx >= 0) state.fossilSetIdx = nextIdx;
            showFossilCompleteModal(completedSet);
          }
          saveState();
          renderFosilMuseum();
        });
      }
      grid.appendChild(box);
    });
  }

  // Assembly / reward preview box
  const nextBox = document.getElementById('fosil-reward-box');
  if (!nextBox) return;
  if (isAssembled) {
    nextBox.innerHTML = `<div class="flex items-center gap-3"><div style="width:126px;height:82px" class="shrink-0">${set.svg(set.color, set.stroke)}</div><div class="text-xs"><strong>Kerangka ${set.name} sudah selesai dirakit.</strong> Pilih set fosil berikutnya di atas untuk koleksi selanjutnya.</div></div>`;
  } else if (bones.length >= 6) {
    nextBox.innerHTML = `<div class="flex items-center gap-3 flex-wrap"><div style="width:126px;height:82px;opacity:${0.25 + assemblyPlaced.size * 0.125}" class="shrink-0">${set.svg(set.color, set.stroke)}</div><div class="text-xs"><strong>Semua 6 bagian (${set.bones.join(', ')}) terkumpul.</strong> Ketuk 6 bagian di atas satu per satu untuk menyusun kerangka ${set.name} (${assemblyPlaced.size}/6) dan dapat <strong>+30 Koin</strong>.</div></div>`;
  } else {
    const nextPart = set.bones.find((_, i) => !bones.includes(i)) || set.bones[0];
    nextBox.innerHTML = `<div class="flex items-center gap-3"><div style="width:96px;height:64px;opacity:0.22" class="shrink-0">${set.svg('#C9C2B3', '#6B6558')}</div><div class="text-xs muted">Bagian <strong>${set.name}</strong>: ${bones.length}/6 terkumpul. Selesaikan papan 3×4 untuk membuka bagian <strong>${nextPart}</strong>.</div></div>`;
  }
}

function showFossilCompleteModal(set) {
  const modal = document.getElementById('fossil-complete-modal');
  const art = document.getElementById('fossil-complete-art');
  const title = document.getElementById('fossil-complete-title');
  const desc = document.getElementById('fossil-complete-desc');
  if (!modal) return;
  if (art) art.innerHTML = set.svg(set.color, set.stroke);
  if (title) title.textContent = `Selamat! Fosil ${set.name}!`;
  if (desc) desc.textContent = `Kamu berhasil mendapatkan dan menyusun fosil ${set.name}! Bonus +30 Koin dan sudah dipajang di Taman Dino.`;
  modal.classList.remove('hidden');
  showToast(`Selamat! Kamu berhasil mendapatkan fosil ${set.name} (+30 Koin)`);
}

document.addEventListener('DOMContentLoaded', () => {
  const nb = document.getElementById('fosil-new-btn');
  if (nb) nb.addEventListener('click', () => { sfx.pop(); initFosilDig(true); });
  const fClose = document.getElementById('fossil-complete-close');
  const fTaman = document.getElementById('fossil-complete-taman');
  const fModal = document.getElementById('fossil-complete-modal');
  if (fClose && fModal) fClose.addEventListener('click', () => { sfx.pop(); fModal.classList.add('hidden'); initFosilDig(true); });
  if (fTaman && fModal) fTaman.addEventListener('click', () => {
    sfx.pop(); fModal.classList.add('hidden');
    if (typeof switchTab === 'function') switchTab('taman');
  });
});
