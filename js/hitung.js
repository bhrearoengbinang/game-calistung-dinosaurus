'use strict';
// =========================================================================
// TAB 3: HITUNG 1–20 (TOMBOL MULAI + RENTANG PENUH 1–20 + JEJAK KAKI SVG)
// =========================================================================
let hitungMode = 'ops'; // 'ops' | 'track'
let hitungDiff = 'medium'; // 'easy' | 'medium' | 'hard'
let hitungStarted = false;
let hitungProb = null;
let hitungLocked = false;
let hitungTimer = null;
let hitungFallback = null;

const DIFF_META = {
  easy:   { label: 'Pemula',   desc: 'Angka 1–10: tambah & kurang sederhana.' },
  medium: { label: 'Menengah', desc: 'Angka 1–20: tambah, kurang, dan kombinasi 3 angka.' },
  hard:   { label: 'Sulit',    desc: 'Angka 1–20: kombinasi tambah–kurang & tebak angka hilang.' }
};

function getCurHabId() {
  return state.activeHabitat || 'fern';
}
function getCurHabStep() {
  state.habitatSteps = state.habitatSteps || {};
  return Math.min(5, Math.max(0, Number(state.habitatSteps[getCurHabId()]) || 0));
}
function setCurHabStep(val) {
  state.habitatSteps = state.habitatSteps || {};
  state.habitatSteps[getCurHabId()] = val;
  state.mathStep = val;
}

function getMathTheme() {
  const h = HABITATS.find(x => x.id === getCurHabId()) || HABITATS[0];
  return { name: `${h.name} (1–20)`, bg: h.sky, ground: h.ground, accent: h.accent };
}

function stopHitungGame() {
  clearHitungTimers();
  hitungStarted = false;
  syncHitungStartUI();
}
function clearHitungTimers() {
  if (hitungTimer) { clearTimeout(hitungTimer); hitungTimer = null; }
  if (hitungFallback) { clearTimeout(hitungFallback); hitungFallback = null; }
}

function syncHitungStartUI() {
  const ov = document.getElementById('hitung-start-overlay');
  const body = document.getElementById('hitung-play-body');
  const art = document.getElementById('hitung-start-dino');
  const titleEl = document.getElementById('hitung-start-title');
  const sub = document.getElementById('hitung-start-sub');
  if (ov) ov.classList.toggle('hidden', hitungStarted);
  if (body) body.classList.toggle('hidden', !hitungStarted);
  if (art && typeof dinoSVG === 'function') {
    art.innerHTML = dinoSVG(state.activeDino || 'bronto', 72, getDinoAcc(state.activeDino));
  }
  if (hitungMode === 'track') {
    if (titleEl) titleEl.textContent = 'Siap melacak Jejak Kaki Dino?';
    if (sub && DIFF_META[hitungDiff]) {
      sub.textContent = `Tingkat ${DIFF_META[hitungDiff].label} — Lengkapi urutan angka di jejak kaki dinosaurus!`;
    }
  } else if (hitungMode === 'muldiv') {
    if (titleEl) titleEl.textContent = 'Siap latihan Kali & Bagi?';
    const mdDesc = {
      easy: 'Perkalian & pembagian dasar 1–5 (kelas 1–2 SD).',
      medium: 'Perkalian & pembagian tabel 2–7 (kelas 2 SD).',
      hard: 'Perkalian & pembagian tabel 2–10 (kelas 2–3 SD).'
    };
    if (sub && DIFF_META[hitungDiff]) {
      sub.textContent = `Tingkat ${DIFF_META[hitungDiff].label} — ${mdDesc[hitungDiff] || mdDesc.medium}`;
    }
  } else {
    if (titleEl) titleEl.textContent = 'Siap berhitung sampai 20?';
    if (sub && DIFF_META[hitungDiff]) {
      sub.textContent = `Tingkat ${DIFF_META[hitungDiff].label} — ${DIFF_META[hitungDiff].desc}`;
    }
  }
}

const _imgEnc = (src, sz = 30) => () => `<img src="${src}" alt="" width="${sz}" height="${sz}" style="width:${sz}px;height:${sz}px;object-fit:contain;display:inline-block;pointer-events:none" draggable="false" />`;

const HABITAT_ENCOUNTERS = {
  fern: [
    { label: 'Ketemu Daun Pakis!', svg: () => decoSVG('fern', 32) },
    { label: 'Ketemu Apel Segar!', svg: _imgEnc('./assets/en_apple.png', 28) },
    { label: 'Ketemu Sarang Telur!', svg: () => decoSVG('nest', 30) },
    { label: 'Ketemu Daun Hijau!', svg: _imgEnc('./assets/en_leaf.png', 28) }
  ],
  swamp: [
    { label: 'Ketemu Katak Rawa!', svg: _imgEnc('./assets/en_frog.png', 28) },
    { label: 'Ketemu Kolam Purba!', svg: () => decoSVG('pond', 32) },
    { label: 'Ketemu Ikan Rawa!', svg: _imgEnc('./assets/en_fish.png', 28) },
    { label: 'Ketemu Kura-kura!', svg: _imgEnc('./assets/en_turtle.png', 28) }
  ],
  canyon: [
    { label: 'Ketemu Batu Merah!', svg: () => decoSVG('rock', 30) },
    { label: 'Ketemu Tulang Purba!', svg: _imgEnc('./assets/bone_0.png', 30) },
    { label: 'Ketemu Jejak Singa!', svg: _imgEnc('./assets/en_lion.png', 28) },
    { label: 'Ketemu Matahari!', svg: _imgEnc('./assets/en_sun.png', 30) }
  ],
  volcano: [
    { label: 'Ketemu Gunung Api!', svg: () => decoSVG('volcano', 32) },
    { label: 'Ketemu Batu Hangat!', svg: () => decoSVG('rock', 30) },
    { label: 'Ketemu Tulang Rusuk!', svg: _imgEnc('./assets/bone_2.png', 30) },
    { label: 'Ketemu Ekor Fosil!', svg: _imgEnc('./assets/bone_5.png', 30) }
  ],
  beach: [
    { label: 'Ketemu Ikan Pantai!', svg: _imgEnc('./assets/en_fish.png', 28) },
    { label: 'Ketemu Kura-kura!', svg: _imgEnc('./assets/en_turtle.png', 28) },
    { label: 'Ketemu Bola Pantai!', svg: _imgEnc('./assets/en_ball.png', 28) },
    { label: 'Ketemu Matahari!', svg: _imgEnc('./assets/en_sun.png', 30) }
  ],
  ice: [
    { label: 'Ketemu Pohon Pinus!', svg: () => decoSVG('pine', 32) },
    { label: 'Ketemu Batu Es!', svg: () => decoSVG('rock', 30) },
    { label: 'Ketemu Burung Salju!', svg: _imgEnc('./assets/en_bird.png', 28) },
    { label: 'Ketemu Tulang Kaki!', svg: _imgEnc('./assets/bone_4.png', 30) }
  ],
  amber: [
    { label: 'Ketemu Kalung Amber!', svg: _imgEnc('./assets/acc_amber.png', 28) },
    { label: 'Ketemu Koin Kuno!', svg: _imgEnc('./assets/coin.png', 28) },
    { label: 'Ketemu Buku Fosil!', svg: _imgEnc('./assets/en_book.png', 28) },
    { label: 'Ketemu Mahkota Emas!', svg: _imgEnc('./assets/acc_crown.png', 30) }
  ],
  sky: [
    { label: 'Ketemu Burung Awan!', svg: _imgEnc('./assets/en_bird.png', 28) },
    { label: 'Ketemu Bintang!', svg: _imgEnc('./assets/ui_star.png', 28) },
    { label: 'Ketemu Matahari!', svg: _imgEnc('./assets/en_sun.png', 30) },
    { label: 'Ketemu Mahkota Awan!', svg: _imgEnc('./assets/acc_crown.png', 30) }
  ]
};

function getHabEncounters(habId = getCurHabId()) {
  const list = HABITAT_ENCOUNTERS[habId] || HABITAT_ENCOUNTERS.fern;
  const sec = getSecretByHabitat(habId);
  return [
    { id: 'start', label: 'Mulai!', svg: '' },
    ...list.map((it, i) => ({ id: `${habId}_${i + 1}`, label: it.label, svg: it.svg })),
    {
      id: 'secret',
      label: `Ketemu ${sec.name}!`,
      svg: () => secretAnimalSVG(sec.id, 38, !(state.ownedSecrets || []).includes(sec.id))
    }
  ];
}

function renderHitungStage() {
  const wrap = document.getElementById('hitung-dino-stage');
  if (!wrap) return;
  const step = getCurHabStep();
  const th = getMathTheme();
  const encList = getHabEncounters(getCurHabId());
  const xStart = 11, xEnd = 87;
  const dinoPct = xStart + ((xEnd - xStart) * step) / 5;
  const enc = encList[step] || encList[0];
  const bubbleText = enc.label;

  const backdrop = `<svg viewBox="0 0 600 96" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" aria-hidden="true">
    <path d="M0 70 Q90 36 190 66 Q300 28 420 64 Q515 38 600 62 V96 H0 Z" fill="${th.ground}" opacity="0.22"/>
    <path d="M0 76 Q120 60 250 74 Q390 58 510 72 Q565 65 600 72 V96 H0 Z" fill="${th.ground}" opacity="0.34"/>
    <circle cx="520" cy="24" r="16" fill="#E8C972" opacity="0.65"/>
    <ellipse cx="140" cy="22" rx="28" ry="10" fill="#FFFFFF" opacity="0.52"/>
    <ellipse cx="360" cy="18" rx="34" ry="11" fill="#FFFFFF" opacity="0.46"/>
  </svg>`;

  const nodes = [0, 1, 2, 3, 4, 5].map(i => {
    const px = xStart + ((xEnd - xStart) * i) / 5;
    const active = i <= step;
    const isCurrent = i === step && i > 0;
    const eItem = encList[i];
    const iconHtml = i > 0
      ? `<div style="position:absolute;left:${px}%;bottom:30px;transform:translateX(-50%) scale(${isCurrent ? 1.18 : 0.92});opacity:${active ? 1 : (i === 5 ? 0.9 : 0.62)};transition:transform 0.28s var(--ease),opacity 0.28s var(--ease);pointer-events:none">${eItem.svg()}</div>`
      : '';
    return `${iconHtml}<div style="position:absolute;left:${px}%;bottom:14px;transform:translateX(-50%);width:${i === 5 ? 18 : 13}px;height:${i === 5 ? 18 : 13}px;border-radius:999px;background:${active ? '#E8C972' : 'rgba(255,255,255,0.78)'};border:1.8px solid #2F3B34"></div>`;
  }).join('');

  const bubbleHtml = step > 0
    ? `<div style="position:absolute;left:${Math.min(82, Math.max(18, dinoPct))}%;bottom:84px;transform:translateX(-50%);background:#FFFEFA;border:1.5px solid #2F3B34;border-radius:10px;padding:3px 9px;font-size:11px;font-weight:600;color:#252E28;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.08);z-index:4">${bubbleText}</div>`
    : '';

  wrap.style.position = 'relative';
  wrap.style.background = th.bg;
  wrap.innerHTML = `
    <div style="position:absolute;left:0;right:0;bottom:0;height:36%;background:linear-gradient(180deg, ${th.ground} 0%, ${th.accent} 100%);pointer-events:none;z-index:0"></div>
    <div style="position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;padding:8px 12px;font-size:12px;font-weight:600;color:#252E28">
      <span>${th.name}</span>
      <span style="background:rgba(255,255,255,0.9);padding:2px 8px;border-radius:999px;border:1px solid rgba(47,59,52,0.22)" class="tabular-nums">Jejak ${step}/5</span>
    </div>
    <div style="position:relative;z-index:1;height:112px;overflow:hidden">
      ${backdrop}
      <div style="position:absolute;left:${xStart}%;right:${100 - xEnd}%;bottom:20px;height:4px;border-top:2.5px dashed rgba(255,255,255,0.85)"></div>
      ${nodes}
      ${bubbleHtml}
      <div style="position:absolute;left:${dinoPct}%;bottom:24px;transform:translateX(-50%);transition:left 0.35s cubic-bezier(0.22,1,0.36,1);z-index:3">${dinoSVG(state.activeDino, 54, getDinoAcc(state.activeDino))}</div>
    </div>
  `;
}

function renderHitungTab() {
  document.querySelectorAll('.hitung-mode-btn').forEach(b => {
    const on = b.dataset.hmode === hitungMode;
    b.style.background = on ? 'rgba(78,115,86,0.14)' : 'var(--card)';
    b.style.borderColor = on ? '#4E7356' : 'var(--border)';
  });
  document.querySelectorAll('.hitung-diff-btn').forEach(b => {
    b.classList.toggle('is-active', b.dataset.hdiff === hitungDiff);
  });
  renderHitungStage();
  syncHitungStartUI();
}

function randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function makeOpsProblem(diff) {
  const r = Math.random();
  if (diff === 'easy') {
    // Pemula (usia 6): angka 1–10, hasil 1–12
    if (r < 0.55) {
      const a = randInt(1, 7);
      const b = randInt(1, Math.min(6, 12 - a));
      return { prompt: `${a}  +  ${b}  =  ?`, answer: a + b, spoken: `${a} tambah ${b}` };
    }
    const a = randInt(3, 10);
    const b = randInt(1, a - 1);
    return { prompt: `${a}  −  ${b}  =  ?`, answer: a - b, spoken: `${a} kurang ${b}` };
  }

  if (diff === 'hard') {
    // Sulit (usia 6–7): kombinasi 3 angka (+/−) & tebak angka hilang, hasil/jawaban 1–20
    if (r < 0.30) {
      // a + b - c
      const a = randInt(6, 14);
      const b = randInt(3, Math.min(9, 20 - a));
      const sum = a + b;
      const c = randInt(2, Math.min(9, sum - 1));
      return { prompt: `${a}  +  ${b}  −  ${c}  =  ?`, answer: sum - c, spoken: `${a} tambah ${b} kurang ${c}` };
    }
    if (r < 0.58) {
      // a - b + c
      const a = randInt(9, 20);
      const b = randInt(3, Math.min(9, a - 2));
      const rem = a - b;
      const c = randInt(2, Math.min(9, 20 - rem));
      return { prompt: `${a}  −  ${b}  +  ${c}  =  ?`, answer: rem + c, spoken: `${a} kurang ${b} tambah ${c}` };
    }
    if (r < 0.80) {
      // a + b + c (<= 20)
      const a = randInt(3, 8);
      const b = randInt(3, 7);
      const c = randInt(2, Math.min(7, 20 - a - b));
      return { prompt: `${a}  +  ${b}  +  ${c}  =  ?`, answer: a + b + c, spoken: `${a} tambah ${b} tambah ${c}` };
    }
    // Tebak angka hilang: ? + b = total  atau  a − ? = rem
    if (Math.random() < 0.5) {
      const total = randInt(11, 20);
      const b = randInt(3, total - 2);
      const ans = total - b;
      return { prompt: `?  +  ${b}  =  ${total}`, answer: ans, spoken: '' };
    }
    const a = randInt(12, 20);
    const ans = randInt(3, a - 2);
    return { prompt: `${a}  −  ?  =  ${a - ans}`, answer: ans, spoken: '' };
  }

  // Menengah (default): angka 1–20 + sesekali kombinasi 3 angka
  if (r < 0.36) {
    const a = randInt(5, 14);
    const b = randInt(3, Math.min(9, 20 - a));
    return { prompt: `${a}  +  ${b}  =  ?`, answer: a + b, spoken: `${a} tambah ${b}` };
  }
  if (r < 0.68) {
    const a = randInt(10, 20);
    const b = randInt(3, Math.min(9, a - 1));
    return { prompt: `${a}  −  ${b}  =  ?`, answer: a - b, spoken: `${a} kurang ${b}` };
  }
  if (r < 0.85) {
    const a = randInt(4, 11);
    const b = randInt(2, Math.min(8, 20 - a));
    const c = randInt(1, Math.min(6, a + b - 1));
    return { prompt: `${a}  +  ${b}  −  ${c}  =  ?`, answer: a + b - c, spoken: `${a} tambah ${b} kurang ${c}` };
  }
  const a = randInt(2, 7);
  const b = randInt(2, 6);
  const c = randInt(2, Math.min(6, 20 - a - b));
  return { prompt: `${a}  +  ${b}  +  ${c}  =  ?`, answer: a + b + c, spoken: `${a} tambah ${b} tambah ${c}` };
}

function makeMulDivProblem(diff) {
  const isMul = Math.random() < 0.55;
  if (diff === 'easy') {
    // Pemula (kelas 1-2 SD): tabel 1–5
    const a = randInt(1, 5);
    const b = randInt(1, 5);
    if (isMul) {
      return { prompt: `${a}  ×  ${b}  =  ?`, answer: a * b, spoken: `${a} kali ${b}` };
    }
    const prod = a * b;
    return { prompt: `${prod}  ÷  ${a}  =  ?`, answer: b, spoken: `${prod} bagi ${a}` };
  }
  if (diff === 'hard') {
    // Sulit (kelas 2-3 SD): tabel 2–10
    const a = randInt(2, 10);
    const b = randInt(2, 10);
    if (isMul) {
      return { prompt: `${a}  ×  ${b}  =  ?`, answer: a * b, spoken: `${a} kali ${b}` };
    }
    const prod = a * b;
    return { prompt: `${prod}  ÷  ${a}  =  ?`, answer: b, spoken: `${prod} bagi ${a}` };
  }
  // Menengah (kelas 2 SD): tabel 2–7
  const a = randInt(2, 7);
  const b = randInt(2, 7);
  if (isMul) {
    return { prompt: `${a}  ×  ${b}  =  ?`, answer: a * b, spoken: `${a} kali ${b}` };
  }
  const prod = a * b;
  return { prompt: `${prod}  ÷  ${a}  =  ?`, answer: b, spoken: `${prod} bagi ${a}` };
}

function newHitungProb(shouldSpeak = true) {
  clearHitungTimers();
  hitungLocked = false;
  const fb = document.getElementById('hitung-feedback');
  if (fb) fb.textContent = '';

  if (hitungMode === 'track') {
    const step = hitungDiff === 'easy' ? randInt(1, 2) : hitungDiff === 'hard' ? randInt(3, 5) : randInt(2, 3);
    const maxStart = Math.max(1, 20 - step * 3);
    const start = hitungDiff === 'easy' ? randInt(1, Math.min(6, maxStart)) : randInt(2, maxStart);
    const seq = [start, start + step, start + step * 2, start + step * 3];
    const missIdx = randInt(1, 3);
    hitungProb = {
      prompt: `Lengkapi jejak kaki dino (+${step})`,
      answer: seq[missIdx],
      spoken: '',
      track: seq.map((v, i) => (i === missIdx ? null : v))
    };
  } else if (hitungMode === 'muldiv') {
    const op = makeMulDivProblem(hitungDiff);
    hitungProb = { ...op, track: null };
  } else {
    const op = makeOpsProblem(hitungDiff);
    hitungProb = { ...op, track: null };
  }

  const pEl = document.getElementById('hitung-prompt');
  if (pEl) pEl.textContent = hitungProb.prompt;
  renderHitungStage();

  const trackEl = document.getElementById('hitung-track');
  if (trackEl) {
    if (hitungProb.track) {
      trackEl.classList.remove('hidden');
      trackEl.innerHTML = hitungProb.track.map(v => v === null ? footprintSVG('?', true) : footprintSVG(String(v), false)).join('');
    } else {
      trackEl.classList.add('hidden');
    }
  }

  const set = new Set([hitungProb.answer]);
  const maxChoice = hitungMode === 'muldiv' ? 100 : 20;
  while (set.size < 4) {
    const off = (Math.floor(Math.random() * 7) - 3) || 1;
    set.add(Math.max(1, Math.min(maxChoice, hitungProb.answer + off)));
  }
  const cWrap = document.getElementById('hitung-choices');
  if (cWrap) {
    cWrap.innerHTML = '';
    Array.from(set).sort((a, b) => a - b).forEach(num => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'game-btn py-3.5 rounded-2xl border text-2xl font-semibold tabular-nums bg-[var(--background)]';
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
  if (typeof stopActiveAudio === 'function') stopActiveAudio();
  const fb = document.getElementById('hitung-feedback');
  if (num === hitungProb.answer) {
    hitungLocked = true;
    btn.style.borderColor = '#4E7356';
    btn.style.background = 'rgba(78,115,86,0.18)';
    state.stats.mathCount += 1;
    const nextStep = getCurHabStep() + 1;
    recordScore('math', true);

    const encList = getHabEncounters(getCurHabId());
    const sec = getSecretByHabitat(getCurHabId());
    const encName = (encList[Math.min(5, nextStep)] || { label: sec.name }).label.replace(/^Ketemu\s+|!$/g, '');
    let bonusMsg = `Benar sekali! Kamu bertemu ${encName}! (+3 Koin)`;
    let unlockedNow = false;
    if (nextStep >= 5) {
      setCurHabStep(0);
      state.ownedSecrets = Array.isArray(state.ownedSecrets) ? state.ownedSecrets : [];
      if (!state.ownedSecrets.includes(sec.id)) {
        state.ownedSecrets.push(sec.id);
        unlockedNow = true;
      }
      if (!state.parkItems.some(p => p.kind === 'secret' && p.id === sec.id)) {
        state.parkItems.push({ uid: Date.now(), kind: 'secret', id: sec.id, x: 0.28 + Math.random() * 0.44, y: 0.64 + Math.random() * 0.16 });
      }
      sfx.hatch();
      awardCoins(2, 8);
      bonusMsg = unlockedNow
        ? `Selamat, kamu dapat hewan purba rahasia, ${sec.name}! (+8 Koin)`
        : `Selamat! Kamu bertemu ${sec.name} lagi! (+8 Koin)`;
      showSecretRevealModal(sec, unlockedNow);
    } else {
      setCurHabStep(nextStep);
      sfx.success();
      awardCoins(1, 3);
    }
    saveState();
    renderHitungStage();
    if (fb) fb.textContent = bonusMsg;

    let adv = false;
    const go = () => { if (adv) return; adv = true; clearHitungTimers(); if (hitungStarted && activeTab === 'hitung') newHitungProb(true); };
    if (nextStep >= 5) {
      // Jangan auto-lanjut saat modal Hewan Rahasia terbuka agar suara selamat selesai utuh
      speak(`Selamat! Kamu dapat hewan purba rahasia, ${sec.name}!`, {
        lang: 'id-ID',
        mp3: `./audio/secret/${sec.id}.mp3`
      });
    } else {
      const encSlug = encName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
      hitungFallback = setTimeout(go, 15000);
      speak(`Benar! Kamu bertemu ${encName}!`, {
        lang: 'id-ID',
        mp3: `./audio/enc/ketemu_${encSlug}.mp3`,
        onEnd: () => {
          if (hitungFallback) { clearTimeout(hitungFallback); hitungFallback = null; }
          hitungTimer = setTimeout(go, 1100);
        }
      });
    }
  } else {
    hitungLocked = true;
    recordScore('math', false);
    btn.classList.add('anim-wobble');
    setTimeout(() => btn.classList.remove('anim-wobble'), 340);
    sfx.softNo();
    if (fb) fb.textContent = 'Kurang tepat.';
    let adv = false;
    const go = () => { if (adv) return; adv = true; clearHitungTimers(); if (hitungStarted && activeTab === 'hitung') newHitungProb(true); };
    hitungFallback = setTimeout(go, 5500);
    speak('Kurang tepat', { onEnd: () => { if (hitungFallback) { clearTimeout(hitungFallback); hitungFallback = null; } hitungTimer = setTimeout(go, 900); } });
  }
}

function showSecretRevealModal(sec, isNew = true) {
  const modal = document.getElementById('secret-reveal-modal');
  const art = document.getElementById('secret-reveal-art');
  const badge = document.getElementById('secret-reveal-badge');
  const title = document.getElementById('secret-reveal-title');
  const desc = document.getElementById('secret-reveal-desc');
  if (!modal) return;
  const h = HABITATS.find(x => x.id === sec.hab) || HABITATS[0];
  if (art) art.innerHTML = secretAnimalSVG(sec.id, 132, false);
  if (badge) badge.textContent = isNew ? 'Hewan Rahasia Baru!' : 'Sahabat Rahasia!';
  if (title) title.textContent = sec.name;
  if (desc) desc.textContent = `${sec.fact} (${h.name}) — otomatis dipajang di Taman Dino.`;
  modal.classList.remove('hidden');
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.hitung-mode-btn').forEach(b => b.addEventListener('click', () => {
    const nextMode = b.dataset.hmode;
    if (typeof stopActiveAudio === 'function') stopActiveAudio();
    if (window.speechSynthesis && window.speechSynthesis.cancel) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    clearHitungTimers();
    hitungLocked = false;
    hitungMode = nextMode;
    hitungStarted = false;
    sfx.pop();
    syncHitungStartUI();
    renderHitungTab();
  }));
  document.querySelectorAll('.hitung-diff-btn').forEach(b => b.addEventListener('click', () => {
    if (typeof stopActiveAudio === 'function') stopActiveAudio();
    if (window.speechSynthesis && window.speechSynthesis.cancel) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    clearHitungTimers();
    hitungLocked = false;
    hitungDiff = b.dataset.hdiff || 'medium';
    hitungStarted = false;
    sfx.pop();
    syncHitungStartUI();
    renderHitungTab();
  }));
  const startBtn = document.getElementById('hitung-start-btn');
  if (startBtn) startBtn.addEventListener('click', () => {
    sfx.pop();
    hitungStarted = true;
    syncHitungStartUI();
    newHitungProb(true);
  });
  const sp = document.getElementById('hitung-speak-btn');
  if (sp) sp.addEventListener('click', () => { if (hitungStarted && hitungProb && hitungProb.spoken) speak(hitungProb.spoken); });
  const sClose = document.getElementById('secret-reveal-close');
  const sTaman = document.getElementById('secret-reveal-taman');
  const sModal = document.getElementById('secret-reveal-modal');
  if (sClose && sModal) sClose.addEventListener('click', () => {
    sfx.pop();
    sModal.classList.add('hidden');
    if (hitungStarted && activeTab === 'hitung') {
      if (typeof stopActiveAudio === 'function') stopActiveAudio();
      newHitungProb(true);
    }
  });
  if (sTaman && sModal) sTaman.addEventListener('click', () => {
    sfx.pop(); sModal.classList.add('hidden');
    if (typeof switchTab === 'function') switchTab('taman');
  });
});
