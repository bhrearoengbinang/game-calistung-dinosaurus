'use strict';
// =========================================================================
// TAB 4: ENGLISH CORNER (32 VOCAB: WARNA, ANGKA, HEWAN, OBJEK)
// =========================================================================
function enIcon(inner) {
  return `<svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">${inner}</svg>`;
}
const EN_WORDS = [
  // Warna (6)
  { word: 'red',      id: 'Merah',       cat: 'Warna', svg: enIcon('<circle cx="24" cy="24" r="17" fill="#D97766" stroke="#2F3B34" stroke-width="2.2"/>') },
  { word: 'blue',     id: 'Biru',        cat: 'Warna', svg: enIcon('<circle cx="24" cy="24" r="17" fill="#6FA3C7" stroke="#2F3B34" stroke-width="2.2"/>') },
  { word: 'green',    id: 'Hijau',       cat: 'Warna', svg: enIcon('<circle cx="24" cy="24" r="17" fill="#7EA886" stroke="#2F3B34" stroke-width="2.2"/>') },
  { word: 'yellow',   id: 'Kuning',      cat: 'Warna', svg: enIcon('<circle cx="24" cy="24" r="17" fill="#E8C972" stroke="#2F3B34" stroke-width="2.2"/>') },
  { word: 'orange',   id: 'Oranye',      cat: 'Warna', svg: enIcon('<circle cx="24" cy="24" r="17" fill="#E09A5A" stroke="#2F3B34" stroke-width="2.2"/>') },
  { word: 'purple',   id: 'Ungu',        cat: 'Warna', svg: enIcon('<circle cx="24" cy="24" r="17" fill="#9E82B3" stroke="#2F3B34" stroke-width="2.2"/>') },
  // Angka 1–20 (8)
  { word: 'one',      id: 'Satu (1)',         cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">1</div>' },
  { word: 'two',      id: 'Dua (2)',          cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">2</div>' },
  { word: 'five',     id: 'Lima (5)',         cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">5</div>' },
  { word: 'seven',    id: 'Tujuh (7)',        cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">7</div>' },
  { word: 'ten',      id: 'Sepuluh (10)',     cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">10</div>' },
  { word: 'twelve',   id: 'Dua belas (12)',   cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">12</div>' },
  { word: 'fifteen',  id: 'Lima belas (15)',  cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">15</div>' },
  { word: 'twenty',   id: 'Dua puluh (20)',   cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">20</div>' },
  // Hewan (8)
  { word: 'dinosaur', id: 'Dinosaurus', cat: 'Hewan', svg: dinoSVG('bronto', 52) },
  { word: 'cat',      id: 'Kucing',     cat: 'Hewan', svg: enIcon('<path d="M12 20L14 10L22 17H26L34 10L36 20A13 12 0 1 1 12 20Z" fill="#E0A55F" stroke="#2F3B34" stroke-width="2"/><circle cx="20" cy="24" r="1.8" fill="#2F3B34"/><circle cx="28" cy="24" r="1.8" fill="#2F3B34"/><path d="M21 29Q24 32 27 29" stroke="#2F3B34" stroke-width="1.8" stroke-linecap="round"/>') },
  { word: 'dog',      id: 'Anjing',     cat: 'Hewan', svg: enIcon('<ellipse cx="12" cy="24" rx="4.5" ry="9" fill="#9C846E" stroke="#2F3B34" stroke-width="1.8"/><ellipse cx="36" cy="24" rx="4.5" ry="9" fill="#9C846E" stroke="#2F3B34" stroke-width="1.8"/><circle cx="24" cy="24" r="12" fill="#D4B499" stroke="#2F3B34" stroke-width="2"/><circle cx="20" cy="22" r="1.7" fill="#2F3B34"/><circle cx="28" cy="22" r="1.7" fill="#2F3B34"/><ellipse cx="24" cy="27" rx="2.8" ry="2" fill="#2F3B34"/>') },
  { word: 'bird',     id: 'Burung',     cat: 'Hewan', svg: enIcon('<circle cx="24" cy="25" r="12" fill="#6FA3C7" stroke="#2F3B34" stroke-width="2"/><polygon points="35,23 44,26 35,29" fill="#E8C972" stroke="#2F3B34" stroke-width="1.6"/><circle cx="28" cy="22" r="1.7" fill="#2F3B34"/><path d="M12 24Q6 18 11 14Q16 20 18 23" fill="#5D90B5" stroke="#2F3B34" stroke-width="1.6"/>') },
  { word: 'fish',     id: 'Ikan',       cat: 'Hewan', svg: enIcon('<ellipse cx="21" cy="24" rx="13" ry="9" fill="#6FA3C7" stroke="#2F3B34" stroke-width="2"/><polygon points="33,24 43,16 43,32" fill="#E8C972" stroke="#2F3B34" stroke-width="1.8"/><circle cx="15" cy="22" r="1.8" fill="#2F3B34"/>') },
  { word: 'frog',     id: 'Katak',      cat: 'Hewan', svg: enIcon('<circle cx="17" cy="17" r="4.5" fill="#7EA886" stroke="#2F3B34" stroke-width="1.8"/><circle cx="31" cy="17" r="4.5" fill="#7EA886" stroke="#2F3B34" stroke-width="1.8"/><ellipse cx="24" cy="28" rx="15" ry="11" fill="#7EA886" stroke="#2F3B34" stroke-width="2"/><circle cx="17" cy="17" r="1.6" fill="#2F3B34"/><circle cx="31" cy="17" r="1.6" fill="#2F3B34"/><path d="M18 30Q24 34 30 30" stroke="#2F3B34" stroke-width="1.8" stroke-linecap="round"/>') },
  { word: 'lion',     id: 'Singa',      cat: 'Hewan', svg: enIcon('<circle cx="24" cy="24" r="17" fill="#C98A4B" stroke="#2F3B34" stroke-width="2"/><circle cx="24" cy="24" r="11" fill="#E8C972" stroke="#2F3B34" stroke-width="1.8"/><circle cx="20" cy="22" r="1.7" fill="#2F3B34"/><circle cx="28" cy="22" r="1.7" fill="#2F3B34"/><path d="M21 27Q24 30 27 27" stroke="#2F3B34" stroke-width="1.7" stroke-linecap="round"/>') },
  { word: 'turtle',   id: 'Kura-kura',  cat: 'Hewan', svg: enIcon('<path d="M10 30A14 12 0 0 1 38 30Z" fill="#6E9475" stroke="#2F3B34" stroke-width="2.2"/><circle cx="40" cy="28" r="5" fill="#8FB594" stroke="#2F3B34" stroke-width="1.8"/><rect x="13" y="30" width="6" height="6" rx="2" fill="#8FB594" stroke="#2F3B34" stroke-width="1.6"/><rect x="29" y="30" width="6" height="6" rx="2" fill="#8FB594" stroke="#2F3B34" stroke-width="1.6"/>') },
  // Objek Sehari-hari & Alam (10)
  { word: 'book',     id: 'Buku',       cat: 'Objek', svg: enIcon('<rect x="10" y="9" width="28" height="30" rx="3" fill="#6FA3C7" stroke="#2F3B34" stroke-width="2.2"/><rect x="14" y="9" width="4" height="30" fill="#4B7A9E"/><line x1="22" y1="18" x2="33" y2="18" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/><line x1="22" y1="24" x2="33" y2="24" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>') },
  { word: 'ball',     id: 'Bola',       cat: 'Objek', svg: enIcon('<circle cx="24" cy="24" r="16" fill="#D97766" stroke="#2F3B34" stroke-width="2.2"/><path d="M9 24Q24 14 39 24M9 24Q24 34 39 24" stroke="#FFFFFF" stroke-width="2.4"/>') },
  { word: 'cup',      id: 'Cangkir',    cat: 'Objek', svg: enIcon('<rect x="11" y="14" width="22" height="22" rx="4" fill="#EFEAE1" stroke="#2F3B34" stroke-width="2.2"/><path d="M33 18H37A4 4 0 0 1 37 28H33" stroke="#2F3B34" stroke-width="2.2"/>') },
  { word: 'chair',    id: 'Kursi',      cat: 'Objek', svg: enIcon('<path d="M14 10V38M34 24V38M14 24H34M14 10H30V24" stroke="#8A6852" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>') },
  { word: 'table',    id: 'Meja',       cat: 'Objek', svg: enIcon('<rect x="7" y="16" width="34" height="6" rx="2" fill="#B58D5E" stroke="#2F3B34" stroke-width="2"/><line x1="12" y1="22" x2="12" y2="38" stroke="#8A6852" stroke-width="4" stroke-linecap="round"/><line x1="36" y1="22" x2="36" y2="38" stroke="#8A6852" stroke-width="4" stroke-linecap="round"/>') },
  { word: 'apple',    id: 'Apel',       cat: 'Objek', svg: enIcon('<circle cx="24" cy="27" r="13" fill="#D97766" stroke="#2F3B34" stroke-width="2.2"/><line x1="24" y1="14" x2="24" y2="8" stroke="#6E5544" stroke-width="2.8" stroke-linecap="round"/><path d="M24 12Q31 7 33 13Q28 15 24 12Z" fill="#6E9475" stroke="#2F3B34" stroke-width="1.5"/>') },
  { word: 'egg',      id: 'Telur',      cat: 'Objek', svg: eggSVG('#EFEAE1', '#C9745E', 48) },
  { word: 'leaf',     id: 'Daun',       cat: 'Objek', svg: enIcon('<path d="M10 38Q10 12 38 10Q36 38 10 38Z" fill="#6E9475" stroke="#2F3B34" stroke-width="2.2"/><line x1="12" y1="36" x2="32" y2="16" stroke="#2F3B34" stroke-width="2"/>') },
  { word: 'sun',      id: 'Matahari',   cat: 'Objek', svg: enIcon('<circle cx="24" cy="24" r="11" fill="#E8C972" stroke="#8C6214" stroke-width="2"/><g stroke="#E09F5A" stroke-width="2.6" stroke-linecap="round"><line x1="24" y1="4" x2="24" y2="9"/><line x1="24" y1="39" x2="24" y2="44"/><line x1="4" y1="24" x2="9" y2="24"/><line x1="39" y1="24" x2="44" y2="24"/></g>') },
  { word: 'tree',     id: 'Pohon',      cat: 'Objek', svg: decoSVG('pine', 48) }
];

let enMode = 'learn'; // 'learn' | 'listen' | 'spell'
let enCat = 'Semua';
let enTarget = null;
let enSpellTyped = '';
let enShuffledLetters = [];
let enUsedIndices = [];
let enLocked = false;
let enTimer = null;
let enFallbackTimer = null;

function clearEnTimers() {
  if (enTimer) { clearTimeout(enTimer); enTimer = null; }
  if (enFallbackTimer) { clearTimeout(enFallbackTimer); enFallbackTimer = null; }
}

function getEnPool() {
  return enCat === 'Semua' ? EN_WORDS : EN_WORDS.filter(x => x.cat === enCat);
}

function renderEnglishTab() {
  document.querySelectorAll('.en-mode-btn').forEach(b => {
    const on = b.dataset.enmode === enMode;
    b.style.background = on ? 'rgba(93,144,181,0.18)' : 'var(--card)';
    b.style.borderColor = on ? '#4B7A9E' : 'var(--border)';
  });
  document.querySelectorAll('.en-cat-btn').forEach(b => {
    const on = b.dataset.encat === enCat;
    b.style.background = on ? 'rgba(78,115,86,0.14)' : 'var(--card)';
    b.style.borderColor = on ? '#4E7356' : 'var(--border)';
  });
  if (!enTarget) newEnglishWord(false);
  else drawEnglishPanel();
  renderEnFoodBar();
}

function newEnglishWord(shouldSpeak = true) {
  clearEnTimers();
  enLocked = false;
  enSpellTyped = '';
  enUsedIndices = [];
  const base = getEnPool();
  const prevWord = enTarget ? enTarget.word : '';
  const pool = base.length > 1 ? base.filter(x => x.word !== prevWord) : base;
  enTarget = pool[Math.floor(Math.random() * pool.length)];
  enShuffledLetters = enTarget.word.split('');
  for (let i = enShuffledLetters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [enShuffledLetters[i], enShuffledLetters[j]] = [enShuffledLetters[j], enShuffledLetters[i]];
  }
  const fb = document.getElementById('en-feedback');
  if (fb) fb.textContent = enMode === 'learn'
    ? 'Ketuk gambar untuk mendengar bahasa Indonesia lalu bahasa Inggris'
    : enMode === 'listen'
      ? 'Dengarkan kata Inggrisnya lalu pilih gambar'
      : 'Susun huruf bahasa Inggris sesuai gambar';
  drawEnglishPanel();
  if (shouldSpeak && enMode !== 'learn' && activeTab === 'english') speak(enTarget.word, { lang: 'en-US' });
}

function speakBilingualCard(item) {
  const idClean = String(item.id).replace(/\s*\(\d+\)/g, '').trim();
  const fb = document.getElementById('en-feedback');
  if (fb) fb.textContent = `${idClean} = ${item.word.toUpperCase()}`;
  speak(idClean, {
    lang: 'id-ID',
    mp3: `./audio/id_vocab/${item.word}.mp3`,
    onEnd: () => {
      enTimer = setTimeout(() => {
        speak(item.word, { lang: 'en-US' });
      }, 280);
    }
  });
}

function drawEnglishPanel() {
  const learnBox = document.getElementById('en-learn-panel');
  const lBox = document.getElementById('en-listen-panel');
  const sBox = document.getElementById('en-spell-panel');
  const spBtn = document.getElementById('en-speak-btn');
  if (learnBox) learnBox.classList.toggle('hidden', enMode !== 'learn');
  if (lBox) lBox.classList.toggle('hidden', enMode !== 'listen');
  if (sBox) sBox.classList.toggle('hidden', enMode !== 'spell');
  if (spBtn) spBtn.classList.toggle('hidden', enMode === 'learn');

  if (enMode === 'learn') {
    const grid = document.getElementById('en-learn-grid');
    if (grid) {
      grid.innerHTML = '';
      getEnPool().forEach(item => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'game-btn learn-card';
        b.innerHTML = `<div class="learn-pic">${item.svg}</div><div class="learn-id">${item.id}</div><div class="learn-en">${item.word.toUpperCase()}</div>`;
        b.addEventListener('click', () => {
          clearEnTimers();
          grid.querySelectorAll('.learn-card').forEach(c => c.classList.remove('is-active'));
          b.classList.add('is-active');
          sfx.pop();
          speakBilingualCard(item);
        });
        grid.appendChild(b);
      });
    }
  } else if (enMode === 'listen') {
    const lbl = document.getElementById('en-listen-word');
    if (lbl) lbl.textContent = `${enTarget.word.toUpperCase()} (${enTarget.cat})`;
    const pool = EN_WORDS.filter(x => x.word !== enTarget.word).sort(() => Math.random() - 0.5).slice(0, 3);
    const opts = [enTarget, ...pool].sort(() => Math.random() - 0.5);
    const grid = document.getElementById('en-choices');
    if (grid) {
      grid.innerHTML = '';
      opts.forEach(opt => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'game-btn rounded-2xl border p-3 flex flex-col items-center justify-center gap-1.5 bg-[var(--background)] min-h-[108px]';
        b.style.borderColor = 'var(--border)';
        b.innerHTML = `${opt.svg}<span class="text-xs font-semibold">${opt.id}</span>`;
        b.addEventListener('click', () => handleEnPick(opt, b));
        grid.appendChild(b);
      });
    }
  } else {
    const pic = document.getElementById('en-spell-pic');
    if (pic) pic.innerHTML = enTarget.svg;
    const hint = document.getElementById('en-spell-id');
    if (hint) hint.textContent = enTarget.id;
    const slots = document.getElementById('en-spell-slots');
    if (slots) {
      slots.innerHTML = enTarget.word.split('').map((ch, i) => {
        const f = enSpellTyped[i] || '';
        return `<span class="w-9 h-10 rounded-xl border flex items-center justify-center text-lg font-semibold uppercase" style="border-color:${f ? '#4B7A9E' : 'var(--border)'};background:${f ? 'rgba(93,144,181,0.14)' : 'var(--card)'}">${f}</span>`;
      }).join('');
    }
    const tray = document.getElementById('en-spell-tray');
    if (tray) {
      tray.innerHTML = '';
      enShuffledLetters.forEach((ch, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        const used = enUsedIndices.includes(idx);
        b.className = 'game-btn w-11 h-11 rounded-xl border text-lg font-semibold uppercase bg-[var(--background)]';
        b.style.opacity = used ? '0.28' : '1';
        b.style.borderColor = 'var(--border)';
        b.disabled = used;
        b.textContent = ch;
        b.addEventListener('click', () => handleEnSpell(ch, idx));
        tray.appendChild(b);
      });
    }
  }
}

function renderEnFoodBar() {
  const wrap = document.getElementById('en-dino-bar');
  if (!wrap) return;
  const f = Math.min(5, Number(state.dinoFood) || 0);
  const d = DINOS.find(x => x.id === state.activeDino) || DINOS[0];
  wrap.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px">
      <div style="flex-shrink:0">${dinoSVG(d.id, 44, state.activeAcc)}</div>
      <div style="flex:1;min-width:0">
        <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600">
          <span>Pakan ${d.name} (Jawab benar = +1 daun)</span>
          <span class="tabular-nums">${f}/5</span>
        </div>
        <div class="score-track" style="margin-top:6px"><div class="score-fill" style="width:${f * 20}%;background:#4E7356"></div></div>
      </div>
    </div>`;
}

function advanceEnOnce() {
  let done = false;
  return () => {
    if (done) return;
    done = true;
    clearEnTimers();
    if (activeTab === 'english') newEnglishWord(true);
  };
}

function rewardEnFood() {
  state.dinoFood = (Number(state.dinoFood) || 0) + 1;
  state.dinoFed = state.dinoFed || {};
  const dId = state.activeDino || 'bronto';
  state.dinoFed[dId] = (Number(state.dinoFed[dId]) || 0) + 1;
  let bonus = '';
  if (state.dinoFood >= 5) {
    state.dinoFood = 0;
    sfx.hatch();
    awardCoins(1, 10);
    bonus = ' · Pakan penuh! Bonus +10 Koin';
  }
  saveState();
  renderEnFoodBar();
  return bonus;
}

function handleEnPick(opt, btn) {
  if (enLocked) return;
  const fb = document.getElementById('en-feedback');
  if (opt.word === enTarget.word) {
    enLocked = true;
    btn.style.borderColor = '#4E7356';
    btn.style.background = 'rgba(78,115,86,0.18)';
    state.stats.englishCount += 1;
    recordScore('english', true);
    sfx.success();
    awardCoins(1, 3);
    const bonus = rewardEnFood();
    if (fb) fb.textContent = `Benar sekali. "${enTarget.word}" = ${enTarget.id} (+3 Koin)${bonus}`;
    const go = advanceEnOnce();
    enFallbackTimer = setTimeout(go, 3200);
    speak('Benar sekali!', { onEnd: () => { if (enFallbackTimer) { clearTimeout(enFallbackTimer); enFallbackTimer = null; } enTimer = setTimeout(go, 700); } });
  } else {
    enLocked = true;
    recordScore('english', false);
    btn.classList.add('anim-wobble');
    setTimeout(() => btn.classList.remove('anim-wobble'), 340);
    sfx.softNo();
    if (fb) fb.textContent = 'Kurang tepat.';
    const go = advanceEnOnce();
    enFallbackTimer = setTimeout(go, 3800);
    speak('Kurang tepat', { onEnd: () => { if (enFallbackTimer) { clearTimeout(enFallbackTimer); enFallbackTimer = null; } enTimer = setTimeout(go, 700); } });
  }
}

function handleEnSpell(ch, idx) {
  if (enLocked || enUsedIndices.includes(idx)) return;
  const want = enTarget.word[enSpellTyped.length];
  if (ch === want) {
    enSpellTyped += ch;
    enUsedIndices.push(idx);
    sfx.pop();
    drawEnglishPanel();
    if (enSpellTyped.length >= enTarget.word.length) {
      enLocked = true;
      state.stats.englishCount += 1;
      recordScore('english', true);
      sfx.success();
      awardCoins(1, 4);
      const bonus = rewardEnFood();
      const fb = document.getElementById('en-feedback');
      if (fb) fb.textContent = `Hebat. "${enTarget.word.toUpperCase()}" (+4 Koin)${bonus}`;
      const go = advanceEnOnce();
      enFallbackTimer = setTimeout(go, 3200);
      speak(enTarget.word, { lang: 'en-US', onEnd: () => { if (enFallbackTimer) { clearTimeout(enFallbackTimer); enFallbackTimer = null; } enTimer = setTimeout(go, 700); } });
    }
  } else {
    recordScore('english', false);
    sfx.softNo();
    const fb = document.getElementById('en-feedback');
    if (fb) fb.textContent = 'Kurang tepat.';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.en-mode-btn').forEach(b => b.addEventListener('click', () => {
    enMode = b.dataset.enmode; sfx.pop(); renderEnglishTab(); newEnglishWord(true);
  }));
  document.querySelectorAll('.en-cat-btn').forEach(b => b.addEventListener('click', () => {
    enCat = b.dataset.encat; sfx.pop(); renderEnglishTab(); newEnglishWord(true);
  }));
  const sp = document.getElementById('en-speak-btn');
  if (sp) sp.addEventListener('click', () => { if (enTarget) speak(enTarget.word, { lang: 'en-US' }); });
  const goQuiz = document.getElementById('en-goto-quiz-btn');
  if (goQuiz) goQuiz.addEventListener('click', () => { enMode = 'listen'; sfx.pop(); renderEnglishTab(); newEnglishWord(true); });
});
