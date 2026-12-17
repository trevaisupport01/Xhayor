/* Xhayor Piece — Fitting room.
   A turn-around viewer built from the real photos of each piece (front, side, back, in motion),
   a magnifier to see the fabric up close, a colour suggestion for the shopper's skin tone, and
   size advice from the size guide: pick your UK size or enter your measurements, see where the
   piece sits snug or roomy, and get a recommended size.
   Needs data.js (GUIDE, PRODUCTS, SIZES, ORDER, PURL, WHATSAPP, B). */
(function () {
  const ZONES = ['bust', 'waist', 'hips'];
  const NAMES = { bust: 'Bust', waist: 'Waist', hips: 'Hips' };

  // How each part of each piece is cut, from the product descriptions:
  // fit = follows the body · adjust = a tie adjusts it · full = cut with volume.
  const CUT = {
    zuri: { bust: 'fit', waist: 'full', hips: 'full' },     // rolled off-shoulder collar; billowing puff body and bubble tiers
    sia: { bust: 'full', waist: 'fit', hips: 'fit' },       // draped halter top; wide-leg trousers
    solan: { bust: 'full', waist: 'adjust', hips: 'full' }, // oversized blouse; maxi skirt with tie waist
    nomi: { bust: 'fit', waist: 'fit', hips: 'full' }       // V-neck crop top and banded waist; bubble-tier skirt
  };
  // What the fabric is, in the words of the product descriptions only.
  const FABRIC = {
    zuri: 'Rolled collar, balloon sleeves with tie cuffs and two bubble tiers that bounce as you walk.',
    sia: 'A fringed, textured weave with a braided rope halter.',
    solan: 'Polka-dot blouse with ruched balloon sleeves and drawstring ties, over a full black maxi skirt.',
    nomi: 'Sheer leopard print edged in a pleated royal-blue ruffle, over a royal-blue bubble skirt.'
  };

  /* ---------- colour for your skin tone (general styling guidance; every colour is made for everyone) ---------- */
  const TONES = [
    { id: 'deep', label: 'Deep', hex: '#3B2219', dark: true },
    { id: 'brown', label: 'Brown', hex: '#5E3B28', dark: true },
    { id: 'caramel', label: 'Caramel', hex: '#8D5B3B', dark: true },
    { id: 'tan', label: 'Tan', hex: '#B98A62', dark: false },
    { id: 'fair', label: 'Fair', hex: '#E6C6AA', dark: false }
  ];
  const RANK = {
    deep: ['red', 'cream', 'white', 'leopard', 'navy', 'black'],
    brown: ['red', 'cream', 'white', 'leopard', 'navy', 'black'],
    caramel: ['red', 'white', 'cream', 'navy', 'leopard', 'black'],
    tan: ['red', 'navy', 'black', 'white', 'leopard', 'cream'],
    fair: ['navy', 'black', 'red', 'leopard', 'white', 'cream']
  };
  const WHY = {
    red: ['Rich red glows against deeper skin.', 'Red brings warmth and colour to the face.'],
    cream: ['Soft cream makes a bright, striking contrast.', 'A soft, fresh look. Pair it with a bold lip.'],
    white: ['Crisp white dots pop beautifully against deeper skin.', 'Crisp and fresh, with a bold lip or gold jewellery.'],
    navy: ['Deep navy is softer than black and flatters every tone.', 'Deep navy is softer than black and flatters every tone.'],
    black: ['Tone on tone, and endlessly elegant.', 'A sharp contrast that frames the face.'],
    leopard: ['Warm leopard and royal blue light up deeper skin.', 'The royal blue ruffle brightens the face.']
  };
  function colourFor(piece, tone) {
    const cols = PRODUCTS[piece].colours, r = RANK[tone];
    return cols.slice().sort((a, b) => r.indexOf(a.id) - r.indexOf(b.id))[0];
  }

  /* ---------- size guide numbers ---------- */
  const CHART = {};
  GUIDE.forEach((r) => {
    const rng = (s) => { const m = s.match(/([\d.]+)\s*[–-]\s*([\d.]+)"/); return [+m[1], +m[2]]; };
    CHART[r[0]] = { bust: rng(r[1]), waist: rng(r[2]), hips: rng(r[3]) };
  });
  const mid = (size, z) => (CHART[size][z][0] + CHART[size][z][1]) / 2;
  const bodyOf = (size) => ({ bust: mid(size, 'bust'), waist: mid(size, 'waist'), hips: mid(size, 'hips') });
  const LIMITS = { bust: [26, 60], waist: [20, 56], hips: [28, 64] };

  function sizeFor(z, m, tol) { for (const s of SIZES) if (CHART[s][z][1] + tol >= m) return s; return null; }
  function recommend(piece, body) { // follows the guide's "between sizes, size up"; roomy parts allow some give
    let best = SIZES[0];
    for (const z of ZONES) {
      const s = sizeFor(z, body[z], CUT[piece][z] === 'full' ? 4 : 0.25);
      if (s === null) return null;
      if (s > best) best = s;
    }
    return best;
  }
  function status(piece, z, body, size) {
    const cut = CUT[piece][z], diff = mid(size, z) - body[z];
    if (cut === 'full') {
      if (diff < -4) return { k: 'snug', t: 'Snug', s: 'Fuller than this cut is made for, so it will sit close here.' };
      return { k: 'room', t: 'Roomy by design', s: 'This part is cut with volume, so it moves freely.' };
    }
    const give = cut === 'adjust' ? 2 : 0;
    if (diff < -1.5 - give) return { k: 'tight', t: 'Too tight', s: 'Smaller than your measurement. Try a size up.' };
    if (diff < -0.5 - give) return { k: 'snug', t: 'Snug', s: 'A close fit here. Size up if you like room.' };
    if (diff > 2.5) return { k: 'loose', t: 'Loose', s: 'More room than you need. A size down may sit better.' };
    return { k: 'right', t: cut === 'adjust' ? 'Just right · tie adjusts' : 'Just right', s: cut === 'adjust' ? 'The tie lets you set it exactly.' : 'Sits as designed.' };
  }

  /* ---------- photo angles ---------- */
  const ANGLE_ORDER = ['Front view', 'Side view', 'Back view', 'Walking', 'Posed', 'Styled pose', 'Halter detail pose', 'Sleeve detail'];
  const rankOf = (l) => { const i = ANGLE_ORDER.indexOf(l); return i < 0 ? 99 : i; };
  function frames(piece, colourId) {
    const p = PRODUCTS[piece], c = p.colours.find((x) => x.id === colourId) || p.colours[0];
    const turn = c.imgs.slice().sort((a, b) => rankOf(a[1]) - rankOf(b[1])).map(([id, label]) => ({ src: B(id), label }));
    const close = [[c.dA && c.dA[0], p.capA], [c.dB && c.dB[0], p.capB]].filter((x) => x[0]).map(([id, label]) => ({ src: B(id), label, close: true }));
    return { colour: c, turn, close };
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hover = matchMedia('(hover:hover)').matches;
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  function mount(root, opts) {
    const st = { pos: 0, closeI: -1, piece: opts.piece || 'zuri', colour: opts.colour, body: bodyOf(12), bodySize: 12, custom: false, size: 12, unit: 'in', i: 0, set: null, tone: store.get('xp-tone') };
    if (!RANK[st.tone]) st.tone = null;
    if (!st.colour) st.colour = PRODUCTS[st.piece].colours[0].id;
    st.size = recommend(st.piece, st.body) || 18;
    const sizeBtns = (name) => SIZES.map((z) => `<button type="button" class="sz" data-${name}="${z}" aria-pressed="false">${z}</button>`).join('');
    root.classList.add('fr');
    root.innerHTML = `
      <div class="fr-stage">
        <div class="fr-view" tabindex="0" role="group" aria-roledescription="turn-around view">
          <div class="fr-frames"></div>
          <div class="fr-lens" aria-hidden="true"></div>
          <button type="button" class="fr-arrow fr-prev" aria-label="Turn left"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M15 5l-7 7 7 7"/></svg></button>
          <button type="button" class="fr-arrow fr-next" aria-label="Turn right"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M9 5l7 7-7 7"/></svg></button>
          <span class="fr-angle"></span>
          <button type="button" class="fr-full" aria-label="See the fabric full screen"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
          <span class="fr-hint"><b>360°</b> ${hover ? 'Drag to turn · Hover to see the fabric' : 'Swipe to turn · Hold to see the fabric'}</span>
        </div>
        <div class="fr-dots" role="group" aria-label="Angles"></div>
        <div class="fr-close-wrap"${opts.closeups === false ? ' hidden' : ''}><span class="label muted">Up close</span><div class="fr-close"></div><p class="fr-fabric muted"></p></div>
      </div>
      <div class="fr-panel">
        <div style="display:flex;flex-direction:column;gap:14px"><span class="label muted">Fitting room</span><h2 class="h-lg">Every angle, <em>your size</em></h2>
          <p class="muted" style="margin:0;max-width:440px">Turn the piece to see it from every side, look closely at the fabric, and find the colour and size made for you.</p></div>
        ${opts.choosePiece ? `<div class="chips fr-pieces" role="group" aria-label="Piece">${ORDER.map((k) => `<button class="chip" type="button" data-piece="${k}" aria-pressed="false">${PRODUCTS[k].name}</button>`).join('')}</div>` : ''}
        <div class="fr-row"><div class="fr-h"><span class="label">Your skin tone</span></div>
          <div class="fr-tones" role="group" aria-label="Your skin tone">${TONES.map((t) => `<button type="button" data-tone="${t.id}" aria-pressed="false"><span style="background:${t.hex}"></span>${t.label}</button>`).join('')}</div>
          <p class="fr-glow" aria-live="polite"></p></div>
        <div class="fr-row fr-swatches"></div>
        <div class="fr-row"><div class="fr-h"><span class="label">Your usual size (UK)</span><button type="button" class="label u fr-mtoggle" aria-expanded="false">Enter my measurements</button></div>
          <div class="fr-sizes" role="group" aria-label="Your size">${sizeBtns('body')}</div>
          <form class="fr-meas" hidden>
            <div class="fr-units" role="group" aria-label="Units"><button type="button" class="chip" data-unit="in" aria-pressed="true">Inches</button><button type="button" class="chip" data-unit="cm" aria-pressed="false">Cm</button></div>
            <div class="fr-in">${ZONES.map((z) => `<label><span class="label muted">${NAMES[z]}</span><input type="number" inputmode="decimal" step="0.5" name="${z}"></label>`).join('')}</div>
            <p class="fr-err" role="alert" hidden></p>
          </form></div>
        <ul class="fr-read" aria-live="polite"></ul>
        <p class="fr-verdict"></p>
        <div class="fr-cta"></div>
        <p class="muted fr-note">Fit notes come from our size guide and the cut of each piece. Colour suggestions are a styling guide, and every colour is made for everyone. Unsure? <a class="u" target="_blank" rel="noopener" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hello Xhayor Piece, can you help me choose my size?')}">Send us your measurements on WhatsApp</a> and we will help you choose.</p>
      </div>`;
    const $ = (s) => root.querySelector(s), $$ = (s) => Array.from(root.querySelectorAll(s));
    const view = $('.fr-view'), framesEl = $('.fr-frames'), lens = $('.fr-lens');
    const all = () => st.set.turn.concat(st.set.close);

    /* ----- viewer ----- */
    function buildViewer(spin) {
      st.set = frames(st.piece, st.colour);
      // every angle loads straight away so the turn never waits for a photo
      framesEl.innerHTML = all().map((f) => `<img src="${f.src}" alt="${PRODUCTS[st.piece].name} in ${st.set.colour.label.toLowerCase()}, ${f.label.toLowerCase()}" decoding="async" draggable="false">`).join('');
      $('.fr-dots').innerHTML = st.set.turn.map((f, i) => `<button type="button" data-i="${i}" aria-label="${f.label}"><span></span></button>`).join('');
      $('.fr-close').innerHTML = st.set.close.map((f, i) => `<button type="button" data-ci="${i}" aria-label="Close-up: ${f.label}"><img src="${f.src}" alt="" loading="lazy"><span>${f.label}</span></button>`).join('');
      $('.fr-fabric').textContent = FABRIC[st.piece];
      cancelAnimationFrame(tw); st.pos = 0; st.closeI = -1; st.i = -1; render();
      if (spin) tour();
    }

    /* Turntable: the photos sit on a ring and swing round a vertical axis behind the model as she turns.
       st.pos is a continuous position along the angles (0 = front, 1 = side, 2 = back ...). */
    const ANG = 62; // how far each photo swings while handing over to the next
    const mod = (a, n) => ((a % n) + n) % n;
    function render() {
      const imgs = Array.from(framesEl.children), n = st.set.turn.length, R = Math.round(view.clientWidth * 0.62);
      let shown;
      if (st.closeI >= 0) { // a close-up: shown flat, no turning
        shown = n + st.closeI;
        imgs.forEach((im, k) => { im.style.opacity = k === shown ? 1 : 0; im.style.transform = 'none'; im.style.filter = ''; im.style.zIndex = 1; });
      } else {
        const base = Math.floor(st.pos), p = st.pos - base, a = mod(base, n), b = mod(base + 1, n);
        const e = p * p * (3 - 2 * p); // smooth in and out
        imgs.forEach((im, k) => {
          im.style.transformOrigin = `50% 50% ${-R}px`;
          if (k === a) {
            im.style.transform = `rotateY(${-e * ANG}deg)`; im.style.opacity = 1 - Math.max(0, (e - 0.35) / 0.65);
            im.style.filter = `brightness(${1 - 0.35 * e})`; im.style.zIndex = e < 0.5 ? 2 : 1;
          } else if (k === b && p > 0) {
            im.style.transform = `rotateY(${(1 - e) * ANG}deg)`; im.style.opacity = Math.min(1, e / 0.65);
            im.style.filter = `brightness(${0.65 + 0.35 * e})`; im.style.zIndex = e < 0.5 ? 1 : 2;
          } else { im.style.opacity = 0; im.style.zIndex = 0; }
        });
        shown = p < 0.5 ? a : b;
      }
      if (shown !== st.i || st.closeI >= 0) label(shown);
    }
    function label(i) {
      const f = all()[i]; st.i = i;
      $('.fr-angle').textContent = f.label;
      $$('.fr-dots button').forEach((b) => b.setAttribute('aria-current', st.closeI < 0 && +b.dataset.i === i));
      $$('.fr-close button').forEach((b) => b.setAttribute('aria-current', +b.dataset.ci === st.closeI));
      view.setAttribute('aria-label', `${PRODUCTS[st.piece].name}, ${st.set.colour.label}: ${f.label}. Use the arrow keys to turn.`);
    }
    let tw = 0;
    function turnTo(target, dur) { // animate the turntable to a position
      cancelAnimationFrame(tw); st.closeI = -1;
      if (reduce) { st.pos = target; render(); return; }
      const from = st.pos, t0 = performance.now(); dur = dur || 900;
      const f = (t) => { const k = Math.min(1, (t - t0) / dur), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; st.pos = from + (target - from) * e; render(); if (k < 1) tw = requestAnimationFrame(f); };
      tw = requestAnimationFrame(f);
    }
    const step = (d) => { if (st.closeI >= 0) { turnTo(Math.round(st.pos)); return; } turnTo(Math.round(st.pos) + d); };
    const show = (i) => { const n = st.set.turn.length, cur = Math.round(st.pos); let d = mod(i - cur, n); if (d > n / 2) d -= n; turnTo(cur + d, 700 + 250 * Math.abs(d)); };
    const showClose = (ci) => { cancelAnimationFrame(tw); st.closeI = ci; render(); };
    let tourT = 0;
    let touched = false, inView = false;
    function tour() { // keep turning slowly through the angles until the shopper takes over
      clearTimeout(tourT); if (touched || reduce || !inView) return;
      const go = () => { if (touched || !inView) return; turnTo(Math.round(st.pos) + 1, 1500); tourT = setTimeout(go, 3200); };
      tourT = setTimeout(go, 1400);
    }
    const stopTour = () => { touched = true; clearTimeout(tourT); };

    // drag or swipe to turn her round; hover (or press and hold on a phone) for the magnifier
    let drag = null, holdT = 0, holding = false;
    view.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.fr-arrow, .fr-full')) return;
      stopTour(); cancelAnimationFrame(tw);
      if (st.closeI >= 0) { st.closeI = -1; st.pos = Math.round(st.pos); render(); }
      drag = { x: e.clientX, pos: st.pos, moved: false, lastX: e.clientX, lastT: performance.now(), v: 0 };
      if (e.pointerType !== 'mouse') { const ev = { clientX: e.clientX, clientY: e.clientY, pointerType: e.pointerType }; holdT = setTimeout(() => { if (drag && !drag.moved) { holding = true; drag = null; moveLens(ev); } }, 380); }
    });
    view.addEventListener('pointermove', (e) => {
      if (holding) { moveLens(e); return; }
      if (drag) {
        const dx = e.clientX - drag.x;
        if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; clearTimeout(holdT); hideLens(); view.classList.add('turning'); }
        if (drag.moved) {
          st.pos = drag.pos - dx / (view.clientWidth * 0.75); render();
          const t = performance.now(); drag.v = (e.clientX - drag.lastX) / Math.max(1, t - drag.lastT); drag.lastX = e.clientX; drag.lastT = t;
        }
        return;
      }
      if (e.pointerType === 'mouse' && !e.target.closest('.fr-arrow, .fr-full')) moveLens(e); else if (e.pointerType === 'mouse') hideLens();
    });
    const end = () => {
      clearTimeout(holdT); view.classList.remove('turning');
      if (drag && drag.moved) { // carry on a little with the flick, then settle on the nearest angle
        const fling = -drag.v * 0.9; turnTo(Math.round(st.pos + Math.max(-1, Math.min(1, fling))), 650);
      }
      drag = null; if (holding) { holding = false; hideLens(); }
    };
    view.addEventListener('pointerup', end); view.addEventListener('pointercancel', end);
    view.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') clearTimeout(tourT); }); // hold still while someone looks closely
    view.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { if (drag) end(); hideLens(); tour(); } });
    view.addEventListener('contextmenu', (e) => e.preventDefault());
    view.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { stopTour(); step(1); e.preventDefault(); } if (e.key === 'ArrowLeft') { stopTour(); step(-1); e.preventDefault(); } });
    $('.fr-prev').onclick = () => { stopTour(); step(-1); };
    $('.fr-next').onclick = () => { stopTour(); step(1); };
    $('.fr-full').onclick = () => { stopTour(); hideLens(); if (window.XPZoom) XPZoom.open(all().map((f) => ({ src: f.src, label: PRODUCTS[st.piece].name + ' · ' + f.label })), st.i); };
    window.addEventListener('resize', () => render());

    const Z = 2.6; // magnification
    function moveLens(e) {
      const r = view.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) { hideLens(); return; }
      const im = framesEl.children[st.i]; if (!im || !im.naturalWidth) return;
      // the photo is drawn with object-fit: cover, so work out its drawn size and offset
      const ir = im.naturalWidth / im.naturalHeight, vr = r.width / r.height;
      const dw = ir > vr ? r.height * ir : r.width, dh = ir > vr ? r.height : r.width / ir;
      const ox = (r.width - dw) / 2, oy = (r.height - dh) / 2;
      const L = lens.offsetWidth || 170;
      lens.style.backgroundImage = `url("${im.currentSrc || im.src}")`;
      lens.style.backgroundSize = `${dw * Z}px ${dh * Z}px`;
      lens.style.backgroundPosition = `${-((x - ox) * Z - L / 2)}px ${-((y - oy) * Z - L / 2)}px`;
      const lift = e.pointerType === 'mouse' ? 0 : L * 0.6; // keep it above the finger
      lens.style.transform = `translate(${x - L / 2}px, ${y - L / 2 - lift}px)`;
      lens.classList.add('on'); view.classList.add('lensing');
    }
    function hideLens() { lens.classList.remove('on'); view.classList.remove('lensing'); }

    function setColour(c, spin) { if (c && c !== st.colour) { st.colour = c; buildViewer(spin); ui(); opts.onColour && opts.onColour(c); } }

    root.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || !root.contains(b)) return;
      if (b.dataset.i != null) { stopTour(); show(+b.dataset.i); }
      else if (b.dataset.ci != null) { stopTour(); showClose(+b.dataset.ci); }
      else if (b.dataset.piece) { st.piece = b.dataset.piece; st.colour = (st.tone ? colourFor(st.piece, st.tone) : PRODUCTS[st.piece].colours[0]).id; st.size = recommend(st.piece, st.body) || 18; buildViewer(true); ui(); }
      else if (b.dataset.tone) { st.tone = b.dataset.tone; store.set('xp-tone', st.tone); ui(); setColour(colourFor(st.piece, st.tone).id, false); }
      else if (b.dataset.colour) setColour(b.dataset.colour, false);
      else if (b.dataset.body) { st.custom = false; st.bodySize = +b.dataset.body; st.body = bodyOf(st.bodySize); st.size = recommend(st.piece, st.body) || 18; fillInputs(); ui(); }
      else if (b.dataset.try) { st.size = +b.dataset.try; ui(); }
      else if (b.dataset.unit) { if (st.unit !== b.dataset.unit) { st.unit = b.dataset.unit; fillInputs(); ui(); } }
      else if (b.classList.contains('fr-try-rec')) { st.size = recommend(st.piece, st.body); ui(); }
      else if (b.classList.contains('fr-mtoggle')) { const f = $('.fr-meas'), open = f.hidden; f.hidden = !open; b.setAttribute('aria-expanded', open); if (open) { fillInputs(); f.querySelector('input').focus(); } }
    });

    /* ----- size advice ----- */
    function fillInputs() { const k = st.unit === 'cm' ? 2.54 : 1; $$('.fr-in input').forEach((i) => { i.value = Math.round(st.body[i.name] * k * 2) / 2; i.step = st.unit === 'cm' ? 1 : 0.5; }); }
    $('.fr-meas').addEventListener('submit', (e) => e.preventDefault());
    $('.fr-meas').addEventListener('input', () => {
      const k = st.unit === 'cm' ? 2.54 : 1, v = {}; let bad = '';
      $$('.fr-in input').forEach((i) => { const n = parseFloat(i.value) / k; if (!isFinite(n)) bad = bad || 'Please fill in all three measurements.'; else if (n < LIMITS[i.name][0] || n > LIMITS[i.name][1]) bad = bad || `That ${NAMES[i.name].toLowerCase()} measurement looks unusual. Check the units.`; v[i.name] = n; });
      const err = $('.fr-err'); err.hidden = !bad; err.textContent = bad; if (bad) return;
      st.custom = true; st.body = v; st.size = recommend(st.piece, v) || 18; ui();
    });

    function ui() {
      const P0 = PRODUCTS[st.piece], cur = P0.colours.find((c) => c.id === st.colour) || P0.colours[0];
      $$('[data-piece]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.piece === st.piece));
      $$('[data-tone]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tone === st.tone));
      if (st.tone) {
        const best = colourFor(st.piece, st.tone), dark = TONES.find((t) => t.id === st.tone).dark ? 0 : 1;
        const one = P0.colours.length === 1;
        $('.fr-glow').innerHTML = `<span class="label muted">${one ? 'This piece comes in' : 'Our pick for your tone'}</span><b>${best.label}</b><span>${WHY[best.id] ? WHY[best.id][dark] : ''}</span>`;
      } else $('.fr-glow').innerHTML = '<span class="muted">Tap your tone and we will suggest the colour that glows on you.</span>';
      const best = st.tone && colourFor(st.piece, st.tone).id;
      $('.fr-swatches').innerHTML = P0.colours.length > 1 ? `<div class="fr-h"><span class="label">Colour · ${cur.label}</span></div><div class="swatches">${P0.colours.map((c) => `<button type="button" class="sw${c.id === best ? ' fr-best' : ''}" data-colour="${c.id}" aria-label="${c.label}${c.id === best ? ', suggested for you' : ''}" aria-pressed="${c.id === st.colour}" style="background:${c.hex}"></button>`).join('')}</div>` : '';
      $$('[data-body]').forEach((b) => b.setAttribute('aria-pressed', !st.custom && +b.dataset.body === st.bodySize));
      const rec = recommend(st.piece, st.body);
      $$('[data-try]').forEach((b) => { b.setAttribute('aria-pressed', +b.dataset.try === st.size); b.classList.toggle('fr-rec', +b.dataset.try === rec); });
      $$('[data-unit]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.unit === st.unit));
      $('.fr-read').innerHTML = `<li class="fr-read-h"><span class="label muted">UK ${st.size} ${st.custom ? 'on your measurements' : `on a UK ${st.bodySize} body`}</span></li>` +
        ZONES.map((z) => { const s = status(st.piece, z, st.body, st.size); return `<li class="fr-${s.k}"><span class="fr-dot"></span><span class="fr-z">${NAMES[z]}</span><b>${s.t}</b><span class="fr-s">${s.s}</span></li>`; }).join('');
      $('.fr-verdict').innerHTML = rec ? `<span class="label muted">Our size for you</span><span class="fr-big">UK ${rec}</span><span>${rec === st.size ? `is the best fit for the ${P0.name}.` : `would fit the ${P0.name} best. <button type="button" class="u fr-try-rec">Check it</button>`}</span>`
        : `<span class="label muted">Our size for you</span><span>Your measurements are above our UK 18. <a class="u" target="_blank" rel="noopener" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hello Xhayor Piece, my measurements are above UK 18. Can you help with the ' + P0.name + '?')}">Message us</a> and we will advise.</span>`;
      const ctaSize = rec || st.size;
      $('.fr-cta').innerHTML = opts.onChoose ? `<button type="button" class="btn fr-choose">Choose UK ${ctaSize}${P0.colours.length > 1 ? ' in ' + cur.label : ''}</button>` : `<a class="btn" href="${PURL(st.piece, st.colour)}">Shop the ${P0.name} in ${cur.label}</a>`;
      if (opts.onChoose) $('.fr-choose').onclick = () => opts.onChoose(ctaSize, st.colour);
    }

    if (st.tone && !opts.colour) st.colour = colourFor(st.piece, st.tone).id;
    buildViewer(false); ui();
    // turn while the viewer is on screen
    if (!reduce && 'IntersectionObserver' in window) new IntersectionObserver((es) => { inView = es[0].isIntersecting; if (inView) tour(); else clearTimeout(tourT); }, { threshold: 0.5 }).observe(view);
    return {
      setColour(c) { if (c && c !== st.colour) { st.colour = c; buildViewer(false); ui(); } },
      setPiece(p) { if (PRODUCTS[p] && p !== st.piece) { st.piece = p; st.colour = PRODUCTS[p].colours[0].id; buildViewer(true); ui(); } },
      setTry(z) { if (SIZES.includes(+z)) { st.size = +z; ui(); } }
    };
  }

  window.XPFit = { mount, recommend, status, colourFor, CHART };
})();
