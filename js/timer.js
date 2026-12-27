'use strict';
// =========================================================================
// PLAY TIMER: 10 MENIT BERMAIN SETIAP 3 JAM + OPSI TERSEMBUNYI ORANG TUA
// =========================================================================
const PLAY_TIMER_KEY = 'lembah_dino_play_timer_v1';
const PLAY_LIMIT_MS = 10 * 60 * 1000;        // 10 menit
const PLAY_COOLDOWN_MS = 3 * 60 * 60 * 1000; // 3 jam

let playTimerState = loadPlayTimer();
let playTimerInterval = null;
let lockTapCount = 0;
let lockTapTimer = null;
let parentTapCount = 0;
let parentTapTimer = null;

function loadPlayTimer() {
  try {
    const raw = JSON.parse(localStorage.getItem(PLAY_TIMER_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      return {
        remainingMs: typeof raw.remainingMs === 'number' ? raw.remainingMs : PLAY_LIMIT_MS,
        cooldownUntil: Number(raw.cooldownUntil) || 0,
        lastSaved: Number(raw.lastSaved) || Date.now()
      };
    }
  } catch (_) {}
  return { remainingMs: PLAY_LIMIT_MS, cooldownUntil: 0, lastSaved: Date.now() };
}

function savePlayTimer() {
  playTimerState.lastSaved = Date.now();
  try { localStorage.setItem(PLAY_TIMER_KEY, JSON.stringify(playTimerState)); } catch (_) {}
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

function grantExtraPlayTime(minutes) {
  playTimerState.cooldownUntil = 0;
  playTimerState.remainingMs = Math.max(0, playTimerState.remainingMs) + minutes * 60 * 1000;
  savePlayTimer();
  renderPlayTimerUI();
  const ov = document.getElementById('timer-parent-secret');
  if (ov) ov.classList.add('hidden');
  if (typeof showToast === 'function') showToast(`Tambahan waktu +${minutes} menit aktif.`);
  if (typeof sfx !== 'undefined') sfx.success();
}

function resetPlayTime10m() {
  playTimerState.cooldownUntil = 0;
  playTimerState.remainingMs = PLAY_LIMIT_MS;
  savePlayTimer();
  renderPlayTimerUI();
  const ov = document.getElementById('timer-parent-secret');
  if (ov) ov.classList.add('hidden');
  if (typeof showToast === 'function') showToast('Waktu bermain direset ke 10 menit.');
  if (typeof sfx !== 'undefined') sfx.success();
}

function lockPlayNow() {
  playTimerState.remainingMs = 0;
  playTimerState.cooldownUntil = Date.now() + PLAY_COOLDOWN_MS;
  savePlayTimer();
  if (typeof stopActiveAudio === 'function') stopActiveAudio();
  if (typeof stopBacaMic === 'function') stopBacaMic();
  renderPlayTimerUI();
}

function renderPlayTimerUI() {
  const pill = document.getElementById('hdr-timer-pill');
  const txt = document.getElementById('hdr-timer-text');
  const modal = document.getElementById('timer-lock-modal');
  const cdEl = document.getElementById('timer-cooldown-text');
  const artEl = document.getElementById('timer-lock-art');
  const locked = isPlayLocked();

  if (txt) {
    txt.textContent = locked ? '00:00' : fmtMMSS(playTimerState.remainingMs);
  }
  if (pill) {
    const low = !locked && playTimerState.remainingMs <= 60 * 1000;
    pill.style.background = (locked || low) ? 'rgba(201,116,94,0.18)' : 'var(--surface)';
    pill.style.borderColor = (locked || low) ? 'rgba(158,78,58,0.38)' : 'var(--line)';
    pill.style.color = (locked || low) ? '#8B3E2B' : 'var(--ink)';
  }
  if (modal) {
    modal.classList.toggle('hidden', !locked);
  }
  if (locked) {
    if (cdEl) cdEl.textContent = fmtHHMMSS(playTimerState.cooldownUntil - Date.now());
    if (artEl && !artEl.innerHTML && typeof dinoSVG === 'function') {
      artEl.innerHTML = dinoSVG(state.activeDino || 'bronto', 104, state.activeAcc || 'none');
    }
  }
}

function tickPlayTimer() {
  const now = Date.now();
  // Cooldown active? Check if 3 hours have passed
  if (playTimerState.cooldownUntil > 0) {
    if (now >= playTimerState.cooldownUntil) {
      playTimerState.cooldownUntil = 0;
      playTimerState.remainingMs = PLAY_LIMIT_MS;
      savePlayTimer();
    }
    renderPlayTimerUI();
    return;
  }

  // Only deduct active screen time while page is visible
  if (document.visibilityState === 'visible') {
    playTimerState.remainingMs = Math.max(0, playTimerState.remainingMs - 1000);
    if (playTimerState.remainingMs <= 0) {
      playTimerState.cooldownUntil = now + PLAY_COOLDOWN_MS;
      if (typeof stopActiveAudio === 'function') stopActiveAudio();
      if (typeof stopBacaMic === 'function') stopBacaMic();
    }
    // Persist every 5 seconds or immediately when locked
    if (playTimerState.cooldownUntil > 0 || (now - playTimerState.lastSaved) >= 5000) {
      savePlayTimer();
    }
  }
  renderPlayTimerUI();
}

document.addEventListener('DOMContentLoaded', () => {
  // Check cooldown expiry immediately on load
  if (playTimerState.cooldownUntil > 0 && Date.now() >= playTimerState.cooldownUntil) {
    playTimerState.cooldownUntil = 0;
    playTimerState.remainingMs = PLAY_LIMIT_MS;
    savePlayTimer();
  }
  renderPlayTimerUI();

  if (playTimerInterval) clearInterval(playTimerInterval);
  playTimerInterval = setInterval(tickPlayTimer, 1000);

  // Hidden parent unlock on Lock Screen: tap dino illustration 5x quickly
  const lockArt = document.getElementById('timer-lock-art');
  const secretBox = document.getElementById('timer-parent-secret');
  if (lockArt && secretBox) {
    lockArt.style.cursor = 'pointer';
    lockArt.addEventListener('click', () => {
      lockTapCount += 1;
      clearTimeout(lockTapTimer);
      lockTapTimer = setTimeout(() => { lockTapCount = 0; }, 2400);
      if (lockTapCount >= 5) {
        lockTapCount = 0;
        secretBox.classList.remove('hidden');
        if (typeof sfx !== 'undefined') sfx.pop();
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

  // Bind secret extra-time buttons
  const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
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
