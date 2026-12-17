// Xhayor Piece — SEO build. Run from the site folder:  node tools/build.js
// - writes zuri-dress.html, sia-set.html, solan-set.html, nomi-set.html from product.html
// - adds canonical, full link-preview tags (WhatsApp/Instagram/Facebook/X) and JSON-LD to every page
// - writes sitemap.xml and robots.txt
// Safe to run again. When the site moves to xhayor.com, change SITE below and run it again.
const fs = require('fs'), path = require('path'), vm = require('vm');

const SITE = 'https://xhayor.vercel.app';
const ROOT = path.join(__dirname, '..');
const PAGES = ['index.html', 'shop.html', 'lookbook.html', 'about.html', 'size-guide.html', 'contact.html'];
const DEFAULT_IMG = 'a/be1248035a5889f9a1ebb203a18e7fbd.jpg';

const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/data.js'), 'utf8') + ';this.D={PRODUCTS,ORDER,SLUG,WHATSAPP,SIZES};', ctx);
const { PRODUCTS, ORDER, SLUG, WHATSAPP, SIZES } = ctx.D;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const abs = (p) => SITE + '/' + p.replace(/^\//, '');
const urlFor = (file) => file === 'index.html' ? SITE + '/' : abs(file);

const ORG = {
  '@type': 'ClothingStore', '@id': SITE + '/#store', name: 'Xhayor Piece', url: SITE + '/',
  logo: abs('a/0250b71352e9ce602aa19813cee1fb94.png'), image: abs(DEFAULT_IMG),
  description: 'Statement sets from Abuja, embroidered with love. UK sizes 6 to 18. Order on WhatsApp.',
  telephone: '+' + WHATSAPP, priceRange: '₦65,000 – ₦125,000',
  address: { '@type': 'PostalAddress', addressLocality: 'Abuja', addressRegion: 'FCT', addressCountry: 'NG' },
  sameAs: ['https://www.instagram.com/xhayorpiece/']
};

function seoBlock({ title, desc, url, img, type, jsonld }) {
  return `<!-- seo:start (written by tools/build.js) -->
<link rel="canonical" href="${url}">
<meta property="og:type" content="${type || 'website'}">
<meta property="og:site_name" content="Xhayor Piece">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${abs(img)}">
<meta property="og:locale" content="en_NG">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${abs(img)}">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': jsonld })}</script>
<!-- seo:end -->`;
}

function applyHead(html, opts) {
  html = html.replace(/<!-- seo:start[\s\S]*?<!-- seo:end -->\n?/, '');
  html = html.replace(/<meta property="og:(title|description|image)"[^>]*>\n?/g, '');
  if (opts.title) html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(opts.title)}</title>`);
  if (opts.desc) html = html.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(opts.desc)}">`);
  const title = opts.title || (html.match(/<title>([^<]*)<\/title>/) || [])[1];
  const desc = opts.desc || (html.match(/<meta name="description" content="([^"]*)">/) || [])[1];
  return html.replace(/(<meta name="theme-color"[^>]*>)/, `${seoBlock({ ...opts, title, desc })}\n$1`);
}

const written = [];
for (const file of PAGES) {
  const f = path.join(ROOT, file);
  const html = fs.readFileSync(f, 'utf8').replace(/&amp;/g, '&');
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
  const jsonld = [ORG, { '@type': 'WebPage', name: title, url: urlFor(file), isPartOf: { '@id': SITE + '/#store' } }];
  if (file === 'index.html') jsonld.push({ '@type': 'WebSite', name: 'Xhayor Piece', url: SITE + '/' });
  fs.writeFileSync(f, applyHead(fs.readFileSync(f, 'utf8'), { url: urlFor(file), img: DEFAULT_IMG, jsonld }));
  written.push(file);
}

const tpl = fs.readFileSync(path.join(ROOT, 'product.html'), 'utf8');
for (const pid of ORDER) {
  const P = PRODUCTS[pid], file = SLUG[pid] + '.html', url = abs(file), c0 = P.colours[0];
  const img = 'a/' + c0.imgs[0][0] + '.jpg';
  const product = {
    '@type': 'Product', name: P.name, description: P.desc, brand: { '@type': 'Brand', name: 'Xhayor Piece' }, url,
    image: P.colours.flatMap((c) => c.imgs.slice(0, 2).map(([id]) => abs('a/' + id + '.jpg'))),
    size: SIZES.map((s) => 'UK ' + s),
    color: P.colours.map((c) => c.label).join(', '),
    offers: P.colours.map((c) => ({ '@type': 'Offer', url: url + '?c=' + c.id, priceCurrency: 'NGN', price: P.amount, availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition', seller: { '@id': SITE + '/#store' } }))
  };
  const crumbs = { '@type': 'BreadcrumbList', itemListElement: [['Home', SITE + '/'], ['Shop', abs('shop.html')], [P.name, url]].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: u })) };
  let html = applyHead(tpl, { title: P.name + ' — Xhayor Piece', desc: P.desc, url, img, type: 'product', jsonld: [ORG, product, crumbs] });
  html = html.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(P.desc)}">`)
    .replace('<body data-page="product">', `<body data-page="product" data-p="${pid}">`)
    .replace('<span id="crumb"></span>', `<span id="crumb">${esc(P.name)}</span>`)
    .replace(/(<h1[^>]*id="pname"[^>]*>)<\/h1>/, `$1${esc(P.name)}</h1>`)
    .replace('<span id="pprice" style="font-size:18px;letter-spacing:.02em"></span>', `<span id="pprice" style="font-size:18px;letter-spacing:.02em">${P.price}</span>`)
    .replace(/(<p id="pdesc"[^>]*>)<\/p>/, `$1${esc(P.desc)}</p>`)
    .replace('<img id="main-img" alt="">', `<img id="main-img" src="${img}" alt="${esc(P.name + ' in ' + c0.label.toLowerCase())}">`)
    .replace(/<!-- product template[\s\S]*?-->\n?/, '');
  fs.writeFileSync(path.join(ROOT, file), html);
  written.push(file);
}

// product.html itself only forwards old links: keep it out of search results
fs.writeFileSync(path.join(ROOT, 'product.html'), tpl.replace(/<!-- seo:start[\s\S]*?<!-- seo:end -->\n?/, '')
  .replace(/<meta name="robots"[^>]*>\n?/, '').replace(/(<meta name="viewport"[^>]*>)/, '$1\n<meta name="robots" content="noindex, follow">'));

// Stamp css/js links with a content hash (site.css?v=ab12cd34) so browsers never mix
// a new page with an old cached script.
const crypto = require('crypto');
const stamp = {};
for (const a of ['css/site.css', 'js/data.js', 'js/app.js', 'js/fit.js', 'js/zoom.js']) stamp[a] = crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, a))).digest('hex').slice(0, 8);
for (const f of fs.readdirSync(ROOT).filter((n) => n.endsWith('.html'))) {
  const p = path.join(ROOT, f), before = fs.readFileSync(p, 'utf8');
  const after = before.replace(/(["\/])(css\/site\.css|js\/data\.js|js\/app\.js|js\/fit\.js|js\/zoom\.js)(\?v=[0-9a-f]+)?"/g, (m, q, a) => `${q}${a}?v=${stamp[a]}"`);
  if (after !== before) fs.writeFileSync(p, after);
}

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${written.map((f) => `  <url><loc>${urlFor(f)}</loc><lastmod>${today}</lastmod><priority>${f === 'index.html' ? '1.0' : f.includes('-set') || f.includes('-dress') ? '0.9' : '0.7'}</priority></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *
Allow: /
Disallow: /product.html

Sitemap: ${SITE}/sitemap.xml
`);
console.log('Built for', SITE + ':', written.join(', '), '+ sitemap.xml, robots.txt');
