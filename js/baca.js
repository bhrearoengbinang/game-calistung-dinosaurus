'use strict';
// =========================================================================
// TAB 2: BACA & TULIS (KALIMAT PENDEK 3–5 KATA + MIC SUARA + KETIK KATA)
// =========================================================================
const BACA_SENTENCES = [
  { text: 'Dino makan daun hijau',       key: 'daun',   dino: 'bronto' },
  { text: 'Ibu beli tiga telur baru',    key: 'telur',  dino: 'stego' },
  { text: 'Raka lari di padang pakis',   key: 'pakis',  dino: 'trex' },
  { text: 'Bola biru ada di batu',       key: 'batu',   dino: 'tricera' },
  { text: 'Ptero terbang di langit pagi',key: 'langit', dino: 'ptero' },
  { text: 'Fosil tulang itu sangat tua', key: 'fosil',  dino: 'ankylo' },
  { text: 'Air danau jernih dan sejuk',  key: 'danau',  dino: 'spino' },
  { text: 'Bayi dino tidur di sarang',   key: 'sarang', dino: 'diplo' },
  { text: 'Gunung api keluar asap abu',  key: 'gunung', dino: 'trex' },
  { text: 'Bintang jatuh di malam sepi', key: 'malam',  dino: 'ptero' },
  { text: 'Anak bermain di taman luas',  key: 'taman',  dino: 'bronto' },
  { text: 'Buah merah jatuh dari pohon', key: 'pohon',  dino: 'stego' }
];

let bacaIdx = 0;
let bacaPhase = 'read'; // 'read' | 'write'
let bacaRec = null;
let bacaListening = false;
let bacaTyped = '';

function renderBacaTab() {
  const item = BACA_SENTENCES[bacaIdx % BACA_SENTENCES.length];
  const ill = document.getElementById('baca-dino-art');
  if (ill) ill.innerHTML = dinoSVG(item.dino, 68);
  const sent = document.getElementById('baca-sentence');
  if (sent) sent.textContent = item.text;

  const readBox = document.getElementById('baca-read-panel');
  const writeBox = document.getElementById('baca-write-panel');
  if (readBox) readBox.classList.toggle('hidden', bacaPhase !== 'read');
  if (writeBox) writeBox.classList.toggle('hidden', bacaPhase !== 'write');

  const micBtn = document.getElementById('baca-mic-btn');
  if (micBtn) {
    micBtn.textContent = bacaListening ? 'Berhenti' : 'Mulai Baca (Mic)';
    micBtn.style.background = bacaListening ? '#C9745E' : '#5C8263';
  }

  if (bacaPhase === 'write') {
    const prompt = document.getElementById('baca-write-target');
    if (prompt) prompt.textContent = `Ketik kata: ${item.key.toUpperCase()}`;
    const slots = document.getElementById('baca-write-slots');
    if (slots) {
      slots.innerHTML = item.key.split('').map((ch, i) => {
        const filled = bacaTyped[i] || '';
        return `<span class="w-10 h-11 rounded-xl border-2 flex items-center justify-center text-xl font-extrabold uppercase" style="border-color:${filled ? '#5C8263' : 'var(--border)'};background:${filled ? 'rgba(110,148,117,0.2)' : 'var(--card)'}">${filled}</span>`;
      }).join('');
    }
    const kb = document.getElementById('baca-kb');
    if (kb && !kb.children.length) {
      const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
      kb.className = 'qwerty-wrap';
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

function stopBacaMic() {
  bacaListening = false;
  if (bacaRec) { try { bacaRec.abort(); } catch (_) {} bacaRec = null; }
  const btn = document.getElementById('baca-mic-btn');
  if (btn) { btn.textContent = 'Mulai Baca (Mic)'; btn.style.background = '#5C8263'; }
}

function finishBacaRead() {
  stopBacaMic();
  state.stats.readCount += 1;
  sfx.success();
  awardCoins(1, 3);
  bacaPhase = 'write';
  bacaTyped = '';
  const fb = document.getElementById('baca-feedback');
  if (fb) fb.textContent = 'Bagus! Sekarang ketik kata kuncinya untuk bonus +2 Koin!';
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
      sfx.coin();
      awardCoins(1, 2);
      const fb = document.getElementById('baca-feedback');
      if (fb) fb.textContent = 'Sempurna! +2 Koin! Lanjut kalimat baru...';
      setTimeout(() => nextBacaSentence(), 1000);
    }
  } else {
    sfx.softNo();
  }
}

function nextBacaSentence() {
  stopBacaMic();
  bacaIdx = (bacaIdx + 1) % BACA_SENTENCES.length;
  bacaPhase = 'read';
  bacaTyped = '';
  const fb = document.getElementById('baca-feedback');
  if (fb) fb.textContent = 'Baca kalimatnya dengan keras (aplikasi tidak membacakan soal).';
  renderBacaTab();
}

function startBacaMic() {
  if (bacaListening) { stopBacaMic(); return; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const fb = document.getElementById('baca-feedback');
  if (!SR) {
    if (fb) fb.textContent = 'Mikrofon tidak didukung browser ini. Pakai tombol "Terbaca" ya.';
    sfx.softNo(); return;
  }
  try {
    bacaRec = new SR();
    bacaRec.lang = 'id-ID';
    bacaRec.interimResults = false;
    bacaListening = true;
    if (fb) fb.textContent = 'Mendengarkan... silakan baca kalimatnya!';
    renderBacaTab();
    bacaRec.onresult = ev => {
      const said = ev.results[0][0].transcript.toLowerCase();
      const targetWords = BACA_SENTENCES[bacaIdx % BACA_SENTENCES.length].text.toLowerCase().split(/\s+/);
      const hits = targetWords.filter(w => said.includes(w.slice(0, Math.max(2, w.length - 1)))).length;
      if (hits >= Math.ceil(targetWords.length * 0.6)) {
        finishBacaRead();
      } else {
        sfx.softNo();
        if (fb) fb.textContent = `Terdengar "${said}". Coba baca pelan-pelan lagi ya!`;
      }
    };
    bacaRec.onerror = () => {
      if (fb) fb.textContent = 'Suara kurang jelas / offline. Gunakan tombol "Terbaca".';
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
  if (mic) mic.addEventListener('click', startBacaMic);
  if (ok) ok.addEventListener('click', finishBacaRead);
  if (skip) skip.addEventListener('click', nextBacaSentence);
});
