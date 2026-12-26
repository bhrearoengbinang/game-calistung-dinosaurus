'use strict';
// =========================================================================
// TAB 1: LEMBAH (8 HABITAT, PROGRES MISI, AKSES CEPAT)
// =========================================================================
function renderLembah() {
  const hero = document.getElementById('lembah-dino-hero');
  const d = DINOS.find(x => x.id === state.activeDino) || DINOS[0];
  const h = HABITATS.find(x => x.id === state.activeHabitat) || HABITATS[0];
  if (hero) hero.innerHTML = dinoSVG(d.id, 88, state.activeAcc);
  const nameEl = document.getElementById('lembah-hero-title');
  if (nameEl) nameEl.textContent = state.childName ? `Halo, Penjaga ${state.childName}!` : 'Halo, Penjaga Dino!';
  const subEl = document.getElementById('lembah-hero-sub');
  if (subEl) subEl.textContent = `${d.name} di ${h.name} · ${state.ownedDinos.length}/${DINOS.length} Dino`;

  const grid = document.getElementById('lembah-habitats-grid');
  if (!grid) return;
  grid.innerHTML = '';
  HABITATS.forEach(hab => {
    const owned = state.unlockAll || hab.cost === 0 || state.ownedHabitats.includes(hab.id);
    const active = state.activeHabitat === hab.id;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'game-btn rounded-2xl border-2 p-2.5 flex flex-col items-center gap-1.5 text-center transition';
    card.style.borderColor = active ? '#4C7053' : 'var(--border)';
    card.style.background = `linear-gradient(180deg, ${hab.sky} 0%, ${hab.horizon} 65%, ${hab.ground} 100%)`;
    card.style.opacity = owned ? '1' : '0.82';
    card.innerHTML = `
      <div class="w-full h-7 rounded-xl border border-black/10 flex items-center justify-center bg-white/60">
        ${owned ? (active ? '<span class="text-[11px] font-bold text-[#2F3B34]">Aktif</span>' : '<span class="text-[11px] font-bold text-[#2F3B34]">Pilih</span>') : `<span class="text-[11px] font-bold text-[#2F3B34] inline-flex items-center gap-1">${lockSVG(12)} ${hab.cost} ${coinSVG(12)}</span>`}
      </div>
      <span class="text-xs font-bold leading-tight bg-white/80 text-[#2F3B34] px-2 py-0.5 rounded-lg">${hab.name}</span>
    `;
    card.addEventListener('click', () => {
      if (!owned) {
        if (state.coins >= hab.cost) {
          state.coins -= hab.cost;
          state.ownedHabitats.push(hab.id);
          state.activeHabitat = hab.id;
          sfx.hatch(); saveState(); renderLembah();
          showToast(`Habitat ${hab.name} terbuka (${hab.cost} Koin)!`);
        } else {
          sfx.softNo();
          showToast(`Butuh ${hab.cost} Koin untuk membuka ${hab.name}!`);
        }
        return;
      }
      state.activeHabitat = hab.id; sfx.pop(); saveState(); renderLembah();
    });
    grid.appendChild(card);
  });

  // Update quick stats
  const sr = document.getElementById('lembah-stat-read');
  const sm = document.getElementById('lembah-stat-math');
  const se = document.getElementById('lembah-stat-eng');
  const sf = document.getElementById('lembah-stat-fosil');
  if (sr) sr.textContent = `${state.stats.readCount}`;
  if (sm) sm.textContent = `${state.stats.mathCount}`;
  if (se) se.textContent = `${state.stats.englishCount}`;
  if (sf) sf.textContent = `${state.foundFossils.length}/${FOSSILS.length}`;
}
