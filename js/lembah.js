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
    const subNote = sum.sumTotal
      ? `${sum.grade} · ${sum.isComplete ? `${sum.sumOk}/${sum.sumTotal} benar` : `Akurasi sementara ${sum.accuracyPct}% (${sum.sumOk}/${sum.sumTotal})`}`
      : 'Mulai bermain di 4 bidang untuk melihat nilai';
    reportWrap.innerHTML = `
      <div class="score-summary">
        <div class="score-overall">
          <div class="score-big tabular-nums" style="color:${sum.isComplete ? 'var(--accent)' : '#8C6214'}">${overallText}</div>
          <div>
            <div class="text-sm font-semibold">Nilai Keseluruhan</div>
            <div class="text-xs muted">${subNote}</div>
            ${sum.sumTotal && !sum.isComplete ? `<div class="text-[11px] muted" style="margin-top:2px">Bobot rata 4 bidang (min. ${sum.minSample} soal/bidang). Bidang yang belum dicoba dihitung 0.</div>` : ''}
          </div>
        </div>
        <div class="score-bars">
          ${sum.rows.map(r => `
            <div class="score-row">
              <div class="score-row-top">
                <span>${r.label} <span class="muted" style="font-size:11px">${r.total < sum.minSample ? `(${r.status})` : ''}</span></span>
                <span class="tabular-nums">${r.pct === null ? '—' : `${r.pct}`} <span class="muted">(${r.ok}/${r.total})</span></span>
              </div>
              <div class="score-track"><div class="score-fill" style="width:${r.pct || 0}%;background:${r.total >= sum.minSample ? r.color : '#C7C1B5'}"></div></div>
            </div>`).join('')}
        </div>
      </div>`;
  }
}
