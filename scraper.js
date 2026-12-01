import fs from 'fs';
import path from 'path';
import * as cheerio from 'cheerio';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'inventory.json');

const KEYWORDS = [
  'iPhone', 'Samsung', 'OnePlus', 'Vivo', 'Oppo',
  'Realme', 'Xiaomi', 'Redmi', 'Pixel', 'Nothing', 'Motorola', 'iQOO'
];

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36';

const MP_HEADERS = {
  'User-Agent': UA,
  'Accept': 'application/json',
  'Origin': 'https://www.mobiplex.in',
  'Referer': 'https://www.mobiplex.in/'
};

const BRAND_ONLY_RE = /^(apple|samsung|oneplus|vivo|oppo|realme|xiaomi|redmi|poco|pixel|google|nothing|motorola|moto|iqoo|nokia|honor|huawei|asus|sony|tecno|infinix|lava)$/i;

const COLOR_WORD_RE = /\b(black|white|blue|teal|pink|gold|silver|titanium|purple|green|red|grey|gray|yellow|natural|starlight|midnight|orange|amber|graphite|sierra|alpine|space|phantom|cream|lavender|violet|coral|ultramarine|desert|obsidian|porcelain|hazel|onyx|cobalt|marble|jade|emerald|cyan|beige|brown|peach|lime|aqua|navy|glacier|frost|pearl|copper|platinum|slate|charcoal|ivory|ruby|indigo|maroon|olive|burgundy|sage|lilac|bora|awesome|dark|light|deep|mystic|aurora|sunset|ocean|forest|cloud|sand|stone|champagne|bronze|rose)\b/i;

function isColorText(text) {
  const clean = String(text || '').trim();
  if (!clean || clean.length > 26 || /\d/.test(clean)) return false;
  const words = clean.split(/\s+/);
  return words.length <= 3 && words.every(w => COLOR_WORD_RE.test(w));
}

function htmlHeaders(referer) {
  return {
    'User-Agent': UA,
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-IN,en-US;q=0.9,en;q=0.8',
    'Referer': referer
  };
}

function getISTDateKey(dateInput = new Date()) {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(d);
}

function daysDiffIST(isoDate) {
  if (!isoDate) return 0;
  const targetKey = getISTDateKey(isoDate);
  const todayKey = getISTDateKey(new Date());
  if (!targetKey || !todayKey) return 0;
  const diffMs = new Date(`${todayKey}T00:00:00Z`).getTime() - new Date(`${targetKey}T00:00:00Z`).getTime();
  return Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));
}

function extractStorage(text) {
  const match = String(text || '').match(/\b(32|64|128|256|512|1024)\s*(gb|tb)\b/i) || String(text || '').match(/\b(1|2)\s*tb\b/i);
  return match ? match[0].toUpperCase().replace(/\s+/g, '') : '—';
}

function extractPrice(text) {
  const matches = [...String(text || '').matchAll(/₹\s*([\d,]+)/g)];
  if (!matches.length) return 0;
  const nums = matches.map(m => parseInt(m[1].replace(/,/g, ''), 10)).filter(n => !Number.isNaN(n) && n > 500);
  return nums.length ? Math.min(...nums) : 0;
}

function extractMrp(text, price) {
  const matches = [...String(text || '').matchAll(/₹\s*([\d,]+)/g)];
  const nums = matches.map(m => parseInt(m[1].replace(/,/g, ''), 10)).filter(n => !Number.isNaN(n) && n > 500);
  const maxVal = nums.length ? Math.max(...nums) : price;
  return maxVal >= price ? maxVal : price;
}

async function fetchMobiPlex() {
  const uniqueMap = new Map();

  for (const kw of KEYWORDS) {
    const url = `https://api.mobiplex.in/api/customer/search/get-searchProducts/${encodeURIComponent(kw)}`;
    try {
      const res = await fetch(url, { headers: MP_HEADERS });
      if (!res.ok) continue;
      const data = await res.json();
      const items = Array.isArray(data) ? data : (data.products || data.data || []);

      for (const item of items) {
        if (!item || !item._id || item.active === false) continue;

        const id = `MP_${item._id}`;
        if (uniqueMap.has(id)) continue;

        const price = Number(item.sellPrice || item.price || 0);
        const mrp = Number(item.boxMrp || item.mrp || price);
        const battery = item.batteryCondition ? parseInt(item.batteryCondition, 10) : null;
        const branchName = typeof item.branch === 'object' && item.branch?.name
          ? String(item.branch.name).trim().toUpperCase()
          : (item.country ? `MOBIPLEX (${String(item.country).toUpperCase()})` : 'MOBIPLEX');

        const createdIso = item.createdAt || new Date().toISOString();

        uniqueMap.set(id, {
          id,
          ref: item.imei ? `IMEI:${String(item.imei).slice(-5)}` : `#${String(item._id).slice(-5).toUpperCase()}`,
          store: 'MP',
          branch: branchName,
          brand: (typeof item.brand === 'object' ? item.brand?.name : item.brand) || kw,
          model: item.name || 'Unknown Model',
          storage: extractStorage(item.storage || item.rom || `${item.name || ''} ${item.slug || ''}`),
          condition: item.condition ? String(item.condition).toUpperCase() : 'GOOD',
          color: item.colour || item.color || '',
          price,
          mrp,
          battery: Number.isNaN(battery) ? null : battery,
          warranty: item.warranty || '',
          hasBox: Boolean(item.boxMrp),
          status: 'In Stock',
          firstSeenAt: createdIso
        });
      }
    } catch (err) {
      console.error(`Error fetching MP (${kw}):`, err.message);
    }
  }

  return Array.from(uniqueMap.values());
}

async function fetchFonexport() {
  const uniqueMap = new Map();

  for (const kw of KEYWORDS) {
    const url = `https://fonexport.in/search?q=${encodeURIComponent(kw)}&type=mobiles`;
    try {
      const res = await fetch(url, { headers: htmlHeaders('https://fonexport.in/') });
      if (!res.ok) continue;
      const html = await res.text();
      const $ = cheerio.load(html);

      $('a[href*="/product/"]').each((_, el) => {
        const card = $(el);
        const href = card.attr('href') || '';
        const slugMatch = href.match(/\/product\/([^/?#]+)/i);
        const rawKey = slugMatch ? slugMatch[1] : href;
        if (!rawKey) return;

        const cardText = card.text().replace(/\s+/g, ' ').trim();
        const price = extractPrice(cardText);
        if (!price) return;

        const lines = card.text().split('\n').map(s => s.trim()).filter(Boolean);
        const imgAlt = (card.find('img').attr('alt') || '').trim();

        const isIgnoredModelLine = (l) => (
          l.length < 3 ||
          BRAND_ONLY_RE.test(l) ||
          isColorText(l) ||
          /^\d+%?\s*OFF$/i.test(l) ||
          /^₹/.test(l) ||
          /^quality\s*:/i.test(l) ||
          /^(ram|storage)\s*:/i.test(l) ||
          /^(\d+\s*\/\s*)?(32|64|128|256|512|1024)\s*(gb|tb)$/i.test(l) ||
          /^(super\s*mint|mint|good|fair|excellent|like\s*new|buy\s*now|add\s*to\s*cart|in\s*stock|out\s*of\s*stock|view\s*details)$/i.test(l)
        );

        const headingText = card
          .find('h1, h2, h3, h4, h5, h6, [class*="title"], [class*="name"]')
          .toArray()
          .map(node => $(node).text().replace(/\s+/g, ' ').trim())
          .find(txt => !isIgnoredModelLine(txt));

        const lineModel = lines.find(l => !isIgnoredModelLine(l));
        const rawModel = headingText || (imgAlt && !isIgnoredModelLine(imgAlt) ? imgAlt : '') || lineModel || kw;
        const brandLine = lines.find(l => BRAND_ONLY_RE.test(l)) || kw;
        const model = new RegExp(`^${brandLine}\\b`, 'i').test(rawModel) || /iphone|galaxy|pixel|oneplus|redmi|realme|vivo|oppo|nothing|moto|iqoo/i.test(rawModel)
          ? rawModel
          : `${brandLine} ${rawModel}`;

        const id = `FE_${rawKey}`;
        if (uniqueMap.has(id)) return;

        const qualityLine = lines.find(l => /^quality\s*:/i.test(l));
        const condition = qualityLine
          ? qualityLine.replace(/^quality\s*:/i, '').trim().toUpperCase()
          : (/super\s*mint/i.test(cardText) ? 'SUPER MINT' : (/mint/i.test(cardText) ? 'MINT' : 'GOOD'));

        const colorLine = lines.find(l => isColorText(l)) || '';

        const branchLine = lines.find(l =>
          /^[A-Z][A-Z\s-]{2,22}$/.test(l) &&
          l.toLowerCase() !== rawModel.toLowerCase() &&
          !BRAND_ONLY_RE.test(l) &&
          !isColorText(l) &&
          !/^(MINT|SUPER\s*MINT|GOOD|FAIR|EXCELLENT|LIKE\s*NEW|OFF|NEW|IN\s*STOCK|OUT\s*OF\s*STOCK|BUY\s*NOW|BOX|BILL|CHARGER|WARRANTY|MOBILE|MOBILES|SMARTPHONE)$/i.test(l) &&
          !/(IPHONE|GALAXY|NORD|PIXEL|REDMI|NOTE|PRO|MAX|PLUS|ULTRA|MINI|LITE|FOLD|FLIP|EDGE|NEO)/i.test(l)
        );

        uniqueMap.set(id, {
          id,
          ref: `#${rawKey.slice(-6).toUpperCase()}`,
          store: 'FE',
          branch: branchLine ? branchLine.trim().toUpperCase() : 'FONEXPORT',
          brand: brandLine,
          model: model.replace(/\s+/g, ' ').trim(),
          storage: extractStorage(`${model} ${cardText}`),
          condition,
          color: colorLine,
          price,
          mrp: extractMrp(cardText, price),
          battery: null,
          warranty: '',
          hasBox: /box/i.test(cardText),
          status: 'In Stock',
          firstSeenAt: new Date().toISOString()
        });
      });
    } catch (err) {
      console.error(`Error fetching FE (${kw}):`, err.message);
    }
  }

  return Array.from(uniqueMap.values());
}

async function fetchMobilePriority() {
  const uniqueMap = new Map();
  const urls = [
    'https://mobilepriority.in/products',
    ...KEYWORDS.map(kw => `https://mobilepriority.in/products?search=${encodeURIComponent(kw)}`)
  ];

  for (const url of urls) {
    try {
      const res = await fetch(url, { headers: htmlHeaders('https://mobilepriority.in/') });
      if (!res.ok) continue;
      const html = await res.text();
      const $ = cheerio.load(html);

      const cards = $('a[href*="/product"], a[href*="/products/"], .product-card, [class*="product"]').filter((_, el) => {
        const txt = $(el).text().replace(/\s+/g, ' ').trim();
        return /₹\s*[\d,]+/.test(txt) && txt.length > 10 && txt.length < 600;
      });

      cards.each((_, el) => {
        const card = $(el);
        const cardText = card.text().replace(/\s+/g, ' ').trim();
        const price = extractPrice(cardText);
        if (!price) return;

        const lines = card.text().split('\n').map(s => s.trim()).filter(Boolean);
        const href = card.attr('href') || card.find('a').first().attr('href') || '';
        const imgAlt = card.find('img').attr('alt') || '';
        const model = lines.find(l =>
          l.length > 3 &&
          !BRAND_ONLY_RE.test(l) &&
          !/^₹/.test(l) &&
          !/mobile\s*priority/i.test(l) &&
          !/^(add\s*to\s*cart|buy\s*now|in\s*stock)$/i.test(l)
        ) || imgAlt || 'Smartphone';

        const branchLine = lines.find(l => /mobile\s*priority/i.test(l) || /kolkata|branch|hub/i.test(l));
        const keySource = `${href}_${model}_${price}`;
        const id = `PR_${Buffer.from(keySource).toString('base64').slice(-14)}`;
        if (uniqueMap.has(id)) return;

        const colorLine = lines.find(l => isColorText(l)) || '';

        uniqueMap.set(id, {
          id,
          ref: `#${Math.abs(Buffer.from(keySource).reduce((a, b) => ((a << 5) - a + b), 0)).toString(36).slice(-5).toUpperCase()}`,
          store: 'PR',
          branch: branchLine ? branchLine.replace(/\s+/g, ' ').toUpperCase() : 'MOBILE PRIORITY',
          brand: KEYWORDS.find(k => new RegExp(k, 'i').test(model)) || 'Other',
          model: model.replace(/\s+/g, ' ').trim(),
          storage: extractStorage(`${model} ${cardText}`),
          condition: /super\s*mint/i.test(cardText) ? 'SUPER MINT' : (/mint/i.test(cardText) ? 'MINT' : 'GOOD'),
          color: colorLine,
          price,
          mrp: extractMrp(cardText, price),
          battery: null,
          warranty: '',
          hasBox: /box/i.test(cardText),
          status: 'In Stock',
          firstSeenAt: new Date().toISOString()
        });
      });
    } catch (err) {
      console.error(`Error fetching PR:`, err.message);
    }
  }

  return Array.from(uniqueMap.values());
}

function buildDailyVelocity(products, days = 7) {
  const todayKey = getISTDateKey(new Date());
  const baseMs = new Date(`${todayKey}T00:00:00Z`).getTime();
  const buckets = [];
  const map = new Map();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(baseMs - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', timeZone: 'UTC' });
    const entry = { date: key, label, listed: 0, sold: 0, revenue: 0 };
    buckets.push(entry);
    map.set(key, entry);
  }

  for (const p of products) {
    const addedKey = getISTDateKey(p.firstSeenAt);
    if (addedKey && map.has(addedKey)) {
      map.get(addedKey).listed += 1;
    }
    if (p.status === 'Sold Out' && p.soldAt) {
      const soldKey = getISTDateKey(p.soldAt);
      if (soldKey && map.has(soldKey)) {
        const b = map.get(soldKey);
        b.sold += 1;
        b.revenue += Number(p.price || 0);
      }
    }
  }

  return buckets;
}

async function run() {
  let prevProducts = [];
  if (fs.existsSync(DATA_FILE)) {
    try {
      const prevJson = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      prevProducts = Array.isArray(prevJson.products) ? prevJson.products : [];
    } catch {}
  }

  const prevMap = new Map(prevProducts.map(p => [p.id, p]));

  console.log('Fetching MP, FE, and PR...');
  const [liveMP, liveFE, livePR] = await Promise.all([
    fetchMobiPlex(),
    fetchFonexport(),
    fetchMobilePriority()
  ]);
  const liveRaw = [...liveMP, ...liveFE, ...livePR];
  console.log(`Fetched MP: ${liveMP.length}, FE: ${liveFE.length}, PR: ${livePR.length}, Total Live: ${liveRaw.length}`);

  const finalProducts = [];
  const liveIds = new Set();

  for (const item of liveRaw) {
    liveIds.add(item.id);
    const prev = prevMap.get(item.id);
    const firstSeenAt = (item.store === 'MP' && item.firstSeenAt)
      ? item.firstSeenAt
      : (prev?.firstSeenAt || item.firstSeenAt || new Date().toISOString());

    finalProducts.push({
      ...item,
      status: 'In Stock',
      firstSeenAt,
      addedDaysAgo: daysDiffIST(firstSeenAt),
      soldAt: null,
      soldDaysAgo: null
    });
  }

  const nowIso = new Date().toISOString();
  for (const old of prevProducts) {
    // পুরোনো ভাঙা FE রেকর্ড (শুধু ব্র্যান্ড নাম বা পুরোনো ID) বাদ দেওয়া হচ্ছে
    if (old.store === 'FE') {
      const legacyMatch = String(old.id || '').match(/^(FE_[^_]+)_.+$/);
      if ((legacyMatch && liveIds.has(legacyMatch[1])) || BRAND_ONLY_RE.test(String(old.model || '').trim())) {
        continue;
      }
    }

    if (!liveIds.has(old.id)) {
      if (old.status === 'In Stock') {
        finalProducts.push({
          ...old,
          status: 'Sold Out',
          addedDaysAgo: daysDiffIST(old.firstSeenAt),
          soldAt: nowIso,
          soldDaysAgo: 0
        });
      } else if (old.status === 'Sold Out') {
        const soldDays = daysDiffIST(old.soldAt);
        if (soldDays <= 30) {
          finalProducts.push({
            ...old,
            addedDaysAgo: daysDiffIST(old.firstSeenAt),
            soldDaysAgo: soldDays
          });
        }
      }
    }
  }

  const todayKey = getISTDateKey(new Date());
  const inStock = finalProducts.filter(p => p.status === 'In Stock');
  const listedTodayList = finalProducts.filter(p => getISTDateKey(p.firstSeenAt) === todayKey);
  const soldTodayList = finalProducts.filter(p => p.status === 'Sold Out' && getISTDateKey(p.soldAt) === todayKey);
  const dailyVelocity = buildDailyVelocity(finalProducts, 7);

  const output = {
    lastUpdated: new Date().toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit'
    }),
    lastUpdatedISO: nowIso,
    stats: {
      totalInventory: inStock.length,
      listedToday: listedTodayList.length,
      soldToday: soldTodayList.length,
      todayRevenue: soldTodayList.reduce((sum, p) => sum + (p.price || 0), 0)
    },
    stores: {
      MX: inStock.filter(p => p.store === 'MX').length,
      MP: inStock.filter(p => p.store === 'MP').length,
      MB: inStock.filter(p => p.store === 'MB').length,
      FE: inStock.filter(p => p.store === 'FE').length,
      PR: inStock.filter(p => p.store === 'PR').length
    },
    dailyVelocity,
    products: finalProducts
  };

  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(output, null, 2));
  console.log('Saved data/inventory.json successfully!');
}

run();
