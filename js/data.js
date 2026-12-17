

const B = (id) => 'a/' + id + '.jpg';
const PRODUCTS = {
  zuri: {
    name: 'Zuri Dress', set: 'Set 01', price: '₦65,000',
    desc: 'A statement mini with a rolled collar that sits off one shoulder. The body and sleeves billow into one oversized puff, the cuffs gather and tie at the wrist, and the skirt finishes in two bubble tiers that bounce as you walk.',
    specs: [{ k: 'Collar', v: 'Off-the-shoulder, rolled' }, { k: 'Sleeves', v: 'Balloon, tie cuffs' }, { k: 'Skirt', v: 'Double-tiered bubble' }],
    capA: 'The rolled collar', capB: 'The tie cuffs',
    colours: [
      { id: 'red', label: 'Red', hex: '#7A1620',
        imgs: [['4334868ddbef9f577c2430336eceba46', 'Front view'], ['21782eae5eaa219032623ef5688d313c', 'Posed'], ['cd75625b84eaeedfe24b3a8833734aa8', 'Side view'], ['e7edefa2fbccdf157f46b89de5e63878', 'Back view']],
        dA: ['b7a4ed6668aabe00b8637d55b8cd1e86', '4 / 5'], dB: ['5497700f19612058c6af48233a371772', '2 / 3'] },
      { id: 'black', label: 'Black', hex: '#141212',
        imgs: [['0322181f04284f4c8ce9daf20cf52376', 'Front view'], ['1b196f893e5f01f2a3faa2a8f9b7196c', 'Posed'], ['dabc82c4d40fbab98f7cf04117829430', 'Side view'], ['d3b642f8846b4a955aca3564da3c5a7d', 'Back view']],
        dA: ['2b95d396a5a63ef01a2a6ab1e17df6f8', '4 / 5'], dB: ['dbd5c1dd612f58879bdf78862fe91651', '2 / 3'] }
    ]
  },
  sia: {
    name: 'Sia Set', set: 'Set 02', price: '₦65,000',
    desc: 'A two-piece in fringed, textured weave. A braided rope halter crosses at the throat, the top falls into an asymmetric handkerchief hem that trails to one side, and wide-leg trousers in the same colour finish the set.',
    specs: [{ k: 'Neck', v: 'Braided rope halter' }, { k: 'Top', v: 'Fringed weave, asymmetric hem' }, { k: 'Trousers', v: 'Wide-leg, matching' }],
    capA: 'The braided halter', capB: 'The fringed hem',
    colours: [
      { id: 'red', label: 'Red', hex: '#9B1B26',
        imgs: [['67205af6b55a7accb1acec506bb24118', 'Front view'], ['0b3c6c52117922fcb611fa90892b96cb', 'Walking'], ['59333b2e5d00ce12324e95c1b8d895bc', 'Styled pose'], ['bb9be0d90757adc7dd7474eb50c15e32', 'Halter detail pose'], ['79d061d15ae6bd8d5c4e8518ca6879cb', 'Side view'], ['c5bd7daa1f6e8b8f60251c447911621d', 'Back view']],
        dA: ['e4a303312a7ae633f317d703105ee3be', '4 / 5'], dB: ['7753968f41037e1955fccff89d8356f3', '4 / 5'] },
      { id: 'navy', label: 'Navy', hex: '#1E2A4A',
        imgs: [['8db7871a93d708f1d375d408348db807', 'Front view'], ['3b525541172f4fbfa38d55efbb2631c1', 'Walking'], ['bdce1cff65ed8f246abe84ac292889c5', 'Styled pose'], ['8b8bf1d9aa61afdf16e8bf66e00c3634', 'Halter detail pose'], ['ad68a9219c7e9c5d1c1528ff62320cb7', 'Side view']],
        dA: ['9b110f4459c20c4ed63808a8ba68d7e0', '4 / 5'], dB: ['e781da57ce3ba85d7a7356df581ad7bd', '4 / 5'] },
      { id: 'cream', label: 'Cream', hex: '#EFE6D6',
        imgs: [['8476555cfad8d8f6cfe307a68c31068d', 'Front view'], ['b20b285f2a60c6ecc744bbd3f393abda', 'Walking'], ['7fa56dc31104c4743538d862565af171', 'Styled pose'], ['aa7496cce31c22ce6096b24aa4503a82', 'Halter detail pose'], ['1b1740925797ed0a7d6ff0330ad83074', 'Side view']],
        dA: ['6d9a250918d5c3a5d5fbf5096a8c5d25', '4 / 5'], dB: ['3e9af5cf64fcab40f576b3b834451dae', '4 / 5'] }
    ]
  }
};
PRODUCTS.solan = {
    name: 'Solan Set', set: 'Set 03', price: '₦75,000',
    desc: 'An oversized polka-dot blouse with a high stand collar, a front that splits open at the hem and an open slit down the back. The balloon sleeves are ruched along the arm with drawstring ties, and a full black maxi skirt with a tie waist finishes the set.',
    specs: [{ k: 'Collar', v: 'High stand collar' }, { k: 'Back', v: 'Open slit' }, { k: 'Sleeves', v: 'Ruched balloon, drawstring ties' }, { k: 'Skirt', v: 'Black maxi, tie waist' }],
    capA: 'The high collar', capB: 'The ruched sleeve ties',
    colours: [
      { id: 'black', label: 'Black polka dot', hex: '#141212',
        imgs: [['99d580aca88516babb1383ead8d4f076', 'Front view'], ['0269132567ffc834a6c35881f8b278ca', 'Walking'], ['4daa45c498130ee8dd714e4c2f3016fc', 'Side view'], ['2d8f566ca46995e672640436b00fe310', 'Back view']],
        dA: ['aa76da92438b9ffe24def10ea4aeb0fa', '4 / 5'], dB: ['94875f254b2a288f75cee27bc79964c2', '4 / 5'] },
      { id: 'white', label: 'White polka dot', hex: '#F5F2EC',
        imgs: [['d25a59ecb2012ac8e9d0834b6542d848', 'Front view'], ['02865d6b6222745ce854f46befc34b71', 'Walking'], ['ab570d7f1cad710dd46b5a00d589d0b3', 'Side view'], ['8e531d52cfe07ebfce7f99adab7e5e63', 'Back view']],
        dA: ['11e87306a3d76edc77d7cf39fc542018', '4 / 5'], dB: ['5167c75fa1552495235fde1a108a7e13', '4 / 5'] }
    ]
};
PRODUCTS.nomi = {
    name: 'Nomi Set', set: 'Set 04', price: '₦125,000',
    desc: 'A sheer leopard-print crop top with a plunging V-neck edged in a pleated royal-blue ruffle, a blue banded waist and wide bell sleeves that float as you move. The high-waisted royal-blue skirt puffs into a bubble tier at the hip, then falls into a long, flared maxi.',
    specs: [{ k: 'Neckline', v: 'Plunging V, blue ruffle trim' }, { k: 'Sleeves', v: 'Sheer leopard bell sleeves' }, { k: 'Skirt', v: 'Bubble tier into flared maxi' }],
    capA: 'The ruffled V-neck', capB: 'The bubble skirt',
    colours: [
      { id: 'leopard', label: 'Leopard & royal blue', hex: '#233C8E',
        imgs: [['3e73c5947e63b29e153902a488a78837', 'Front view'], ['4678d861373641ecd6771016179aab02', 'Walking'], ['cb3450bb6b976594a9057b4249c69100', 'Side view'], ['cf1632bf95fbb9c5f3674494ce5ba178', 'Back view'], ['6b5fd9e3a6b91d7e78229de5d15b01e4', 'Sleeve detail']],
        dA: ['8205eee86ebba256c4ec51dd5781e3f6', '4 / 5'], dB: ['ce2dc583ce57a856c8da789ba943f072', '4 / 5'] }
    ]
};
const SIZES = [6, 8, 10, 12, 14, 16, 18];
const WHATSAPP = '2349076667371';

/* Real customer reviews only, added with the customer's permission. Each one:
   { name: 'Amaka O.', city: 'Abuja', piece: 'zuri', size: 12, stars: 5, text: 'The collar sits beautifully...' }
   piece is one of zuri, sia, solan, nomi (or leave it out for a general review). Nothing shows until there is at least one. */
const REVIEWS = [];

/* Delivery and returns, in your own words. Leave a line empty ('') to hide it. */
const DELIVERY = {
  where: '',   // e.g. 'We deliver across Nigeria, and abroad on request.'
  time: '',    // e.g. 'Abuja: 1 to 2 working days. Other states: 3 to 5 working days.'
  cost: '',    // e.g. 'Delivery fee is confirmed with your order on WhatsApp.'
  returns: ''  // e.g. 'Exchanges within 7 days if the piece is unworn and tagged.'
};
const GUIDE = [
  ['6', '31–32" (79–81 cm)', '24–25" (61–64 cm)', '34–35" (86–89 cm)'],
  ['8', '33–34" (84–86 cm)', '26–27" (66–69 cm)', '36–37" (91–94 cm)'],
  ['10', '35–36" (89–91 cm)', '28–29" (71–74 cm)', '38–39" (97–99 cm)'],
  ['12', '37–38" (94–97 cm)', '30–31" (76–79 cm)', '40–41" (102–104 cm)'],
  ['14', '39–41" (99–104 cm)', '32–34" (81–86 cm)', '42–44" (107–112 cm)'],
  ['16', '42–44" (107–112 cm)', '35–37" (89–94 cm)', '45–47" (114–119 cm)'],
  ['18', '45–47" (114–119 cm)', '38–40" (97–102 cm)', '48–50" (122–127 cm)']
];
PRODUCTS.zuri.amount = 65000; PRODUCTS.sia.amount = 65000; PRODUCTS.solan.amount = 75000; PRODUCTS.nomi.amount = 125000;
const CARDS = [
  ['zuri', 'red', 'Zuri Dress — Red', '4334868ddbef9f577c2430336eceba46', 'e7edefa2fbccdf157f46b89de5e63878'],
  ['zuri', 'black', 'Zuri Dress — Black', '0322181f04284f4c8ce9daf20cf52376', 'd3b642f8846b4a955aca3564da3c5a7d'],
  ['sia', 'red', 'Sia Set — Red', '67205af6b55a7accb1acec506bb24118', 'c5bd7daa1f6e8b8f60251c447911621d'],
  ['sia', 'navy', 'Sia Set — Navy', '8db7871a93d708f1d375d408348db807', 'bdce1cff65ed8f246abe84ac292889c5'],
  ['sia', 'cream', 'Sia Set — Cream', '8476555cfad8d8f6cfe307a68c31068d', '7fa56dc31104c4743538d862565af171'],
  ['solan', 'black', 'Solan Set — Black', '99d580aca88516babb1383ead8d4f076', '2d8f566ca46995e672640436b00fe310'],
  ['solan', 'white', 'Solan Set — White', 'd25a59ecb2012ac8e9d0834b6542d848', '8e531d52cfe07ebfce7f99adab7e5e63'],
  ['nomi', 'leopard', 'Nomi Set', '3e73c5947e63b29e153902a488a78837', '4678d861373641ecd6771016179aab02']
];
const TILE_IMG = { zuri: '21782eae5eaa219032623ef5688d313c', sia: '67205af6b55a7accb1acec506bb24118', solan: '99d580aca88516babb1383ead8d4f076', nomi: '3e73c5947e63b29e153902a488a78837' };
const STEPS = [
  { title: 'Choose your piece', body: 'Browse the collection and pick your colour. Every piece comes in UK sizes 6 to 18.' },
  { title: 'Find your fit', body: 'Check your bust, waist and hips against the size guide. If you are between sizes, we recommend sizing up.' },
  { title: 'Order on WhatsApp', body: 'Add pieces to your bag and tap Order on WhatsApp. Your order arrives ready to send, and we typically reply within 10 minutes.' }
];

PRODUCTS.nomi.motion = 'a/nomi-motion.mp4';
PRODUCTS.solan.motion = 'a/solan-motion.mp4'; PRODUCTS.solan.motionFor = 'black'; // the video shows the black polka dot
PRODUCTS.zuri.motion = 'a/zuri-motion.mp4'; PRODUCTS.zuri.motionFor = 'black'; // the video shows the black dress
PRODUCTS.sia.motion = 'a/hero-port-v2-h264.mp4'; PRODUCTS.sia.poster = 'a/hero-port-v2.jpg';
const ORDER = ['zuri', 'sia', 'solan', 'nomi'];
// Each piece has its own page (built by tools/build.js), e.g. zuri-dress.html
const SLUG = { zuri: 'zuri-dress', sia: 'sia-set', solan: 'solan-set', nomi: 'nomi-set' };
const PURL = (p, c) => SLUG[p] + '.html' + (c ? '?c=' + c : '');
const LOGO = { white: 'a/28644d0a35bb700b44934f317d886979.png', ink: 'a/0250b71352e9ce602aa19813cee1fb94.png', mono: 'a/43330b9f32b5fc83d3feb842ec685f4d.png' };
const HERO_VIDEO = { base: 'a/hero-port-v2', poster: 'a/hero-port-v2.jpg' };
const naira = (n) => '\u20A6' + n.toLocaleString('en-NG');
