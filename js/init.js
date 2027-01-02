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
  const hasPin = /^\d{6}$/.test(String(state.parentPin || '').trim());
  const pinStatusEl = document.getElementById('parent-pin-status');
  const pinBtnEl = document.getElementById('parent-save-pin-btn');
  if (pinStatusEl) {
    pinStatusEl.textContent = hasPin ? 'Aktif (••••••)' : 'Belum diatur';
    pinStatusEl.style.color = hasPin ? '#3F6248' : '';
  }
  if (pinBtnEl) pinBtnEl.textContent = hasPin ? 'Ganti PIN' : 'Simpan PIN';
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

  const childProfileModal = document.getElementById('child-profile-modal');
  const timerScheduleModal = document.getElementById('timer-schedule-modal');

  function openChildProfileModal() {
    const nm = (state.childName || '').trim() || 'Anak';
    const ag = (state.childAge || '').trim();
    const tEl = document.getElementById('child-profile-modal-title');
    const sEl = document.getElementById('child-profile-modal-sub');
    if (tEl) tEl.textContent = `Profil ${nm}`;
    if (sEl) sEl.textContent = ag ? `Usia ${ag} tahun · Ringkasan nilai belajar` : 'Ringkasan nilai belajar';
    const rEl = document.getElementById('pstat-read');
    const mEl = document.getElementById('pstat-math');
    const eEl = document.getElementById('pstat-eng');
    const fEl = document.getElementById('pstat-fosil');
    if (rEl) rEl.textContent = String(state.stats.readCount);
    if (mEl) mEl.textContent = String(state.stats.mathCount);
    if (eEl) eEl.textContent = String(state.stats.englishCount);
    if (fEl) fEl.textContent = String(state.foundFossils.length);
    const ptEl = document.getElementById('pstat-playtime');
    if (ptEl) ptEl.textContent = typeof formatPlayDuration === 'function' ? formatPlayDuration(state.totalPlaySec) : '0 detik';
    if (typeof renderLembah === 'function') renderLembah();
    if (childProfileModal) childProfileModal.classList.remove('hidden');
  }

  function openTimerScheduleModal() {
    if (timerScheduleModal) timerScheduleModal.classList.remove('hidden');
  }

  document.getElementById('btn-parent-modal').addEventListener('click', () => requestParentPin(() => openParentModal(false)));
  document.getElementById('btn-profile-pill').addEventListener('click', () => { sfx.pop(); openChildProfileModal(); });
  const hdrTimerBtn = document.getElementById('hdr-timer-pill');
  if (hdrTimerBtn) hdrTimerBtn.addEventListener('click', () => requestParentPin(() => openTimerScheduleModal()));

  document.getElementById('parent-close').addEventListener('click', () => parentModal.classList.add('hidden'));
  parentModal.addEventListener('click', e => { if (e.target === parentModal) parentModal.classList.add('hidden'); });
  const cpClose = document.getElementById('child-profile-close');
  if (cpClose && childProfileModal) {
    cpClose.addEventListener('click', () => childProfileModal.classList.add('hidden'));
    childProfileModal.addEventListener('click', e => { if (e.target === childProfileModal) childProfileModal.classList.add('hidden'); });
  }
  const tsClose = document.getElementById('timer-schedule-close');
  if (tsClose && timerScheduleModal) {
    tsClose.addEventListener('click', () => timerScheduleModal.classList.add('hidden'));
    timerScheduleModal.addEventListener('click', e => { if (e.target === timerScheduleModal) timerScheduleModal.classList.add('hidden'); });
  }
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

  const resetConfirmModal = document.getElementById('parent-reset-confirm-modal');
  const doResetProgress = () => {
    const n = state.childName;
    const a = state.childAge;
    const pin = /^\d{6}$/.test(String(state.parentPin || '')) ? String(state.parentPin) : '';
    const dur = Math.max(1, Math.min(120, Number(state.playDurationMin) || 10));
    const cd = (typeof state.cooldownHours === 'number' && !isNaN(state.cooldownHours))
      ? Math.max(0, Math.min(24, state.cooldownHours)) : 3;
    state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    state.childName = n;
    state.childAge = a;
    state.parentPin = pin;
    state.playDurationMin = dur;
    state.cooldownHours = cd;
    saveState();
    if (window.AuthSync && typeof window.AuthSync.pushNow === 'function') window.AuthSync.pushNow();
    openParentModal(false);
    renderLembah();
    renderTamanTab();
    showToast('Progres direset. PIN & jadwal orang tua tetap aman.');
  };

  document.getElementById('parent-reset-btn').addEventListener('click', () => {
    sfx.pop();
    if (resetConfirmModal) {
      resetConfirmModal.classList.remove('hidden');
    } else if (window.confirm('Yakin reset semua progres permainan? PIN & jadwal orang tua tidak akan dihapus.')) {
      doResetProgress();
    }
  });
  const resetCancelBtn = document.getElementById('parent-reset-cancel');
  const resetOkBtn = document.getElementById('parent-reset-confirm-ok');
  if (resetCancelBtn) resetCancelBtn.addEventListener('click', () => resetConfirmModal && resetConfirmModal.classList.add('hidden'));
  if (resetConfirmModal) resetConfirmModal.addEventListener('click', e => { if (e.target === resetConfirmModal) resetConfirmModal.classList.add('hidden'); });
  if (resetOkBtn) resetOkBtn.addEventListener('click', () => {
    if (resetConfirmModal) resetConfirmModal.classList.add('hidden');
    sfx.success();
    doResetProgress();
  });

  function downloadDinoCertificate() {
    const c = document.createElement('canvas'); c.width = 900; c.height = 600;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#F5F1E6'; ctx.fillRect(0, 0, 900, 600);
    ctx.strokeStyle = '#6E9475'; ctx.lineWidth = 10; ctx.strokeRect(24, 24, 852, 552);
    ctx.strokeStyle = '#D4846A'; ctx.lineWidth = 3; ctx.strokeRect(38, 38, 824, 524);
    ctx.fillStyle = '#2F3B34'; ctx.textAlign = 'center';
    ctx.font = 'bold 34px Fredoka, sans-serif'; ctx.fillText('SERTIFIKAT PENJAGA LEMBAH DINO', 450, 126);
    ctx.fillStyle = '#4C7053'; ctx.font = 'bold 30px Fredoka, sans-serif';
    ctx.fillText((state.childName || 'PENJAGA DINO').toUpperCase() + (state.childAge ? ` (${state.childAge} Thn)` : ''), 450, 192);
    ctx.fillStyle = '#2F3B34'; ctx.font = 'bold 21px Fredoka, sans-serif';
    const assembledLen = Array.isArray(state.assembledSets) ? state.assembledSets.length : 0;
    ctx.fillText(`Bintang: ${state.stars}  ·  Dino: ${state.ownedDinos.length}/${DINOS.length}  ·  Fosil Rakit: ${assembledLen}/${typeof FOSSIL_SETS !== 'undefined' ? FOSSIL_SETS.length : 5}`, 450, 266);
    ctx.font = '19px Fredoka, sans-serif';
    ctx.fillText(`Kalimat Dibaca: ${state.stats.readCount}  ·  Hitung: ${state.stats.mathCount}  ·  English: ${state.stats.englishCount}`, 450, 322);
    const playStr = typeof formatPlayDuration === 'function' ? formatPlayDuration(state.totalPlaySec) : '0 detik';
    ctx.fillStyle = '#3C5D43'; ctx.font = 'bold 21px Fredoka, sans-serif';
    ctx.fillText(`Total Lama Bermain & Belajar: ${playStr}`, 450, 384);
    ctx.fillStyle = '#5F6B64'; ctx.font = '17px Fredoka, sans-serif';
    ctx.fillText(`Tanggal: ${formatDateDDMMYYYY()}`, 450, 466);
    ctx.fillText('Lembah Dino — Calistung, Logika & Bahasa Inggris', 450, 500);
    const a = document.createElement('a');
    a.download = `sertifikat-lembah-dino-${formatDateDDMMYYYY().replace(/\//g, '-')}.png`;
    a.href = c.toDataURL('image/png'); a.click(); sfx.success();
  }

  document.getElementById('parent-cert-btn').addEventListener('click', downloadDinoCertificate);

  // --- PANDUAN ORANG TUA (HELP MODAL) ---
  const parentHelpModal = document.getElementById('parent-help-modal');
  function syncHelpStats() {
    const nm = (state.childName || '').trim() || 'Penjaga Dino';
    const ag = (state.childAge || '').trim();
    const setT = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };
    setT('help-child-name', nm);
    setT('help-child-meta', ag ? `Usia ${ag} tahun · Ringkasan belajar & bermain` : 'Ringkasan belajar & bermain');
    setT('help-stat-playtime', typeof formatPlayDuration === 'function' ? formatPlayDuration(state.totalPlaySec) : '0 detik');
    setT('help-stat-read', state.stats.readCount || 0);
    setT('help-stat-math', state.stats.mathCount || 0);
    setT('help-stat-eng', state.stats.englishCount || 0);
    setT('help-stat-fosil', (state.foundFossils || []).length);
    setT('help-stat-stars', state.stars || 0);
    setT('help-stat-coins', state.coins || 0);
    setT('help-stat-dinos', `${(state.ownedDinos || []).length}/${DINOS.length}`);
    setT('help-stat-assembled', `${(state.assembledSets || []).length}/${typeof FOSSIL_SETS !== 'undefined' ? FOSSIL_SETS.length : 5}`);
  }
  function switchHelpTab(tabName) {
    document.querySelectorAll('.help-tab-btn').forEach(b => {
      b.classList.toggle('is-active', b.dataset.helptab === tabName);
    });
    document.querySelectorAll('.help-panel').forEach(p => {
      const show = p.id === `help-panel-${tabName}`;
      p.classList.toggle('hidden', !show);
      p.style.display = show ? 'flex' : 'none';
    });
    if (tabName === 'statistik') syncHelpStats();
  }
  function closeParentHelpModal() {
    if (parentHelpModal) parentHelpModal.classList.add('hidden');
    try { localStorage.setItem('lembah_dino_help_seen_v1', '1'); } catch (_) {}
  }
  window.openParentHelpModal = function openParentHelpModal(tabName = 'fitur', isFirstTime = false) {
    if (!parentHelpModal) return;
    const wb = document.getElementById('help-welcome-banner');
    if (wb) wb.classList.toggle('hidden', !isFirstTime);
    syncHelpStats();
    switchHelpTab(tabName);
    parentHelpModal.classList.remove('hidden');
  };
  const btnParentHelp = document.getElementById('btn-parent-help');
  if (btnParentHelp) btnParentHelp.addEventListener('click', () => { sfx.pop(); window.openParentHelpModal('fitur', false); });
  const btnHelpClose = document.getElementById('parent-help-close');
  const btnHelpOk = document.getElementById('parent-help-ok');
  if (btnHelpClose) btnHelpClose.addEventListener('click', () => { sfx.pop(); closeParentHelpModal(); });
  if (btnHelpOk) btnHelpOk.addEventListener('click', () => { sfx.pop(); closeParentHelpModal(); });
  if (parentHelpModal) parentHelpModal.addEventListener('click', e => { if (e.target === parentHelpModal) closeParentHelpModal(); });
  document.querySelectorAll('.help-tab-btn').forEach(b => {
    b.addEventListener('click', () => { sfx.pop(); switchHelpTab(b.dataset.helptab); });
  });
  const helpCertBtn = document.getElementById('help-cert-btn');
  if (helpCertBtn) helpCertBtn.addEventListener('click', downloadDinoCertificate);
  const helpGotoParent = document.getElementById('help-goto-parent-btn');
  if (helpGotoParent) helpGotoParent.addEventListener('click', () => {
    sfx.pop(); closeParentHelpModal(); requestParentPin(() => openParentModal(false));
  });
  const helpGotoTimer = document.getElementById('help-goto-timer-btn');
  if (helpGotoTimer) helpGotoTimer.addEventListener('click', () => {
    sfx.pop(); closeParentHelpModal(); requestParentPin(() => openTimerScheduleModal());
  });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
  }

  updateHeader();
  syncVoiceUI();
  renderLembah();
  switchTab('lembah');

  const parentPinModal = document.getElementById('parent-pin-modal');
  let _pinBuf = '';
  let _pinOnSuccess = null;

  function _updatePinDots() {
    document.querySelectorAll('#pin-dots .pin-dot').forEach((d, i) => {
      d.style.background = i < _pinBuf.length ? '#4E7356' : 'transparent';
    });
  }

  window.requestParentPin = function requestParentPin(onSuccess) {
    const savedPin = String(state.parentPin || '').trim();
    if (!/^\d{6}$/.test(savedPin)) {
      if (savedPin) { state.parentPin = ''; saveState(); }
      if (typeof onSuccess === 'function') onSuccess();
      return;
    }
    _pinBuf = '';
    _pinOnSuccess = onSuccess;
    _updatePinDots();
    const errEl = document.getElementById('pin-modal-error');
    if (errEl) errEl.textContent = '';
    if (parentPinModal) parentPinModal.classList.remove('hidden');
  };

  if (parentPinModal) {
    const closePin = () => parentPinModal.classList.add('hidden');
    const cBtn = document.getElementById('pin-modal-close');
    if (cBtn) cBtn.addEventListener('click', closePin);
    parentPinModal.addEventListener('click', e => { if (e.target === parentPinModal) closePin(); });
    const pushDigit = d => {
      if (_pinBuf.length >= 6) return;
      _pinBuf += d;
      sfx.pop();
      _updatePinDots();
      if (_pinBuf.length === 6) {
        if (_pinBuf === String(state.parentPin)) {
          sfx.success();
          closePin();
          const cb = _pinOnSuccess;
          _pinOnSuccess = null;
          if (typeof cb === 'function') cb();
        } else {
          sfx.softNo();
          const errEl = document.getElementById('pin-modal-error');
          if (errEl) errEl.textContent = 'PIN salah, coba lagi.';
          _pinBuf = '';
          setTimeout(_updatePinDots, 260);
        }
      }
    };
    document.querySelectorAll('#parent-pin-modal .pin-key').forEach(b => b.addEventListener('click', () => pushDigit(b.dataset.pin)));
    const clr = document.getElementById('pin-key-clear');
    const bck = document.getElementById('pin-key-back');
    if (clr) clr.addEventListener('click', () => { _pinBuf = ''; sfx.pop(); _updatePinDots(); });
    if (bck) bck.addEventListener('click', () => { _pinBuf = _pinBuf.slice(0, -1); sfx.pop(); _updatePinDots(); });
    window.addEventListener('keydown', e => {
      if (parentPinModal.classList.contains('hidden')) return;
      if (/^[0-9]$/.test(e.key)) { e.preventDefault(); pushDigit(e.key); }
      else if (e.key === 'Backspace') { e.preventDefault(); _pinBuf = _pinBuf.slice(0, -1); sfx.pop(); _updatePinDots(); }
      else if (e.key === 'Escape') { e.preventDefault(); closePin(); }
    });
  }

  const saveSchedBtn = document.getElementById('parent-save-schedule-btn');
  if (saveSchedBtn) {
    saveSchedBtn.addEventListener('click', () => {
      const m = parseInt(document.getElementById('parent-play-mins').value, 10);
      const h = parseFloat(document.getElementById('parent-cooldown-hrs').value);
      state.playDurationMin = Math.max(1, Math.min(120, isNaN(m) ? 10 : m));
      state.cooldownHours = Math.max(0, Math.min(24, isNaN(h) ? 3 : h));
      if (typeof applyNewTimerSchedule === 'function') applyNewTimerSchedule();
      saveState();
      if (window.AuthSync && typeof window.AuthSync.pushNow === 'function') window.AuthSync.pushNow();
      sfx.success();
      showToast(`Jadwal disimpan: ${state.playDurationMin} menit main, refresh tiap ${state.cooldownHours} jam.`);
    });
  }
  const refillBtn = document.getElementById('parent-refill-timer-btn');
  if (refillBtn) {
    refillBtn.addEventListener('click', () => {
      if (typeof resetPlayTime10m === 'function') resetPlayTime10m();
    });
  }
  const savePinBtn = document.getElementById('parent-save-pin-btn');
  if (savePinBtn) {
    savePinBtn.addEventListener('click', () => {
      const inputEl = document.getElementById('parent-pin-input');
      const val = String(inputEl ? inputEl.value : '').replace(/\D/g, '').trim();
      if (!/^\d{6}$/.test(val)) {
        sfx.softNo();
        showToast('PIN harus tepat 6 angka (contoh: 123456).');
        return;
      }
      state.parentPin = val;
      saveState();
      if (window.AuthSync && typeof window.AuthSync.pushNow === 'function') window.AuthSync.pushNow();
      if (inputEl) inputEl.value = '';
      const st = document.getElementById('parent-pin-status');
      if (st) st.textContent = 'Aktif (••••••)';
      sfx.success();
      showToast('PIN 6 digit tersimpan & disinkronkan ke akun!');
    });
  }
});
