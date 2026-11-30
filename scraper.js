import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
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

function htmlHeaders(referer) {
  return {
    'User-Agent': UA,
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-IN,en-US;q=0.9,en;q=0.8',
    'Referer': referer
  };
}

function fetchWithCurl(url, referer, cookieFile) {
  try {
    const args = [
      '-sS', '-L', '--compressed', '--max-time', '20',
      '-w', '\n__STATUS__:%{http_code}',
      '-A', UA,
      '-H', 'Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
      '-H', 'Accept-Language: en-IN,en-US;q=0.9,en;q=0.8',
      '-H', 'sec-ch-ua: "Chromium";v="128", "Not;A=Brand";v="24", "Google Chrome";v="128"',
      '-H', 'sec-ch-ua-mobile: ?0',
      '-H', 'sec-ch-ua-platform: "Windows"',
      '-H', 'Upgrade-Insecure-Requests: 1',
      '-H', `Referer: ${referer}`
    ];

    if (cookieFile) {
      args.push('-c', cookieFile, '-b', cookieFile);
    }

    args.push(url);

    const out = execFileSync('curl', args, {
      encoding: 'utf8',
      maxBuffer: 10 * 1024 * 1024
    });

    const marker = '\n__STATUS__:';
    const idx = out.lastIndexOf(marker);
    if (idx === -1) return { status: 0, html: '' };
    const html = out.slice(0, idx);
    const status = parseInt(out.slice(idx + marker.length).trim(), 10) || 0;
    return { status, html };
  } catch (err) {
    return { status: 0, html: '', error: err.message };
  }
}

function extractStorage(text) {
  const match = String(text || '').match(/\b(32|64|128|256|512|1024)\s*(gb|tb)\b/i) || String(text || '').match(/\b(1|2)\s*tb\b/i);
  return match ? match[0].toUpperCase().replace(/\s+/g, ' ') : '—';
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

function daysBetween(isoDate) {
  if (!isoDate) return 0;
  const diff = Date.now() - new Date(isoDate).getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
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
          ? item.branch.name
          : (item.country ? `MOBIPLEX (${String(item.country).toUpperCase()})` : 'MOBIPLEX');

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
          addedDaysAgo: daysBetween(item.createdAt),
          firstSeenAt: item.createdAt || new Date().toISOString()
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
        const lines = card.text().split('\n').map(s => s.trim()).filter(Boolean);

        const imgAlt = card.find('img').attr('alt') || '';
        const model = lines.find(l =>
          l.length > 3 &&
          !/^\d+%?\s*OFF$/i.test(l) &&
          !/^₹/.test(l) &&
          !/^quality\s*:/i.test(l) &&
          !/^buy\s*now$/i.test(l)
        ) || imgAlt || kw;

        const id = `FE_${rawKey}_${model.slice(0, 18)}`;
        if (uniqueMap.has(id)) return;

        const qualityLine = lines.find(l => /^quality\s*:/i.test(l));
        const condition = qualityLine
          ? qualityLine.replace(/^quality\s*:/i, '').trim().toUpperCase()
          : 'GOOD';

        const price = extractPrice(cardText);
        const mrp = extractMrp(cardText, price);
        const branchLine = lines.find(l =>
          /^[A-Z][A-Z\s-]{2,20}$/.test(l) &&
          !/^(APPLE|SAMSUNG|ONEPLUS|VIVO|OPPO|REALME|XIAOMI|REDMI|PIXEL|NOTHING|MOTOROLA|IQOO|MINT|SUPER MINT|GOOD|FAIR|OFF)$/i.test(l)
        );
        const colorLine = lines.find(l =>
          /^(BLACK|WHITE|BLUE|TEAL|PINK|GOLD|SILVER|TITANIUM|PURPLE|GREEN|RED|GREY|GRAY|YELLOW|NATURAL|STARLIGHT|MIDNIGHT)$/i.test(l)
        );

        uniqueMap.set(id, {
          id,
          ref: `#${rawKey.slice(-6).toUpperCase()}`,
          store: 'FE',
          branch: branchLine ? `FONEXPORT (${branchLine.trim()})` : 'FONEXPORT',
          brand: kw,
          model,
          storage: extractStorage(`${model} ${cardText}`),
          condition,
          color: colorLine || '',
          price,
          mrp,
          battery: null,
          warranty: '',
          hasBox: /box/i.test(cardText),
          status: 'In Stock',
          addedDaysAgo: 0,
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
          !/^₹/.test(l) &&
          !/mobile\s*priority/i.test(l) &&
          !/^(add\s*to\s*cart|buy\s*now|in\s*stock)$/i.test(l)
        ) || imgAlt || 'Smartphone';

        const branchLine = lines.find(l => /mobile\s*priority/i.test(l) || /kolkata|branch|hub/i.test(l));
        const keySource = `${href}_${model}_${price}`;
        const id = `PR_${Buffer.from(keySource).toString('base64').slice(-14)}`;
        if (uniqueMap.has(id)) return;

        const colorLine = lines.find(l =>
          /^(BLACK|WHITE|BLUE|TEAL|PINK|GOLD|SILVER|TITANIUM|PURPLE|GREEN|RED|GREY|GRAY|YELLOW|NATURAL|STARLIGHT|MIDNIGHT)$/i.test(l)
        );

        uniqueMap.set(id, {
          id,
          ref: `#${Math.abs(Buffer.from(keySource).reduce((a, b) => ((a << 5) - a + b), 0)).toString(36).slice(-5).toUpperCase()}`,
          store: 'PR',
          branch: branchLine ? branchLine.replace(/\s+/g, ' ').toUpperCase() : 'MOBILE PRIORITY',
          brand: KEYWORDS.find(k => new RegExp(k, 'i').test(model)) || 'Other',
          model: model.replace(/\s+/g, ' ').trim(),
          storage: extractStorage(`${model} ${cardText}`),
          condition: /super\s*mint/i.test(cardText) ? 'SUPER MINT' : (/mint/i.test(cardText) ? 'MINT' : 'GOOD'),
          color: colorLine || '',
          price,
          mrp: extractMrp(cardText, price),
          battery: null,
          warranty: '',
          hasBox: /box/i.test(cardText),
          status: 'In Stock',
          addedDaysAgo: 0,
          firstSeenAt: new Date().toISOString()
        });
      });
    } catch (err) {
      console.error(`Error fetching PR:`, err.message);
    }
  }

  return Array.from(uniqueMap.values());
}

async function fetchMobileBazar() {
  const uniqueMap = new Map();
  const cookieFile = '/tmp/mb_cookies.txt';

  // Warm up session cookie on homepage first
  fetchWithCurl('https://mobilebazarapp.in/', 'https://www.google.com/', cookieFile);

  const urls = [
    'https://mobilebazarapp.in/products',
    ...KEYWORDS.map(kw => `https://mobilebazarapp.in/products?search=${encodeURIComponent(kw)}`)
  ];

  for (let i = 0; i < urls.length; i++) {
    const url = urls[i];
    const { status, html, error } = fetchWithCurl(url, 'https://mobilebazarapp.in/', cookieFile);

    if (status !== 200 || !html) {
      if (i === 0) {
        const titleMatch = String(html || '').match(/<title[^>]*>([^<]+)<\/title>/i);
        const reason = titleMatch ? titleMatch[1].trim() : (error || String(html || '').slice(0, 120).replace(/\s+/g, ' '));
        console.log(`MB Curl Status (${status}): ${reason}`);
        if (status === 403) break;
      }
      continue;
    }

    const $ = cheerio.load(html);
    const matchedCards = $('a.product-card, a[href*="/product/"]');
    if (i === 0) console.log(`MB Curl OK! Cards Found: ${matchedCards.length}`);

    matchedCards.each((_, el) => {
      const card = $(el);
      const href = card.attr('href') || '';
      const cardText = card.text().replace(/\s+/g, ' ').trim();
      const price = extractPrice(cardText);
      if (!price) return;

      const idMatch = href.match(/\/product\/[^/]+\/(\d+)/i);
      const prodId = idMatch ? idMatch[1] : href.replace(/[^a-zA-Z0-9]/g, '').slice(-12);
      const id = `MB_${prodId}`;
      if (uniqueMap.has(id)) return;

      const imgAlt = (card.find('img').attr('alt') || '').trim();
      const lines = card.text().split('\n').map(s => s.trim()).filter(Boolean);
      const model = imgAlt || lines.find(l =>
        l.length > 3 &&
        !/^\d+%?\s*OFF$/i.test(l) &&
        !/^₹/.test(l) &&
        !/^quality\s*:/i.test(l) &&
        !/^(ram|storage)\s*:/i.test(l)
      ) || 'Smartphone';

      const qualityMatch = cardText.match(/Quality\s*:\s*([A-Za-z\s]+?)(?=\s+(?:ram|storage|₹)|$)/i);
      const condition = qualityMatch
        ? qualityMatch[1].trim().toUpperCase()
        : (/super\s*mint/i.test(cardText) ? 'SUPER MINT' : (/mint/i.test(cardText) ? 'MINT' : 'GOOD'));

      uniqueMap.set(id, {
        id,
        ref: `#${String(prodId).slice(-6).toUpperCase()}`,
        store: 'MB',
        branch: 'MOBILE BAZAR',
        brand: KEYWORDS.find(k => new RegExp(k, 'i').test(model)) || 'Other',
        model: model.replace(/\s+/g, ' ').trim(),
        storage: extractStorage(`${model} ${cardText}`),
        condition,
        color: '',
        price,
        mrp: extractMrp(cardText, price),
        battery: null,
        warranty: '',
        hasBox: /box/i.test(cardText),
        status: 'In Stock',
        addedDaysAgo: 0,
        firstSeenAt: new Date().toISOString()
      });
    });
  }

  return Array.from(uniqueMap.values());
}

async function run() {
  let prevProducts = [];
  if (fs.existsSync(DATA_FILE)) {
    try {
      const prevJson = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      prevProducts = Array.isArray(prevJson.products) ? prevJson.products : [];
    } catch {}
  }

  console.log('Fetching MP, FE, PR, and MB...');
  const [liveMP, liveFE, livePR, liveMB] = await Promise.all([
    fetchMobiPlex(),
    fetchFonexport(),
    fetchMobilePriority(),
    fetchMobileBazar()
  ]);
  const liveAll = [...liveMP, ...liveFE, ...livePR, ...liveMB];
  console.log(`Fetched MP: ${liveMP.length}, FE: ${liveFE.length}, PR: ${livePR.length}, MB: ${liveMB.length}, Total Live: ${liveAll.length}`);

  const liveIds = new Set(liveAll.map(p => p.id));
  const finalProducts = [...liveAll];

  for (const old of prevProducts) {
    if (!liveIds.has(old.id)) {
      if (old.status === 'In Stock') {
        finalProducts.push({
          ...old,
          status: 'Sold Out',
          soldAt: new Date().toISOString(),
          soldDaysAgo: 0
        });
      } else if (old.status === 'Sold Out') {
        const soldDays = daysBetween(old.soldAt);
        if (soldDays <= 7) {
          finalProducts.push({ ...old, soldDaysAgo: soldDays });
        }
      }
    }
  }

  const inStock = finalProducts.filter(p => p.status === 'In Stock');
  const soldTodayList = finalProducts.filter(p => p.status === 'Sold Out' && (p.soldDaysAgo || 0) === 0);

  const output = {
    lastUpdated: new Date().toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit'
    }),
    stats: {
      totalInventory: inStock.length,
      listedToday: inStock.filter(p => (p.addedDaysAgo || 0) === 0).length,
      soldToday: soldTodayList.length,
      todayRevenue: soldTodayList.reduce((sum, p) => sum + (p.price || 0), 0)
    },
    stores: {
      MP: inStock.filter(p => p.store === 'MP').length,
      MX: inStock.filter(p => p.store === 'MX').length,
      MB: inStock.filter(p => p.store === 'MB').length,
      FE: inStock.filter(p => p.store === 'FE').length,
      PR: inStock.filter(p => p.store === 'PR').length
    },
    products: finalProducts
  };

  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(output, null, 2));
  console.log('Saved data/inventory.json successfully!');
}

run();
