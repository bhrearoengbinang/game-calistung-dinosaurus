'use strict';
// =========================================================================
// TAB 3: HITUNG 1–20 (TAMBAH/KURANG, SOAL CERITA, JEJAK KAKI DINO)
// =========================================================================
let hitungMode = 'ops'; // 'ops' | 'story' | 'track'
let hitungProb = null;
let hitungLocked = false;
let hitungTimer = null;

const STORY_BANK = [
  { q: 'Bronto punya 7 daun, lalu makan 3 daun lagi. Jadi berapa daun?', a: 10, spoken: '7 tambah 3' },
  { q: 'Ada 12 telur dino di sarang, 4 telur menetas. Sisa berapa telur?', a: 8, spoken: '12 kurang 4' },
  { q: 'Stego menemukan 9 buah beri dan 6 buah beri lagi. Totalnya berapa?', a: 15, spoken: '9 tambah 6' },
  { q: 'Ada 18 jejak kaki, lalu 5 jejak tertutup pasir. Sisa berapa jejak?', a: 13, spoken: '18 kurang 5' },
  { q: 'Di rawa ada 8 ikan, lalu datang 7 ikan baru. Berapa semua ikan?', a: 15, spoken: '8 tambah 7' },
  { q: 'T-Rex melihat 16 batu dan membuang 7 batu. Sisa berapa batu?', a: 9, spoken: '16 kurang 7' }
];

function renderHitungTab() {
  document.querySelectorAll('.hitung-mode-btn').forEach(b => {
    const on = b.dataset.hmode === hitungMode;
    b.style.background = on ? 'rgba(110,148,117,0.24)' : 'var(--card)';
    b.style.borderColor = on ? '#5C8263' : 'var(--border)';
  });
  if (!hitungProb) newHitungProb(false);
}

function newHitungProb(shouldSpeak = true) {
  if (hitungTimer) { clearTimeout(hitungTimer); hitungTimer = null; }
  hitungLocked = false;
  const fb = document.getElementById('hitung-feedback');
  if (fb) fb.textContent = '';

  if (hitungMode === 'story') {
    const s = STORY_BANK[Math.floor(Math.random() * STORY_BANK.length)];
    hitungProb = { prompt: s.q, answer: s.a, spoken: s.spoken, track: null };
  } else if (hitungMode === 'track') {
    const step = Math.random() < 0.5 ? 1 : 2;
    const start = 2 + Math.floor(Math.random() * 10);
    const seq = [start, start + step, start + step * 2, start + step * 3];
    const missIdx = 2 + Math.floor(Math.random() * 2);
    hitungProb = {
      prompt: `Lengkapi jejak kaki dino (+${step})!`,
      answer: seq[missIdx],
      spoken: '',
      track: seq.map((v, i) => (i === missIdx ? null : v))
    };
  } else {
    const isAdd = Math.random() < 0.55;
    if (isAdd) {
      const a = 2 + Math.floor(Math.random() * 10);
      const b = 1 + Math.floor(Math.random() * Math.min(9, 20 - a));
      hitungProb = { prompt: `${a}  +  ${b}  =  ?`, answer: a + b, spoken: `${a} tambah ${b}`, track: null };
    } else {
      const a = 7 + Math.floor(Math.random() * 13);
      const b = 1 + Math.floor(Math.random() * Math.min(9, a - 1));
      hitungProb = { prompt: `${a}  −  ${b}  =  ?`, answer: a - b, spoken: `${a} kurang ${b}`, track: null };
    }
  }

  const pEl = document.getElementById('hitung-prompt');
  if (pEl) pEl.textContent = hitungProb.prompt;

  const trackEl = document.getElementById('hitung-track');
  if (trackEl) {
    if (hitungProb.track) {
      trackEl.classList.remove('hidden');
      trackEl.innerHTML = hitungProb.track.map(v => v === null
        ? `<div class="w-14 h-14 rounded-2xl border-2 border-dashed flex items-center justify-center text-2xl font-extrabold" style="border-color:#C86D4E;background:rgba(200,109,78,0.14)">?</div>`
        : `<div class="w-14 h-14 rounded-2xl border-2 flex items-center justify-center text-2xl font-extrabold" style="border-color:#5C8263;background:rgba(110,148,117,0.18)">${v}</div>`
      ).join('');
    } else {
      trackEl.classList.add('hidden');
    }
  }

  // 4 choices
  const set = new Set([hitungProb.answer]);
  while (set.size < 4) {
    const off = (Math.floor(Math.random() * 7) - 3) || 1;
    const cand = Math.max(0, Math.min(20, hitungProb.answer + off));
    set.add(cand);
  }
  const choices = Array.from(set).sort((a, b) => a - b);
  const cWrap = document.getElementById('hitung-choices');
  if (cWrap) {
    cWrap.innerHTML = '';
    choices.forEach(num => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'game-btn py-3.5 rounded-2xl border-2 text-2xl font-extrabold tabular-nums bg-[var(--background)]';
      btn.style.borderColor = 'var(--border)';
      btn.textContent = String(num);
      btn.addEventListener('click', () => handleHitungPick(num, btn));
      cWrap.appendChild(btn);
    });
  }

  if (shouldSpeak && hitungProb.spoken && activeTab === 'hitung') {
    speak(hitungProb.spoken);
  }
}

function handleHitungPick(num, btn) {
  if (hitungLocked) return;
  const fb = document.getElementById('hitung-feedback');
  if (num === hitungProb.answer) {
    hitungLocked = true;
    btn.style.borderColor = '#5C8263';
    btn.style.background = 'rgba(110,148,117,0.28)';
    state.stats.mathCount += 1;
    sfx.success();
    awardCoins(1, 3);
    if (fb) fb.textContent = 'Benar sekali! +3 Koin!';
    const go = () => { if (activeTab === 'hitung') newHitungProb(true); };
    const fbT = setTimeout(go, 2400);
    speak('Benar sekali!', { onEnd: () => { clearTimeout(fbT); hitungTimer = setTimeout(go, 600); } });
  } else {
    hitungLocked = true;
    btn.classList.add('anim-wobble');
    setTimeout(() => btn.classList.remove('anim-wobble'), 360);
    sfx.softNo();
    if (fb) fb.textContent = 'Kurang tepat.';
    let adv = false;
    const go = () => { if (adv) return; adv = true; if (activeTab === 'hitung') newHitungProb(true); };
    const fbT = setTimeout(go, 3800);
    speak('Kurang tepat', { onEnd: () => { clearTimeout(fbT); hitungTimer = setTimeout(go, 700); } });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.hitung-mode-btn').forEach(b => b.addEventListener('click', () => {
    hitungMode = b.dataset.hmode;
    sfx.pop();
    renderHitungTab();
    newHitungProb(true);
  }));
  const sp = document.getElementById('hitung-speak-btn');
  if (sp) sp.addEventListener('click', () => { if (hitungProb && hitungProb.spoken) speak(hitungProb.spoken); });
});
