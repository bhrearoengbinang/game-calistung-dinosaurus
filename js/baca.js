let _bacaNextTimer = null;
function clearBacaTimers() { if (_bacaNextTimer) { clearTimeout(_bacaNextTimer); _bacaNextTimer = null; } }
'use strict';
// =========================================================================
// TAB 2: BACA & TULIS (MIC SUARA + TULIS TANGAN KANVAS / KETIK QWERTY)
// =========================================================================
const BACA_SENTENCES = [
  // Dinosaurus & Fosil
  { text: 'Dino makan daun hijau',          key: 'daun',   dino: 'bronto' },
  { text: 'Ibu beli tiga telur baru',       key: 'telur',  dino: 'stego' },
  { text: 'Raka lari di padang pakis',      key: 'pakis',  dino: 'trex' },
  { text: 'Ptero terbang di langit pagi',   key: 'langit', dino: 'ptero' },
  { text: 'Fosil tulang itu sangat tua',    key: 'fosil',  dino: 'ankylo' },
  { text: 'Bayi dino tidur di sarang',      key: 'sarang', dino: 'diplo' },
  { text: 'Bronto punya leher panjang',     key: 'leher',  dino: 'bronto' },
  { text: 'Ekor stego kuat dan besar',      key: 'ekor',   dino: 'stego' },
  { text: 'Jejak kaki dino di pasir',       key: 'jejak',  dino: 'trex' },
  { text: 'Tanduk tricera ada tiga',        key: 'tiga',   dino: 'tricera' },
  { text: 'Sayap ptero lebar sekali',       key: 'sayap',  dino: 'ptero' },
  { text: 'Cangkang ankylo keras sekali',   key: 'keras',  dino: 'ankylo' },
  // Alam & Cuaca
  { text: 'Air danau jernih dan sejuk',     key: 'danau',  dino: 'spino' },
  { text: 'Gunung api keluar asap abu',     key: 'gunung', dino: 'trex' },
  { text: 'Bintang jatuh di malam sepi',    key: 'malam',  dino: 'ptero' },
  { text: 'Buah merah jatuh dari pohon',    key: 'pohon',  dino: 'stego' },
  { text: 'Hujan turun di sore hari',       key: 'hujan',  dino: 'diplo' },
  { text: 'Pelangi muncul setelah hujan',   key: 'warna',  dino: 'ptero' },
  { text: 'Angin sepoi di tepi pantai',     key: 'pantai', dino: 'spino' },
  { text: 'Matahari terbit di timur',       key: 'pagi',   dino: 'bronto' },
  { text: 'Ombak laut biru dan tenang',     key: 'ombak',  dino: 'spino' },
  { text: 'Awan putih melayang pelan',      key: 'awan',   dino: 'ptero' },
  { text: 'Bunga mekar di kebun nenek',     key: 'bunga',  dino: 'stego' },
  { text: 'Batu sungai halus dan licin',    key: 'batu',   dino: 'ankylo' },
  // Kehidupan Sehari-hari & Keluarga
  { text: 'Bola biru ada di batu',          key: 'bola',   dino: 'tricera' },
  { text: 'Anak bermain di taman luas',     key: 'taman',  dino: 'bronto' },
  { text: 'Adik minum susu hangat pagi',    key: 'susu',   dino: 'diplo' },
  { text: 'Ayah baca koran di teras',       key: 'ayah',   dino: 'trex' },
  { text: 'Kakak bantu ibu cuci piring',    key: 'bantu',  dino: 'tricera' },
  { text: 'Nenek masak sayur bayam enak',   key: 'sayur',  dino: 'bronto' },
  { text: 'Kakek siram bunga tiap pagi',    key: 'siram',  dino: 'stego' },
  { text: 'Lampu kamar padam saat tidur',   key: 'tidur',  dino: 'diplo' },
  // Sekolah & Kebiasaan Baik
  { text: 'Aku rajin gosok gigi pagi',      key: 'gigi',   dino: 'tricera' },
  { text: 'Budi simpan buku di dalam tas',  key: 'buku',   dino: 'bronto' },
  { text: 'Siti gambar rumah pakai pensil', key: 'rumah',  dino: 'stego' },
  { text: 'Kita buang sampah di tempat',    key: 'bersih', dino: 'ankylo' },
  { text: 'Dina pakai sepatu warna merah',  key: 'sepatu', dino: 'ptero' },
  { text: 'Meja belajar rapi dan wangi',    key: 'meja',   dino: 'diplo' },
  // Makanan & Hewan
  { text: 'Apel manis enak dimakan',        key: 'apel',   dino: 'bronto' },
  { text: 'Roti keju untuk sarapan pagi',   key: 'roti',   dino: 'stego' },
  { text: 'Kucing lucu main benang wol',    key: 'kucing', dino: 'diplo' },
  { text: 'Ikan kecil berenang di kolam',   key: 'ikan',   dino: 'spino' },
  { text: 'Burung kicau di dahan pohon',    key: 'burung', dino: 'ptero' },
  { text: 'Katak hijau lompat di rawa',     key: 'katak',  dino: 'spino' },
  { text: 'Kura kura jalan sangat pelan',   key: 'pelan',  dino: 'ankylo' },
  { text: 'Kelinci suka makan wortel',      key: 'makan',  dino: 'tricera' },
  { text: 'Semut kecil kerja bersama',      key: 'kerja',  dino: 'ankylo' },
  { text: 'Susu putih bikin badan sehat',   key: 'sehat',  dino: 'trex' }
];

let bacaOrder = [];
let bacaPos = 0;
let bacaIdx = 0;

function shuffleBacaOrder(avoidFirst = -1) {
  const arr = BACA_SENTENCES.map((_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
  }
  if (avoidFirst >= 0 && arr[0] === avoidFirst && arr.length > 1) {
    const swapIdx = 1 + Math.floor(Math.random() * (arr.length - 1));
    const tmp = arr[0]; arr[0] = arr[swapIdx]; arr[swapIdx] = tmp;
  }
  return arr;
}

bacaOrder = shuffleBacaOrder();
bacaIdx = bacaOrder[0];

let bacaPhase = 'read'; // 'read' | 'write'
let bacaWriteMode = 'hand'; // 'hand' | 'type'
let bacaShowHint = false;
let bacaCaseMode = 'upper'; // 'upper' | 'lower' | 'title'
let bacaRec = null;
let bacaListening = false;
let bacaTyped = '';
let drawActive = false;
let drawPoints = 0;

function formatCaseWord(word, mode = bacaCaseMode) {
  const s = String(word || '');
  if (mode === 'lower') return s.toLowerCase();
  if (mode === 'title') return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  return s.toUpperCase();
}

function renderBacaTab() {
  const item = BACA_SENTENCES[bacaIdx % BACA_SENTENCES.length];
  const ill = document.getElementById('baca-dino-art');
  if (ill) ill.innerHTML = dinoSVG(item.dino, 64);
  const sent = document.getElementById('baca-sentence');
  if (sent) sent.textContent = item.text;
  renderBacaEggBar();

  const readBox = document.getElementById('baca-read-panel');
  const writeBox = document.getElementById('baca-write-panel');
  if (readBox) readBox.classList.toggle('hidden', bacaPhase !== 'read');
  if (writeBox) writeBox.classList.toggle('hidden', bacaPhase !== 'write');

  const micBtn = document.getElementById('baca-mic-btn');
  if (micBtn) {
    micBtn.textContent = bacaListening ? 'Berhenti' : 'Mulai Baca (Mic)';
    micBtn.style.background = bacaListening ? '#B8624C' : '#4E7356';
  }

  if (bacaPhase === 'write') {
    const formatted = formatCaseWord(item.key);
    const prompt = document.getElementById('baca-write-target');
    if (prompt) prompt.textContent = bacaWriteMode === 'hand'
      ? `Tulis kata: ${formatted}`
      : `Ketik kata: ${formatted}`;

    const hintBtn = document.getElementById('baca-hint-btn');
    if (hintBtn) {
      hintBtn.textContent = bacaShowHint ? 'Sembunyikan Panduan' : 'Bantuan';
      hintBtn.style.borderColor = bacaShowHint ? '#8C6214' : 'var(--border)';
      hintBtn.style.background = bacaShowHint ? 'rgba(232,201,114,0.24)' : 'var(--card)';
    }

    document.querySelectorAll('.baca-case-btn').forEach(cb => {
      const on = cb.dataset.bcase === bacaCaseMode;
      cb.style.borderColor = on ? '#4E7356' : 'var(--border)';
      cb.style.background = on ? 'rgba(78,115,86,0.16)' : 'var(--card)';
    });

    const slots = document.getElementById('baca-write-slots');
    if (slots) {
      if (bacaWriteMode === 'hand') {
        slots.innerHTML = `<span class="px-4 py-1.5 rounded-xl border text-xl font-semibold" style="border-color:#4E7356;background:rgba(78,115,86,0.12);letter-spacing:0.12em">${formatted}</span>`;
      } else {
        slots.innerHTML = item.key.split('').map((ch, i) => {
          const filled = bacaTyped[i] || '';
          const isCur = i === bacaTyped.length;
          return `<span class="w-10 h-11 rounded-xl border flex items-center justify-center text-xl font-semibold" style="border-color:${filled ? '#4E7356' : isCur ? '#8C6214' : 'var(--border)'};background:${filled ? 'rgba(78,115,86,0.16)' : isCur ? 'rgba(232,201,114,0.22)' : 'var(--card)'}">${filled ? formatCaseWord(filled) : (isCur ? formatCaseWord(ch) : '')}</span>`;
        }).join('');
      }
    }

    const bHand = document.getElementById('baca-mode-hand');
    const bType = document.getElementById('baca-mode-type');
    if (bHand) { bHand.style.background = bacaWriteMode === 'hand' ? 'rgba(78,115,86,0.16)' : 'var(--card)'; bHand.style.borderColor = bacaWriteMode === 'hand' ? '#4E7356' : 'var(--border)'; }
    if (bType) { bType.style.background = bacaWriteMode === 'type' ? 'rgba(78,115,86,0.16)' : 'var(--card)'; bType.style.borderColor = bacaWriteMode === 'type' ? '#4E7356' : 'var(--border)'; }

    const handPanel = document.getElementById('baca-hand-panel');
    const typePanel = document.getElementById('baca-type-panel');
    if (handPanel) handPanel.classList.toggle('hidden', bacaWriteMode !== 'hand');
    if (typePanel) typePanel.classList.toggle('hidden', bacaWriteMode !== 'type');

    if (bacaWriteMode === 'hand') {
      resetDrawCanvas(item.key);
    } else {
      const kb = document.getElementById('baca-kb');
      if (kb && !kb.children.length) {
        const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
        rows.forEach((row, rIdx) => {
          const rEl = document.createElement('div');
          rEl.className = `qwerty-row qwerty-row-${rIdx}`;
          row.split('').forEach(l => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'game-btn qwerty-key';
            b.textContent = l;
            b.addEventListener('click', () => handleBacaKey(l));
            rEl.appendChild(b);
          });
          kb.appendChild(rEl);
        });
      }
    }
  }
}

function resetDrawCanvas(word) {
  const c = document.getElementById('baca-draw-canvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  drawPoints = 0;
  ctx.clearRect(0, 0, c.width, c.height);
  // Subtle guide lines
  ctx.fillStyle = '#FFFEFA';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = 'rgba(47,59,52,0.14)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath(); ctx.moveTo(18, c.height * 0.5); ctx.lineTo(c.width - 18, c.height * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18, c.height * 0.78); ctx.lineTo(c.width - 18, c.height * 0.78); ctx.stroke();
  ctx.setLineDash([]);
  // Show faint tracing FULL WORD watermark only when Bantuan is active
  if (word && bacaShowHint) {
    const shown = formatCaseWord(word);
    const fontSize = shown.length <= 4 ? 108 : shown.length === 5 ? 92 : 76;
    ctx.fillStyle = 'rgba(78,115,86,0.16)';
    ctx.font = `600 ${fontSize}px Fredoka, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(shown, c.width / 2, c.height / 2 + 4);
  }
}

function checkHandwritingDone() {
  const fb = document.getElementById('baca-feedback');
  if (drawPoints < 12) {
    sfx.softNo();
    if (fb) fb.textContent = 'Coba tebalkan seluruh kata dulu di kotak tulis';
    return;
  }
  const item = BACA_SENTENCES[bacaIdx % BACA_SENTENCES.length];
  state.stats.writeCount += 1;
  recordScore('read', true);
  sfx.success();
  awardCoins(1, 3);
  if (fb) fb.textContent = `Bagus sekali. Kata "${item.key.toUpperCase()}" selesai ditulis (+3 Koin)`;
  clearBacaTimers();
  speak('Benar sekali!', { onEnd: () => { _bacaNextTimer = setTimeout(() => { _bacaNextTimer = null; if (activeTab === 'baca') nextBacaSentence(); }, 600); } });
}

function stopBacaMic() {
  bacaListening = false;
  if (bacaRec) { try { bacaRec.abort(); } catch (_) {} bacaRec = null; }
  const btn = document.getElementById('baca-mic-btn');
  if (btn) { btn.textContent = 'Mulai Baca (Mic)'; btn.style.background = '#4E7356'; }
}

function renderBacaEggBar() {
  const wrap = document.getElementById('baca-egg-bar');
  if (!wrap) return;
  const w = Math.min(3, Number(state.eggWarmth) || 0);
  const queue = Array.isArray(state.incubatingEggs) ? state.incubatingEggs : [];
  const nextId = queue[0] || null;
  const d = nextId ? DINOS.find(x => x.id === nextId) : null;
  const eggColor = d ? d.egg : '#F4EFE6';
  const spotColor = d ? d.spot : (w === 0 ? '#D4846A' : w === 1 ? '#C9745E' : '#9E4E3A');
  const title = d
    ? `Inkubator: Telur ${d.name}${queue.length > 1 ? ` (+${queue.length - 1} antre)` : ''}`
    : 'Inkubator Telur (Beli telur di Taman Dino atau baca untuk +10 Koin)';
  wrap.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px">
      <div style="flex-shrink:0">${eggSVG(eggColor, spotColor, 42)}</div>
      <div style="flex:1;min-width:0">
        <div style="display:flex;justify-content:space-between;gap:8px;font-size:12px;font-weight:600">
          <span>${title}</span>
          <span class="tabular-nums shrink-0">${w}/3</span>
        </div>
        <div class="score-track" style="margin-top:6px"><div class="score-fill" style="width:${Math.round((w / 3) * 100)}%;background:#C9745E"></div></div>
      </div>
    </div>`;
}

function showHatchReveal(dino) {
  const modal = document.getElementById('hatch-reveal-modal');
  const art = document.getElementById('hatch-reveal-art');
  const title = document.getElementById('hatch-reveal-title');
  const desc = document.getElementById('hatch-reveal-desc');
  if (!modal) return;
  if (art) art.innerHTML = dinoSVG(dino.id, 132);
  if (title) title.textContent = `${dino.name} Menetas!`;
  if (desc) desc.textContent = `Selamat! Telur ${dino.name} sudah pecah dan sekarang bermain di Taman Dino.`;
  modal.classList.remove('hidden');
  speak(`Selamat! Telur ${dino.name} berhasil menetas!`, { lang: 'id-ID', mp3: `./audio/hatch/${dino.id}.mp3` });
}

function warmEggStep() {
  state.eggWarmth = (Number(state.eggWarmth) || 0) + 1;
  let msg = '';
  if (state.eggWarmth >= 3) {
    state.eggWarmth = 0;
    state.incubatingEggs = Array.isArray(state.incubatingEggs) ? state.incubatingEggs : [];
    if (state.incubatingEggs.length > 0) {
      const hatchedId = state.incubatingEggs.shift();
      const dino = DINOS.find(x => x.id === hatchedId) || DINOS[0];
      if (!state.ownedDinos.includes(hatchedId)) state.ownedDinos.push(hatchedId);
      state.parkItems.push({ uid: Date.now(), kind: 'dino', id: hatchedId, x: 0.25 + Math.random() * 0.5, y: 0.6 + Math.random() * 0.2 });
      state.activeDino = hatchedId;
      sfx.hatch();
      saveState();
      showHatchReveal(dino);
      msg = ` · Telur ${dino.name} menetas!`;
    } else {
      sfx.hatch();
      awardCoins(1, 10);
      msg = ' · Telur hangat! Bonus +10 Koin';
    }
  }
  renderBacaEggBar();
  return msg;
}

function finishBacaRead() {
  stopBacaMic();
  state.stats.readCount += 1;
  recordScore('read', true);
  sfx.success();
  awardCoins(1, 3);
  const eggMsg = warmEggStep();
  if (!eggMsg || !eggMsg.includes('MENETAS')) speak('Benar sekali!');
  bacaPhase = 'write';
  bacaTyped = '';
  const fb = document.getElementById('baca-feedback');
  if (fb) fb.textContent = `Bagus. Sekarang tulis hurufnya untuk bonus +3 Koin${eggMsg}`;
  renderBacaTab();
}

function handleBacaKey(letter) {
  const item = BACA_SENTENCES[bacaIdx % BACA_SENTENCES.length];
  const want = item.key[bacaTyped.length];
  if (!want) return;
  if (letter === want) {
    bacaTyped += letter;
    sfx.pop();
    renderBacaTab();
    if (bacaTyped.length >= item.key.length) {
      state.stats.writeCount += 1;
      recordScore('read', true);
      sfx.coin();
      awardCoins(1, 2);
      const fb = document.getElementById('baca-feedback');
      if (fb) fb.textContent = 'Sempurna (+2 Koin). Lanjut kalimat baru';
      clearBacaTimers();
      speak('Benar sekali!', { onEnd: () => { _bacaNextTimer = setTimeout(() => { _bacaNextTimer = null; if (activeTab === 'baca') nextBacaSentence(); }, 600); } });
    }
  } else {
    recordScore('read', false);
    sfx.softNo();
    speak('Kurang tepat');
  }
}

function nextBacaSentence() {
  stopBacaMic();
  bacaPos += 1;
  if (bacaPos >= bacaOrder.length) {
    bacaOrder = shuffleBacaOrder(bacaIdx);
    bacaPos = 0;
  }
  bacaIdx = bacaOrder[bacaPos];
  bacaPhase = 'read';
  bacaShowHint = false;
  bacaTyped = '';
  const fb = document.getElementById('baca-feedback');
  if (fb) fb.textContent = 'Baca kalimatnya dengan keras (aplikasi tidak membacakan soal)';
  renderBacaTab();
}

function startBacaMic() {
  if (bacaListening) { stopBacaMic(); return; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const fb = document.getElementById('baca-feedback');
  if (!SR) {
    if (fb) fb.textContent = 'Mikrofon tidak didukung browser ini. Pakai tombol "Terbaca"';
    sfx.softNo(); return;
  }
  try {
    bacaRec = new SR();
    bacaRec.lang = 'id-ID';
    bacaRec.interimResults = false;
    bacaListening = true;
    if (fb) fb.textContent = 'Mendengarkan... silakan baca kalimatnya';
    renderBacaTab();
    bacaRec.onresult = ev => {
      const said = ev.results[0][0].transcript.toLowerCase();
      const targetWords = BACA_SENTENCES[bacaIdx % BACA_SENTENCES.length].text.toLowerCase().split(/\s+/);
      const hits = targetWords.filter(w => said.includes(w.slice(0, Math.max(2, w.length - 1)))).length;
      if (hits >= Math.ceil(targetWords.length * 0.6)) {
        finishBacaRead();
      } else {
        recordScore('read', false);
        sfx.softNo();
        if (fb) fb.textContent = `Terdengar "${said}". Coba baca pelan-pelan lagi`;
      }
    };
    bacaRec.onerror = () => {
      if (fb) fb.textContent = 'Suara kurang jelas atau offline. Gunakan tombol "Terbaca"';
      stopBacaMic();
    };
    bacaRec.onend = () => { bacaListening = false; bacaRec = null; renderBacaTab(); };
    bacaRec.start();
  } catch (_) { stopBacaMic(); }
}

document.addEventListener('DOMContentLoaded', () => {
  const mic = document.getElementById('baca-mic-btn');
  const ok = document.getElementById('baca-manual-ok');
  const skip = document.getElementById('baca-next-btn');
  const mHand = document.getElementById('baca-mode-hand');
  const mType = document.getElementById('baca-mode-type');
  const clr = document.getElementById('baca-draw-clear');
  const done = document.getElementById('baca-draw-done');
  const canvas = document.getElementById('baca-draw-canvas');

  if (mic) mic.addEventListener('click', startBacaMic);
  if (ok) ok.addEventListener('click', finishBacaRead);
  if (skip) skip.addEventListener('click', nextBacaSentence);
  const hintBtn = document.getElementById('baca-hint-btn');
  if (hintBtn) hintBtn.addEventListener('click', () => {
    bacaShowHint = !bacaShowHint;
    sfx.pop(); renderBacaTab();
  });
  document.querySelectorAll('.baca-case-btn').forEach(cb => cb.addEventListener('click', () => {
    bacaCaseMode = cb.dataset.bcase || 'upper';
    sfx.pop(); renderBacaTab();
  }));
  if (mHand) mHand.addEventListener('click', () => { bacaWriteMode = 'hand'; sfx.pop(); renderBacaTab(); });
  if (mType) mType.addEventListener('click', () => { bacaWriteMode = 'type'; sfx.pop(); renderBacaTab(); });
  if (clr) clr.addEventListener('click', () => {
    const item = BACA_SENTENCES[bacaIdx % BACA_SENTENCES.length];
    sfx.pop(); resetDrawCanvas(item.key);
  });
  if (done) done.addEventListener('click', checkHandwritingDone);

  const hatchClose = document.getElementById('hatch-reveal-close');
  const hatchTaman = document.getElementById('hatch-reveal-taman');
  const hatchModal = document.getElementById('hatch-reveal-modal');
  if (hatchClose && hatchModal) hatchClose.addEventListener('click', () => { sfx.pop(); hatchModal.classList.add('hidden'); });
  if (hatchTaman && hatchModal) hatchTaman.addEventListener('click', () => {
    sfx.pop(); hatchModal.classList.add('hidden');
    if (typeof switchTab === 'function') switchTab('taman');
  });

  if (canvas) {
    const ctx = canvas.getContext('2d');
    const getPt = e => {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
    };
    canvas.addEventListener('pointerdown', e => {
      e.preventDefault(); drawActive = true;
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      const p = getPt(e);
      ctx.strokeStyle = '#252E28'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(p.x, p.y); drawPoints += 1;
    });
    canvas.addEventListener('pointermove', e => {
      if (!drawActive) return;
      e.preventDefault();
      const p = getPt(e);
      ctx.lineTo(p.x, p.y); ctx.stroke(); drawPoints += 1;
    });
    canvas.addEventListener('pointerup', () => { drawActive = false; });
    canvas.addEventListener('pointercancel', () => { drawActive = false; });
  }
});
