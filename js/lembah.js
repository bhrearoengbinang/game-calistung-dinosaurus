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

  const sr = document.getElementById('lembah-stat-read');
  const sm = document.getElementById('lembah-stat-math');
  const se = document.getElementById('lembah-stat-eng');
  const sf = document.getElementById('lembah-stat-fosil');
  if (sr) sr.textContent = `${state.stats.readCount}`;
  if (sm) sm.textContent = `${state.stats.mathCount}`;
  if (se) se.textContent = `${state.stats.englishCount}`;
  if (sf) sf.textContent = `${state.foundFossils.length}/${FOSSILS.length}`;
}
