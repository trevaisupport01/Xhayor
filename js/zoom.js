/* Xhayor Piece — full-screen fabric viewer.
   XPZoom.open(list, start): list = [{ src, label }].
   Pinch, double-tap, scroll wheel or the +/− buttons zoom up to 4x; drag to look around;
   swipe (or arrow keys) to move between photos; Esc or × to close. */
(function () {
  const MAX = 4;
  let el, imgEl, capEl, list = [], i = 0, z = 1, x = 0, y = 0, lastFocus = null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function build() {
    el = document.createElement('div');
    el.className = 'xz'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Fabric close-up'); el.hidden = true;
    el.innerHTML = `
      <div class="xz-stage"><img class="xz-img" alt="" draggable="false"></div>
      <div class="xz-top"><span class="xz-cap label"></span><button type="button" class="xz-x" aria-label="Close">×</button></div>
      <button type="button" class="xz-nav xz-prev" aria-label="Previous photo"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M15 5l-7 7 7 7"/></svg></button>
      <button type="button" class="xz-nav xz-next" aria-label="Next photo"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M9 5l7 7-7 7"/></svg></button>
      <div class="xz-bar"><button type="button" class="xz-out" aria-label="Zoom out">−</button><span class="xz-z label">1×</span><button type="button" class="xz-in" aria-label="Zoom in">+</button><span class="xz-tip label"></span></div>`;
    document.body.appendChild(el);
    imgEl = el.querySelector('.xz-img'); capEl = el.querySelector('.xz-cap');
    el.querySelector('.xz-tip').textContent = matchMedia('(hover:hover)').matches ? 'Scroll or double-click to zoom · drag to look around' : 'Pinch or double-tap to zoom · drag to look around';
    el.querySelector('.xz-x').onclick = close;
    el.querySelector('.xz-prev').onclick = () => go(-1);
    el.querySelector('.xz-next').onclick = () => go(1);
    el.querySelector('.xz-in').onclick = () => zoomAt(z * 1.6);
    el.querySelector('.xz-out').onclick = () => zoomAt(z / 1.6);
    const stage = el.querySelector('.xz-stage');

    // pointers: one finger drags (or swipes when not zoomed), two fingers pinch
    const pts = new Map(); let start = null, pinch = null, lastTap = 0;
    stage.addEventListener('pointerdown', (e) => {
      stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) {
        const now = Date.now();
        if (now - lastTap < 300) { zoomAt(z > 1.05 ? 1 : 2.5, e.clientX, e.clientY); lastTap = 0; start = null; return; }
        lastTap = now; start = { px: e.clientX, py: e.clientY, x, y };
      } else if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 }; start = null;
      }
    });
    stage.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size === 2) { const [a, b] = [...pts.values()]; zoomAt(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, pinch.cx, pinch.cy, true); return; }
      if (!start) return;
      if (z > 1.02) { x = start.x + (e.clientX - start.px); y = start.y + (e.clientY - start.py); apply(true); }
      else { imgEl.style.transition = 'none'; imgEl.style.transform = `translateX(${e.clientX - start.px}px)`; }
    });
    const up = (e) => {
      const had = pts.has(e.pointerId); pts.delete(e.pointerId); if (!had) return;
      if (pts.size < 2) pinch = null;
      if (start && z <= 1.02) { const dx = e.clientX - start.px; if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1); else apply(); }
      if (pts.size === 0) start = null;
    };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(z * (e.deltaY < 0 ? 1.18 : 1 / 1.18), e.clientX, e.clientY, true); }, { passive: false });
    stage.addEventListener('dblclick', (e) => e.preventDefault());
    document.addEventListener('keydown', (e) => {
      if (el.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === '+' || e.key === '=') zoomAt(z * 1.6);
      else if (e.key === '-') zoomAt(z / 1.6);
      else if (e.key === 'Tab') { // keep focus inside the viewer
        const f = [...el.querySelectorAll('button:not([hidden])')]; const k = f.indexOf(document.activeElement);
        e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
    window.addEventListener('resize', () => { if (!el.hidden) apply(true); });
  }

  // keep the photo covering the screen edges once zoomed, so you never pan into empty space
  function clamp() {
    const w = imgEl.offsetWidth, h = imgEl.offsetHeight; // size before zooming
    const mx = Math.max(0, (w * z - innerWidth) / 2), my = Math.max(0, (h * z - innerHeight) / 2);
    x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y));
  }
  function apply(instant) {
    if (z <= 1.001) { z = 1; x = 0; y = 0; } else clamp();
    imgEl.style.transition = instant || reduce ? 'none' : '';
    imgEl.style.transform = `translate(${x}px, ${y}px) scale(${z})`;
    el.querySelector('.xz-z').textContent = (Math.round(z * 10) / 10) + '×';
    el.classList.toggle('zoomed', z > 1.02);
  }
  function zoomAt(nz, cx, cy, instant) {
    nz = Math.max(1, Math.min(MAX, nz));
    if (cx == null) { cx = innerWidth / 2; cy = innerHeight / 2; }
    // keep the point under the finger/cursor still while zooming
    const ox = cx - innerWidth / 2, oy = cy - innerHeight / 2, k = nz / z;
    x = ox - (ox - x) * k; y = oy - (oy - y) * k; z = nz; apply(instant);
  }
  function show() {
    const f = list[i]; z = 1; x = 0; y = 0;
    imgEl.style.opacity = 0; imgEl.onload = () => { imgEl.style.opacity = 1; }; imgEl.src = f.src; if (imgEl.complete) imgEl.style.opacity = 1;
    imgEl.alt = f.label || ''; capEl.textContent = (f.label || '') + (list.length > 1 ? `  ·  ${i + 1} / ${list.length}` : '');
    el.querySelectorAll('.xz-nav').forEach((b) => (b.hidden = list.length < 2));
    apply(true);
  }
  function go(d) { if (list.length < 2) { apply(); return; } i = (i + d + list.length) % list.length; show(); }
  function open(l, start) {
    if (!el) build();
    list = l; i = start || 0; lastFocus = document.activeElement;
    el.hidden = false; document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => el.classList.add('on'));
    show(); el.querySelector('.xz-x').focus();
  }
  function close() {
    el.classList.remove('on'); document.documentElement.style.overflow = '';
    setTimeout(() => { el.hidden = true; }, reduce ? 0 : 350);
    lastFocus && lastFocus.focus && lastFocus.focus();
  }
  window.XPZoom = { open, close };
})();
