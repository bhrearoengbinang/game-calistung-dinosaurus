const CACHE_NAME = 'lembah-dino-pwa-v61';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './fonts/fredoka-latin.woff2',
  './js/core.js',
  './js/lembah.js',
  './js/baca.js',
  './js/hitung.js',
  './js/english.js',
  './js/fosil.js',
  './js/main.js',
  './js/taman.js',
  './js/timer.js',
  './js/init.js',
  './js/auth-sync.js',
  './assets/hab_fern.jpg',
  './assets/hab_swamp.jpg',
  './assets/hab_canyon.jpg',
  './assets/hab_volcano.jpg',
  './assets/hab_beach.jpg',
  './assets/hab_ice.jpg',
  './assets/hab_amber.jpg',
  './assets/hab_sky.jpg',
  './audio/fx/tetaskan_telur.mp3',
  './audio/fx/waktu_habis.mp3',
  './audio/fx/habitat_baru.mp3',
  './audio/fx/hebat.mp3',
  './audio/fx/keren_puzzle.mp3',
  './audio/fx/salah_pola.mp3',
  './audio/fx/salah_puzzle.mp3',
  './audio/fx/salah_timbang.mp3',
  './audio/fx/tanya_banyak.mp3',
  './audio/fx/tanya_sedikit.mp3',
  './audio/fx/tanya_besar.mp3',
  './audio/fx/tanya_kecil.mp3',
  './audio/op/kali.mp3',
  './audio/op/bagi.mp3',
  './audio/op/puluh.mp3',
  './audio/sfx/pop.mp3',
  './audio/sfx/softNo.mp3',
  './audio/sfx/coin.mp3',
  './audio/sfx/success.mp3',
  './audio/sfx/hatch.mp3',
  './audio/fx/koin_kurang.mp3',
  './audio/hatch/bronto.mp3',
  './audio/hatch/trex.mp3',
  './audio/hatch/stego.mp3',
  './audio/hatch/tricera.mp3',
  './audio/hatch/ptero.mp3',
  './audio/hatch/ankylo.mp3',
  './audio/hatch/spino.mp3',
  './audio/hatch/diplo.mp3',
  './audio/secret/dodo.mp3',
  './audio/secret/sarco.mp3',
  './audio/secret/saber.mp3',
  './audio/secret/dimetro.mp3',
  './audio/secret/archelon.mp3',
  './audio/secret/mammoth.mp3',
  './audio/secret/glypto.mp3',
  './audio/secret/argentavis.mp3',
  './assets/fossil_trex_gold.png',
  './assets/fossil_tricera_set.png',
  './assets/fossil_stego_set.png',
  './assets/fossil_ptero_set.png',
  './assets/fossil_bronto_set.png',
  './assets/secret_dodo.png',
  './assets/secret_sarco.png',
  './assets/secret_saber.png',
  './assets/secret_dimetro.png',
  './assets/secret_archelon.png',
  './assets/secret_mammoth.png',
  './assets/secret_glypto.png',
  './assets/secret_argentavis.png',
  './assets/coin.png',
  './assets/ui_lembah.png',
  './assets/ui_baca.png',
  './assets/ui_hitung.png',
  './assets/ui_english.png',
  './assets/ui_fosil.png',
  './assets/ui_taman.png',
  './assets/ui_profile.png',
  './assets/ui_star.png',
  './assets/ui_voice.png',
  './assets/ui_parent.png',
  './assets/ui_lock.png',
  './audio/fx/kurang_tepat.mp3',
  './audio/fx/benar.mp3',
  './audio/fx/fosil.mp3',
  './audio/op/tambah.mp3',
  './audio/op/kurang.mp3',
  './audio/op/samadengan.mp3'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const isCode = e.request.mode === 'navigate' || /\.(html|js|css)(\?|$)/.test(e.request.url);
  if (isCode) {
    e.respondWith(
      fetch(e.request).then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const cp = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(e.request, cp));
        }
        return res;
      }).catch(() => caches.match(e.request))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const cp = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(e.request, cp));
      }
      return res;
    }))
  );
});
