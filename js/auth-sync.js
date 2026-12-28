import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  getDocs,
  onSnapshot
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';

const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDLJDq-hYqUo-voOrNgt-L2QDgeBUo99Lc',
  appId: '1:164035598966:web:4cfd57b1342cb3e5769d57',
  authDomain: 'autonomous-case-v4flp.firebaseapp.com',
  messagingSenderId: '164035598966',
  projectId: 'autonomous-case-v4flp',
  projectNumber: '164035598966',
  storageBucket: 'autonomous-case-v4flp.firebasestorage.app',
  firestoreDatabaseId: 'jejakdino-db'
};

const ADMIN_EMAIL = 'bhre.wij@gmail.com';
const WA_NUMBER = '6285772777344';
const DEVICE_ID_KEY = 'lembah_dino_device_id_v1';
const AUTH_CACHE_KEY = 'lembah_dino_auth_cache_v1';
const DIRTY_SYNC_KEY = 'lembah_dino_dirty_sync_v1';
const DEMO_MAX_PER_GAME = 2;
const ACTIVE_SESSION_TTL_MS = 15 * 60 * 1000;

const app = initializeApp(FIREBASE_CONFIG);
const auth = getAuth(app);
const db = getFirestore(app, FIREBASE_CONFIG.firestoreDatabaseId);

const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write'
};

function handleFirestoreError(error, operationType, path) {
  const u = auth.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u ? u.uid : null,
      email: u ? u.email : null,
      emailVerified: u ? u.emailVerified : null,
      isAnonymous: u ? u.isAnonymous : null,
      tenantId: u ? u.tenantId : null,
      providerInfo: u && u.providerData ? u.providerData.map(p => ({ providerId: p.providerId, email: p.email })) : []
    }
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  return errInfo;
}

function getDeviceId() {
  try {
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id = 'dev_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);
      localStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
  } catch (_) {
    return 'dev_mem_' + Date.now().toString(36);
  }
}

function getDeviceLabel() {
  const ua = navigator.userAgent || '';
  let os = 'Perangkat';
  if (/Android/i.test(ua)) os = 'Android';
  else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iPhone/iPad';
  else if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Mac OS X|Macintosh/i.test(ua)) os = 'Mac';
  else if (/Linux/i.test(ua)) os = 'Linux';
  let br = 'Browser';
  if (/Edg\//i.test(ua)) br = 'Edge';
  else if (/Chrome\//i.test(ua)) br = 'Chrome';
  else if (/Safari\//i.test(ua)) br = 'Safari';
  else if (/Firefox\//i.test(ua)) br = 'Firefox';
  return `${br} · ${os}`;
}

function loadAuthCache() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_CACHE_KEY) || 'null');
  } catch (_) {
    return null;
  }
}

function saveAuthCache(obj) {
  try {
    if (!obj) localStorage.removeItem(AUTH_CACHE_KEY);
    else localStorage.setItem(AUTH_CACHE_KEY, JSON.stringify(obj));
  } catch (_) {}
}

function setDirtySync(flag) {
  try {
    if (flag) localStorage.setItem(DIRTY_SYNC_KEY, '1');
    else localStorage.removeItem(DIRTY_SYNC_KEY);
  } catch (_) {}
}

function isDirtySync() {
  try { return localStorage.getItem(DIRTY_SYNC_KEY) === '1'; } catch (_) { return false; }
}

function sanitizeForFirestore(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function todayDDMMYYYY() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

const MY_DEVICE_ID = getDeviceId();
const MY_DEVICE_LABEL = getDeviceLabel();

const DEMO_COUNTS_KEY = 'lembah_dino_demo_counts_v1';
const DEFAULT_DEMO_COUNTS = { read: 0, math: 0, english: 0, fosil: 0 };

function loadDemoCounts() {
  try {
    const raw = JSON.parse(localStorage.getItem(DEMO_COUNTS_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      return {
        read: Number(raw.read) || 0,
        math: Number(raw.math) || 0,
        english: Number(raw.english) || 0,
        fosil: Number(raw.fosil) || 0
      };
    }
  } catch (_) {}
  return { ...DEFAULT_DEMO_COUNTS };
}

function saveDemoCounts() {
  try { localStorage.setItem(DEMO_COUNTS_KEY, JSON.stringify(demoCounts)); } catch (_) {}
}

let currentUser = null;
let authResolved = false;
let accessStatus = 'checking'; // 'checking' | 'signed_out' | 'unregistered' | 'device_limit' | 'device_conflict' | 'approved' | 'demo'
let demoModeActive = false;
let isSyncingFromCloud = false;
let demoCounts = loadDemoCounts();
let allowUnsub = null;
let syncTimer = null;
let timerSyncTimer = null;
let heartbeatTimer = null;
let adminRowsCache = [];

function normalizeEmail(e) {
  return String(e || '').trim().toLowerCase();
}

function checkIsAdmin() {
  return Boolean(currentUser && currentUser.emailVerified && normalizeEmail(currentUser.email) === ADMIN_EMAIL);
}

function isApproved() {
  return accessStatus === 'approved' && !demoModeActive;
}

function isDemoMode() {
  return demoModeActive || accessStatus !== 'approved';
}

function setHidden(id, hide) {
  const el = document.getElementById(id);
  if (el) el.classList.toggle('hidden', Boolean(hide));
}

function updateStartGateUI() {
  const authBox = document.getElementById('auth-gate-box');
  const authStatus = document.getElementById('auth-gate-status');
  const btnGoogle = document.getElementById('auth-btn-google');
  const btnDemo = document.getElementById('auth-btn-demo');
  const btnBuy = document.getElementById('auth-btn-buy');
  const btnSignOut = document.getElementById('auth-btn-signout');
  const playBtn = document.getElementById('timer-start-play-btn');
  const startTimerBox = document.getElementById('timer-start-remaining-wrap');
  const accountBar = document.getElementById('auth-account-bar');
  const accountEmail = document.getElementById('auth-account-email');
  const adminBtn = document.getElementById('btn-open-admin');
  const adminHeaderBtn = document.getElementById('hdr-admin-pill');
  const demoBanner = document.getElementById('demo-mode-banner');
  const parentEmail = document.getElementById('parent-auth-email');
  const parentSignOut = document.getElementById('parent-auth-signout');
  const parentSignIn = document.getElementById('parent-auth-signin');

  const email = currentUser ? normalizeEmail(currentUser.email) : '';
  const admin = checkIsAdmin();
  const approved = accessStatus === 'approved';

  if (accountEmail) accountEmail.textContent = email ? email : '';
  if (accountBar) accountBar.classList.toggle('hidden', !currentUser);
  if (adminBtn) adminBtn.classList.toggle('hidden', !admin);
  if (adminHeaderBtn) adminHeaderBtn.classList.toggle('hidden', !admin);
  if (demoBanner) demoBanner.classList.toggle('hidden', !demoModeActive);
  if (parentEmail) parentEmail.textContent = currentUser ? email : 'Belum login (Mode Demo)';
  if (parentSignOut) parentSignOut.classList.toggle('hidden', !currentUser);
  if (parentSignIn) parentSignIn.classList.toggle('hidden', Boolean(currentUser));

  if (authBox) {
    authBox.classList.toggle('hidden', approved || demoModeActive);
  }
  if (startTimerBox) {
    startTimerBox.classList.toggle('hidden', !approved);
  }
  if (playBtn) {
    if (approved) {
      playBtn.classList.remove('hidden');
    } else if (demoModeActive) {
      playBtn.classList.remove('hidden');
    } else {
      playBtn.classList.add('hidden');
    }
  }

  if (authStatus) {
    if (accessStatus === 'checking') {
      authStatus.textContent = 'Memeriksa status akun...';
      if (btnGoogle) btnGoogle.classList.add('hidden');
      if (btnDemo) btnDemo.classList.add('hidden');
      if (btnBuy) btnBuy.classList.add('hidden');
      if (btnSignOut) btnSignOut.classList.add('hidden');
    } else if (accessStatus === 'signed_out') {
      authStatus.textContent = 'Login dengan Gmail orang tua yang sudah terdaftar untuk akses penuh & sinkronisasi lintas perangkat (HP, tablet, PC).';
      if (btnGoogle) btnGoogle.classList.remove('hidden');
      if (btnDemo) btnDemo.classList.remove('hidden');
      if (btnBuy) btnBuy.classList.remove('hidden');
      if (btnSignOut) btnSignOut.classList.add('hidden');
    } else if (accessStatus === 'unregistered') {
      authStatus.textContent = `Akun ${email} belum terdaftar untuk akses penuh Rp 49.000. Jika sudah bayar, kirim bukti transfer & email ini ke WhatsApp admin untuk aktivasi.`;
      if (btnGoogle) btnGoogle.classList.add('hidden');
      if (btnDemo) btnDemo.classList.remove('hidden');
      if (btnBuy) btnBuy.classList.remove('hidden');
      if (btnSignOut) btnSignOut.classList.remove('hidden');
    } else if (accessStatus === 'device_limit') {
      authStatus.textContent = `Akun ${email} sudah terdaftar di 3 perangkat (maksimal). Hubungi admin lewat WhatsApp untuk mereset daftar perangkat.`;
      if (btnGoogle) btnGoogle.classList.add('hidden');
      if (btnDemo) btnDemo.classList.add('hidden');
      if (btnBuy) btnBuy.classList.remove('hidden');
      if (btnSignOut) btnSignOut.classList.remove('hidden');
    } else if (accessStatus === 'device_conflict') {
      authStatus.textContent = 'Akun sedang aktif di perangkat lain.';
      if (btnGoogle) btnGoogle.classList.add('hidden');
      if (btnDemo) btnDemo.classList.add('hidden');
      if (btnBuy) btnBuy.classList.add('hidden');
      if (btnSignOut) btnSignOut.classList.remove('hidden');
    }
  }
}

function showDeviceConflictModal(label) {
  const el = document.getElementById('device-conflict-label');
  if (el) el.textContent = label || 'perangkat lain';
  setHidden('device-conflict-modal', false);
  if (typeof sessionActive !== 'undefined' && sessionActive) {
    sessionActive = false;
    if (typeof renderPlayTimerUI === 'function') renderPlayTimerUI();
  }
}

function hideDeviceConflictModal() {
  setHidden('device-conflict-modal', true);
}

function openBuyWhatsApp() {
  const email = currentUser ? normalizeEmail(currentUser.email) : '';
  const msg = email
    ? `Halo admin, saya ingin membeli / mengaktifkan akses penuh Jejak Dino (Rp 49.000). Email Gmail saya: ${email}`
    : 'Halo admin, saya ingin membeli akses penuh Jejak Dino (Rp 49.000).';
  window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
}

function openDemoLimitModal(reasonText) {
  const desc = document.getElementById('demo-limit-desc');
  if (desc && reasonText) desc.textContent = reasonText;
  setHidden('demo-limit-modal', false);
}

function isDemoGameExhausted(gameKey) {
  return (Number(demoCounts[gameKey]) || 0) >= DEMO_MAX_PER_GAME;
}

function showDemoExhausted(gameKey) {
  const labelMap = {
    read: 'Baca & Tulis',
    math: 'Hitung 1–20',
    english: 'English',
    fosil: 'Memori Fosil'
  };
  openDemoLimitModal(`Batas Mode Demo untuk ${labelMap[gameKey] || 'permainan ini'} (${DEMO_MAX_PER_GAME} soal) sudah habis di perangkat ini. Beli akses penuh sekali bayar Rp 49.000 untuk bermain tanpa batas & simpan progress di semua perangkat!`);
}

function checkDemoLimit(gameKey) {
  if (!isDemoMode()) return false;
  demoCounts[gameKey] = (Number(demoCounts[gameKey]) || 0) + 1;
  saveDemoCounts();
  if (demoCounts[gameKey] >= DEMO_MAX_PER_GAME) {
    showDemoExhausted(gameKey);
    return true;
  }
  return false;
}

function applyFreshDefaultState() {
  if (typeof DEFAULT_STATE === 'undefined') return;
  isSyncingFromCloud = true;
  state = JSON.parse(JSON.stringify(DEFAULT_STATE));
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  if (typeof PLAY_LIMIT_MS !== 'undefined' && typeof playTimerState !== 'undefined') {
    playTimerState = { remainingMs: PLAY_LIMIT_MS, cooldownUntil: 0, lastSaved: Date.now() };
    try { localStorage.setItem(PLAY_TIMER_KEY, JSON.stringify(playTimerState)); } catch (_) {}
  }
  isSyncingFromCloud = false;
  refreshAppViews();
}

function applyCloudDoc(data) {
  if (!data) return;
  isSyncingFromCloud = true;
  try {
    if (data.gameState && typeof data.gameState === 'object') {
      const merged = {
        ...JSON.parse(JSON.stringify(DEFAULT_STATE)),
        ...data.gameState,
        scores: { ...JSON.parse(JSON.stringify(DEFAULT_STATE.scores)), ...(data.gameState.scores || {}) },
        stats: { ...DEFAULT_STATE.stats, ...(data.gameState.stats || {}) }
      };
      state = merged;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
    if (data.timerState && typeof data.timerState === 'object' && typeof playTimerState !== 'undefined') {
      playTimerState = {
        remainingMs: typeof data.timerState.remainingMs === 'number' ? data.timerState.remainingMs : PLAY_LIMIT_MS,
        cooldownUntil: Number(data.timerState.cooldownUntil) || 0,
        lastSaved: Number(data.timerState.lastSaved) || Date.now()
      };
      localStorage.setItem(PLAY_TIMER_KEY, JSON.stringify(playTimerState));
    }
  } catch (_) {}
  isSyncingFromCloud = false;
  refreshAppViews();
}

function refreshAppViews() {
  if (typeof updateHeader === 'function') updateHeader();
  if (typeof syncVoiceUI === 'function') syncVoiceUI();
  if (typeof renderLembah === 'function') renderLembah();
  if (typeof renderTamanTab === 'function') renderTamanTab();
  if (typeof renderPlayTimerUI === 'function') renderPlayTimerUI();
}

async function pushToCloudNow() {
  if (!currentUser || !isApproved() || isSyncingFromCloud) return;
  if (!navigator.onLine) {
    setDirtySync(true);
    return;
  }
  const path = `users/${currentUser.uid}`;
  try {
    const payload = {
      uid: currentUser.uid,
      email: normalizeEmail(currentUser.email),
      gameState: sanitizeForFirestore(state),
      timerState: sanitizeForFirestore(typeof playTimerState !== 'undefined' ? playTimerState : { remainingMs: 600000, cooldownUntil: 0, lastSaved: Date.now() }),
      activeDeviceId: MY_DEVICE_ID,
      updatedAt: Date.now()
    };
    await setDoc(doc(db, 'users', currentUser.uid), payload);
    setDirtySync(false);
  } catch (err) {
    setDirtySync(true);
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

function scheduleSync() {
  if (!currentUser || !isApproved() || isSyncingFromCloud) return;
  setDirtySync(true);
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => { pushToCloudNow(); }, 900);
}

function scheduleTimerSync() {
  if (!currentUser || !isApproved() || isSyncingFromCloud) return;
  setDirtySync(true);
  clearTimeout(timerSyncTimer);
  timerSyncTimer = setTimeout(() => { pushToCloudNow(); }, 1500);
}

function startHeartbeat() {
  stopHeartbeat();
  heartbeatTimer = setInterval(async () => {
    if (!currentUser || !isApproved() || !navigator.onLine) return;
    const email = normalizeEmail(currentUser.email);
    try {
      await updateDoc(doc(db, 'allowedUsers', email), {
        activeSessionAt: Date.now(),
        updatedAt: Date.now()
      });
    } catch (_) {}
  }, 60 * 1000);
}

function stopHeartbeat() {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
}

function cleanupAllowListener() {
  if (allowUnsub) {
    try { allowUnsub(); } catch (_) {}
    allowUnsub = null;
  }
  stopHeartbeat();
}

async function loadAndBindUserCloud(user) {
  const path = `users/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', user.uid));
    if (snap.exists()) {
      // Always prefer cloud data when switching devices
      if (isDirtySync() && loadAuthCache()?.uid === user.uid) {
        await pushToCloudNow();
      } else {
        applyCloudDoc(snap.data());
      }
    } else {
      // Fresh start for newly purchased Gmail (demo progress is NEVER carried over)
      applyFreshDefaultState();
      await pushToCloudNow();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

async function claimActiveDevice(email, existingData, forceTakeOver = false) {
  const path = `allowedUsers/${email}`;
  const devices = Array.isArray(existingData.deviceIds) ? existingData.deviceIds.slice() : [];
  if (!devices.includes(MY_DEVICE_ID)) {
    if (devices.length >= 3) {
      accessStatus = 'device_limit';
      updateStartGateUI();
      return false;
    }
    devices.push(MY_DEVICE_ID);
  }

  const otherActive = existingData.activeDeviceId && existingData.activeDeviceId !== MY_DEVICE_ID;
  const recent = existingData.activeSessionAt && (Date.now() - Number(existingData.activeSessionAt)) < ACTIVE_SESSION_TTL_MS;
  if (otherActive && recent && !forceTakeOver) {
    accessStatus = 'device_conflict';
    updateStartGateUI();
    showDeviceConflictModal(existingData.activeDeviceLabel || 'perangkat lain');
    return false;
  }

  try {
    await updateDoc(doc(db, 'allowedUsers', email), {
      deviceIds: devices,
      activeDeviceId: MY_DEVICE_ID,
      activeDeviceLabel: MY_DEVICE_LABEL,
      activeSessionAt: Date.now(),
      updatedAt: Date.now()
    });
    hideDeviceConflictModal();
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
    return false;
  }
}

function attachAllowListener(email) {
  cleanupAllowListener();
  allowUnsub = onSnapshot(
    doc(db, 'allowedUsers', email),
    snap => {
      if (!snap.exists()) {
        if (!checkIsAdmin()) {
          accessStatus = 'unregistered';
          saveAuthCache(null);
          updateStartGateUI();
        }
        return;
      }
      const data = snap.data();
      if (!data.active && !checkIsAdmin()) {
        accessStatus = 'unregistered';
        saveAuthCache(null);
        updateStartGateUI();
        return;
      }
      if (data.activeDeviceId && data.activeDeviceId !== MY_DEVICE_ID && accessStatus === 'approved') {
        const recent = data.activeSessionAt && (Date.now() - Number(data.activeSessionAt)) < ACTIVE_SESSION_TTL_MS;
        if (recent) {
          accessStatus = 'device_conflict';
          updateStartGateUI();
          showDeviceConflictModal(data.activeDeviceLabel || 'perangkat lain');
        }
      }
    },
    err => handleFirestoreError(err, OperationType.GET, `allowedUsers/${email}`)
  );
}

async function verifyAndActivateUser(user) {
  cleanupAllowListener();
  currentUser = user;
  demoModeActive = false;

  if (!user) {
    accessStatus = 'signed_out';
    saveAuthCache(null);
    updateStartGateUI();
    return;
  }

  const email = normalizeEmail(user.email);
  const admin = checkIsAdmin();

  if (!navigator.onLine) {
    const cache = loadAuthCache();
    if (cache && cache.uid === user.uid && cache.approved) {
      accessStatus = 'approved';
      updateStartGateUI();
      if (typeof renderPlayTimerUI === 'function') renderPlayTimerUI();
      return;
    }
    accessStatus = 'signed_out';
    updateStartGateUI();
    if (typeof showToast === 'function') showToast('Perlu koneksi internet untuk login pertama kali.');
    return;
  }

  accessStatus = 'checking';
  updateStartGateUI();

  try {
    const allowRef = doc(db, 'allowedUsers', email);
    const snap = await getDoc(allowRef);
    let data = snap.exists() ? snap.data() : null;

    if (!data && admin) {
      // Auto-bootstrap admin entry
      data = {
        email,
        active: true,
        name: 'Admin Jejak Dino',
        whatsapp: '085772777344',
        paidDate: todayDDMMYYYY(),
        note: 'Akun admin',
        deviceIds: [MY_DEVICE_ID],
        activeDeviceId: MY_DEVICE_ID,
        activeDeviceLabel: MY_DEVICE_LABEL,
        activeSessionAt: Date.now(),
        updatedAt: Date.now()
      };
      await setDoc(allowRef, data);
    }

    if (!data || (!data.active && !admin)) {
      accessStatus = 'unregistered';
      saveAuthCache(null);
      updateStartGateUI();
      return;
    }

    const claimed = await claimActiveDevice(email, data, false);
    if (!claimed) return;

    accessStatus = 'approved';
    saveAuthCache({ uid: user.uid, email, approved: true, cachedAt: Date.now() });
    await loadAndBindUserCloud(user);
    attachAllowListener(email);
    startHeartbeat();
    updateStartGateUI();
    if (typeof renderPlayTimerUI === 'function') renderPlayTimerUI();
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `allowedUsers/${email}`);
    accessStatus = 'unregistered';
    updateStartGateUI();
  }
}

async function takeOverDevice() {
  if (!currentUser) return;
  const email = normalizeEmail(currentUser.email);
  try {
    const snap = await getDoc(doc(db, 'allowedUsers', email));
    if (!snap.exists()) return;
    const claimed = await claimActiveDevice(email, snap.data(), true);
    if (claimed) {
      accessStatus = 'approved';
      saveAuthCache({ uid: currentUser.uid, email, approved: true, cachedAt: Date.now() });
      await loadAndBindUserCloud(currentUser);
      attachAllowListener(email);
      startHeartbeat();
      updateStartGateUI();
      if (typeof renderPlayTimerUI === 'function') renderPlayTimerUI();
      if (typeof showToast === 'function') showToast('Sesi dipindahkan ke perangkat ini!');
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `allowedUsers/${email}`);
  }
}

async function signInGoogle() {
  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
    window.location.replace(standaloneUrl.toString());
    return;
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    await signInWithPopup(auth, provider);
  } catch (err) {
    const code = err && err.code ? err.code : '';
    if (['auth/popup-blocked', 'auth/unauthorized-domain', 'auth/cancelled-popup-request'].includes(code)) {
      const linkWrap = document.getElementById('auth-fallback-link');
      if (linkWrap) {
        linkWrap.href = standaloneUrl.toString();
        linkWrap.classList.remove('hidden');
      }
      if (typeof showToast === 'function') showToast('Popup login diblokir atau domain belum diizinkan.');
    } else if (code !== 'auth/popup-closed-by-user') {
      if (typeof showToast === 'function') showToast(`Gagal login Google: ${code || err.message}`);
    }
  }
}

async function signOutUser() {
  cleanupAllowListener();
  saveAuthCache(null);
  setDirtySync(false);
  demoModeActive = false;
  try { await signOut(auth); } catch (_) {}
  accessStatus = 'signed_out';
  currentUser = null;
  hideDeviceConflictModal();
  if (typeof sessionActive !== 'undefined') sessionActive = false;
  updateStartGateUI();
  if (typeof renderPlayTimerUI === 'function') renderPlayTimerUI();
}

function enterDemoMode() {
  demoModeActive = true;
  demoCounts = loadDemoCounts();
  // Enforce Padang Pakis only for demo
  if (typeof state !== 'undefined') {
    state.activeHabitat = 'fern';
    state.ownedHabitats = ['fern'];
    state.unlockAll = false;
  }
  updateStartGateUI();
  if (typeof startPlaySession === 'function') {
    const startModal = document.getElementById('timer-start-modal');
    if (startModal) startModal.classList.add('hidden');
    if (typeof sessionActive !== 'undefined') sessionActive = true;
  }
  if (typeof renderLembah === 'function') renderLembah();
  if (typeof renderTamanTab === 'function') renderTamanTab();
  const allExhausted = ['read', 'math', 'english', 'fosil'].every(k => isDemoGameExhausted(k));
  if (allExhausted) {
    openDemoLimitModal('Semua kuota Mode Demo (2 soal per game) sudah habis di perangkat ini. Beli akses penuh sekali bayar Rp 49.000 untuk bermain tanpa batas & simpan progress di semua perangkat!');
  } else if (typeof showToast === 'function') {
    showToast('Mode Demo aktif: Padang Pakis & maks 2 soal per game.');
  }
}

// =========================================================================
// SECRET ADMIN PANEL (ONLY FOR bhre.wij@gmail.com)
// =========================================================================
function renderAdminList(filterText = '') {
  const listEl = document.getElementById('admin-users-list');
  const countEl = document.getElementById('admin-users-count');
  if (!listEl) return;
  const q = String(filterText || '').trim().toLowerCase();
  const rows = adminRowsCache
    .filter(r => !q || (r.email || '').includes(q) || (r.name || '').toLowerCase().includes(q) || (r.whatsapp || '').includes(q))
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

  if (countEl) countEl.textContent = `${rows.length} / ${adminRowsCache.length} akun`;
  if (!rows.length) {
    listEl.innerHTML = '<div class="text-xs muted text-center py-3">Belum ada akun yang cocok.</div>';
    return;
  }

  listEl.innerHTML = '';
  rows.forEach(r => {
    const devCount = Array.isArray(r.deviceIds) ? r.deviceIds.length : 0;
    const card = document.createElement('div');
    card.className = 'border rounded-xl p-2.5 space-y-1.5';
    card.style.background = r.active ? 'var(--surface)' : 'rgba(201,116,94,0.08)';
    card.innerHTML = `
      <div class="flex items-start justify-between gap-2">
        <div style="min-width:0">
          <div class="text-xs font-semibold" style="word-break:break-all">${r.email}</div>
          <div class="text-[11px] muted">${r.name || '-'} · WA: ${r.whatsapp || '-'} · Bayar: ${r.paidDate || '-'}</div>
          ${r.note ? `<div class="text-[11px] muted">${r.note}</div>` : ''}
          <div class="text-[11px] font-semibold" style="color:${r.active ? '#4E7356' : '#9E4E3A'}">${r.active ? 'Aktif' : 'Nonaktif'} · Perangkat: ${devCount}/3</div>
        </div>
      </div>
      <div class="flex flex-wrap gap-1.5">
        <button type="button" data-act="toggle" class="border rounded-xl px-2.5 py-1 text-[11px] font-semibold bg-[var(--card)]">${r.active ? 'Nonaktifkan' : 'Aktifkan'}</button>
        <button type="button" data-act="resetdev" class="border rounded-xl px-2.5 py-1 text-[11px] font-semibold bg-[var(--card)]">Reset Perangkat</button>
        ${r.email !== ADMIN_EMAIL ? '<button type="button" data-act="delete" class="border rounded-xl px-2.5 py-1 text-[11px] font-semibold" style="color:#9E4E3A;background:rgba(201,116,94,0.12)">Hapus</button>' : ''}
      </div>
    `;
    card.querySelector('[data-act="toggle"]').addEventListener('click', () => adminToggleUser(r));
    card.querySelector('[data-act="resetdev"]').addEventListener('click', () => adminResetDevices(r.email));
    const delBtn = card.querySelector('[data-act="delete"]');
    if (delBtn) delBtn.addEventListener('click', () => adminDeleteUser(r.email));
    listEl.appendChild(card);
  });
}

async function loadAdminUsers() {
  if (!checkIsAdmin()) return;
  const listEl = document.getElementById('admin-users-list');
  if (listEl) listEl.innerHTML = '<div class="text-xs muted text-center py-3">Memuat daftar pembeli...</div>';
  try {
    const snap = await getDocs(collection(db, 'allowedUsers'));
    adminRowsCache = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    const searchEl = document.getElementById('admin-search-input');
    renderAdminList(searchEl ? searchEl.value : '');
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'allowedUsers');
    if (listEl) listEl.innerHTML = '<div class="text-xs" style="color:#9E4E3A">Gagal memuat daftar. Pastikan kamu login sebagai admin.</div>';
  }
}

async function adminAddOrUpdateUser(e) {
  if (e) e.preventDefault();
  if (!checkIsAdmin()) return;
  const emailEl = document.getElementById('admin-add-email');
  const nameEl = document.getElementById('admin-add-name');
  const waEl = document.getElementById('admin-add-wa');
  const dateEl = document.getElementById('admin-add-date');
  const noteEl = document.getElementById('admin-add-note');
  const email = normalizeEmail(emailEl ? emailEl.value : '');
  if (!email || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
    if (typeof showToast === 'function') showToast('Format email Gmail tidak valid.');
    return;
  }
  const existing = adminRowsCache.find(r => r.email === email);
  const payload = {
    email,
    active: true,
    name: String((nameEl && nameEl.value) || '').trim().slice(0, 100),
    whatsapp: String((waEl && waEl.value) || '').trim().slice(0, 30),
    paidDate: String((dateEl && dateEl.value) || todayDDMMYYYY()).trim().slice(0, 20),
    note: String((noteEl && noteEl.value) || '').trim().slice(0, 300),
    deviceIds: existing && Array.isArray(existing.deviceIds) ? existing.deviceIds.slice(0, 3) : [],
    activeDeviceId: existing ? (existing.activeDeviceId || '') : '',
    activeDeviceLabel: existing ? (existing.activeDeviceLabel || '') : '',
    activeSessionAt: existing ? (Number(existing.activeSessionAt) || 0) : 0,
    updatedAt: Date.now()
  };
  try {
    await setDoc(doc(db, 'allowedUsers', email), payload);
    if (emailEl) emailEl.value = '';
    if (nameEl) nameEl.value = '';
    if (waEl) waEl.value = '';
    if (noteEl) noteEl.value = '';
    if (dateEl) dateEl.value = todayDDMMYYYY();
    if (typeof showToast === 'function') showToast(`Akun ${email} diaktifkan!`);
    await loadAdminUsers();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `allowedUsers/${email}`);
    if (typeof showToast === 'function') showToast('Gagal menyimpan akun pembeli.');
  }
}

async function adminToggleUser(row) {
  if (!checkIsAdmin()) return;
  try {
    await updateDoc(doc(db, 'allowedUsers', row.email), {
      active: !row.active,
      updatedAt: Date.now()
    });
    if (typeof showToast === 'function') showToast(`${row.email} ${!row.active ? 'diaktifkan' : 'dinonaktifkan'}.`);
    await loadAdminUsers();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `allowedUsers/${row.email}`);
  }
}

async function adminResetDevices(email) {
  if (!checkIsAdmin()) return;
  try {
    await updateDoc(doc(db, 'allowedUsers', email), {
      deviceIds: [],
      activeDeviceId: '',
      activeDeviceLabel: '',
      activeSessionAt: 0,
      updatedAt: Date.now()
    });
    if (typeof showToast === 'function') showToast(`Daftar perangkat ${email} direset (0/3).`);
    await loadAdminUsers();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `allowedUsers/${email}`);
  }
}

async function adminDeleteUser(email) {
  if (!checkIsAdmin() || email === ADMIN_EMAIL) return;
  if (!window.confirm(`Hapus ${email} dari daftar pembeli?`)) return;
  try {
    await deleteDoc(doc(db, 'allowedUsers', email));
    if (typeof showToast === 'function') showToast(`${email} dihapus dari allowlist.`);
    await loadAdminUsers();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `allowedUsers/${email}`);
  }
}

function openAdminModal() {
  if (!checkIsAdmin()) return;
  const dateEl = document.getElementById('admin-add-date');
  if (dateEl && !dateEl.value) dateEl.value = todayDDMMYYYY();
  const pm = document.getElementById('parent-modal');
  if (pm) pm.classList.add('hidden');
  setHidden('admin-panel-modal', false);
  loadAdminUsers();
}

// Expose global API for classic scripts
window.AuthSync = {
  isReady: () => authResolved,
  isDemoMode,
  isApproved,
  isAdmin: checkIsAdmin,
  checkDemoLimit,
  isDemoGameExhausted,
  showDemoExhausted,
  openDemoLimitModal,
  openBuyWhatsApp,
  scheduleSync,
  scheduleTimerSync,
  signInGoogle,
  signOutUser,
  enterDemoMode,
  takeOverDevice,
  openAdminModal,
  getEmail: () => (currentUser ? normalizeEmail(currentUser.email) : '')
};

// Bind DOM events
function bindAuthUI() {
  const on = (id, ev, fn) => { const el = document.getElementById(id); if (el) el.addEventListener(ev, fn); };
  on('auth-btn-google', 'click', signInGoogle);
  on('auth-btn-demo', 'click', enterDemoMode);
  on('auth-btn-buy', 'click', openBuyWhatsApp);
  on('auth-btn-signout', 'click', signOutUser);
  on('auth-account-signout', 'click', signOutUser);
  on('parent-auth-signout', 'click', signOutUser);
  on('parent-auth-signin', 'click', signInGoogle);
  on('demo-banner-login', 'click', () => {
    demoModeActive = false;
    updateStartGateUI();
    if (typeof renderPlayTimerUI === 'function') renderPlayTimerUI();
    const sm = document.getElementById('timer-start-modal');
    if (sm) sm.classList.remove('hidden');
  });
  on('demo-banner-buy', 'click', openBuyWhatsApp);
  on('demo-limit-buy', 'click', openBuyWhatsApp);
  on('demo-limit-login', 'click', () => {
    setHidden('demo-limit-modal', true);
    demoModeActive = false;
    updateStartGateUI();
    const sm = document.getElementById('timer-start-modal');
    if (sm) sm.classList.remove('hidden');
    signInGoogle();
  });
  on('demo-limit-close', 'click', () => setHidden('demo-limit-modal', true));
  on('device-takeover-btn', 'click', takeOverDevice);
  on('device-conflict-signout', 'click', signOutUser);
  on('btn-open-admin', 'click', openAdminModal);
  on('hdr-admin-pill', 'click', openAdminModal);
  on('admin-close', 'click', () => setHidden('admin-panel-modal', true));
  on('admin-add-form', 'submit', adminAddOrUpdateUser);
  on('admin-search-input', 'input', e => renderAdminList(e.target.value));
  on('admin-refresh-btn', 'click', loadAdminUsers);

  window.addEventListener('online', () => {
    if (currentUser && isApproved() && isDirtySync()) pushToCloudNow();
    if (currentUser && !isApproved()) verifyAndActivateUser(currentUser);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bindAuthUI);
} else {
  bindAuthUI();
}

onAuthStateChanged(auth, user => {
  authResolved = true;
  verifyAndActivateUser(user);
});
