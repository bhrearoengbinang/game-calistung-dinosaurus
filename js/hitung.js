'use strict';
// =========================================================================
// TAB 3: HITUNG 1–20 (TEMA JEMBATAN DINO + LEVEL PROGRESIF 1→2→3+)
// =========================================================================
let hitungMode = 'ops'; // 'ops' | 'story' | 'track'
let hitungProb = null;
let hitungLocked = false;
let hitungTimer = null;
let hitungFallback = null;

const STORY_BANK = [
  { q: 'Bronto punya 4 daun, lalu makan 3 daun lagi. Jadi berapa daun?', a: 7, maxLv: 1, spoken: '4 tambah 3' },
  { q: 'Ada 9 telur dino di sarang, 3 telur menetas. Sisa berapa telur?', a: 6, maxLv: 1, spoken: '9 kurang 3' },
  { q: 'Stego menemukan 9 buah beri dan 6 buah beri lagi. Totalnya berapa?', a: 15, maxLv: 2, spoken: '9 tambah 6' },
  { q: 'Ada 12 telur dino di sarang, 4 telur menetas. Sisa berapa telur?', a: 8, maxLv: 2, spoken: '12 kurang 4' },
  { q: 'Ada 18 jejak kaki, lalu 5 jejak tertutup pasir. Sisa berapa jejak?', a: 13, maxLv: 3, spoken: '18 kurang 5' },
  { q: 'Di rawa ada 8 ikan, lalu datang 7 ikan baru. Berapa semua ikan?', a: 15, maxLv: 3, spoken: '8 tambah 7' },
  { q: 'T-Rex melihat 16 batu dan membuang 7 batu. Sisa berapa batu?', a: 9, maxLv: 3, spoken: '16 kurang 7' }
];

function getMathMaxNum() {
  const lv = Number(state.mathLevel) || 1;
  return lv === 1 ? 10 : lv === 2 ? 15 : 20;
}

function getMathTheme() {
  const lv = Number(state.mathLevel) || 1;
  if (lv === 1) return { name: 'Level 1 · Padang Pakis (1–10)', bg: '#DCE9DB', ground: '#6E9475', accent: '#4C7053' };
  if (lv === 2) return { name: 'Level 2 · Ngarai Merah (1–15)', bg: '#F0DEC9', ground: '#B86E56', accent: '#8F4E3A' };
  return { name: `Level ${lv} · Lembah Volcano (1–20)`, bg: '#E6D6CE', ground: '#735750', accent: '#C86D4E' };
}

function clearHitungTimers() {
  if (hitungTimer) { clearTimeout(hitungTimer); hitungTimer = null; }
  if (hitungFallback) { clearTimeout(hitungFallback); hitungFallback = null; }
}

function renderHitungStage() {
  const wrap = document.getElementById('hitung-dino-stage');
  if (!wrap) return;
  const lv = Number(state.mathLevel) || 1;
  const step = Math.min(5, Number(state.mathStep) || 0);
  const th = getMathTheme();
  const xStart = 12, xEnd = 86;
  const dinoPct = xStart + ((xEnd - xStart) * step) / 5;
  const dots = [0, 1, 2, 3, 4, 5].map(i => {
    const px = xStart + ((xEnd - xStart) * i) / 5;
    const active = i <= step;
    return `<div style="position:absolute;left:${px}%;bottom:16px;transform:translateX(-50%);width:${i === 5 ? 20 : 14}px;height:${i === 5 ? 20 : 14}px;border-radius:999px;background:${active ? '#E8C972' : 'rgba(255,255,255,0.65)'};border:2px solid #2F3B34"></div>`;
  }).join('');
  wrap.style.background = `linear-gradient(180deg, ${th.bg} 0%, ${th.bg} 66%, ${th.ground} 67%, ${th.accent} 100%)`;
  wrap.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;font-size:12px;font-weight:700;color:#2F3B34">
      <span>${th.name}</span>
      <span style="background:rgba(255,255,255,0.8);padding:2px 8px;border-radius:999px;border:1.5px solid #2F3B34">Jejak ${step}/5</span>
    </div>
    <div style="position:relative;height:78px">
      <div style="position:absolute;left:${xStart}%;right:${100 - xEnd}%;bottom:22px;height:4px;border-top:3px dashed rgba(255,255,255,0.75)"></div>
      ${dots}
      <div style="position:absolute;left:${dinoPct}%;bottom:24px;transform:translateX(-50%);transition:left 0.35s ease">${dinoSVG(state.activeDino, 54, state.activeAcc)}</div>
      <div style="position:absolute;left:${xEnd + 2}%;bottom:24px;transform:translateX(-15%)">${eggSVG('#EFEAE1', '#C9745E', 38)}</div>
    </div>
  `;
}

function renderHitungTab() {
  document.querySelectorAll('.hitung-mode-btn').forEach(b => {
    const on = b.dataset.hmode === hitungMode;
    b.style.background = on ? 'rgba(110,148,117,0.24)' : 'var(--card)';
    b.style.borderColor = on ? '#5C8263' : 'var(--border)';
  });
  renderHitungStage();
  if (!hitungProb) newHitungProb(false);
}

function newHitungProb(shouldSpeak = true) {
  clearHitungTimers();
  hitungLocked = false;
  const maxN = getMathMaxNum();
  const lv = Number(state.mathLevel) || 1;
  const fb = document.getElementById('hitung-feedback');
  if (fb) fb.textContent = '';

  if (hitungMode === 'story') {
    const pool = STORY_BANK.filter(s => s.maxLv <= Math.min(3, lv));
    const s = pool[Math.floor(Math.random() * pool.length)];
    hitungProb = { prompt: s.q, answer: s.a, spoken: s.spoken, track: null };
  } else if (hitungMode === 'track') {
    const step = lv === 1 ? 1 : (Math.random() < 0.5 ? 1 : 2);
    const start = 1 + Math.floor(Math.random() * Math.max(4, maxN - step * 3 - 1));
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
      const a = 1 + Math.floor(Math.random() * Math.max(3, maxN - 3));
      const b = 1 + Math.floor(Math.random() * Math.min(9, maxN - a));
      hitungProb = { prompt: `${a}  +  ${b}  =  ?`, answer: a + b, spoken: `${a} tambah ${b}`, track: null };
    } else {
      const a = Math.min(maxN, 4 + Math.floor(Math.random() * Math.max(4, maxN - 3)));
      const b = 1 + Math.floor(Math.random() * Math.min(9, a - 1));
      hitungProb = { prompt: `${a}  −  ${b}  =  ?`, answer: a - b, spoken: `${a} kurang ${b}`, track: null };
    }
  }

  const pEl = document.getElementById('hitung-prompt');
  if (pEl) pEl.textContent = hitungProb.prompt;
  renderHitungStage();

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

  const set = new Set([hitungProb.answer]);
  while (set.size < 4) {
    const off = (Math.floor(Math.random() * 7) - 3) || 1;
    set.add(Math.max(0, Math.min(maxN, hitungProb.answer + off)));
  }
  const cWrap = document.getElementById('hitung-choices');
  if (cWrap) {
    cWrap.innerHTML = '';
    Array.from(set).sort((a, b) => a - b).forEach(num => {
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
    state.mathStep = (Number(state.mathStep) || 0) + 1;

    let bonusMsg = 'Benar sekali! +3 Koin!';
    if (state.mathStep >= 5) {
      state.mathStep = 0;
      state.mathLevel = (Number(state.mathLevel) || 1) + 1;
      sfx.hatch();
      awardCoins(2, 8);
      bonusMsg = `Naik ke Level ${state.mathLevel}! Bonus +8 Koin!`;
    } else {
      sfx.success();
      awardCoins(1, 3);
    }
    renderHitungStage();
    if (fb) fb.textContent = bonusMsg;

    let adv = false;
    const go = () => { if (adv) return; adv = true; clearHitungTimers(); if (activeTab === 'hitung') newHitungProb(true); };
    hitungFallback = setTimeout(go, 3200);
    speak('Benar sekali!', {
      onEnd: () => {
        if (hitungFallback) { clearTimeout(hitungFallback); hitungFallback = null; }
        hitungTimer = setTimeout(go, 650);
      }
    });
  } else {
    hitungLocked = true;
    btn.classList.add('anim-wobble');
    setTimeout(() => btn.classList.remove('anim-wobble'), 360);
    sfx.softNo();
    if (fb) fb.textContent = 'Kurang tepat.';
    let adv = false;
    const go = () => { if (adv) return; adv = true; clearHitungTimers(); if (activeTab === 'hitung') newHitungProb(true); };
    hitungFallback = setTimeout(go, 3800);
    speak('Kurang tepat', {
      onEnd: () => {
        if (hitungFallback) { clearTimeout(hitungFallback); hitungFallback = null; }
        hitungTimer = setTimeout(go, 700);
      }
    });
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
