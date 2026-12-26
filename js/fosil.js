'use strict';
// =========================================================================
// TAB 5: MEMORI FOSIL 3×4 (KARTU DINO & POHON → BUKA SEMUA = 1 FOSIL!)
// =========================================================================
let memCards = []; // [{ uid, key, name, svg, flipped, matched }]
let memOpen = [];
let memLock = false;
let memPairsFound = 0;

function getMemThemePool() {
  const dinoCards = DINOS.map(d => ({ key: `d_${d.id}`, name: d.name, svg: dinoSVG(d.id, 48) }));
  const natureCards = DECOS.map(x => ({ key: `n_${x.id}`, name: x.name, svg: decoSVG(x.id, 44) }));
  return [...dinoCards, ...natureCards];
}

function initFosilDig(forceNew = true) {
  if (forceNew || !memCards.length) {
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
    const fb = document.getElementById('fosil-feedback');
    if (fb) fb.textContent = 'Buka semua 6 pasang kartu untuk mendapatkan 1 fosil';
  }
  renderFosilBoard();
  renderFosilMuseum();
}

function renderFosilBoard() {
  const board = document.getElementById('fosil-mem-grid');
  if (!board) return;
  board.innerHTML = '';
  memCards.forEach(card => {
    const showFace = card.flipped || card.matched;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mem-card';
    if (card.matched) btn.classList.add('is-matched');
    else if (card.flipped) btn.classList.add('is-open');
    btn.innerHTML = showFace
      ? `<div class="mem-face">${card.svg}<span>${card.name}</span></div>`
      : `<div class="mem-back"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 5 0c0 1.8-2.5 2-2.5 3.5"/><circle cx="12" cy="16.5" r=".6" fill="currentColor"/></svg></div>`;
    btn.addEventListener('click', () => handleMemFlip(card));
    board.appendChild(btn);
  });
  const prog = document.getElementById('fosil-mem-prog');
  if (prog) prog.textContent = `${memPairsFound} / 6 pasang terbuka`;
}

function awardOneFossilAfterClear() {
  const missing = FOSSILS.filter(f => !state.foundFossils.includes(f.id));
  const prize = missing.length
    ? missing[Math.floor(Math.random() * missing.length)]
    : FOSSILS[Math.floor(Math.random() * FOSSILS.length)];
  const isNew = !state.foundFossils.includes(prize.id);
  if (isNew) state.foundFossils.push(prize.id);
  state.stats.digCount += 1;
  sfx.hatch();
  awardCoins(2, isNew ? prize.reward + 6 : 10);
  const fb = document.getElementById('fosil-feedback');
  if (fb) fb.textContent = `Semua kartu terbuka. Selamat, kamu mendapatkan ${prize.name} (+${isNew ? prize.reward + 6 : 10} Koin)`;
  const factEl = document.getElementById('fosil-fact');
  if (factEl) factEl.textContent = `${prize.name}: ${prize.fact}`;
  speak(`Selamat, kamu mendapatkan ${prize.name}`);
  renderFosilMuseum();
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
    a.matched = true;
    b.matched = true;
    memPairsFound += 1;
    recordScore('fosil', true);
    renderFosilBoard();

    if (memPairsFound >= 6) {
      awardOneFossilAfterClear();
    } else {
      sfx.coin();
      awardCoins(0, 1);
      const fb = document.getElementById('fosil-feedback');
      if (fb) fb.textContent = `Cocok (${a.name}). Sisa ${6 - memPairsFound} pasang lagi untuk dapat 1 fosil`;
    }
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
  const grid = document.getElementById('fosil-museum-grid');
  if (!grid) return;
  grid.innerHTML = '';
  FOSSILS.forEach(f => {
    const got = state.foundFossils.includes(f.id);
    const box = document.createElement('button');
    box.type = 'button';
    box.className = 'museum-item';
    box.style.opacity = got ? '1' : '0.48';
    box.style.borderColor = got ? 'rgba(78, 115, 86, 0.45)' : 'var(--border)';
    box.innerHTML = got
      ? `${f.svg}<span class="museum-label">${f.name}</span>`
      : `<div class="museum-q">?</div><span class="museum-label muted">Belum ada</span>`;
    if (got) {
      box.addEventListener('click', () => {
        sfx.pop();
        const fb = document.getElementById('fosil-fact');
        if (fb) fb.textContent = `${f.name}: ${f.fact}`;
        speak(`Selamat, kamu mendapatkan ${f.name}`);
      });
    }
    grid.appendChild(box);
  });

  const nextBox = document.getElementById('fosil-reward-box');
  if (!nextBox) return;
  const allFound = FOSSILS.every(f => state.foundFossils.includes(f.id));
  if (!allFound) {
    nextBox.innerHTML = `<div class="text-xs muted">Kumpulkan ${FOSSILS.length - state.foundFossils.length} fosil lagi untuk merakit <strong>Kerangka T-Rex Emas</strong> di Taman Dino (+30 Koin)</div>`;
  } else if (!state.fossilBonusClaimed) {
    nextBox.innerHTML = `
      <div class="flex items-center justify-between flex-wrap gap-3">
        <div class="flex items-center gap-3">${decoSVG('skeleton', 44)}<div><div class="text-sm font-semibold">Kerangka T-Rex Emas Siap Dirakit</div><div class="text-xs muted">Klaim bonus +30 Koin dan pajang di Taman Dino</div></div></div>
        <button id="fosil-claim-skel" type="button" class="btn-primary">Rakit &amp; Pajang</button>
      </div>`;
    const btn = document.getElementById('fosil-claim-skel');
    if (btn) btn.addEventListener('click', () => {
      state.fossilBonusClaimed = true;
      if (!state.ownedDecos.includes('skeleton')) state.ownedDecos.push('skeleton');
      state.parkItems.push({ uid: Date.now(), kind: 'deco', id: 'skeleton', x: 0.72, y: 0.66 });
      sfx.hatch();
      awardCoins(3, 30);
      showToast('Kerangka T-Rex Emas terpasang di Taman Dino (+30 Koin)');
      renderFosilMuseum();
    });
  } else {
    nextBox.innerHTML = `<div class="flex items-center gap-3">${decoSVG('skeleton', 38)}<div class="text-xs"><strong>Kerangka T-Rex Emas sudah dipajang di Taman Dino.</strong> Selesaikan papan 3×4 lagi untuk mengumpulkan bonus Koin.</div></div>`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const nb = document.getElementById('fosil-new-btn');
  if (nb) nb.addEventListener('click', () => { sfx.pop(); initFosilDig(true); });
});
