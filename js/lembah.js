'use strict';
// =========================================================================
// TAB 1: LEMBAH (8 HABITAT SCENE CARDS, MENU UTAMA BESAR, PROGRES)
// =========================================================================
function renderLembah() {
  const hero = document.getElementById('lembah-dino-hero');
  const d = DINOS.find(x => x.id === state.activeDino) || DINOS[0];
  const h = HABITATS.find(x => x.id === state.activeHabitat) || HABITATS[0];
  if (hero) hero.innerHTML = dinoSVG(d.id, 84, state.activeAcc);
  const nameEl = document.getElementById('lembah-hero-title');
  if (nameEl) nameEl.textContent = state.childName ? `Lembah ${state.childName}` : 'Lembah Dino';
  const subEl = document.getElementById('lembah-hero-sub');
  if (subEl) subEl.textContent = `${d.name} aktif di ${h.name} · ${state.ownedDinos.length}/${DINOS.length} dino dimiliki`;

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
      <div class="habitat-meta">
        <span class="habitat-name">${hab.name}</span>
        <span class="habitat-state">${owned ? (active ? 'Aktif' : 'Pilih') : `${lockSVG(12)} ${hab.cost} ${coinSVG(12)}`}</span>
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
        } else {
          sfx.softNo();
          showToast(`Butuh ${hab.cost} Koin untuk membuka ${hab.name}`);
        }
        return;
      }
      state.activeHabitat = hab.id; sfx.pop(); saveState(); renderLembah();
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
