'use strict';
// =========================================================================
// TAB 1: LEMBAH (8 HABITAT SCENE CARDS, MENU UTAMA BESAR, PROGRES)
// =========================================================================
function renderLembah() {
  const hero = document.getElementById('lembah-dino-hero');
  const d = DINOS.find(x => x.id === state.activeDino) || DINOS[0];
  const h = HABITATS.find(x => x.id === state.activeHabitat) || HABITATS[0];
  if (hero) hero.innerHTML = dinoSVG(d.id, 56, state.activeAcc);
  const nameEl = document.getElementById('lembah-hero-title');
  if (nameEl) nameEl.textContent = state.childName ? `Lembah ${state.childName}` : 'Lembah Dino';
  const subEl = document.getElementById('lembah-hero-sub');
  if (subEl) subEl.textContent = `${d.name} aktif di ${h.name} · ${state.ownedDinos.length}/${DINOS.length} dino dimiliki`;

  const habTitleEl = document.getElementById('habitat-active-title');
  if (habTitleEl) habTitleEl.textContent = h.name;
  const jelajahBtn = document.getElementById('btn-jelajahi-habitat');
  if (jelajahBtn) {
    jelajahBtn.textContent = `Jelajahi ${h.name} →`;
    jelajahBtn.onclick = () => { sfx.pop(); switchTab('hitung'); };
  }
  const grid = document.getElementById('lembah-habitats-grid');
  if (!grid) return;
  grid.innerHTML = '';
  HABITATS.forEach(hab => {
    const owned = state.unlockAll || hab.cost === 0 || state.ownedHabitats.includes(hab.id);
    const active = state.activeHabitat === hab.id;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `habitat-card${active ? ' is-active' : ''}${owned ? '' : ' is-locked'}`;
    card.innerHTML = `
      <div class="habitat-art">${habitatSceneSVG(hab.id)}</div>
      <div class="habitat-meta" style="gap:6px;align-items:center">
        <span class="habitat-name">${hab.name}</span>
        ${owned
          ? (active
            ? `<span class="habitat-state" style="background:#3F6248;color:#FFFFFF;padding:4px 10px;border-radius:999px;font-weight:700;font-size:12px;line-height:1;box-shadow:0 2px 6px rgba(63,98,72,0.28);flex-shrink:0" title="Jelajahi Habitat">→</span>`
            : `<span class="habitat-state">Pilih</span>`)
          : `<span class="habitat-state">${lockSVG(12)} ${hab.cost} ${coinSVG(12)}</span>`}
      </div>
    `;
    card.addEventListener('click', () => {
      if (hab.id !== 'fern' && window.AuthSync && window.AuthSync.isDemoMode()) {
        window.AuthSync.openDemoLimitModal('Mode Demo hanya membuka habitat Padang Pakis. Beli akses penuh Rp 49.000 untuk membuka semua 8 habitat!');
        return;
      }
      if (!owned) {
        if (state.coins >= hab.cost) {
          state.coins -= hab.cost;
          state.ownedHabitats.push(hab.id);
          state.activeHabitat = hab.id;
          sfx.hatch(); saveState(); renderLembah();
          showToast(`Habitat ${hab.name} terbuka (${hab.cost} Koin)`);
          speak('Selamat! Ayo eksplorasi habitat baru!', { mp3: './audio/fx/habitat_baru.mp3' });
        } else {
          notifyLowCoins();
        }
        return;
      }
      if (active) {
        sfx.pop();
        switchTab('hitung');
        return;
      }
      state.activeHabitat = hab.id; sfx.pop(); saveState(); renderLembah();
      showToast(`Habitat ${hab.name} dipilih! Ketuk "Aktif · Jelajahi" untuk mulai berhitung.`);
    });
    grid.appendChild(card);
  });

  const reportWrap = document.getElementById('lembah-score-report');
  if (reportWrap && typeof getScoreSummary === 'function') {
    const sum = getScoreSummary();
    const overallText = sum.overall === null ? '—' : `${sum.overall}`;
    const pillClass = sum.overall === null ? 'score-pill-muted' : (sum.isComplete ? 'score-pill-ok' : 'score-pill-warn');
    const pillText = sum.overall === null ? 'Belum mulai' : (sum.isComplete ? sum.grade : 'Belum lengkap');
    const bigColor = sum.overall === null ? 'var(--muted)' : (sum.isComplete ? 'var(--accent)' : '#8C6214');
    reportWrap.innerHTML = `
      <div class="score-report">
        <div class="score-header">
          <div class="score-header-left">
            <div class="score-big-wrap">
              <div class="score-big tabular-nums" style="color:${bigColor}">${overallText}</div>
              <div class="score-big-sub">dari 100</div>
            </div>
            <div class="score-title-col">
              <div class="score-title-row">
                <span class="score-title">Nilai Keseluruhan</span>
                <span class="score-status-pill ${pillClass}">${pillText}</span>
              </div>
              <div class="text-xs muted">${sum.sumTotal ? (sum.isComplete ? 'Semua bidang sudah memenuhi batas soal minimal.' : `Selesaikan ${sum.totalAreas - sum.completeAreas} bidang lagi (min. ${sum.minSample} soal/bidang).`) : 'Mulai bermain di 4 bidang untuk melihat rapor anak.'}</div>
            </div>
          </div>
          <div class="score-kpis">
            <div class="score-kpi">
              <span class="score-kpi-label">Bidang Lengkap</span>
              <span class="score-kpi-val tabular-nums">${sum.completeAreas} / ${sum.totalAreas}</span>
            </div>
            <div class="score-kpi">
              <span class="score-kpi-label">Akurasi Dicoba</span>
              <span class="score-kpi-val tabular-nums">${sum.accuracyPct === null ? '—' : `${sum.accuracyPct}%`} <span class="muted" style="font-weight:400;font-size:0.75rem">(${sum.sumOk}/${sum.sumTotal})</span></span>
            </div>
          </div>
        </div>
        <div class="score-grid">
          ${sum.rows.map(r => {
            const done = r.total >= sum.minSample;
            const started = r.total > 0;
            const badgeCls = done ? 'score-pill-ok' : (started ? 'score-pill-warn' : 'score-pill-muted');
            const badgeTxt = done ? 'Lengkap' : (started ? `${r.total}/${sum.minSample}` : 'Belum');
            return `
            <div class="score-card">
              <div class="score-card-top">
                <span class="score-card-name">${r.label}</span>
                <span class="score-status-pill ${badgeCls}">${badgeTxt}</span>
              </div>
              <div class="score-card-num-row">
                <span class="score-card-num tabular-nums" style="color:${done ? 'var(--ink)' : 'var(--muted)'}">${r.pct === null ? '—' : r.pct}</span>
                <span class="score-card-frac tabular-nums">${r.total ? `${r.ok}/${r.total} benar` : '0 soal'}</span>
              </div>
              <div class="score-track"><div class="score-fill" style="width:${r.pct || 0}%;background:${done ? r.color : '#C7C1B5'}"></div></div>
            </div>`;
          }).join('')}
        </div>
        <p class="score-note">Cara hitung: rata-rata 4 bidang (bobot 25% tiap bidang, min. ${sum.minSample} soal/bidang). Bidang yang belum dicoba bernilai 0 pada skor akhir.</p>
      </div>`;
  }
}

function renderLencanaTab() {
  const grid = document.getElementById('dino-achievements-grid');
  const prog = document.getElementById('dino-badge-progress');
  if (!grid || typeof DINO_ACHIEVEMENTS === 'undefined') return;
  const unlocked = Array.isArray(state.unlockedBadges) ? state.unlockedBadges : [];
  if (prog) prog.textContent = `${unlocked.length} / ${DINO_ACHIEVEMENTS.length}`;
  grid.innerHTML = '';
  DINO_ACHIEVEMENTS.forEach(a => {
    const done = unlocked.includes(a.id);
    const card = document.createElement('div');
    card.className = `dino-badge-card ${done ? 'is-done' : 'is-locked'}`;
    card.innerHTML = `
      <img src="${done ? a.icon : './assets/ui_lock.png'}" alt="" width="40" height="40" style="width:40px;height:40px;object-fit:contain" draggable="false" />
      <div class="text-xs font-semibold" style="line-height:1.2">${a.title}</div>
      <div class="text-[11px] muted" style="line-height:1.3">${a.desc}</div>
      <span class="text-[10px] font-semibold px-2 py-0.5 rounded-xl border" style="background:${done ? 'rgba(91,140,104,0.18)' : 'var(--surface-2)'};border-color:${done ? '#5B8C68' : 'var(--line)'}">${done ? 'Tercapai ✓' : '+5 Koin'}</span>
    `;
    grid.appendChild(card);
  });
}

function renderAlbumTab() {
  const grid = document.getElementById('dino-album-grid');
  const prog = document.getElementById('dino-album-progress');
  if (!grid) return;
  const secrets = (typeof SECRET_ANIMALS !== 'undefined' && Array.isArray(SECRET_ANIMALS)) ? SECRET_ANIMALS : [];
  const fossilSets = (typeof FOSSIL_SETS !== 'undefined' && Array.isArray(FOSSIL_SETS)) ? FOSSIL_SETS : [];
  const ownedSecrets = Array.isArray(state.ownedSecrets) ? state.ownedSecrets : [];
  const assembled = Array.isArray(state.assembledSets) ? state.assembledSets : [];
  const total = secrets.length + fossilSets.length;
  const got = ownedSecrets.length + assembled.length;
  if (prog) prog.textContent = `${got} / ${total}`;
  grid.innerHTML = '';

  secrets.forEach(sec => {
    const has = state.unlockAll || ownedSecrets.includes(sec.id);
    const card = document.createElement('div');
    card.className = `dino-badge-card ${has ? 'is-done' : 'is-locked'}`;
    card.innerHTML = `
      <img src="${has ? `./assets/secret_${sec.id}.png` : './assets/ui_lock.png'}" alt="" width="44" height="44" style="width:44px;height:44px;object-fit:contain" draggable="false" />
      <div class="text-xs font-semibold" style="line-height:1.2">${has ? sec.name : 'Satwa Rahasia'}</div>
      <div class="text-[10px] muted">${has ? 'Ditemukan ✓' : 'Jelajahi Habitat'}</div>
    `;
    grid.appendChild(card);
  });

  fossilSets.forEach(fs => {
    const has = state.unlockAll || assembled.includes(fs.id);
    const imgSrc = (fs.id === 'trex_gold' || fs.id === 'trex') ? './assets/fossil_trex_gold.png' : (fs.img || './assets/fossil_trex_gold.png');
    const card = document.createElement('div');
    card.className = `dino-badge-card ${has ? 'is-done' : 'is-locked'}`;
    card.innerHTML = `
      <img src="${has ? imgSrc : './assets/ui_fosil.png'}" alt="" width="48" height="48" onerror="this.onerror=null;this.src='./assets/cave_fossil.png';" style="width:48px;height:48px;object-fit:contain;${has ? '' : 'opacity:0.45'}" draggable="false" />
      <div class="text-xs font-semibold" style="line-height:1.2">${has ? fs.name : 'Fosil Purba'}</div>
      <div class="text-[10px] muted">${has ? 'Terakit ✓' : 'Main Memori Fosil'}</div>
    `;
    grid.appendChild(card);
  });
}
