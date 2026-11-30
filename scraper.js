import fs from 'fs';
import path from 'path';
import * as cheerio from 'cheerio';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'inventory.json');

// ৫টি স্টোরের কনফিগারেশন (কোনো স্টোরের কাস্টম API লিংক পেলে এখানে apiUrl বসিয়ে দেবেন)
const STORES_CONFIG = [
  { code: 'MP', name: 'MobiPlex', baseUrl: 'https://www.mobiplex.in', apiUrl: process.env.MP_API_URL || '' },
  { code: 'MB', name: 'Mobile Bazar', baseUrl: 'https://mobilebazarapp.in', apiUrl: process.env.MB_API_URL || '' },
  { code: 'FE', name: 'Fonexport', baseUrl: 'https://fonexport.in', apiUrl: process.env.FE_API_URL || '' },
  { code: 'PR', name: 'Mobile Priority', baseUrl: 'https://mobilepriority.in', apiUrl: process.env.PR_API_URL || '' },
  { code: 'MX', name: 'MobiXpress', baseUrl: '', apiUrl: process.env.MX_API_URL || '' } // Android App API
];

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
  'Accept': 'application/json, text/html, */*'
};

const parsePrice = (val) => {
  if (typeof val === 'number') return Math.round(val);
  const num = parseInt(String(val || '0').replace(/[^\d]/g, ''), 10);
  return isNaN(num) ? 0 : num;
};

const detectStorage = (text = '') => {
  const m = text.match(/\b(32|64|128|256|512)\s?GB\b|\b1\s?TB\b/i);
  return m ? m[0].toUpperCase().replace(/\s+/g, ' ') : '128 GB';
};

const detectCondition = (text = '') => {
  const t = text.toLowerCase();
  if (t.includes('sealed')) return 'Sealed Pack';
  if (t.includes('open box')) return 'Open Box';
  if (t.includes('brand new')) return 'Brand New';
  if (t.includes('super mint') || t.includes('su.mint')) return 'SUPER MINT';
  if (t.includes('mint')) return 'MINT';
  if (t.includes('fair')) return 'Fair';
  return 'Good';
};

const detectBrand = (model = '') => {
  const m = model.toLowerCase();
  if (m.includes('iphone') || m.includes('apple') || m.includes('ipad')) return 'Apple';
  if (m.includes('samsung') || m.includes('galaxy')) return 'Samsung';
  if (m.includes('vivo') || m.includes('iqoo')) return 'Vivo';
  if (m.includes('oppo') || m.includes('find')) return 'Oppo';
  if (m.includes('redmi') || m.includes('xiaomi') || m.includes('poco')) return 'Xiaomi';
  if (m.includes('realme')) return 'Realme';
  if (m.includes('oneplus')) return 'OnePlus';
  if (m.includes('moto')) return 'Motorola';
  if (m.includes('pixel') || m.includes('google')) return 'Google';
  return 'Other';
};

// JSON API থেকে প্রোডাক্ট নর্মালাইজ করা (WooCommerce / Shopify / Custom API)
function normalizeJsonItems(rawList, storeCode) {
  if (!Array.isArray(rawList)) return [];
  return rawList.map((item, idx) => {
    const title = item.name || item.title || item.model || item.product_name || 'Unknown Device';
    const salePrice = parsePrice(
      item.prices?.sale_price ? Number(item.prices.sale_price) / 100 :
      item.prices?.price ? Number(item.prices.price) / 100 :
      item.sale_price || item.price || item.variants?.[0]?.price || 0
    );
    const mrp = parsePrice(
      item.prices?.regular_price ? Number(item.prices.regular_price) / 100 :
      item.mrp || item.regular_price || item.variants?.[0]?.compare_at_price || Math.round(salePrice * 1.35)
    );
    const refId = String(item.id || item.sku || item.ref || `${storeCode}-${idx}-${title.slice(0, 12)}`);
    return {
      id: `${storeCode}_${refId}`,
      ref: `#${refId}`,
      store: storeCode,
      branch: (item.branch || item.store_name || item.location || 'MAIN BRANCH').toUpperCase(),
      brand: detectBrand(title),
      model: title.trim(),
      storage: item.storage || detectStorage(title),
      condition: item.condition || detectCondition(`${title} ${item.short_description || ''}`),
      color: (item.color || 'STANDARD').toUpperCase(),
      price: salePrice,
      mrp: mrp > salePrice ? mrp : Math.round(salePrice * 1.3),
      battery: parseInt(item.battery || item.battery_health || 0, 10) || null,
      warranty: item.warranty || 'OUT OF WARRANTY',
      hasBox: Boolean(item.has_box || /box/i.test(item.short_description || '')),
      note: (item.note || item.remarks || '').replace(/<[^>]+>/g, '').trim(),
      status: 'In Stock'
    };
  }).filter(p => p.price > 0);
}

// প্রতিটি স্টোর থেকে ডেটা টানার ফাংশন
async function fetchStoreProducts(store) {
  const endpoints = [];
  if (store.apiUrl) endpoints.push(store.apiUrl);
  if (store.baseUrl) {
    endpoints.push(
      `${store.baseUrl}/wp-json/wc/store/v1/products?per_page=100`,
      `${store.baseUrl}/products.json?limit=250`
    );
  }

  for (const url of endpoints) {
    try {
      const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(15000) });
      if (!res.ok) continue;
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data.products || data.data || data.items || []);
        if (list.length > 0) {
          console.log(`[${store.code}] JSON API থেকে ${list.length}টি প্রোডাক্ট পাওয়া গেছে।`);
          return normalizeJsonItems(list, store.code);
        }
      }
    } catch {
      // পরের এন্ডপয়েন্ট চেষ্টা করবে
    }
  }

  // Fallback: HTML পেজ থেকে প্রোডাক্ট কার্ড পড়া
  if (store.baseUrl) {
    try {
      const res = await fetch(store.baseUrl, { headers: HEADERS, signal: AbortSignal.timeout(15000) });
      if (res.ok) {
        const html = await res.text();
        const $ = cheerio.load(html);
        const items = [];
        $('.product, .product-card, .woocommerce-LoopProduct-link, [class*="product-item"]').each((i, el) => {
          const title = $(el).find('h2, h3, .product-title, .title').first().text().trim();
          const priceText = $(el).find('.price, .sale-price, [class*="price"]').first().text().trim();
          const price = parsePrice(priceText);
          if (title && price > 500) {
            items.push({
              id: `${store.code}_html_${title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20)}_${price}`,
              ref: `#${100000 + i}`,
              store: store.code,
              branch: 'ONLINE STORE',
              brand: detectBrand(title),
              model: title,
              storage: detectStorage(title),
              condition: detectCondition(title),
              color: 'STANDARD',
              price,
              mrp: Math.round(price * 1.35),
              battery: null,
              warranty: 'OUT OF WARRANTY',
              hasBox: false,
              note: '',
              status: 'In Stock'
            });
          }
        });
        if (items.length > 0) {
          console.log(`[${store.code}] HTML থেকে ${items.length}টি প্রোডাক্ট পাওয়া গেছে।`);
          return items;
        }
      }
    } catch (err) {
      console.log(`[${store.code}] ফেচ করা যায়নি:`, err.message);
    }
  }

  return null; // null মানে ফেচ ফেল করেছে, পুরোনো ডেটা রাখা হবে
}

async function run() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

  let prevData = { products: [], velocity7Days: [] };
  if (fs.existsSync(DATA_FILE)) {
    try {
      prevData = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    } catch {
      prevData = { products: [], velocity7Days: [] };
    }
  }

  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const prevMap = new Map((prevData.products || []).map(p => [p.id, p]));
  const finalProducts = [];

  let listedToday = 0;
  let soldToday = 0;
  let todayRevenue = 0;

  for (const store of STORES_CONFIG) {
    const fetched = await fetchStoreProducts(store);

    if (fetched === null) {
      // সাইট থেকে ডেটা না এলে আগের ডেটা অক্ষুণ্ণ রাখবে
      const existingStoreItems = (prevData.products || []).filter(p => p.store === store.code);
      finalProducts.push(...existingStoreItems);
      continue;
    }

    const fetchedIds = new Set(fetched.map(p => p.id));

    // নতুন বা বিদ্যমান In Stock ফোন আপডেট করা
    for (const item of fetched) {
      const old = prevMap.get(item.id);
      const addedAt = old?.addedAt || now.toISOString();
      const addedDate = addedAt.slice(0, 10);
      const daysListed = Math.max(0, Math.floor((now - new Date(addedAt)) / 86400000));

      if (!old || addedDate === todayStr) {
        listedToday++;
      }

      finalProducts.push({
        ...item,
        status: 'In Stock',
        addedAt,
        addedDaysAgo: daysListed,
        soldAt: null,
        soldDaysAgo: null,
        lastVerified: 'Today'
      });
    }

    // যেসব ফোন আগে In Stock ছিল কিন্তু এখন নেই -> Sold Out মার্ক করা
    for (const old of (prevData.products || []).filter(p => p.store === store.code)) {
      if (!fetchedIds.has(old.id)) {
        const soldAt = old.status === 'Sold Out' && old.soldAt ? old.soldAt : now.toISOString();
        const soldDate = soldAt.slice(0, 10);
        const soldDaysAgo = Math.max(0, Math.floor((now - new Date(soldAt)) / 86400000));
        const daysListed = Math.max(0, Math.floor((now - new Date(old.addedAt || now)) / 86400000));

        if (soldDate === todayStr) {
          soldToday++;
          todayRevenue += old.price || 0;
        }

        // সর্বোচ্চ ৬০ দিনের Sold Out হিস্ট্রি রাখা হবে যাতে JSON ফাইল ভারী না হয়
        if (soldDaysAgo <= 60) {
          finalProducts.push({
            ...old,
            status: 'Sold Out',
            soldAt,
            soldDaysAgo,
            addedDaysAgo: daysListed
          });
        }
      }
    }
  }

  // স্টোর ও ব্রাঞ্চ সামারি তৈরি
  const inStockList = finalProducts.filter(p => p.status === 'In Stock');
  const storesSummary = {};
  for (const s of STORES_CONFIG) {
    storesSummary[s.code] = inStockList.filter(p => p.store === s.code).length;
  }

  // ৭ দিনের ভেলোসিটি আপডেট
  const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const velocity = (prevData.velocity7Days || []).filter(v => v.date !== todayStr).slice(-6);
  velocity.push({
    date: todayStr,
    day: 'TODAY',
    label: dayNames[now.getDay()],
    listed: listedToday,
    sold: soldToday
  });

  const output = {
    lastUpdated: now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true }),
    lastUpdatedISO: now.toISOString(),
    stats: {
      totalInventory: inStockList.length,
      listedToday,
      soldToday,
      todayRevenue
    },
    stores: storesSummary,
    velocity7Days: velocity,
    products: finalProducts
  };

  fs.writeFileSync(DATA_FILE, JSON.stringify(output, null, 2));
  console.log(`সিঙ্ক সম্পন্ন! মোট In Stock: ${inStockList.length}, আজ লিস্টেড: +${listedToday}, আজ সোল্ড: -${soldToday}`);
}

run();
