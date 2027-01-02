'use strict';
// =========================================================================
// PLAY TIMER: START GATE + 10 MENIT / 3 JAM + OPSI RAHASIA ORANG TUA + PWA INSTALL
// =========================================================================
const PLAY_TIMER_KEY = 'lembah_dino_play_timer_v1';
function getPlayLimitMs() {
  const m = (typeof state !== 'undefined' && Number(state.playDurationMin)) ? Math.max(1, Math.min(120, Number(state.playDurationMin))) : 10;
  return Math.round(m * 60 * 1000);
}
function getPlayCooldownMs() {
  const h = (typeof state !== 'undefined' && typeof state.cooldownHours === 'number' && !isNaN(state.cooldownHours))
    ? Math.max(0, Math.min(24, state.cooldownHours)) : 3;
  return Math.round(h * 60 * 60 * 1000);
}
function applyNewTimerSchedule() {
  if (playTimerState.remainingMs > getPlayLimitMs()) playTimerState.remainingMs = getPlayLimitMs();
  if (getPlayCooldownMs() <= 0 && playTimerState.cooldownUntil > 0) {
    playTimerState.cooldownUntil = 0;
    playTimerState.remainingMs = getPlayLimitMs();
  }
  savePlayTimer();
  renderPlayTimerUI();
}

let playTimerState = loadPlayTimer();
let sessionActive = false; // Timer hanya berjalan setelah tombol MULAI ditekan
let playTimerInterval = null;
let lockTapCount = 0;
let lockTapTimer = null;
let parentTapCount = 0;
let parentTapTimer = null;
let deferredInstallPrompt = null;
let assetsReady = false;
window.__preloadedImgs = [];

function startPreloadAssets() {
  const list = (typeof PRELOAD_IMAGES !== 'undefined' && Array.isArray(PRELOAD_IMAGES)) ? PRELOAD_IMAGES : [];
  const btn = document.getElementById('timer-start-play-btn');
  const wrap = document.getElementById('preload-wrap');
  const fill = document.getElementById('preload-bar-fill');
  const lbl = document.getElementById('preload-label');
  if (!list.length) {
    assetsReady = true;
    if (btn) { btn.disabled = false; btn.textContent = 'Mulai Bermain'; btn.style.opacity = '1'; }
    if (wrap) wrap.classList.add('hidden');
    return;
  }
  if (btn) { btn.disabled = true; btn.textContent = 'Menyiapkan Gambar...'; btn.style.opacity = '0.6'; }
  let done = 0;
  const total = list.length;
  const update = () => {
    const pct = Math.min(100, Math.round((done / total) * 100));
    if (fill) fill.style.width = `${pct}%`;
    if (lbl) lbl.textContent = `Memuat gambar ${done}/${total} (${pct}%)`;
    if (done >= total) {
      assetsReady = true;
      setTimeout(() => {
        if (wrap) wrap.classList.add('hidden');
        if (btn) { btn.disabled = false; btn.textContent = 'Mulai Bermain'; btn.style.opacity = '1'; }
      }, 120);
    }
  };
  update();
  list.forEach(src => {
    const img = new Image();
    img.decoding = 'async';
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      done += 1;
      update();
    };
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    };
    img.onerror = finish;
    img.src = src;
    window.__preloadedImgs.push(img);
  });
}

function loadPlayTimer() {
  try {
    const raw = JSON.parse(localStorage.getItem(PLAY_TIMER_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      return {
        remainingMs: typeof raw.remainingMs === 'number' ? raw.remainingMs : getPlayLimitMs(),
        cooldownUntil: Number(raw.cooldownUntil) || 0,
        lastSaved: Number(raw.lastSaved) || Date.now()
      };
    }
  } catch (_) {}
  return { remainingMs: getPlayLimitMs(), cooldownUntil: 0, lastSaved: Date.now() };
}

function savePlayTimer() {
  playTimerState.lastSaved = Date.now();
  try { localStorage.setItem(PLAY_TIMER_KEY, JSON.stringify(playTimerState)); } catch (_) {}
  if (window.AuthSync && typeof window.AuthSync.scheduleTimerSync === 'function') {
    window.AuthSync.scheduleTimerSync();
  }
}

function fmtMMSS(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function fmtHHMMSS(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function isPlayLocked() {
  return playTimerState.cooldownUntil > Date.now();
}

function startPlaySession() {
  if (!assetsReady || isPlayLocked()) return;
  if (window.AuthSync && !window.AuthSync.isApproved() && !window.AuthSync.isDemoMode()) return;
  if (playTimerState.remainingMs <= 0) playTimerState.remainingMs = getPlayLimitMs();
  sessionActive = true;
  savePlayTimer();
  renderPlayTimerUI();
  if (typeof sfx !== 'undefined') sfx.pop();
  try {
    if (!localStorage.getItem('lembah_dino_help_seen_v1') && typeof window.openParentHelpModal === 'function') {
      setTimeout(() => window.openParentHelpModal('fitur', true), 180);
    }
  } catch (_) {}
}

function grantExtraPlayTime(minutes) {
  playTimerState.cooldownUntil = 0;
  playTimerState.remainingMs = Math.max(0, playTimerState.remainingMs) + minutes * 60 * 1000;
  sessionActive = true;
  savePlayTimer();
  renderPlayTimerUI();
  const ov = document.getElementById('timer-parent-secret');
  if (ov) ov.classList.add('hidden');
  if (typeof showToast === 'function') showToast(`Tambahan waktu +${minutes} menit aktif.`);
  if (typeof sfx !== 'undefined') sfx.success();
}

function resetPlayTime10m() {
  playTimerState.cooldownUntil = 0;
  playTimerState.remainingMs = getPlayLimitMs();
  sessionActive = true;
  savePlayTimer();
  renderPlayTimerUI();
  const ov = document.getElementById('timer-parent-secret');
  if (ov) ov.classList.add('hidden');
  const resetMins = Math.round(getPlayLimitMs() / 60000);
  if (typeof showToast === 'function') showToast(`Waktu bermain direset ke ${resetMins} menit.`);
  if (typeof sfx !== 'undefined') sfx.success();
}

function lockPlayNow() {
  sessionActive = false;
  playTimerState.remainingMs = 0;
  playTimerState.cooldownUntil = Date.now() + getPlayCooldownMs();
  savePlayTimer();
  if (typeof stopAllActiveGames === 'function') stopAllActiveGames();
  else {
    if (typeof stopActiveAudio === 'function') stopActiveAudio();
    if (typeof stopBacaMic === 'function') stopBacaMic();
  }
  renderPlayTimerUI();
}

function renderPlayTimerUI() {
  const pill = document.getElementById('hdr-timer-pill');
  const txt = document.getElementById('hdr-timer-text');
  const startModal = document.getElementById('timer-start-modal');
  const startRem = document.getElementById('timer-start-remaining');
  const startArt = document.getElementById('timer-start-art');
  const lockModal = document.getElementById('timer-lock-modal');
  const cdEl = document.getElementById('timer-cooldown-text');
  const lockArt = document.getElementById('timer-lock-art');
  const locked = isPlayLocked();
  const waitingStart = !locked && !sessionActive;

  if (txt) {
    txt.textContent = locked ? '00:00' : fmtMMSS(playTimerState.remainingMs);
  }
  const pStatus = document.getElementById('parent-timer-status');
  if (pStatus) pStatus.textContent = locked ? `Jeda ${fmtHHMMSS(playTimerState.cooldownUntil - Date.now())}` : `Sisa ${fmtMMSS(playTimerState.remainingMs)}`;
  if (pill) {
    const low = !locked && playTimerState.remainingMs <= 60 * 1000;
    pill.style.background = (locked || low) ? 'rgba(201,116,94,0.18)' : 'var(--surface)';
    pill.style.borderColor = (locked || low) ? 'rgba(158,78,58,0.38)' : 'var(--line)';
    pill.style.color = (locked || low) ? '#8B3E2B' : 'var(--ink)';
  }

  if (startModal) {
    startModal.classList.toggle('hidden', !waitingStart);
  }
  if (waitingStart) {
    if (startRem) startRem.textContent = fmtMMSS(playTimerState.remainingMs);
    if (startArt && !startArt.innerHTML && typeof dinoSVG === 'function') {
      startArt.innerHTML = dinoSVG(state.activeDino || 'bronto', 104, state.activeAcc || 'none');
    }
  }

  if (lockModal) {
    lockModal.classList.toggle('hidden', !locked);
  }
  if (locked) {
    if (cdEl) cdEl.textContent = fmtHHMMSS(playTimerState.cooldownUntil - Date.now());
    if (lockArt && !lockArt.innerHTML && typeof dinoSVG === 'function') {
      lockArt.innerHTML = dinoSVG(state.activeDino || 'bronto', 104, state.activeAcc || 'none');
    }
  }
}

function tickPlayTimer() {
  const now = Date.now();
  // Cooldown active? Check if 3 hours have passed
  if (playTimerState.cooldownUntil > 0) {
    if (now >= playTimerState.cooldownUntil) {
      playTimerState.cooldownUntil = 0;
      playTimerState.remainingMs = getPlayLimitMs();
      sessionActive = false; // Kembali ke layar Mulai
      savePlayTimer();
    }
    renderPlayTimerUI();
    return;
  }

  // Only deduct active screen time AFTER Mulai is pressed and page is visible
  if (!sessionActive) {
    renderPlayTimerUI();
    return;
  }
  const helpModalEl = document.getElementById('parent-help-modal');
  const helpOpen = Boolean(helpModalEl && !helpModalEl.classList.contains('hidden'));
  if (document.visibilityState === 'visible' && !helpOpen) {
    playTimerState.remainingMs = Math.max(0, playTimerState.remainingMs - 1000);
    if (typeof state !== 'undefined' && state) {
      state.totalPlaySec = (Number(state.totalPlaySec) || 0) + 1;
      if (state.totalPlaySec % 10 === 0 && typeof saveState === 'function') saveState();
    }
    if (playTimerState.remainingMs <= 0) {
      sessionActive = false;
      const cdMs = getPlayCooldownMs();
      if (cdMs <= 0) { playTimerState.remainingMs = getPlayLimitMs(); playTimerState.cooldownUntil = 0; } else { playTimerState.cooldownUntil = now + cdMs; }
      if (typeof stopAllActiveGames === 'function') stopAllActiveGames();
      else {
        if (typeof stopActiveAudio === 'function') stopActiveAudio();
        if (typeof stopBacaMic === 'function') stopBacaMic();
      }
      if (typeof saveState === 'function') saveState();
      if (typeof sfx !== 'undefined' && sfx.success) sfx.success();
      if (typeof speak === 'function') speak('Waktu habis, istirahat dulu ya!');
    }
    if (playTimerState.cooldownUntil > 0 || (now - playTimerState.lastSaved) >= 5000) {
      savePlayTimer();
    }
  }
  renderPlayTimerUI();
}

// =========================================================================
// PWA INSTALL PROMPT (PC & ANDROID NATIVE PROMPT + IOS GUIDE MODAL)
// =========================================================================
function isStandalonePWA() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function syncInstallButtons() {
  const hide = isStandalonePWA();
  ['btn-install-app', 'timer-start-install-btn'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', hide);
  });
}

async function triggerInstallPWA() {
  if (typeof sfx !== 'undefined') sfx.pop();
  if (deferredInstallPrompt) {
    try {
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
    } catch (_) {}
    deferredInstallPrompt = null;
    syncInstallButtons();
    return;
  }
  // Fallback instructions modal for iOS Safari / browsers without prompt event
  const help = document.getElementById('install-help-modal');
  if (help) help.classList.remove('hidden');
}

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredInstallPrompt = e;
  syncInstallButtons();
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  syncInstallButtons();
  if (typeof showToast === 'function') showToast('Lembah Dino berhasil dipasang!');
});

document.addEventListener('DOMContentLoaded', () => {
  if (playTimerState.cooldownUntil > 0 && Date.now() >= playTimerState.cooldownUntil) {
    playTimerState.cooldownUntil = 0;
    playTimerState.remainingMs = getPlayLimitMs();
    savePlayTimer();
  }
  sessionActive = false;
  renderPlayTimerUI();
  syncInstallButtons();
  startPreloadAssets();

  if (playTimerInterval) clearInterval(playTimerInterval);
  playTimerInterval = setInterval(tickPlayTimer, 1000);

  // Start Gate button
  const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
  bind('timer-start-play-btn', startPlaySession);

  // PWA Install buttons
  bind('btn-install-app', triggerInstallPWA);
  bind('timer-start-install-btn', triggerInstallPWA);
  bind('install-help-close', () => {
    const help = document.getElementById('install-help-modal');
    if (help) help.classList.add('hidden');
  });
  const helpModal = document.getElementById('install-help-modal');
  if (helpModal) helpModal.addEventListener('click', e => { if (e.target === helpModal) helpModal.classList.add('hidden'); });

  // Hidden parent unlock on Lock Screen: tap dino illustration 10x
  const lockArt = document.getElementById('timer-lock-art');
  const secretBox = document.getElementById('timer-parent-secret');
  if (lockArt && secretBox) {
    lockArt.style.cursor = 'pointer';
    lockArt.style.userSelect = 'none';
    lockArt.style.webkitUserSelect = 'none';
    lockArt.style.touchAction = 'manipulation';
    lockArt.addEventListener('click', () => {
      // Tactile bounce animation on every tap
      lockArt.classList.remove('anim-tap-bounce');
      void lockArt.offsetWidth;
      lockArt.classList.add('anim-tap-bounce');

      lockTapCount += 1;
      clearTimeout(lockTapTimer);
      lockTapTimer = setTimeout(() => { lockTapCount = 0; }, 3000);
      if (lockTapCount >= 10) {
        lockTapCount = 0;
        if (typeof requestParentPin === 'function') {
          requestParentPin(() => {
            secretBox.classList.remove('hidden');
            if (typeof sfx !== 'undefined') sfx.pop();
          });
        } else {
          secretBox.classList.remove('hidden');
          if (typeof sfx !== 'undefined') sfx.pop();
        }
      }
    });
  }

  // Hidden parent controls inside Pojok Orang Tua: tap title 5x quickly
  const pTitle = document.getElementById('parent-modal-title');
  const pSecret = document.getElementById('parent-timer-secret');
  if (pTitle && pSecret) {
    pTitle.style.cursor = 'default';
    pTitle.addEventListener('click', () => {
      parentTapCount += 1;
      clearTimeout(parentTapTimer);
      parentTapTimer = setTimeout(() => { parentTapCount = 0; }, 2400);
      if (parentTapCount >= 5) {
        parentTapCount = 0;
        pSecret.classList.toggle('hidden');
        if (typeof sfx !== 'undefined') sfx.pop();
      }
    });
  }

  // Secret extra-time buttons
  bind('timer-add-5', () => grantExtraPlayTime(5));
  bind('timer-add-10', () => grantExtraPlayTime(10));
  bind('timer-reset-10', resetPlayTime10m);
  bind('parent-timer-add-5', () => grantExtraPlayTime(5));
  bind('parent-timer-add-10', () => grantExtraPlayTime(10));
  bind('parent-timer-reset-10', resetPlayTime10m);
  bind('parent-timer-lock-now', () => {
    const pm = document.getElementById('parent-modal');
    if (pm) pm.classList.add('hidden');
    lockPlayNow();
  });

  window.addEventListener('beforeunload', savePlayTimer);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') savePlayTimer();
    else renderPlayTimerUI();
  });
});
