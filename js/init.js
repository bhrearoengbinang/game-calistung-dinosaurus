'use strict';
// =========================================================================
// INIT, POJOK ORANG TUA (dd/mm/yyyy), CERTIFICATE & PWA SERVICE WORKER
// =========================================================================
const parentModal = document.getElementById('parent-modal');

function syncVoiceUI() {
  const isMp3 = state.voiceMode === 'mp3';
  const bt = document.getElementById('voice-mode-tts');
  const bm = document.getElementById('voice-mode-mp3');
  if (bt) { bt.style.background = !isMp3 ? 'rgba(93,144,181,0.24)' : 'transparent'; }
  if (bm) { bm.style.background = isMp3 ? 'rgba(110,148,117,0.26)' : 'transparent'; }
  const vi = document.getElementById('btn-voice-toggle');
  if (vi) vi.style.opacity = state.voiceEnabled ? '1' : '0.45';
}

function openParentModal(focusName = false) {
  document.getElementById('parent-date').textContent = formatDateDDMMYYYY();
  document.getElementById('parent-child-name').value = state.childName || '';
  document.getElementById('parent-child-age').value = state.childAge || '';
  document.getElementById('pstat-read').textContent = String(state.stats.readCount);
  document.getElementById('pstat-math').textContent = String(state.stats.mathCount);
  document.getElementById('pstat-eng').textContent = String(state.stats.englishCount);
  document.getElementById('pstat-fosil').textContent = String(state.foundFossils.length);
  document.getElementById('parent-unlock-all').checked = Boolean(state.unlockAll);
  syncVoiceUI();
  parentModal.classList.remove('hidden');
  if (focusName) setTimeout(() => document.getElementById('parent-child-name').focus(), 60);
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.nav-tab').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
  document.querySelectorAll('.goto-btn').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.goto)));

  document.getElementById('btn-voice-toggle').addEventListener('click', () => {
    state.voiceEnabled = !state.voiceEnabled;
    if (!state.voiceEnabled) stopActiveAudio();
    saveState(); syncVoiceUI(); sfx.pop();
  });
  document.getElementById('voice-mode-tts').addEventListener('click', () => { state.voiceMode = 'tts'; saveState(); syncVoiceUI(); sfx.pop(); });
  document.getElementById('voice-mode-mp3').addEventListener('click', () => { state.voiceMode = 'mp3'; saveState(); syncVoiceUI(); sfx.pop(); });

  document.getElementById('btn-parent-modal').addEventListener('click', () => openParentModal(false));
  document.getElementById('btn-profile-pill').addEventListener('click', () => { if (typeof requestParentPin === 'function') requestParentPin(() => openParentModal(true)); else openParentModal(true); });
  document.getElementById('parent-close').addEventListener('click', () => parentModal.classList.add('hidden'));
  parentModal.addEventListener('click', e => { if (e.target === parentModal) parentModal.classList.add('hidden'); });
  document.getElementById('toast-close').addEventListener('click', () => document.getElementById('toast-banner').classList.add('hidden'));

  document.getElementById('parent-save-profile-btn').addEventListener('click', () => {
    state.childName = document.getElementById('parent-child-name').value.trim().slice(0, 24);
    const ra = document.getElementById('parent-child-age').value.trim();
    state.childAge = ra ? String(Math.max(4, Math.min(12, parseInt(ra, 10) || 6))) : '';
    saveState(); parentModal.classList.add('hidden'); sfx.success();
    renderLembah();
    showToast(state.childName ? `Profil ${state.childName} tersimpan!` : 'Profil diperbarui!');
  });

  document.getElementById('parent-unlock-all').addEventListener('change', e => {
    state.unlockAll = e.target.checked;
    saveState(); renderLembah(); renderTamanTab();
  });

  document.getElementById('parent-reset-btn').addEventListener('click', () => {
    const n = state.childName, a = state.childAge;
    state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    state.childName = n; state.childAge = a;
    saveState(); openParentModal(false); renderLembah(); renderTamanTab();
    showToast('Progres berhasil direset.');
  });

  document.getElementById('parent-cert-btn').addEventListener('click', () => {
    const c = document.createElement('canvas'); c.width = 900; c.height = 580;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#F5F1E6'; ctx.fillRect(0, 0, 900, 580);
    ctx.strokeStyle = '#6E9475'; ctx.lineWidth = 10; ctx.strokeRect(24, 24, 852, 532);
    ctx.strokeStyle = '#D4846A'; ctx.lineWidth = 3; ctx.strokeRect(38, 38, 824, 504);
    ctx.fillStyle = '#2F3B34'; ctx.textAlign = 'center';
    ctx.font = 'bold 34px Fredoka, sans-serif'; ctx.fillText('SERTIFIKAT PENJAGA LEMBAH DINO', 450, 140);
    ctx.fillStyle = '#4C7053'; ctx.font = 'bold 30px Fredoka, sans-serif';
    ctx.fillText((state.childName || 'PENJAGA DINO').toUpperCase() + (state.childAge ? ` (${state.childAge} Thn)` : ''), 450, 210);
    ctx.fillStyle = '#2F3B34'; ctx.font = 'bold 22px Fredoka, sans-serif';
    ctx.fillText(`Bintang: ${state.stars}  ·  Dino: ${state.ownedDinos.length}/${DINOS.length}  ·  Fosil: ${state.foundFossils.length}/${FOSSILS.length}`, 450, 290);
    ctx.font = '18px Fredoka, sans-serif';
    ctx.fillText(`Kalimat Dibaca: ${state.stats.readCount}  ·  Hitung: ${state.stats.mathCount}  ·  English: ${state.stats.englishCount}`, 450, 350);
    ctx.fillStyle = '#5F6B64';
    ctx.fillText(`Tanggal: ${formatDateDDMMYYYY()}`, 450, 448);
    ctx.fillText('Lembah Dino — Calistung & Bahasa Inggris', 450, 482);
    const a = document.createElement('a');
    a.download = `sertifikat-lembah-dino-${formatDateDDMMYYYY().replace(/\//g, '-')}.png`;
    a.href = c.toDataURL('image/png'); a.click(); sfx.success();
  });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
  }

  updateHeader();
  syncVoiceUI();
  renderLembah();
  switchTab('lembah');
});
