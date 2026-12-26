'use strict';
// =========================================================================
// TAB 5: GALI FOSIL (SCRATCH/BRUSH DIRT TO REVEAL FOSSILS + MUSEUM)
// =========================================================================
let fosilCurrent = null;
let fosilScratching = false;
let fosilDone = false;
let fosilCheckTick = 0;

function initFosilDig(forceNew = true) {
  const canvas = document.getElementById('fosil-canvas');
  const under = document.getElementById('fosil-underlay');
  if (!canvas || !under) return;

  if (forceNew || !fosilCurrent) {
    fosilCurrent = FOSSILS[Math.floor(Math.random() * FOSSILS.length)];
    fosilDone = false;
    under.innerHTML = `<div class="flex flex-col items-center gap-2">${fosilCurrent.svg}<span class="text-sm font-extrabold text-[#3B352D]">${fosilCurrent.name}</span></div>`;
    const fb = document.getElementById('fosil-feedback');
    if (fb) fb.textContent = 'Gosok lapisan tanah dengan jari atau mouse untuk menggali fosil!';
    drawDirtLayer();
  }
  renderFosilMuseum();
}

function drawDirtLayer() {
  const canvas = document.getElementById('fosil-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const r = canvas.getBoundingClientRect();
  const w = Math.max(260, Math.round(r.width || 360));
  const h = Math.max(200, Math.round(r.height || 240));
  canvas.width = w;
  canvas.height = h;
  ctx.globalCompositeOperation = 'source-over';
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#C7A983');
  g.addColorStop(1, '#9E7E58');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(72, 54, 34, 0.22)';
  for (let i = 0; i < 90; i++) {
    ctx.beginPath();
    ctx.arc((i * 73) % w, (i * 47) % h, 2 + (i % 4), 0, Math.PI * 2);
    ctx.fill();
  }
}

function scratchFosil(e) {
  if (!fosilScratching || fosilDone) return;
  const canvas = document.getElementById('fosil-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (canvas.width / r.width);
  const y = (e.clientY - r.top) * (canvas.height / r.height);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(x, y, 28, 0, Math.PI * 2);
  ctx.fill();

  if (++fosilCheckTick % 8 === 0) checkFosilCleared();
}

function checkFosilCleared() {
  const canvas = document.getElementById('fosil-canvas');
  if (!canvas || fosilDone) return;
  const ctx = canvas.getContext('2d');
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let cleared = 0, total = 0;
  for (let i = 3; i < data.length; i += 64) {
    total++;
    if (data[i] < 60) cleared++;
  }
  if (total && cleared / total > 0.56) {
    fosilDone = true;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!state.foundFossils.includes(fosilCurrent.id)) state.foundFossils.push(fosilCurrent.id);
    state.stats.digCount += 1;
    sfx.hatch();
    awardCoins(1, fosilCurrent.reward);
    const fb = document.getElementById('fosil-feedback');
    if (fb) fb.textContent = `Fosil ${fosilCurrent.name} ditemukan! +${fosilCurrent.reward} Koin!`;
    speak('Fosil ditemukan!', { onEnd: () => {} });
    renderFosilMuseum();
  }
}

function renderFosilMuseum() {
  const grid = document.getElementById('fosil-museum-grid');
  if (!grid) return;
  grid.innerHTML = '';
  FOSSILS.forEach(f => {
    const got = state.foundFossils.includes(f.id);
    const box = document.createElement('div');
    box.className = 'rounded-xl border p-2 flex flex-col items-center text-center gap-1';
    box.style.borderColor = got ? '#5C8263' : 'var(--border)';
    box.style.opacity = got ? '1' : '0.45';
    box.innerHTML = got
      ? `${f.svg}<span class="text-[11px] font-bold leading-tight">${f.name}</span>`
      : `<div class="w-12 h-12 rounded-full border border-dashed border-[var(--border)] flex items-center justify-center text-lg">?</div><span class="text-[11px] text-[var(--muted-foreground)] font-semibold">???</span>`;
    grid.appendChild(box);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const c = document.getElementById('fosil-canvas');
  const nb = document.getElementById('fosil-new-btn');
  if (c) {
    c.addEventListener('pointerdown', e => { fosilScratching = true; try { c.setPointerCapture(e.pointerId); } catch (_) {} scratchFosil(e); });
    c.addEventListener('pointermove', scratchFosil);
    c.addEventListener('pointerup', () => { fosilScratching = false; checkFosilCleared(); });
    c.addEventListener('pointercancel', () => { fosilScratching = false; });
  }
  if (nb) nb.addEventListener('click', () => { sfx.pop(); initFosilDig(true); });
});
