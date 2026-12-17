/* Xhayor Piece — shared site chrome: header, footer, bag, size guide, motion. */
(function () {
  const page = document.body.dataset.page || '';
  const isHome = page === 'home';
  const NAV_L = [['shop.html', 'Shop', 'shop'], ['lookbook.html', 'Lookbook', 'lookbook'], ['about.html', 'Our story', 'about']];
  const NAV_R = [['size-guide.html', 'Size guide', 'size'], ['contact.html', 'Contact', 'contact']];
  const navLink = ([href, label, key], light) => `<a href="${href}" class="g${key === page ? ' is-active' : ''}"${light ? ' style="color:#fff"' : ''}>${label}</a>`;

  /* ---------- bag storage ---------- */
  let memBag = [];
  const readBag = () => { try { const v = JSON.parse(localStorage.getItem('xp-bag') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return memBag; } };
  const writeBag = (b) => { memBag = b; try { localStorage.setItem('xp-bag', JSON.stringify(b)); } catch (e) {} };
  const itemInfo = (it) => {
    const p = PRODUCTS[it.p]; if (!p) return null;
    const c = p.colours.find((x) => x.id === it.c) || p.colours[0];
    return { name: p.name, colour: c.label, size: it.size, amount: p.amount, img: B(c.imgs[0][0]) };
  };

  /* ---------- chrome markup ---------- */
  const announce = `<div class="announce" role="region" aria-label="Announcements"><div>
    <p><span class="lg">Order on WhatsApp — we typically reply within 10 minutes</span><span class="sm">Order on WhatsApp · Reply in 10 min</span></p>
    <p><span class="lg">UK sizes 6 to 18 · Size guide on every piece</span><span class="sm">UK sizes 6–18 · Size guide on each piece</span></p>
    <p>Embroidered with love in Abuja</p>
    <p><span class="lg">Order on WhatsApp — we typically reply within 10 minutes</span><span class="sm">Order on WhatsApp · Reply in 10 min</span></p></div></div>`;
  const headerInner = (light, logoH) => `
    <div class="hdr-in">
      <button type="button" class="menu-btn label" data-open="menu" aria-label="Open menu"${light ? ' style="color:#fff"' : ''}>Menu</button>
      <nav aria-label="Main">${NAV_L.map((n) => navLink(n, light)).join('')}</nav>
      <a href="index.html" class="logo" aria-label="Xhayor Piece, home"><img src="${light ? LOGO.white : LOGO.ink}" alt="Xhayor"${logoH ? ` style="height:${logoH}"` : ''}></a>
      <div class="right">${NAV_R.map((n) => navLink(n, light).replace('class="g', 'class="hide-m g')).join('')}
        <button type="button" class="bag-btn" data-open="bag"${light ? ' style="color:#fff"' : ''}>Bag (<span class="bag-n">0</span>)</button></div>
    </div>`;
  const header = isHome
    ? `<header class="hdr hdr-over">${headerInner(true)}</header><div class="hdr hdr-stuck">${headerInner(false)}</div>`
    : `<header class="hdr" style="position:sticky;top:0">${headerInner(false)}</header>`;
  const footer = `<footer class="ftr" id="contact-footer"><div class="wrap">
    <div class="cols">
      <div class="news">
        <span class="label k">Join the list · Coming soon</span>
        <p class="lead" style="font-size:clamp(28px,2.6vw,36px);margin:0">Be the first to see <em>new pieces</em>, discounts and updates.</p>
        <!-- mailing list form goes back here once there is an email service; until then say so honestly -->
        <p style="margin:0;color:#C9C0B6;line-height:1.7">Our mailing list opens soon. Until then, see new pieces first on <a class="u" href="https://www.instagram.com/xhayorpiece/" target="_blank" rel="noopener">Instagram</a> or ask us on <a class="u" href="https://wa.me/${WHATSAPP}" target="_blank" rel="noopener">WhatsApp</a>.</p>
      </div>
      <div class="links">
        <div><span class="label k" style="margin-bottom:6px">Shop</span>${ORDER.map((k) => `<a class="g" href="${PURL(k)}">${PRODUCTS[k].name}</a>`).join('')}<a class="g" href="shop.html">Shop all</a></div>
        <div><span class="label k" style="margin-bottom:6px">Explore</span><a class="g" href="lookbook.html">Lookbook</a><a class="g" href="about.html">Our story</a><a class="g" href="size-guide.html">Size guide</a></div>
        <div><span class="label k" style="margin-bottom:6px">Client care</span><a class="g" href="contact.html">Contact &amp; ordering</a><a class="g" href="https://wa.me/${WHATSAPP}" target="_blank" rel="noopener">WhatsApp</a><a class="g" href="tel:+2349076667371">+234 907 666 7371</a><a class="g" href="https://www.instagram.com/xhayorpiece/" target="_blank" rel="noopener">Instagram</a></div>
      </div>
    </div>
    <div class="big r"><img src="${LOGO.white}" alt="Xhayor"></div>
    <div class="base"><span>© 2026 Xhayor Piece</span><span>FCT, Abuja, Nigeria</span></div>
  </div></footer>`;
  const overlays = `
    <div class="scrim" data-close></div>
    <aside class="drawer" role="dialog" aria-modal="true" aria-label="Your bag">
      <div class="hd"><h2 class="h-md">Your bag</h2><button class="x" type="button" data-close aria-label="Close bag">×</button></div>
      <div class="bag-items"></div>
      <div class="bag-foot"><div class="t"><span>Total</span><span class="bag-total"></span></div>
        <p class="muted" style="margin:0;font-size:13px">Orders are confirmed on WhatsApp. Tap below and your order is ready to send.</p>
        <a class="btn btn-block bag-wa" target="_blank" rel="noopener" href="#">Order on WhatsApp</a></div>
    </aside>
    <div class="modal" role="dialog" aria-modal="true" aria-label="Size guide"><div class="box">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h2 class="h-md">Size <em>guide</em></h2><button class="x" type="button" data-close aria-label="Close size guide">×</button></div>
      <p class="muted" style="margin:0 0 18px;font-size:13px">Measurements in inches, with centimetres in brackets.</p>
      ${guideTable()}
      <p style="margin:20px 0 0;font-size:14px">If you are between sizes, we recommend sizing up. <a class="u" href="size-guide.html">How to measure</a></p>
    </div></div>
    <nav class="mnav" aria-label="Menu"><div class="top"><img src="${LOGO.white}" alt="Xhayor" style="height:34px;width:auto"><button class="x" type="button" data-close aria-label="Close menu" style="color:#fff;border-color:rgba(255,255,255,.3)">×</button></div>
      <ul>${[['index.html', 'Home'], ...NAV_L, ...NAV_R].map(([h, l], i) => `<li style="animation-delay:${0.08 * i}s"><a href="${h}">${l}</a></li>`).join('')}</ul>
      <a class="label" href="https://wa.me/${WHATSAPP}" target="_blank" rel="noopener" style="color:#A79E94">Order on WhatsApp</a></nav>
    <div class="toast" role="status" aria-live="polite"></div>`;
  function guideTable() {
    return `<table class="guide"><thead><tr><th>UK size</th><th>Bust</th><th>Waist</th><th>Hips</th></tr></thead><tbody>${GUIDE.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }

  document.body.insertAdjacentHTML('afterbegin', announce + header);
  const foot = document.getElementById('site-footer');
  (foot || document.body).insertAdjacentHTML(foot ? 'beforebegin' : 'beforeend', footer);
  if (foot) foot.remove();
  document.body.insertAdjacentHTML('beforeend', overlays);

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const scrim = $('.scrim'), drawer = $('.drawer'), modal = $('.modal'), mnav = $('.mnav'), toastEl = $('.toast');
  let lastFocus = null;
  function open(which) {
    lastFocus = document.activeElement;
    closeAll(true);
    if (which === 'bag') { renderBag(); drawer.classList.add('on'); scrim.classList.add('on'); setTimeout(() => $('.x', drawer).focus(), 50); }
    if (which === 'guide') { modal.classList.add('on'); scrim.classList.add('on'); setTimeout(() => $('.x', modal).focus(), 50); }
    if (which === 'menu') { mnav.classList.add('on'); setTimeout(() => $('.x', mnav).focus(), 50); }
    document.documentElement.style.overflow = 'hidden';
  }
  function closeAll(silent) {
    [drawer, modal, mnav, scrim].forEach((e) => e.classList.remove('on'));
    document.documentElement.style.overflow = '';
    if (!silent && lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); open(o.dataset.open); return; }
    if (e.target.closest('[data-close]') || e.target === modal) { closeAll(); return; }
    const rm = e.target.closest('[data-remove]'); if (rm) { const b = readBag(); b.splice(+rm.dataset.remove, 1); writeBag(b); renderBag(); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });

  function renderBag() {
    const bag = readBag();
    $$('.bag-n').forEach((n) => (n.textContent = bag.length));
    const items = bag.map(itemInfo).filter(Boolean);
    $('.bag-items').innerHTML = items.length ? items.map((it, i) => `<div class="bag-item"><img src="${it.img}" alt=""><div style="display:flex;flex-direction:column;gap:2px"><span class="n">${it.name}</span><span class="s">${it.colour} · UK ${it.size}</span><span>${naira(it.amount)}</span><button type="button" data-remove="${i}">Remove</button></div></div>`).join('')
      : `<p class="muted" style="margin:0">Your bag is empty. Pick a piece, choose your size and add it here.</p><a class="btn btn-ghost" href="shop.html" style="margin-top:24px;align-self:flex-start">Shop the collection</a>`;
    const total = items.reduce((t, it) => t + it.amount, 0);
    $('.bag-foot').style.display = items.length ? '' : 'none';
    $('.bag-total').textContent = naira(total);
    const msg = 'Hello Xhayor Piece, I would like to order:\n' + items.map((it, i) => `${i + 1}. ${it.name} — ${it.colour}, UK ${it.size} — ${naira(it.amount)}`).join('\n') + '\nTotal: ' + naira(total);
    $('.bag-wa').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
  }
  function toast(t) { toastEl.textContent = t; toastEl.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.classList.remove('on'), 2200); }

  /* ---------- motion ---------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }) : null;
  function observe() { $$('.r:not([data-o]), .mask:not([data-o])').forEach((el) => { el.dataset.o = 1; io ? io.observe(el) : el.classList.add('is-in'); }); }
  if (isHome) {
    const stuck = $('.hdr-stuck');
    const onS = () => stuck.classList.toggle('on', (window.scrollY || 0) > Math.max(560, window.innerHeight * 0.8));
    window.addEventListener('scroll', onS, { passive: true }); onS();
  }
  $$('video[autoplay]').forEach((v) => { v.muted = true; const p = v.play && v.play(); if (p && p.catch) p.catch(() => {}); });
  // Videos below the fold (<video data-src>) only download when they come near the screen.
  // On data-saver or 2G connections they stay as their still poster image.
  const conn = navigator.connection || {};
  const saveData = !!conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');
  const playV = (v) => { v.muted = true; const p = v.play && v.play(); if (p && p.catch) p.catch(() => {}); };
  // Sharp videos come in three formats: AV1 (smallest), HEVC (iPhone/Mac), H.264 (works everywhere).
  // bestVideo('a/hero-land-v2', 1920, 1080) picks the best one this device plays smoothly.
  const FORMATS = [['av1', 'video/mp4; codecs="av01.0.12M.08"'], ['hevc', 'video/mp4; codecs="hvc1.1.6.L150.B0"']];
  function bestVideo(base, w, h) {
    const h264 = base + '-h264.mp4';
    const probe = document.createElement('video');
    const ok = FORMATS.filter(([, t]) => probe.canPlayType && probe.canPlayType(t) === 'probably');
    if (!ok.length) return Promise.resolve(h264);
    if (!navigator.mediaCapabilities || !navigator.mediaCapabilities.decodingInfo) return Promise.resolve(base + '-' + ok[0][0] + '.mp4');
    return ok.reduce((p, [id, t]) => p.then((found) => found || navigator.mediaCapabilities.decodingInfo({ type: 'file', video: { contentType: t, width: w, height: h, bitrate: 4000000, framerate: 30 } })
      .then((r) => (r.supported && r.smooth ? base + '-' + id + '.mp4' : null)).catch(() => null)), Promise.resolve(null)).then((f) => f || h264);
  }
  const loadV = (v) => { const go = (src) => { v.src = src; playV(v); }; if (v.dataset.base) bestVideo(v.dataset.base, +v.dataset.w, +v.dataset.h).then(go); else go(v.dataset.src); v.removeAttribute('data-src'); };
  const vio = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const v = e.target; vio.unobserve(v); loadV(v); }), { rootMargin: '300px 0px' }) : null;
  function lazyVideos() { if (saveData) return; $$('video[data-src], video[data-base]').forEach((v) => { if (v.dataset.lv) return; v.dataset.lv = 1; vio ? vio.observe(v) : loadV(v); }); }
  lazyVideos();
  // photos fade in gently as they arrive instead of popping in
  const loaded = (im) => im.classList.add('ld');
  document.addEventListener('load', (e) => { if (e.target.tagName === 'IMG') loaded(e.target); }, true);
  document.addEventListener('error', (e) => { if (e.target.tagName === 'IMG') loaded(e.target); }, true);
  $$('img').forEach((im) => { if (im.complete) loaded(im); });
  // Floating WhatsApp button on every page
  document.body.insertAdjacentHTML('beforeend', `<a class="wa-fab" href="https://wa.me/${WHATSAPP}" target="_blank" rel="noopener" aria-label="Chat with Xhayor Piece on WhatsApp"><svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true"><path fill="#fff" d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.7L3 29l6.9-2.2c1.9 1 4 1.6 6.1 1.6 7 0 12.7-5.7 12.7-12.7S23 3 16 3zm0 23.2c-2 0-3.9-.5-5.5-1.5l-.4-.2-4.1 1.3 1.3-4-.3-.4c-1.1-1.7-1.7-3.7-1.7-5.7C5.3 9.8 10.1 5 16 5s10.7 4.8 10.7 10.6S21.9 26.2 16 26.2zm5.9-8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.8 5 .8.4 1.4.6 1.9.7.8.3 1.6.2 2.2.1.7-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.7-.4z"/></svg></a>`);
  // on phones the WhatsApp button appears once you scroll past the first screen, so it never covers the opening view
  const fab = () => document.body.classList.toggle('fab-on', scrollY > innerHeight * 0.6);
  addEventListener('scroll', fab, { passive: true }); fab();
  // soft page transition between pages of the site
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const href = a.getAttribute('href'); if (!href || href.startsWith('#') || /^(https?:|tel:|mailto:)/.test(href)) return;
    if (href.split('#')[0] === location.pathname.split('/').pop() && href.includes('#')) return;
    e.preventDefault(); document.body.classList.add('xp-leaving'); setTimeout(() => (location.href = href), 380);
  });
  window.addEventListener('pageshow', (e) => { if (e.persisted) document.body.classList.remove('xp-leaving'); });

  /* reviews and delivery: shown only when there is real information in data.js */
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function reviews(pid) {
    const list = (typeof REVIEWS !== 'undefined' ? REVIEWS : []).filter((r) => !pid || !r.piece || r.piece === pid);
    if (!list.length) return '';
    const avg = list.reduce((s, r) => s + (r.stars || 5), 0) / list.length;
    const stars = (n) => '<span class="rv-stars" aria-label="' + n + ' out of 5">' + '★'.repeat(Math.round(n)) + '<i>' + '★'.repeat(5 - Math.round(n)) + '</i></span>';
    return '<div class="rv"><div class="rv-h"><span class="label muted">Reviews</span><h2 class="h-lg">Worn &amp; <em>loved</em></h2><p class="muted">' + stars(avg) + ' ' + avg.toFixed(1) + ' from ' + list.length + ' review' + (list.length > 1 ? 's' : '') + '</p></div><div class="rv-list">' +
      list.map((r) => '<figure class="rv-card r">' + stars(r.stars || 5) + '<blockquote>' + esc(r.text) + '</blockquote><figcaption><span><b>' + esc(r.name) + '</b>' + (r.city ? ' · ' + esc(r.city) : '') + '</span>' + (r.piece && PRODUCTS[r.piece] ? '<span class="muted">' + PRODUCTS[r.piece].name + (r.size ? ' · UK ' + esc(r.size) : '') + '</span>' : '') + '</figcaption></figure>').join('') + '</div></div>';
  }
  function delivery() {
    const D = typeof DELIVERY !== 'undefined' ? DELIVERY : {};
    const rows = [['Where we deliver', D.where], ['How long it takes', D.time], ['Delivery fee', D.cost], ['Returns &amp; exchanges', D.returns]].filter((x) => x[1]);
    return rows.map(([k, v]) => '<p><b>' + k + '.</b> ' + esc(v) + '</p>').join('');
  }

  window.XP = {
    reviews, delivery,
    observe, toast, open, guideTable, lazyVideos, bestVideo, saveData,
    addToBag(p, c, size) { const b = readBag(); b.push({ p, c, size }); writeBag(b); renderBag(); toast('Added to your bag'); setTimeout(() => open('bag'), 350); },
    card(pid, cid, opts) {
      const p = PRODUCTS[pid], col = p.colours.find((x) => x.id === cid) || p.colours[0];
      const card = CARDS.find((c) => c[0] === pid && c[1] === col.id);
      const a = card ? card[3] : col.imgs[0][0], b = card ? card[4] : (col.imgs[1] || col.imgs[0])[0];
      return `<a class="card${opts && opts.reveal === false ? '' : ' r'}" href="${PURL(pid, col.id)}"${opts && opts.delay ? ` style="transition-delay:${opts.delay}s"` : ''}>
        <div class="ph swap zoom"><img src="${B(a)}" alt="${p.name} in ${col.label.toLowerCase()}" loading="lazy"><img class="b" src="${B(b)}" alt="" loading="lazy"></div>
        <span class="nm">${p.name}</span><span class="meta"><span>${col.label}</span><b>${p.price}</b></span></a>`;
    }
  };
  renderBag();
  requestAnimationFrame(observe);
})();
