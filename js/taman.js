'use strict';
// =========================================================================
// TAB 6: TAMAN DINO & TOKO KOIN (SIDE-BY-SIDE STUDIO, STRICT COIN ECONOMY)
// =========================================================================
let activeShopCat = 'telur'; // 'telur' | 'aksesoris' | 'dekorasi'
let dragParkUid = null;

function renderTamanTab() {
  document.querySelectorAll('.taman-cat-btn').forEach(btn => {
    const on = btn.dataset.tcat === activeShopCat;
    btn.style.background = on ? 'rgba(110,148,117,0.24)' : 'var(--card)';
    btn.style.borderColor = on ? '#5C8263' : 'var(--border)';
  });
  document.querySelectorAll('.taman-cat-panel').forEach(p => {
    p.classList.toggle('hidden', p.id !== `taman-panel-${activeShopCat}`);
  });
  renderTamanStage();
  renderTamanShop();
}

function getDinoGrowthScale(dinoId) {
  const fed = Number((state.dinoFed && state.dinoFed[dinoId]) || 0);
  return Math.min(1.68, 0.88 + fed * 0.06);
}

let selectedParkUid = null;

function renderTamanStage() {
  const stage = document.getElementById('taman-stage');
  if (!stage) return;
  const h = HABITATS.find(x => x.id === state.activeHabitat) || HABITATS[0];
  stage.style.background = '#F6F3EB';
  stage.innerHTML = tamanBackdropSVG(h.id);

  stage.onclick = e => {
    if ((e.target === stage || e.target.tagName === 'svg' || e.target.parentElement === stage && e.target.tagName === 'IMG') && selectedParkUid !== null) {
      selectedParkUid = null;
      renderTamanStage();
    }
  };

  state.parkItems.forEach(item => {
    const el = document.createElement('div');
    el.className = 'absolute cursor-grab active:cursor-grabbing select-none';
    el.style.left = `${item.x * 100}%`;
    el.style.top = `${item.y * 100}%`;
    el.style.touchAction = 'none';
    el.style.zIndex = item.kind === 'dino' ? '3' : '2';
    const userScale = Math.max(0.55, Math.min(2.4, Number(item.scale) || 1));
    const growth = item.kind === 'dino' ? getDinoGrowthScale(item.id) : 1;
    const totalScale = userScale * growth;
    el.style.transform = `translate(-50%, -50%) scale(${totalScale.toFixed(2)})`;
    const isSel = selectedParkUid === item.uid;
    if (isSel) {
      el.style.outline = '1.5px dashed #4E7356';
      el.style.outlineOffset = '4px';
      el.style.borderRadius = '8px';
      el.style.background = 'rgba(255,254,250,0.28)';
      el.style.zIndex = '10';
    }
    const artHtml = item.kind === 'dino'
      ? dinoSVG(item.id, 62, getDinoAcc(item.id))
      : item.kind === 'secret'
        ? secretAnimalSVG(item.id, 64, false)
        : item.kind === 'fossil'
          ? fossilSkeletonHTML(item.id, 84)
          : decoSVG(item.id, 52);
    const artWrap = document.createElement('div');
    artWrap.className = 'park-art';
    const applyArtTransform = () => {
      const rot = Number(item.rotation) || 0;
      artWrap.style.transform = `rotate(${rot}deg)${item.flipX ? ' scaleX(-1)' : ''}`;
    };
    artWrap.style.cssText = 'pointer-events:none;';
    applyArtTransform();
    artWrap.innerHTML = artHtml;
    el.appendChild(artWrap);

    if (isSel) {
      const btnBase = 'position:absolute;width:22px;height:22px;border-radius:999px;color:#FFFFFF;border:2px solid #FFFFFF;font-size:12px;font-weight:700;line-height:1;display:flex;align-items:center;justify-content:center;padding:0;box-shadow:0 1px 4px rgba(0,0,0,0.24);z-index:12;touch-action:none;';

      // Top-left: Blue Flip (⇄) button
      const flipBtn = document.createElement('button');
      flipBtn.type = 'button';
      flipBtn.title = 'Balik arah hadap';
      flipBtn.textContent = '⇄';
      flipBtn.style.cssText = `${btnBase}left:-12px;top:-12px;background:#5D90B5;cursor:pointer;`;
      flipBtn.addEventListener('pointerdown', ev => {
        ev.preventDefault();
        ev.stopPropagation();
      });
      flipBtn.addEventListener('click', ev => {
        ev.preventDefault();
        ev.stopPropagation();
        item.flipX = !item.flipX;
        applyArtTransform();
        sfx.pop();
        saveState();
      });
      el.appendChild(flipBtn);

      // Top-right: Red Delete (×) button
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.title = 'Hapus dari taman';
      delBtn.textContent = '×';
      delBtn.style.cssText = `${btnBase}right:-12px;top:-12px;background:#C96F5E;font-size:13px;cursor:pointer;`;
      delBtn.addEventListener('pointerdown', ev => {
        ev.preventDefault();
        ev.stopPropagation();
      });
      delBtn.addEventListener('click', ev => {
        ev.preventDefault();
        ev.stopPropagation();
        state.parkItems = state.parkItems.filter(p => p.uid !== item.uid);
        if (typeof renderTamanTab === 'function') setTimeout(renderTamanTab, 0);
        selectedParkUid = null;
        sfx.pop();
        saveState();
        renderTamanStage();
        if (typeof showToast === 'function') showToast('Objek dihapus dari taman.');
      });
      el.appendChild(delBtn);

      // Bottom-left: Purple Rotate (↻) button — drag up/down to rotate
      const rotBtn = document.createElement('div');
      rotBtn.title = 'Tarik atas/bawah untuk memutar';
      rotBtn.textContent = '↻';
      rotBtn.style.cssText = `${btnBase}left:-12px;bottom:-12px;background:#8B6FB3;cursor:ns-resize;`;
      rotBtn.addEventListener('pointerdown', ev => {
        ev.preventDefault();
        ev.stopPropagation();
        const startY = ev.clientY;
        const startRot = Number(item.rotation) || 0;
        const onMove = mv => {
          const deltaDeg = (mv.clientY - startY) * 1.25;
          item.rotation = Math.round(startRot + deltaDeg);
          applyArtTransform();
        };
        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);
          saveState();
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      });
      el.appendChild(rotBtn);

      // Bottom-right: Green Resize (↔) button — drag left/right to resize
      const handle = document.createElement('div');
      handle.title = 'Tarik kanan/kiri untuk mengubah ukuran';
      handle.textContent = '↔';
      handle.style.cssText = `${btnBase}right:-12px;bottom:-12px;background:#4E7356;cursor:ew-resize;`;
      handle.addEventListener('pointerdown', ev => {
        ev.preventDefault();
        ev.stopPropagation();
        const startX = ev.clientX;
        const startScale = Number(item.scale) || 1;
        const onMove = mv => {
          const delta = (mv.clientX - startX) / 95;
          item.scale = Math.max(0.55, Math.min(2.4, startScale + delta));
          el.style.transform = `translate(-50%, -50%) scale(${(item.scale * growth).toFixed(2)})`;
        };
        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);
          saveState();
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      });
      el.appendChild(handle);
    }

    el.addEventListener('pointerdown', e => {
      e.preventDefault();
      e.stopPropagation();
      const changed = selectedParkUid !== item.uid;
      selectedParkUid = item.uid;
      dragParkUid = item.uid;
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
      sfx.pop();
      if (changed) renderTamanStage();
    });
    el.addEventListener('pointermove', e => {
      if (dragParkUid !== item.uid) return;
      const r = stage.getBoundingClientRect();
      item.x = Math.max(0.08, Math.min(0.92, (e.clientX - r.left) / r.width));
      item.y = Math.max(0.18, Math.min(0.90, (e.clientY - r.top) / r.height));
      el.style.left = `${item.x * 100}%`;
      el.style.top = `${item.y * 100}%`;
    });
    const endPtr = () => {
      if (dragParkUid === item.uid) {
        dragParkUid = null;
        saveState();
      }
    };
    el.addEventListener('pointerup', endPtr);
    el.addEventListener('pointercancel', endPtr);
    el.addEventListener('wheel', e => {
      e.preventDefault();
      const cur = Number(item.scale) || 1;
      item.scale = Math.max(0.55, Math.min(2.4, cur + (e.deltaY < 0 ? 0.12 : -0.12)));
      el.style.transform = `translate(-50%, -50%) scale(${(item.scale * growth).toFixed(2)})`;
      saveState();
    }, { passive: false });
    stage.appendChild(el);
  });
}

function makeShopCard({ visual, name, cost, owned, equipped, onClick }) {
  const wrap = document.createElement('div');
  wrap.className = 'flex flex-col gap-1';
  const card = document.createElement('div');
  card.className = 'rounded-xl border-2 p-2 flex flex-col items-center justify-center gap-1 text-center cursor-pointer';
  card.style.minHeight = '82px';
  card.style.borderColor = equipped ? '#5C8263' : 'var(--border)';
  card.style.background = equipped ? 'rgba(110,148,117,0.16)' : 'var(--background)';
  card.innerHTML = `${visual}<span class="text-[11px] font-bold leading-tight">${name}</span>`;
  card.addEventListener('click', onClick);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'w-full py-1.5 rounded-xl border text-[11px] font-extrabold flex items-center justify-center gap-1';
  if (equipped) {
    btn.textContent = '✓ Dipakai';
    btn.style.borderColor = '#5C8263'; btn.style.background = 'rgba(110,148,117,0.24)'; btn.style.color = '#2E4C34';
  } else if (owned) {
    btn.textContent = 'Pasang / Pakai';
    btn.style.borderColor = '#5D90B5'; btn.style.background = 'rgba(93,144,181,0.18)'; btn.style.color = '#294C66';
  } else {
    const can = state.coins >= cost;
    btn.innerHTML = can ? `Beli ${cost} ${coinSVG(12)}` : `${lockSVG(12)} ${cost} ${coinSVG(12)}`;
    btn.style.borderColor = can ? '#B88B23' : 'var(--border)';
    btn.style.background = can ? 'rgba(233,196,90,0.34)' : 'var(--card)';
  }
  btn.addEventListener('click', onClick);
  wrap.append(card, btn);
  return wrap;
}

function renderTamanShop() {
  const coinsLbl = document.getElementById('taman-coins-label');
  if (coinsLbl) coinsLbl.textContent = String(state.coins);

  // 1. Telur & Dino
  const dGrid = document.getElementById('shop-dino-grid');
  if (dGrid) {
    dGrid.innerHTML = '';
    DINOS.forEach(d => {
      const owned = state.unlockAll || state.ownedDinos.includes(d.id);
      const incubating = !owned && Array.isArray(state.incubatingEggs) && state.incubatingEggs.includes(d.id);
      const equipped = state.activeDino === d.id;
      const card = makeShopCard({
        visual: owned ? dinoSVG(d.id, 46) : eggSVG(d.egg, d.spot, 44),
        name: owned ? d.name : incubating ? `Inkubator: ${d.name}` : `Telur ${d.name}`,
        cost: d.cost, owned: owned || incubating, equipped,
        onClick: () => {
          if (incubating) {
            sfx.pop();
            if (typeof switchTab === 'function') switchTab('baca');
            return;
          }
          if (!owned) {
            if (state.coins < d.cost) { notifyLowCoins(); return; }
            state.coins -= d.cost;
            state.incubatingEggs = state.incubatingEggs || [];
            if (!state.incubatingEggs.includes(d.id)) state.incubatingEggs.push(d.id);
            sfx.coin();
            showToast(`Telur ${d.name} masuk Inkubator! Buka Baca & Tulis untuk menetaskannya.`);
            speak('Ayo tetaskan telur dinomu!', { lang: 'id-ID', mp3: './audio/fx/tetaskan_telur.mp3' });
            saveState(); renderTamanTab();
            return;
          } else sfx.pop();
          state.activeDino = d.id;
          state.dinoAccs = state.dinoAccs || {};
          if (!Object.prototype.hasOwnProperty.call(state.dinoAccs, d.id)) {
            state.dinoAccs[d.id] = state.activeAcc || 'none';
          }
          state.activeAcc = state.dinoAccs[d.id] || 'none';
          if (!state.parkItems.some(p => p.kind === 'dino' && p.id === d.id)) {
            state.parkItems.push({ uid: Date.now(), kind: 'dino', id: d.id, x: 0.25 + Math.random() * 0.5, y: 0.62 + Math.random() * 0.2 });
          }
          saveState(); renderTamanTab();
        }
      });
      if (incubating) {
        const b = card.querySelector('button');
        if (b) {
          b.textContent = 'Tetaskan (Baca)';
          b.classList.add('anim-dim-pulse');
          b.style.borderColor = '#B8624C';
          b.style.background = 'rgba(201,116,94,0.22)';
          b.style.color = '#7C3E2E';
        }
      } else if (equipped) {
        const b = card.querySelector('button');
        if (b) {
          const nb = b.cloneNode(true);
          const isCarn = ['trex', 'ptero', 'spino'].includes(d.id);
          nb.textContent = 'Beri Makan (English)';
          nb.title = isCarn ? 'Buka English untuk memberi daging' : 'Buka English untuk memberi daun';
          nb.style.borderColor = isCarn ? '#B8624C' : '#4E7356';
          nb.style.background = isCarn ? 'rgba(201,116,94,0.2)' : 'rgba(78,115,86,0.2)';
          nb.style.color = isCarn ? '#7C3E2E' : '#2E4C34';
          nb.addEventListener('click', ev => {
            ev.stopPropagation();
            sfx.pop();
            if (typeof switchTab === 'function') switchTab('english');
          });
          b.replaceWith(nb);
        }
      }
      dGrid.appendChild(card);
    });
  }

  // 1b. Hewan Rahasia (dari Hitung 1–20 — TIDAK bisa dibeli pakai koin!)
  const sGrid = document.getElementById('shop-secret-grid');
  const sProg = document.getElementById('shop-secret-progress');
  if (sGrid) {
    sGrid.innerHTML = '';
    const ownedSecrets = Array.isArray(state.ownedSecrets) ? state.ownedSecrets : [];
    const unlockedSecCount = state.unlockAll ? SECRET_ANIMALS.length : ownedSecrets.length;
    if (sProg) sProg.textContent = `${unlockedSecCount} / ${SECRET_ANIMALS.length}`;
    SECRET_ANIMALS.forEach(sec => {
      const unlocked = state.unlockAll || ownedSecrets.includes(sec.id);
      const hab = HABITATS.find(h => h.id === sec.hab) || HABITATS[0];
      const onStage = state.parkItems.some(p => p.kind === 'secret' && p.id === sec.id);
      const wrap = document.createElement('div');
      wrap.className = 'flex flex-col gap-1.5';
      const card = document.createElement('div');
      card.className = 'rounded-xl border-2 p-2.5 flex flex-col items-center justify-center gap-1.5 text-center';
      card.style.minHeight = '88px';
      card.style.borderColor = unlocked ? '#8C6214' : 'var(--border)';
      card.style.background = unlocked ? 'rgba(232,201,114,0.16)' : 'var(--background)';
      card.innerHTML = `${secretAnimalSVG(sec.id, 50, !unlocked)}<span class="text-[11px] font-bold leading-tight">${unlocked ? sec.name : '???'}</span>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'w-full py-1.5 px-2 rounded-xl border text-[11px] font-extrabold flex items-center justify-center gap-1';
      if (unlocked) {
        btn.textContent = onStage ? '✓ Di Taman' : 'Taruh Taman';
        btn.style.borderColor = '#5C8263';
        btn.style.background = onStage ? 'rgba(110,148,117,0.24)' : 'rgba(93,144,181,0.18)';
        btn.style.color = '#2E4C34';
        btn.addEventListener('click', () => {
          if (!state.parkItems.some(p => p.kind === 'secret' && p.id === sec.id)) {
            state.parkItems.push({ uid: Date.now(), kind: 'secret', id: sec.id, x: 0.25 + Math.random() * 0.5, y: 0.62 + Math.random() * 0.18 });
            sfx.pop(); saveState(); renderTamanTab();
            showToast(`${sec.name} dipajang di Taman Dino!`);
          }
        });
      } else {
        btn.textContent = hab.name;
        btn.style.borderColor = 'var(--border)';
        btn.style.background = 'var(--card)';
        btn.style.color = 'var(--muted)';
        btn.title = `Selesaikan Jejak 5/5 di ${hab.name} (Hitung 1–20)`;
        btn.addEventListener('click', () => {
          sfx.softNo();
          showToast(`Selesaikan Hitung 1–20 di habitat ${hab.name} untuk membuka hewan rahasia!`);
        });
      }
      wrap.append(card, btn);
      sGrid.appendChild(wrap);
    });
  }

  // 2. Aksesoris (disimpan per dino agar tidak lepas saat ganti dino)
  const aGrid = document.getElementById('shop-acc-grid');
  if (aGrid) {
    aGrid.innerHTML = '';
    const curAcc = getDinoAcc(state.activeDino);
    ACCESSORIES.forEach(a => {
      const owned = state.unlockAll || state.ownedAccs.includes(a.id);
      const equipped = curAcc === a.id;
      aGrid.appendChild(makeShopCard({
        visual: dinoSVG(state.activeDino, 46, a.id),
        name: a.name, cost: a.cost, owned, equipped,
        onClick: () => {
          if (!owned) {
            if (state.coins < a.cost) { notifyLowCoins(); return; }
            state.coins -= a.cost;
            state.ownedAccs.push(a.id);
            sfx.coin(); showToast(`${a.name} dibeli & dipakai!`);
          } else sfx.pop();
          state.dinoAccs = state.dinoAccs || {};
          state.dinoAccs[state.activeDino] = a.id;
          state.activeAcc = a.id;
          saveState(); renderTamanTab();
        }
      }));
    });
  }

  // 3. Dekorasi Taman
  const decoGrid = document.getElementById('shop-deco-grid');
  if (decoGrid) {
    decoGrid.innerHTML = '';
    DECOS.forEach(dec => {
      const owned = state.unlockAll || state.ownedDecos.includes(dec.id);
      decoGrid.appendChild(makeShopCard({
        visual: decoSVG(dec.id, 44),
        name: dec.name, cost: dec.cost, owned, equipped: false,
        onClick: () => {
          if (!owned) {
            if (state.coins < dec.cost) { notifyLowCoins(); return; }
            state.coins -= dec.cost;
            state.ownedDecos.push(dec.id);
            sfx.coin(); showToast(`${dec.name} ditambahkan ke Taman!`);
          } else sfx.pop();
          state.parkItems.push({ uid: Date.now(), kind: 'deco', id: dec.id, x: 0.2 + Math.random() * 0.6, y: 0.62 + Math.random() * 0.22 });
          saveState(); renderTamanTab();
        }
      }));
    });
  }

  // 3b. Koleksi Fosil Rakit (dipindah dari Album ke Tab Dekorasi Taman)
  const fosilGrid = document.getElementById('shop-fossil-grid');
  const fosilProg = document.getElementById('shop-fossil-progress');
  if (fosilGrid && typeof FOSSIL_SETS !== 'undefined') {
    fosilGrid.innerHTML = '';
    const assembled = Array.isArray(state.assembledSets) ? state.assembledSets : [];
    const unlockedCount = state.unlockAll ? FOSSIL_SETS.length : assembled.length;
    if (fosilProg) fosilProg.textContent = `${unlockedCount} / ${FOSSIL_SETS.length}`;
    FOSSIL_SETS.forEach(fs => {
      const unlocked = state.unlockAll || assembled.includes(fs.id);
      const onStage = state.parkItems.some(p => p.kind === 'fossil' && p.id === fs.id);
      const wrap = document.createElement('div');
      wrap.className = 'flex flex-col gap-1.5';
      const card = document.createElement('div');
      card.className = 'rounded-xl border-2 p-2.5 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer';
      card.style.minHeight = '88px';
      card.style.borderColor = unlocked ? '#8C6214' : 'var(--border)';
      card.style.background = unlocked ? 'rgba(232,201,114,0.16)' : 'var(--background)';
      card.innerHTML = `<div style="opacity:${unlocked ? '1' : '0.32'};filter:${unlocked ? 'none' : 'grayscale(1)'}">${fossilSkeletonHTML(fs.id, 52)}</div><span class="text-[11px] font-bold leading-tight">${unlocked ? fs.name : '???'}</span>`;
      const doAction = () => {
        if (unlocked) {
          sfx.pop();
          state.parkItems.push({ uid: Date.now(), kind: 'fossil', id: fs.id, x: 0.25 + Math.random() * 0.5, y: 0.62 + Math.random() * 0.18, scale: 1.15 });
          saveState(); renderTamanTab();
          showToast(`Fosil ${fs.name} dipajang di Taman Dino!`);
        } else {
          sfx.pop();
          if (typeof switchTab === 'function') switchTab('fosil');
        }
      };
      card.addEventListener('click', doAction);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'w-full py-1.5 px-2 rounded-xl border text-[11px] font-extrabold flex items-center justify-center gap-1';
      if (unlocked) {
        btn.textContent = onStage ? '+ Tambah Lagi' : 'Pajang Taman';
        btn.style.borderColor = '#5C8263';
        btn.style.background = 'rgba(110,148,117,0.22)';
        btn.style.color = '#2E4C34';
      } else {
        btn.textContent = 'Rakit (Fosil)';
        btn.style.borderColor = 'var(--border)';
        btn.style.background = 'var(--card)';
        btn.style.color = 'var(--muted)';
      }
      btn.addEventListener('click', doAction);
      wrap.append(card, btn);
      fosilGrid.appendChild(wrap);
    });
  }

  // 4. Habitat / Scene
  const habGrid = document.getElementById('shop-habitat-grid');
  if (habGrid) {
    habGrid.innerHTML = '';
    HABITATS.forEach(hab => {
      const owned = state.unlockAll || hab.cost === 0 || state.ownedHabitats.includes(hab.id);
      const active = state.activeHabitat === hab.id;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `habitat-card${active ? ' is-active' : ''}${owned ? '' : ' is-locked'}`;
      card.innerHTML = `
        <div class="habitat-art" style="height:64px">${habitatSceneSVG(hab.id)}</div>
        <div class="habitat-meta" style="padding:6px 8px">
          <span class="habitat-name" style="font-size:0.72rem">${hab.name}</span>
          <span class="habitat-state" style="font-size:0.68rem">${owned ? (active ? 'Aktif' : 'Pilih') : `${lockSVG(11)} ${hab.cost}`}</span>
        </div>
      `;
      card.addEventListener('click', () => {
        if (!owned) {
          if (state.coins >= hab.cost) {
            state.coins -= hab.cost;
            state.ownedHabitats.push(hab.id);
            state.activeHabitat = hab.id;
            sfx.hatch(); saveState(); renderTamanTab();
            if (typeof renderLembah === 'function') renderLembah();
            showToast(`Habitat ${hab.name} terbuka (${hab.cost} Koin)`);
          } else {
            notifyLowCoins();
          }
          return;
        }
        state.activeHabitat = hab.id;
        sfx.pop(); saveState(); renderTamanTab();
        if (typeof renderLembah === 'function') renderLembah();
      });
      habGrid.appendChild(card);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.taman-cat-btn').forEach(btn => {
    btn.addEventListener('click', () => { activeShopCat = btn.dataset.tcat; sfx.pop(); renderTamanTab(); });
  });
});
