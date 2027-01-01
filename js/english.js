function stopEnglishGame() {
  clearEnglishTimers();
  if (typeof enStarted !== 'undefined') enStarted = false;
  if (typeof renderEnglishTab === 'function') renderEnglishTab();
}
function clearEnglishTimers() { if (typeof enTimer !== 'undefined' && enTimer) { clearTimeout(enTimer); enTimer = null; } if (typeof enFallbackTimer !== 'undefined' && enFallbackTimer) { clearTimeout(enFallbackTimer); enFallbackTimer = null; } }
'use strict';
// =========================================================================
// TAB 4: ENGLISH CORNER (32 VOCAB: WARNA, ANGKA, HEWAN, OBJEK)
// =========================================================================
function enIcon(inner) {
  return `<svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">${inner}</svg>`;
}
function enImg(name, size = 54) {
  return `<img src="./assets/${name}.png" alt="${name}" width="${size}" height="${size}" style="width:${size}px;height:${size}px;object-fit:contain;display:inline-block;pointer-events:none" draggable="false" />`;
}
const EN_WORDS = [
  // Warna (6)
  { word: 'red',      id: 'Merah',       cat: 'Warna', svg: enIcon('<circle cx="24" cy="24" r="17" fill="#D97766" stroke="#2F3B34" stroke-width="2.2"/>') },
  { word: 'blue',     id: 'Biru',        cat: 'Warna', svg: enIcon('<circle cx="24" cy="24" r="17" fill="#6FA3C7" stroke="#2F3B34" stroke-width="2.2"/>') },
  { word: 'green',    id: 'Hijau',       cat: 'Warna', svg: enIcon('<circle cx="24" cy="24" r="17" fill="#7EA886" stroke="#2F3B34" stroke-width="2.2"/>') },
  { word: 'yellow',   id: 'Kuning',      cat: 'Warna', svg: enIcon('<circle cx="24" cy="24" r="17" fill="#E8C972" stroke="#2F3B34" stroke-width="2.2"/>') },
  { word: 'orange',   id: 'Oranye',      cat: 'Warna', svg: enIcon('<circle cx="24" cy="24" r="17" fill="#E09A5A" stroke="#2F3B34" stroke-width="2.2"/>') },
  { word: 'purple',   id: 'Ungu',        cat: 'Warna', svg: enIcon('<circle cx="24" cy="24" r="17" fill="#9E82B3" stroke="#2F3B34" stroke-width="2.2"/>') },
  // Angka 1–20 (20)
  { word: 'one',       id: 'Satu (1)',           cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">1</div>' },
  { word: 'two',       id: 'Dua (2)',            cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">2</div>' },
  { word: 'three',     id: 'Tiga (3)',           cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">3</div>' },
  { word: 'four',      id: 'Empat (4)',          cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">4</div>' },
  { word: 'five',      id: 'Lima (5)',           cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">5</div>' },
  { word: 'six',       id: 'Enam (6)',           cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">6</div>' },
  { word: 'seven',     id: 'Tujuh (7)',          cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">7</div>' },
  { word: 'eight',     id: 'Delapan (8)',        cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">8</div>' },
  { word: 'nine',      id: 'Sembilan (9)',       cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">9</div>' },
  { word: 'ten',       id: 'Sepuluh (10)',       cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">10</div>' },
  { word: 'eleven',    id: 'Sebelas (11)',       cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">11</div>' },
  { word: 'twelve',    id: 'Dua belas (12)',     cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">12</div>' },
  { word: 'thirteen',  id: 'Tiga belas (13)',    cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">13</div>' },
  { word: 'fourteen',  id: 'Empat belas (14)',   cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">14</div>' },
  { word: 'fifteen',   id: 'Lima belas (15)',    cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">15</div>' },
  { word: 'sixteen',   id: 'Enam belas (16)',    cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">16</div>' },
  { word: 'seventeen', id: 'Tujuh belas (17)',   cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">17</div>' },
  { word: 'eighteen',  id: 'Delapan belas (18)', cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">18</div>' },
  { word: 'nineteen',  id: 'Sembilan belas (19)',cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">19</div>' },
  { word: 'twenty',    id: 'Dua puluh (20)',     cat: 'Angka', svg: '<div class="text-3xl font-semibold tabular-nums">20</div>' },
  // Hewan (8)
  { word: 'dinosaur', id: 'Dinosaurus', cat: 'Hewan', svg: dinoSVG('bronto', 56) },
  { word: 'cat',      id: 'Kucing',     cat: 'Hewan', svg: enImg('en_cat', 54) },
  { word: 'dog',      id: 'Anjing',     cat: 'Hewan', svg: enImg('en_dog', 54) },
  { word: 'bird',     id: 'Burung',     cat: 'Hewan', svg: enImg('en_bird', 54) },
  { word: 'fish',     id: 'Ikan',       cat: 'Hewan', svg: enImg('en_fish', 54) },
  { word: 'frog',     id: 'Katak',      cat: 'Hewan', svg: enImg('en_frog', 54) },
  { word: 'lion',     id: 'Singa',      cat: 'Hewan', svg: enImg('en_lion', 54) },
  { word: 'turtle',   id: 'Kura-kura',  cat: 'Hewan', svg: enImg('en_turtle', 54) },
  // Objek Sehari-hari & Alam (10)
  { word: 'book',     id: 'Buku',       cat: 'Objek', svg: enImg('en_book', 54) },
  { word: 'ball',     id: 'Bola',       cat: 'Objek', svg: enImg('en_ball', 54) },
  { word: 'cup',      id: 'Cangkir',    cat: 'Objek', svg: enImg('en_cup', 54) },
  { word: 'chair',    id: 'Kursi',      cat: 'Objek', svg: enImg('en_chair', 54) },
  { word: 'table',    id: 'Meja',       cat: 'Objek', svg: enImg('en_table', 54) },
  { word: 'apple',    id: 'Apel',       cat: 'Objek', svg: enImg('en_apple', 54) },
  { word: 'egg',      id: 'Telur',      cat: 'Objek', svg: eggSVG('#F4DDD5', '#C9745E', 54) },
  { word: 'leaf',     id: 'Daun',       cat: 'Objek', svg: enImg('en_leaf', 54) },
  { word: 'sun',      id: 'Matahari',   cat: 'Objek', svg: enImg('en_sun', 54) },
  { word: 'tree',     id: 'Pohon',      cat: 'Objek', svg: decoSVG('pine', 54) }
];

let enMode = 'listen'; // 'learn' | 'listen' | 'spell'
let enStarted = false;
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

function syncEnglishStartUI() {
  const ov = document.getElementById('en-start-overlay');
  const lBox = document.getElementById('en-listen-panel');
  const sBox = document.getElementById('en-spell-panel');
  const learnBox = document.getElementById('en-learn-panel');
  const spBtn = document.getElementById('en-speak-btn');
  const art = document.getElementById('en-start-dino');
  const titleEl = document.getElementById('en-start-title');
  const subEl = document.getElementById('en-start-sub');

  const needsStart = (enMode === 'listen' || enMode === 'spell') && !enStarted;
  if (ov) ov.classList.toggle('hidden', !needsStart);
  if (learnBox) learnBox.classList.toggle('hidden', enMode !== 'learn');
  if (lBox) lBox.classList.toggle('hidden', enMode !== 'listen' || !enStarted);
  if (sBox) sBox.classList.toggle('hidden', enMode !== 'spell' || !enStarted);
  if (spBtn) spBtn.classList.toggle('hidden', enMode === 'learn' || !enStarted);

  if (needsStart) {
    if (art && typeof dinoSVG === 'function') {
      art.innerHTML = dinoSVG(state.activeDino || 'bronto', 72, getDinoAcc(state.activeDino));
    }
    if (enMode === 'listen') {
      if (titleEl) titleEl.textContent = 'Siap main Dengar & Tebak?';
      if (subEl) subEl.textContent = 'Dengarkan kata bahasa Inggrisnya lalu pilih gambar yang sesuai!';
    } else {
      if (titleEl) titleEl.textContent = 'Siap main Susun Huruf?';
      if (subEl) subEl.textContent = 'Susun huruf bahasa Inggris sesuai gambar dan artinya!';
    }
    const fb = document.getElementById('en-feedback');
    if (fb) fb.textContent = 'Tekan tombol Mulai untuk memulai permainan!';
  }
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
  if (enMode === 'learn') {
    if (!enTarget) newEnglishWord(false);
    else drawEnglishPanel();
  } else if (enStarted) {
    if (!enTarget) newEnglishWord(false);
    else drawEnglishPanel();
  } else {
    syncEnglishStartUI();
  }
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
  syncEnglishStartUI();
  if ((enMode === 'listen' || enMode === 'spell') && !enStarted) return;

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

const CARNIVORE_DINOS = new Set(['trex', 'ptero', 'spino']);

function getDinoDiet(dinoId) {
  const isCarn = CARNIVORE_DINOS.has(dinoId);
  return isCarn
    ? { type: 'carn', label: 'daging', group: 'Karnivora', color: '#C9745E' }
    : { type: 'herb', label: 'daun',   group: 'Herbivora', color: '#4E7356' };
}

function feedFoodHTML(dietType, size = 40) {
  if (dietType === 'carn') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M12 31 L6 37 A3.2 3.2 0 1 0 10.5 41.5 L17 35" stroke="#2F3B34" stroke-width="2.4" fill="#F6F0E4" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="26" cy="22" rx="14" ry="11" transform="rotate(-22 26 22)" fill="#D97462" stroke="#2F3B34" stroke-width="2.4"/>
      <ellipse cx="28" cy="20" rx="8.5" ry="6" transform="rotate(-22 28 20)" fill="#E79B8C"/>
      <circle cx="29" cy="19" r="3" fill="#F6F0E4" stroke="#2F3B34" stroke-width="1.6"/>
    </svg>`;
  }
  return `<img src="./assets/en_leaf.png" alt="daun" width="${size}" height="${size}" style="width:${size}px;height:${size}px;object-fit:contain;display:block" draggable="false" />`;
}

function showDinoFeedModal(dino, diet) {
  const modal = document.getElementById('dino-feed-modal');
  const badge = document.getElementById('dino-feed-badge');
  const stage = document.getElementById('dino-feed-stage');
  const title = document.getElementById('dino-feed-title');
  const desc = document.getElementById('dino-feed-desc');
  if (!modal || !stage) return;
  if (badge) {
    badge.textContent = `Waktunya Makan · ${diet.group}!`;
    badge.style.color = diet.color;
  }
  stage.classList.toggle('is-carn', diet.type === 'carn');
  // Re-trigger animations freshly by replacing innerHTML
  stage.innerHTML = `
    <div class="feed-food">${feedFoodHTML(diet.type, 42)}</div>
    <div class="feed-food feed-food-2">${feedFoodHTML(diet.type, 38)}</div>
    <div class="feed-food feed-food-3">${feedFoodHTML(diet.type, 36)}</div>
    <div class="feed-sparkle" style="left:36%;top:32%">✦</div>
    <div class="feed-sparkle" style="left:62%;top:26%;animation-delay:1.2s">✦</div>
    <div class="feed-sparkle" style="left:50%;top:18%;animation-delay:1.35s">+10</div>
    <div class="feed-dino-wrap">${dinoSVG(dino.id, 96, getDinoAcc(dino.id))}</div>
  `;
  if (title) title.textContent = `Nyam Nyam! ${dino.name} Kenyang!`;
  if (desc) desc.textContent = `${dino.name} (${diet.group}) makan ${diet.label} segar dan tumbuh makin besar di Taman Dino! (+10 Koin)`;
  modal.classList.remove('hidden');
}

function renderEnFoodBar() {
  const wrap = document.getElementById('en-dino-bar');
  if (!wrap) return;
  const f = Math.min(5, Number(state.dinoFood) || 0);
  const d = DINOS.find(x => x.id === state.activeDino) || DINOS[0];
  const diet = getDinoDiet(d.id);
  wrap.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px">
      <div style="flex-shrink:0">${dinoSVG(d.id, 44, getDinoAcc(d.id))}</div>
      <div style="flex:1;min-width:0">
        <div style="display:flex;justify-content:space-between;gap:8px;font-size:12px;font-weight:600">
          <span>Pakan ${d.name} · ${diet.group} (Jawab benar = +1 ${diet.label})</span>
          <span class="tabular-nums">${f}/5</span>
        </div>
        <div class="score-track" style="margin-top:6px"><div class="score-fill" style="width:${f * 20}%;background:${diet.color}"></div></div>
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
  const dino = DINOS.find(x => x.id === dId) || DINOS[0];
  const diet = getDinoDiet(dId);
  let bonus = '';
  let fedFull = false;
  if (state.dinoFood >= 5) {
    state.dinoFood = 0;
    fedFull = true;
    sfx.hatch();
    awardCoins(1, 10);
    bonus = ` · Kenyang ${diet.label}! Bonus +10 Koin`;
    showDinoFeedModal(dino, diet);
    speak(`Selamat! ${dino.name}-mu sudah kenyang dan bertambah besar!`, { lang: 'id-ID', mp3: `./audio/feed/${dino.id}.mp3` });
  }
  saveState();
  renderEnFoodBar();
  return { bonus, fedFull };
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
    const { bonus, fedFull } = rewardEnFood();
    if (fb) fb.textContent = `Benar sekali. "${enTarget.word}" = ${enTarget.id} (+3 Koin)${bonus}`;
    if (fedFull) {
      // Suara kenyang & bertambah besar sudah diputar oleh rewardEnFood()
    } else {
      const go = advanceEnOnce();
      enFallbackTimer = setTimeout(go, 3200);
      speak('Benar sekali!', { onEnd: () => { if (enFallbackTimer) { clearTimeout(enFallbackTimer); enFallbackTimer = null; } enTimer = setTimeout(go, 700); } });
    }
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
      const { bonus, fedFull } = rewardEnFood();
      const fb = document.getElementById('en-feedback');
      if (fb) fb.textContent = `Hebat. "${enTarget.word.toUpperCase()}" (+4 Koin)${bonus}`;
      if (fedFull) {
        // Suara kenyang & bertambah besar sudah diputar oleh rewardEnFood()
      } else {
        const go = advanceEnOnce();
        enFallbackTimer = setTimeout(go, 3200);
        speak('Benar sekali!', { onEnd: () => { if (enFallbackTimer) { clearTimeout(enFallbackTimer); enFallbackTimer = null; } enTimer = setTimeout(go, 700); } });
      }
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
    clearEnTimers();
    if (typeof stopActiveAudio === 'function') stopActiveAudio();
    enMode = b.dataset.enmode;
    enStarted = false;
    sfx.pop();
    renderEnglishTab();
    if (enMode === 'learn') newEnglishWord(false);
  }));
  document.querySelectorAll('.en-cat-btn').forEach(b => b.addEventListener('click', () => {
    enCat = b.dataset.encat;
    sfx.pop();
    renderEnglishTab();
    if (enMode === 'learn') newEnglishWord(false);
    else if (enStarted) newEnglishWord(true);
  }));
  const enStartBtn = document.getElementById('en-start-btn');
  if (enStartBtn) enStartBtn.addEventListener('click', () => {
    sfx.pop();
    enStarted = true;
    newEnglishWord(true);
  });
  const sp = document.getElementById('en-speak-btn');
  if (sp) sp.addEventListener('click', () => { if (enTarget && enStarted) speak(enTarget.word, { lang: 'en-US' }); });
  const goQuiz = document.getElementById('en-goto-quiz-btn');
  if (goQuiz) goQuiz.addEventListener('click', () => {
    enMode = 'listen';
    enStarted = false;
    sfx.pop();
    renderEnglishTab();
  });
  const feedClose = document.getElementById('dino-feed-close');
  const feedModal = document.getElementById('dino-feed-modal');
  if (feedClose && feedModal) feedClose.addEventListener('click', () => {
    sfx.pop();
    feedModal.classList.add('hidden');
    if (activeTab === 'english' && enMode !== 'learn' && enStarted) newEnglishWord(true);
  });
});
