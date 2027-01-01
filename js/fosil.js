function clearFosilTimers() { if (typeof fosilNextTimer !== 'undefined' && fosilNextTimer) { clearTimeout(fosilNextTimer); fosilNextTimer = null; } }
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

let lastMemKeys = new Set();

function getMemThemePool() {
  const dinoCards = DINOS.map(d => ({ key: `d_${d.id}`, name: d.name, svg: dinoSVG(d.id, 66) }));
  const eggCards = DINOS.map(d => ({ key: `eg_${d.id}`, name: `Telur ${d.name}`, svg: eggSVG(d.egg, d.spot, 64) }));
  const natureCards = DECOS.map(x => ({ key: `n_${x.id}`, name: x.name, svg: decoSVG(x.id, 64) }));
  const secretCards = (typeof SECRET_ANIMALS !== 'undefined' ? SECRET_ANIMALS : []).map(s => ({ key: `s_${s.id}`, name: s.name, svg: secretAnimalSVG(s.id, 66, false) }));
  const boneNames = ['Tengkorak','Leher','Rusuk','Cakar','Kaki','Ekor'];
  const boneCards = boneNames.map((nm, i) => ({ key: `b_${i}`, name: nm, svg: fossilPartSVG(i, '#E9C45A', '#8C6214', 64) }));
  const enObjs = [
    ['apple','Apel'],['ball','Bola'],['bird','Burung'],['book','Buku'],['cat','Kucing'],
    ['chair','Kursi'],['cup','Cangkir'],['dog','Anjing'],['fish','Ikan'],['frog','Katak'],
    ['leaf','Daun'],['lion','Singa'],['sun','Matahari'],['table','Meja'],['turtle','Kura-kura']
  ].map(([k, nm]) => ({
    key: `en_${k}`, name: nm,
    svg: `<img src="./assets/en_${k}.png" alt="${nm}" width="64" height="64" style="width:64px;height:64px;object-fit:contain;pointer-events:none" draggable="false" />`
  }));
  return [...dinoCards, ...eggCards, ...natureCards, ...secretCards, ...boneCards, ...enObjs];
}

function initFosilDig(forceNew = true) {
  if (forceNew || !memCards.length) {
    clearFosilTimer();
    lastGainedPart = -1;
    const allPool = getMemThemePool();
    const fresh = allPool.filter(x => !lastMemKeys.has(x.key));
    const pool = fresh.length >= 6 ? fresh : allPool;
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const chosen = pool.slice(0, 6);
    lastMemKeys = new Set(chosen.map(c => c.key));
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
      fosilNextTimer = setTimeout(() => {
        if (arr.length >= 6 && !(state.assembledSets || []).includes(set.id)) {
          if (activeTab === 'fosil') openAssembleModal(set);
        } else {
          doReshuffle();
        }
      }, 1100);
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
      if (got && !isAssembled && bones.length >= 6) {
        box.addEventListener('click', () => { sfx.pop(); openAssembleModal(set); });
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
    nextBox.innerHTML = `<div class="flex items-center justify-between gap-3 flex-wrap"><div class="flex items-center gap-3"><div style="width:110px;height:72px" class="shrink-0">${set.svg(set.color, set.stroke, [])}</div><div class="text-xs"><strong>Semua 6 potongan ${set.name} terkumpul!</strong><br/>Seret tiap bagian ke posisinya untuk menyusun fosil (+30 Koin).</div></div><button id="fosil-open-assemble-btn" type="button" class="btn-primary">Susun Fosil</button></div>`;
    const ob = document.getElementById('fosil-open-assemble-btn');
    if (ob) ob.addEventListener('click', () => { sfx.pop(); openAssembleModal(set); });
  } else {
    const nextPart = set.bones.find((_, i) => !bones.includes(i)) || set.bones[0];
    nextBox.innerHTML = `<div class="flex items-center gap-3"><div style="width:96px;height:64px" class="shrink-0">${set.svg('#C9C2B3', '#6B6558', bones)}</div><div class="text-xs muted">Bagian <strong>${set.name}</strong>: ${bones.length}/6 terkumpul. Selesaikan papan 3×4 untuk membuka bagian <strong>${nextPart}</strong>.</div></div>`;
  }
}

const FOSSIL_DROP_ZONES = {
  trex_gold:   [{x:82,y:22},{x:66,y:28},{x:50,y:40},{x:72,y:56},{x:48,y:76},{x:18,y:44}],
  tricera_set: [{x:80,y:34},{x:58,y:38},{x:40,y:42},{x:66,y:78},{x:36,y:78},{x:14,y:58}],
  stego_set:   [{x:86,y:52},{x:74,y:52},{x:48,y:34},{x:66,y:78},{x:38,y:78},{x:14,y:58}],
  ptero_set:   [{x:52,y:20},{x:50,y:42},{x:50,y:58},{x:22,y:48},{x:50,y:84},{x:50,y:72}],
  bronto_set:  [{x:82,y:14},{x:68,y:34},{x:44,y:54},{x:60,y:80},{x:36,y:80},{x:14,y:72}]
};

let activeAssembleSet = null;
let selectedPartIdx = -1;

function openAssembleModal(set) {
  activeAssembleSet = set;
  assemblyPlaced = new Set();
  selectedPartIdx = -1;
  const modal = document.getElementById('fossil-assemble-modal');
  const title = document.getElementById('assemble-title');
  if (title) title.textContent = `Susun Fosil ${set.name} (0/6)`;
  if (modal) modal.classList.remove('hidden');
  renderAssembleUI();
}

function tryPlaceAssemblePart(partIdx, zoneIdx) {
  const set = activeAssembleSet;
  const hint = document.getElementById('assemble-hint');
  if (!set || assemblyPlaced.has(partIdx)) return;
  if (partIdx === zoneIdx) {
    assemblyPlaced.add(partIdx);
    selectedPartIdx = -1;
    sfx.pop();
    const title = document.getElementById('assemble-title');
    if (title) title.textContent = `Susun Fosil ${set.name} (${assemblyPlaced.size}/6)`;
    if (hint) hint.textContent = `Pas! Bagian ${set.bones[partIdx]} terpasang.`;
    if (assemblyPlaced.size >= 6) {
      const completedSet = set;
      state.assembledSets = state.assembledSets || [];
      if (!state.assembledSets.includes(set.id)) state.assembledSets.push(set.id);
      state.parkItems.push({ uid: Date.now(), kind: 'fossil', id: set.id, x: 0.72, y: 0.64, scale: 1.25 });
      sfx.hatch();
      awardCoins(3, 30);
      assemblyPlaced = new Set();
      const nextIdx = FOSSIL_SETS.findIndex(x => !state.assembledSets.includes(x.id));
      if (nextIdx >= 0) state.fossilSetIdx = nextIdx;
      saveState();
      const modal = document.getElementById('fossil-assemble-modal');
      if (modal) modal.classList.add('hidden');
      renderFosilBoard();
      renderFosilMuseum();
      showFossilCompleteModal(completedSet);
      speak(`Selamat! Kamu berhasil mendapatkan fosil ${completedSet.name}!`, { mp3: `./audio/fosil/${completedSet.id}.mp3` });
      return;
    }
    renderAssembleUI();
  } else {
    sfx.softNo();
    if (hint) hint.textContent = `Belum pas. Coba seret ke bagian ${set.bones[partIdx]}.`;
  }
}

function renderAssembleUI() {
  const set = activeAssembleSet;
  if (!set) return;
  const stage = document.getElementById('assemble-stage');
  const tray = document.getElementById('assemble-tray');
  const zones = FOSSIL_DROP_ZONES[set.id] || FOSSIL_DROP_ZONES.trex_gold;
  if (stage) {
    stage.innerHTML = `<div style="position:absolute;inset:12px;pointer-events:none">${set.svg(set.color, set.stroke, Array.from(assemblyPlaced))}</div>`;
    zones.forEach((z, zi) => {
      const done = assemblyPlaced.has(zi);
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.dataset.zone = String(zi);
      slot.style.cssText = `position:absolute;left:${z.x}%;top:${z.y}%;transform:translate(-50%,-50%);padding:3px 7px;border-radius:999px;font-size:10px;font-weight:600;border:1.5px ${done ? 'solid #4E7356' : 'dashed #8C6214'};background:${done ? 'rgba(78,115,86,0.9)' : 'rgba(255,254,250,0.88)'};color:${done ? '#fff' : '#252E28'};z-index:3;white-space:nowrap`;
      slot.textContent = done ? `${set.bones[zi]} ✓` : set.bones[zi];
      slot.addEventListener('click', () => {
        if (!done && selectedPartIdx >= 0) tryPlaceAssemblePart(selectedPartIdx, zi);
      });
      stage.appendChild(slot);
    });
  }
  if (tray) {
    tray.innerHTML = '';
    set.bones.forEach((bName, pi) => {
      const done = assemblyPlaced.has(pi);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'museum-item game-btn';
      btn.style.opacity = done ? '0.32' : '1';
      btn.style.touchAction = 'none';
      btn.style.borderColor = selectedPartIdx === pi ? '#4E7356' : done ? 'var(--border)' : '#C9A652';
      btn.style.background = selectedPartIdx === pi ? 'rgba(78,115,86,0.16)' : 'var(--surface)';
      btn.disabled = done;
      btn.innerHTML = `${fossilPartSVG(pi, set.color, set.stroke, 34)}<span class="museum-label">${bName}${done ? ' ✓' : ''}</span>`;
      if (!done) {
        btn.addEventListener('click', () => {
          selectedPartIdx = (selectedPartIdx === pi) ? -1 : pi;
          sfx.pop(); renderAssembleUI();
        });
        btn.addEventListener('pointerdown', e => {
          if (e.button && e.button !== 0) return;
          const startX = e.clientX, startY = e.clientY;
          let ghost = null;
          let moved = false;
          const onMove = mv => {
            if (Math.hypot(mv.clientX - startX, mv.clientY - startY) < 6 && !moved) return;
            moved = true;
            if (!ghost) {
              ghost = document.createElement('div');
              ghost.style.cssText = 'position:fixed;z-index:99;pointer-events:none;transform:translate(-50%,-50%);padding:6px 10px;border-radius:12px;background:#FFFEFA;border:2px solid #4E7356;box-shadow:0 4px 12px rgba(0,0,0,0.18);display:flex;flex-direction:column;align-items:center;font-size:11px;font-weight:600';
              ghost.innerHTML = `${fossilPartSVG(pi, set.color, set.stroke, 36)}<span>${bName}</span>`;
              document.body.appendChild(ghost);
            }
            ghost.style.left = `${mv.clientX}px`;
            ghost.style.top = `${mv.clientY}px`;
          };
          const onUp = up => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            if (ghost) { ghost.remove(); ghost = null; }
            if (!moved) return;
            const stageEl = document.getElementById('assemble-stage');
            if (!stageEl) return;
            let bestZone = -1, bestDist = 72;
            stageEl.querySelectorAll('[data-zone]').forEach(slotEl => {
              const r = slotEl.getBoundingClientRect();
              const d = Math.hypot(up.clientX - (r.left + r.width / 2), up.clientY - (r.top + r.height / 2));
              if (d < bestDist) { bestDist = d; bestZone = Number(slotEl.dataset.zone); }
            });
            if (bestZone >= 0) tryPlaceAssemblePart(pi, bestZone);
          };
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
        });
      }
      tray.appendChild(btn);
    });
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
  const aClose = document.getElementById('assemble-close');
  const aModal = document.getElementById('fossil-assemble-modal');
  if (aClose && aModal) aClose.addEventListener('click', () => { sfx.pop(); aModal.classList.add('hidden'); });
  const fClose = document.getElementById('fossil-complete-close');
  const fTaman = document.getElementById('fossil-complete-taman');
  const fModal = document.getElementById('fossil-complete-modal');
  if (fClose && fModal) fClose.addEventListener('click', () => { sfx.pop(); fModal.classList.add('hidden'); initFosilDig(true); });
  if (fTaman && fModal) fTaman.addEventListener('click', () => {
    sfx.pop(); fModal.classList.add('hidden');
    if (typeof switchTab === 'function') switchTab('taman');
  });
});
