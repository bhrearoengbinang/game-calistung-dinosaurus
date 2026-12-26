'use strict';
// =========================================================================
// TAB 4: ENGLISH CORNER (COLORS, NUMBERS, DINOS, NATURE — LISTEN & SPELL)
// =========================================================================
const EN_WORDS = [
  { word: 'red',      id: 'Merah',    cat: 'Warna',  svg: '<svg width="52" height="52" viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="#D97766" stroke="#2F3B34" stroke-width="2.4"/></svg>' },
  { word: 'blue',     id: 'Biru',     cat: 'Warna',  svg: '<svg width="52" height="52" viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="#6FA3C7" stroke="#2F3B34" stroke-width="2.4"/></svg>' },
  { word: 'green',    id: 'Hijau',    cat: 'Warna',  svg: '<svg width="52" height="52" viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="#7EA886" stroke="#2F3B34" stroke-width="2.4"/></svg>' },
  { word: 'yellow',   id: 'Kuning',   cat: 'Warna',  svg: '<svg width="52" height="52" viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="#E8C972" stroke="#2F3B34" stroke-width="2.4"/></svg>' },
  { word: 'egg',      id: 'Telur',    cat: 'Alam',   svg: eggSVG('#EFEAE1', '#C9745E', 52) },
  { word: 'leaf',     id: 'Daun',     cat: 'Alam',   svg: '<svg width="52" height="52" viewBox="0 0 48 48"><path d="M10 38 Q10 12 38 10 Q36 38 10 38 Z" fill="#6E9475" stroke="#2F3B34" stroke-width="2.4"/><line x1="12" y1="36" x2="32" y2="16" stroke="#2F3B34" stroke-width="2"/></svg>' },
  { word: 'rock',     id: 'Batu',     cat: 'Alam',   svg: decoSVG('rock', 52) },
  { word: 'sun',      id: 'Matahari', cat: 'Alam',   svg: '<svg width="52" height="52" viewBox="0 0 48 48"><circle cx="24" cy="24" r="11" fill="#E8C972" stroke="#8C6214" stroke-width="2"/><g stroke="#E09F5A" stroke-width="2.8" stroke-linecap="round"><line x1="24" y1="4" x2="24" y2="9"/><line x1="24" y1="39" x2="24" y2="44"/><line x1="4" y1="24" x2="9" y2="24"/><line x1="39" y1="24" x2="44" y2="24"/></g></svg>' },
  { word: 'tree',     id: 'Pohon',    cat: 'Alam',   svg: decoSVG('pine', 52) },
  { word: 'volcano',  id: 'Gunung Api', cat: 'Alam', svg: decoSVG('volcano', 52) },
  { word: 'dinosaur', id: 'Dinosaurus', cat: 'Dino', svg: dinoSVG('bronto', 56) },
  { word: 'five',     id: 'Lima (5)',   cat: 'Angka', svg: '<div class="text-3xl font-extrabold text-[#2F3B34]">5</div>' },
  { word: 'ten',      id: 'Sepuluh (10)', cat: 'Angka', svg: '<div class="text-3xl font-extrabold text-[#2F3B34]">10</div>' },
  { word: 'fifteen',  id: 'Lima belas (15)', cat: 'Angka', svg: '<div class="text-3xl font-extrabold text-[#2F3B34]">15</div>' },
  { word: 'twenty',   id: 'Dua puluh (20)',  cat: 'Angka', svg: '<div class="text-3xl font-extrabold text-[#2F3B34]">20</div>' }
];

let enMode = 'listen'; // 'listen' | 'spell'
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

function renderEnglishTab() {
  document.querySelectorAll('.en-mode-btn').forEach(b => {
    const on = b.dataset.enmode === enMode;
    b.style.background = on ? 'rgba(93,144,181,0.22)' : 'var(--card)';
    b.style.borderColor = on ? '#5D90B5' : 'var(--border)';
  });
  if (!enTarget) newEnglishWord(false);
  else drawEnglishPanel();
}

function newEnglishWord(shouldSpeak = true) {
  clearEnTimers();
  enLocked = false;
  enSpellTyped = '';
  enUsedIndices = [];
  const prevWord = enTarget ? enTarget.word : '';
  const pool = EN_WORDS.filter(x => x.word !== prevWord);
  enTarget = pool[Math.floor(Math.random() * pool.length)];
  // Shuffle ONCE per word so tile positions stay fixed while spelling!
  enShuffledLetters = enTarget.word.split('');
  for (let i = enShuffledLetters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [enShuffledLetters[i], enShuffledLetters[j]] = [enShuffledLetters[j], enShuffledLetters[i]];
  }
  const fb = document.getElementById('en-feedback');
  if (fb) fb.textContent = enMode === 'listen' ? 'Dengarkan kata Inggrisnya lalu pilih gambar!' : 'Susun huruf bahasa Inggris sesuai gambar!';
  drawEnglishPanel();
  if (shouldSpeak && activeTab === 'english') {
    speak(enTarget.word, { lang: 'en-US' });
  }
}

function drawEnglishPanel() {
  const lBox = document.getElementById('en-listen-panel');
  const sBox = document.getElementById('en-spell-panel');
  if (lBox) lBox.classList.toggle('hidden', enMode !== 'listen');
  if (sBox) sBox.classList.toggle('hidden', enMode !== 'spell');

  if (enMode === 'listen') {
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
        b.className = 'game-btn rounded-2xl border-2 p-3 flex flex-col items-center justify-center gap-1.5 bg-[var(--background)] min-h-[108px]';
        b.style.borderColor = 'var(--border)';
        b.innerHTML = `${opt.svg}<span class="text-xs font-bold">${opt.id}</span>`;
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
        return `<span class="w-9 h-10 rounded-xl border-2 flex items-center justify-center text-lg font-extrabold uppercase" style="border-color:${f ? '#5D90B5' : 'var(--border)'};background:${f ? 'rgba(93,144,181,0.18)' : 'var(--card)'}">${f}</span>`;
      }).join('');
    }
    const tray = document.getElementById('en-spell-tray');
    if (tray) {
      tray.innerHTML = '';
      enShuffledLetters.forEach((ch, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        const used = enUsedIndices.includes(idx);
        b.className = 'game-btn w-11 h-11 rounded-xl border-2 text-lg font-extrabold uppercase bg-[var(--background)]';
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

function advanceEnAfterDelay(ms) {
  let done = false;
  const go = () => {
    if (done) return;
    done = true;
    clearEnTimers();
    if (activeTab === 'english') newEnglishWord(true);
  };
  return go;
}

function handleEnPick(opt, btn) {
  if (enLocked) return;
  const fb = document.getElementById('en-feedback');
  if (opt.word === enTarget.word) {
    enLocked = true;
    btn.style.borderColor = '#5C8263';
    btn.style.background = 'rgba(110,148,117,0.26)';
    state.stats.englishCount += 1;
    sfx.success();
    awardCoins(1, 3);
    if (fb) fb.textContent = `Benar sekali! "${enTarget.word}" = ${enTarget.id} (+3 Koin)`;
    const go = advanceEnAfterDelay();
    enFallbackTimer = setTimeout(go, 3200);
    speak('Benar sekali!', {
      onEnd: () => {
        if (enFallbackTimer) { clearTimeout(enFallbackTimer); enFallbackTimer = null; }
        enTimer = setTimeout(go, 700);
      }
    });
  } else {
    enLocked = true;
    btn.classList.add('anim-wobble');
    setTimeout(() => btn.classList.remove('anim-wobble'), 360);
    sfx.softNo();
    if (fb) fb.textContent = 'Kurang tepat.';
    const go = advanceEnAfterDelay();
    enFallbackTimer = setTimeout(go, 3800);
    speak('Kurang tepat', {
      onEnd: () => {
        if (enFallbackTimer) { clearTimeout(enFallbackTimer); enFallbackTimer = null; }
        enTimer = setTimeout(go, 700);
      }
    });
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
      sfx.success();
      awardCoins(1, 4);
      const fb = document.getElementById('en-feedback');
      if (fb) fb.textContent = `Hebat! "${enTarget.word.toUpperCase()}" (+4 Koin)`;
      const go = advanceEnAfterDelay();
      enFallbackTimer = setTimeout(go, 3200);
      speak(enTarget.word, {
        lang: 'en-US',
        onEnd: () => {
          if (enFallbackTimer) { clearTimeout(enFallbackTimer); enFallbackTimer = null; }
          enTimer = setTimeout(go, 700);
        }
      });
    }
  } else {
    sfx.softNo();
    const fb = document.getElementById('en-feedback');
    if (fb) fb.textContent = 'Kurang tepat.';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.en-mode-btn').forEach(b => b.addEventListener('click', () => {
    enMode = b.dataset.enmode;
    sfx.pop();
    renderEnglishTab();
    newEnglishWord(true);
  }));
  const sp = document.getElementById('en-speak-btn');
  if (sp) sp.addEventListener('click', () => { if (enTarget) speak(enTarget.word, { lang: 'en-US' }); });
});
