<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <meta name="theme-color" content="#f4f6fa" />
  <title>Max Tracker — Live Mobile Inventory</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      background-color: #f4f6fa;
      color: #0f172a;
      margin: 0;
    }
    .soft-card {
      background: #ffffff;
      border: 1px solid #e9eef6;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
    }
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
    .spin { animation: spin 0.9s linear infinite; }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .bar-grow { transition: height 0.35s ease; }
  </style>
</head>
<body class="min-h-screen pb-10">

  <div id="app" class="max-w-xl mx-auto px-4 pt-4"></div>

  <!-- Modal Container -->
  <div id="modal-root" class="fixed inset-0 z-50 hidden items-end sm:items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-3">
    <div id="modal-box" class="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-100 max-h-[85vh] overflow-hidden flex flex-col"></div>
  </div>

  <!-- Toast -->
  <div id="toast" class="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 hidden bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg"></div>

  <script>
    const STORE_META = {
      MX: { name: 'MobiXpress', text: 'text-amber-600', pillBg: 'bg-amber-50', pillText: 'text-amber-700', badge: 'bg-amber-100 text-amber-800' },
      MP: { name: 'MobiPlex', text: 'text-blue-600', pillBg: 'bg-blue-50', pillText: 'text-blue-700', badge: 'bg-blue-100 text-blue-800' },
      MB: { name: 'Mobile Bazar', text: 'text-emerald-600', pillBg: 'bg-emerald-50', pillText: 'text-emerald-700', badge: 'bg-emerald-100 text-emerald-800' },
      FE: { name: 'Fonexport', text: 'text-purple-600', pillBg: 'bg-purple-50', pillText: 'text-purple-700', badge: 'bg-purple-100 text-purple-800' },
      PR: { name: 'Mobile Priority', text: 'text-rose-600', pillBg: 'bg-rose-50', pillText: 'text-rose-700', badge: 'bg-rose-100 text-rose-800' }
    };
    const STORE_ORDER = ['MX', 'MP', 'MB', 'FE', 'PR'];

    const state = {
      loading: true,
      error: '',
      data: null,
      view: 'home', // 'home' | 'branches' | 'list'
      // Branch Performance state
      perfStore: 'MP',
      perfRange: 'today', // 'today' | 'yesterday' | '7days' | 'custom'
      customStart: '',
      customEnd: '',
      branchSearch: '',
      branchSort: 'revenue', // 'revenue' | 'inventory' | 'listed' | 'sold' | 'added' | 'name'
      // Product List & Search state
      search: '',
      status: 'In Stock', // 'In Stock' | 'Sold Out' | 'All'
      storeFilter: 'All',
      branchFilter: '',
      condition: 'All', // 'All' | 'Good' | 'Mint' | 'Su.Mint' | 'Other'
      storage: 'All', // 'All' | '128GB' | '256GB' | '512GB' | 'Other'
      minPrice: '',
      maxPrice: '',
      battery: 'All',
      warranty: 'All',
      productSort: 'newest', // 'newest' | 'price_asc' | 'price_desc'
      viewMode: 'list', // 'list' | 'grid'
      priceAdjust: 0,
      showPriceBar: false,
      pageLimit: 50
    };

    function esc(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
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

    function shiftDateKey(dateKey, deltaDays) {
      const ms = new Date(`${dateKey}T00:00:00Z`).getTime() + deltaDays * 86400000;
      return new Date(ms).toISOString().slice(0, 10);
    }

    function formatCompactINR(amount) {
      const n = Number(amount || 0);
      if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)}Cr`;
      if (n >= 100000) return `₹${(n / 100000).toFixed(2)}L`;
      if (n >= 1000) return `₹${(n / 1000).toFixed(1)}k`;
      return `₹${Math.round(n).toLocaleString('en-IN')}`;
    }

    function formatINR(amount) {
      return `₹${Math.max(0, Math.round(Number(amount || 0))).toLocaleString('en-IN')}`;
    }

    function showToast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.classList.remove('hidden');
      clearTimeout(window._toastTimer);
      window._toastTimer = setTimeout(() => el.classList.add('hidden'), 2000);
    }

    function normalizeCondition(cond) {
      const c = String(cond || '').toUpperCase();
      if (c.includes('SUPER')) return 'Su.Mint';
      if (c.includes('MINT')) return 'Mint';
      if (c.includes('GOOD')) return 'Good';
      return 'Other';
    }

    function normalizeStorage(st) {
      const s = String(st || '').toUpperCase().replace(/\s+/g, '');
      if (s === '128GB') return '128GB';
      if (s === '256GB') return '256GB';
      if (s === '512GB') return '512GB';
      return 'Other';
    }

    function getDateBounds() {
      const today = getISTDateKey(new Date());
      if (state.perfRange === 'today') return { start: today, end: today };
      if (state.perfRange === 'yesterday') {
        const y = shiftDateKey(today, -1);
        return { start: y, end: y };
      }
      if (state.perfRange === '7days') {
        return { start: shiftDateKey(today, -6), end: today };
      }
      const start = state.customStart || shiftDateKey(today, -6);
      const end = state.customEnd || today;
      return { start: start <= end ? start : end, end: end >= start ? end : start };
    }

    function getDailyVelocity() {
      if (state.data?.dailyVelocity?.length) return state.data.dailyVelocity;
      const products = state.data?.products || [];
      const today = getISTDateKey(new Date());
      const arr = [];
      const map = new Map();
      for (let i = 6; i >= 0; i--) {
        const key = shiftDateKey(today, -i);
        const d = new Date(`${key}T00:00:00Z`);
        const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', timeZone: 'UTC' });
        const item = { date: key, label, listed: 0, sold: 0, revenue: 0 };
        arr.push(item);
        map.set(key, item);
      }
      for (const p of products) {
        const ak = getISTDateKey(p.firstSeenAt);
        if (ak && map.has(ak)) map.get(ak).listed += 1;
        if (p.status === 'Sold Out' && p.soldAt) {
          const sk = getISTDateKey(p.soldAt);
          if (sk && map.has(sk)) {
            map.get(sk).sold += 1;
            map.get(sk).revenue += Number(p.price || 0);
          }
        }
      }
      return arr;
    }

    function computeBranchStats(storeCode) {
      const products = (state.data?.products || []).filter(p => p.store === storeCode);
      const { start, end } = getDateBounds();
      const map = new Map();

      let storeStock = 0, storeAdded = 0, storeSold = 0, storeInvVal = 0;

      for (const p of products) {
        const branch = (p.branch || STORE_META[storeCode]?.name || storeCode).trim().toUpperCase();
        if (!map.has(branch)) {
          map.set(branch, { branch, listed: 0, added: 0, sold: 0, revenue: 0, inventory: 0, products: [] });
        }
        const entry = map.get(branch);
        entry.products.push(p);

        const price = Number(p.price || 0);
        if (p.status === 'In Stock') {
          entry.listed += 1;
          entry.inventory += price;
          storeStock += 1;
          storeInvVal += price;
        }
        const addedKey = getISTDateKey(p.firstSeenAt);
        if (addedKey && addedKey >= start && addedKey <= end) {
          entry.added += 1;
          storeAdded += 1;
        }
        if (p.status === 'Sold Out' && p.soldAt) {
          const soldKey = getISTDateKey(p.soldAt);
          if (soldKey && soldKey >= start && soldKey <= end) {
            entry.sold += 1;
            entry.revenue += price;
            storeSold += 1;
          }
        }
      }

      let list = Array.from(map.values());
      if (state.branchSearch.trim()) {
        const q = state.branchSearch.trim().toLowerCase();
        list = list.filter(b => b.branch.toLowerCase().includes(q));
      }

      list.sort((a, b) => {
        if (state.branchSort === 'revenue') return (b.revenue - a.revenue) || (b.inventory - a.inventory);
        if (state.branchSort === 'inventory') return b.inventory - a.inventory;
        if (state.branchSort === 'listed') return b.listed - a.listed;
        if (state.branchSort === 'sold') return b.sold - a.sold;
        if (state.branchSort === 'added') return b.added - a.added;
        return a.branch.localeCompare(b.branch);
      });

      return { list, summary: { storeStock, storeAdded, storeSold, storeInvVal } };
    }

    function getFilteredProducts() {
      const products = state.data?.products || [];
      const q = state.search.trim().toLowerCase();
      const minP = state.minPrice !== '' ? Number(state.minPrice) : null;
      const maxP = state.maxPrice !== '' ? Number(state.maxPrice) : null;

      let res = products.filter(p => {
        if (state.status !== 'All' && p.status !== state.status) return false;
        if (state.storeFilter !== 'All' && p.store !== state.storeFilter) return false;
        if (state.branchFilter && (p.branch || '').trim().toUpperCase() !== state.branchFilter) return false;

        if (state.condition !== 'All') {
          if (normalizeCondition(p.condition) !== state.condition) return false;
        }
        if (state.storage !== 'All') {
          if (normalizeStorage(p.storage) !== state.storage) return false;
        }

        const adjPrice = Math.max(0, Number(p.price || 0) + state.priceAdjust);
        if (minP !== null && !Number.isNaN(minP) && adjPrice < minP) return false;
        if (maxP !== null && !Number.isNaN(maxP) && adjPrice > maxP) return false;

        if (state.battery !== 'All') {
          const bat = Number(p.battery);
          if (state.battery === '100' && bat !== 100) return false;
          if (state.battery === '90' && (Number.isNaN(bat) || bat < 90)) return false;
          if (state.battery === '85' && (Number.isNaN(bat) || bat < 85)) return false;
          if (state.battery === '80' && (Number.isNaN(bat) || bat < 80)) return false;
        }

        if (state.warranty !== 'All') {
          if (state.warranty === 'warranty' && !p.warranty) return false;
          if (state.warranty === 'box' && !p.hasBox) return false;
        }

        if (q) {
          const hay = `${p.model || ''} ${p.brand || ''} ${p.branch || ''} ${p.ref || ''} ${p.storage || ''} ${p.color || ''}`.toLowerCase();
          if (!q.split(/\s+/).every(tok => hay.includes(tok))) return false;
        }
        return true;
      });

      res.sort((a, b) => {
        if (state.productSort === 'price_asc') return (a.price || 0) - (b.price || 0);
        if (state.productSort === 'price_desc') return (b.price || 0) - (a.price || 0);
        const ta = new Date(a.firstSeenAt || 0).getTime();
        const tb = new Date(b.firstSeenAt || 0).getTime();
        return tb - ta;
      });

      return res;
    }

    async function loadInventory(showFeedback = false) {
      state.loading = true;
      state.error = '';
      render();
      try {
        const res = await fetch(`./data/inventory.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        state.data = await res.json();
        const today = getISTDateKey(new Date());
        if (!state.customStart) state.customStart = shiftDateKey(today, -6);
        if (!state.customEnd) state.customEnd = today;
        if (showFeedback) showToast('Inventory refreshed!');
      } catch (err) {
        state.error = `Could not load inventory (${err.message})`;
      } finally {
        state.loading = false;
        render();
      }
    }

    function openModal(html) {
      const root = document.getElementById('modal-root');
      const box = document.getElementById('modal-box');
      box.innerHTML = html;
      root.classList.remove('hidden');
      root.classList.add('flex');
    }

    function closeModal() {
      const root = document.getElementById('modal-root');
      root.classList.add('hidden');
      root.classList.remove('flex');
    }

    document.getElementById('modal-root').addEventListener('click', (e) => {
      if (e.target.id === 'modal-root') closeModal();
    });

    function openLedgerModal() {
      const vel = getDailyVelocity();
      const totalListed = vel.reduce((s, v) => s + v.listed, 0);
      const totalSold = vel.reduce((s, v) => s + v.sold, 0);
      const totalRev = vel.reduce((s, v) => s + v.revenue, 0);

      const rows = [...vel].reverse().map(d => {
        const net = d.listed - d.sold;
        return `
          <tr class="border-t border-slate-100 text-sm">
            <td class="py-2.5 font-medium text-slate-700">${esc(d.label)}</td>
            <td class="py-2.5 text-right font-semibold text-emerald-600">+${d.listed}</td>
            <td class="py-2.5 text-right font-semibold text-rose-600">-${d.sold}</td>
            <td class="py-2.5 text-right font-semibold ${net >= 0 ? 'text-emerald-600' : 'text-rose-600'}">${net >= 0 ? '+' : ''}${net}</td>
            <td class="py-2.5 text-right font-semibold text-blue-600">${formatCompactINR(d.revenue)}</td>
          </tr>
        `;
      }).join('');

      openModal(`
        <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 class="font-bold text-slate-900 text-base">7-Day Sales Ledger</h3>
            <p class="text-xs text-slate-500">Daily listings, sales & estimated revenue</p>
          </div>
          <button onclick="closeModal()" class="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold">✕</button>
        </div>
        <div class="p-5 overflow-y-auto">
          <div class="grid grid-cols-3 gap-2 mb-4">
            <div class="bg-emerald-50 rounded-xl p-3 text-center">
              <div class="text-[11px] font-semibold text-emerald-700">LISTED</div>
              <div class="text-lg font-extrabold text-emerald-700">+${totalListed}</div>
            </div>
            <div class="bg-rose-50 rounded-xl p-3 text-center">
              <div class="text-[11px] font-semibold text-rose-700">SOLD</div>
              <div class="text-lg font-extrabold text-rose-700">-${totalSold}</div>
            </div>
            <div class="bg-blue-50 rounded-xl p-3 text-center">
              <div class="text-[11px] font-semibold text-blue-700">REVENUE</div>
              <div class="text-lg font-extrabold text-blue-700">${formatCompactINR(totalRev)}</div>
            </div>
          </div>
          <table class="w-full text-left">
            <thead>
              <tr class="text-[11px] uppercase tracking-wider text-slate-400">
                <th class="pb-2">Date</th>
                <th class="pb-2 text-right">Listed</th>
                <th class="pb-2 text-right">Sold</th>
                <th class="pb-2 text-right">Net</th>
                <th class="pb-2 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      `);
    }

    function openBranchInsights(storeCode, branchName) {
      const { list } = computeBranchStats(storeCode);
      const item = list.find(b => b.branch === branchName);
      if (!item) return;

      const inStock = item.products.filter(p => p.status === 'In Stock');
      const avgPrice = inStock.length ? inStock.reduce((s, p) => s + Number(p.price || 0), 0) / inStock.length : 0;

      const brandCounts = {};
      for (const p of inStock) {
        const br = (p.brand || 'Other').toUpperCase();
        brandCounts[br] = (brandCounts[br] || 0) + 1;
      }
      const topBrands = Object.entries(brandCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);

      openModal(`
        <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <div class="text-[11px] font-bold uppercase tracking-wider text-blue-600">${esc(storeCode)} BRANCH INSIGHTS</div>
            <h3 class="font-bold text-slate-900 text-base">${esc(branchName)}</h3>
          </div>
          <button onclick="closeModal()" class="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold">✕</button>
        </div>
        <div class="p-5 overflow-y-auto space-y-4">
          <div class="grid grid-cols-2 gap-3">
            <div class="bg-slate-50 rounded-2xl p-3.5">
              <div class="text-[11px] font-semibold text-slate-400">INVENTORY VALUE</div>
              <div class="text-xl font-extrabold text-slate-900 mt-0.5">${formatCompactINR(item.inventory)}</div>
            </div>
            <div class="bg-slate-50 rounded-2xl p-3.5">
              <div class="text-[11px] font-semibold text-slate-400">AVG DEVICE PRICE</div>
              <div class="text-xl font-extrabold text-blue-600 mt-0.5">${formatINR(avgPrice)}</div>
            </div>
          </div>
          <div>
            <div class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Brand Mix (In Stock)</div>
            <div class="space-y-2">
              ${topBrands.length ? topBrands.map(([br, cnt]) => {
                const pct = Math.round((cnt / inStock.length) * 100);
                return `
                  <div>
                    <div class="flex justify-between text-xs font-semibold mb-1">
                      <span class="text-slate-700">${esc(br)}</span>
                      <span class="text-slate-500">${cnt} (${pct}%)</span>
                    </div>
                    <div class="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div class="h-full bg-blue-600 rounded-full" style="width:${pct}%"></div>
                    </div>
                  </div>
                `;
              }).join('') : '<div class="text-xs text-slate-400">No active devices in this branch.</div>'}
            </div>
          </div>
          <button onclick="closeModal(); goToBranchDevices('${esc(storeCode)}', '${esc(branchName).replace(/'/g, "\\'")}')" class="w-full py-3 rounded-xl bg-blue-600 text-white font-bold text-sm shadow-sm active:scale-[0.99]">
            View All ${item.listed} Devices →
          </button>
        </div>
      `);
    }

    function copyDevice(id) {
      const p = (state.data?.products || []).find(x => x.id === id);
      if (!p) return;
      const adj = Math.max(0, Number(p.price || 0) + state.priceAdjust);
      const txt = `${p.model} | ${p.storage || '—'} | ${p.condition || ''} | ${formatINR(adj)} | ${p.store} - ${p.branch} (${p.ref})`;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(txt).then(() => showToast('Device details copied!'));
      } else {
        showToast(txt);
      }
    }

    function openBranchView(storeCode) {
      state.perfStore = storeCode;
      state.branchSearch = '';
      state.view = 'branches';
      window.scrollTo({ top: 0, behavior: 'instant' });
      render();
    }

    function openListView(focusSearch = false) {
      state.view = 'list';
      state.pageLimit = 50;
      window.scrollTo({ top: 0, behavior: 'instant' });
      render();
      if (focusSearch) {
        setTimeout(() => document.getElementById('list-search-input')?.focus(), 50);
      }
    }

    function goToBranchDevices(storeCode, branchName) {
      state.storeFilter = storeCode;
      state.branchFilter = branchName;
      state.status = 'In Stock';
      state.search = '';
      openListView(false);
    }

    function resetFilters() {
      state.search = '';
      state.status = 'In Stock';
      state.storeFilter = 'All';
      state.branchFilter = '';
      state.condition = 'All';
      state.storage = 'All';
      state.minPrice = '';
      state.maxPrice = '';
      state.battery = 'All';
      state.warranty = 'All';
      state.productSort = 'newest';
      state.pageLimit = 50;
      render();
    }

    // SVG Icons
    const ICONS = {
      refresh: `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>`,
      search: `<svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path stroke-linecap="round" d="M20 20l-3.5-3.5"/></svg>`,
      back: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.3" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/></svg>`,
      store: `<svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 9l1.5-5h15L21 9M3 9h18M4 9v10a1 1 0 001 1h14a1 1 0 001-1V9M9 20v-6h6v6"/></svg>`,
      trend: `<svg class="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 17l6-6 4 4 8-8m0 0h-5m5 0v5"/></svg>`,
      tag: `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M7 7h.01M3 11l8.586 8.586a2 2 0 002.828 0l6.172-6.172a2 2 0 000-2.828L12 2H5a2 2 0 00-2 2v7z"/></svg>`,
      list: `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" d="M4 6h16M4 12h16M4 18h16"/></svg>`,
      grid: `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`
    };

    function renderHome() {
      const stats = state.data?.stats || { totalInventory: 0, listedToday: 0, soldToday: 0, todayRevenue: 0 };
      const stores = state.data?.stores || { MX: 0, MP: 0, MB: 0, FE: 0, PR: 0 };
      const vel = getDailyVelocity();
      const totalListed7 = vel.reduce((s, v) => s + v.listed, 0);
      const totalSold7 = vel.reduce((s, v) => s + v.sold, 0);
      const net7 = totalListed7 - totalSold7;
      const maxBar = Math.max(1, ...vel.map(v => Math.max(v.listed, v.sold)));

      return `
        <!-- Top Header -->
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-blue-600 text-white font-extrabold flex items-center justify-center text-base shadow-sm">M</div>
            <div>
              <h1 class="text-xl font-extrabold tracking-tight text-slate-900 leading-none">Max Tracker</h1>
              <div class="text-[11px] font-medium text-slate-400 mt-1">Live Mobile Inventory</div>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <div class="text-right mr-1">
              <div class="flex items-center justify-end gap-1.5 text-xs font-bold text-emerald-600">
                <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Online
              </div>
              <div class="text-[11px] text-slate-400 font-medium">${esc(state.data?.lastUpdated || 'Syncing...')}</div>
            </div>
            <button onclick="loadInventory(true)" title="Refresh" class="w-10 h-10 rounded-xl soft-card flex items-center justify-center text-slate-600 active:scale-95">
              <span class="${state.loading ? 'spin' : ''}">${ICONS.refresh}</span>
            </button>
          </div>
        </div>

        <!-- Search & jump to list -->
        <button onclick="openListView(true)" class="w-full soft-card rounded-2xl px-4 py-3.5 flex items-center gap-3 text-left mb-5 active:scale-[0.99] transition">
          ${ICONS.search}
          <span class="text-sm text-slate-400 font-medium">Search &amp; jump to list...</span>
        </button>

        <!-- STORES Grid -->
        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5 px-1">Stores</div>
        <div class="grid grid-cols-2 gap-2.5 mb-5">
          ${STORE_ORDER.map((code, idx) => {
            const m = STORE_META[code];
            const cnt = stores[code] ?? 0;
            const spanClass = idx === STORE_ORDER.length - 1 ? 'col-span-2' : '';
            return `
              <button onclick="openBranchView('${code}')" class="${spanClass} soft-card rounded-2xl px-4 py-3.5 flex items-center justify-between active:scale-[0.98] transition">
                <div class="flex items-center gap-2">
                  <span class="font-extrabold text-sm ${m.text}">${code}</span>
                  <span class="text-[11px] font-medium text-slate-400 hidden sm:inline">${m.name}</span>
                </div>
                <span class="px-2.5 py-1 rounded-lg text-xs font-bold ${m.pillBg} ${m.pillText}">${cnt.toLocaleString('en-IN')}</span>
              </button>
            `;
          }).join('')}
        </div>

        <!-- 4 KPI Cards -->
        <div class="grid grid-cols-2 gap-3 mb-5">
          <button onclick="state.status='In Stock'; state.storeFilter='All'; state.branchFilter=''; openListView(false)" class="soft-card rounded-2xl p-4 text-center active:scale-[0.98] transition">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Inventory</div>
            <div class="text-2xl font-extrabold text-slate-900 mt-1.5">${Number(stats.totalInventory || 0).toLocaleString('en-IN')}</div>
          </button>
          <button onclick="state.status='In Stock'; state.storeFilter='All'; state.branchFilter=''; state.productSort='newest'; openListView(false)" class="soft-card rounded-2xl p-4 text-center active:scale-[0.98] transition">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Listed Today</div>
            <div class="text-2xl font-extrabold text-emerald-600 mt-1.5">+${Number(stats.listedToday || 0).toLocaleString('en-IN')}</div>
          </button>
          <button onclick="state.status='Sold Out'; state.storeFilter='All'; state.branchFilter=''; openListView(false)" class="soft-card rounded-2xl p-4 text-center active:scale-[0.98] transition">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Sold Today</div>
            <div class="text-2xl font-extrabold text-rose-600 mt-1.5">-${Number(stats.soldToday || 0).toLocaleString('en-IN')}</div>
          </button>
          <button onclick="openLedgerModal()" class="soft-card rounded-2xl p-4 text-center active:scale-[0.98] transition">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Today's Revenue</div>
            <div class="text-2xl font-extrabold text-blue-600 mt-1.5">${formatCompactINR(stats.todayRevenue)}</div>
          </button>
        </div>

        <!-- 7-Day Sales Velocity -->
        <div class="soft-card rounded-3xl p-4">
          <div class="flex items-center justify-between mb-2">
            <div class="flex items-center gap-2">
              <div class="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center">${ICONS.trend}</div>
              <span class="font-bold text-slate-800 text-sm">7-Day Sales Velocity</span>
              <span class="px-2 py-0.5 rounded-md text-[11px] font-bold ${net7 >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}">
                ${net7 >= 0 ? '+' : ''}${net7} Net
              </span>
            </div>
          </div>

          <div class="flex items-center justify-between text-xs mb-4 px-1">
            <div class="flex items-center gap-3 font-semibold">
              <span class="text-emerald-600">+${totalListed7} listed</span>
              <span class="text-rose-600">-${totalSold7} sold</span>
            </div>
            <button onclick="openLedgerModal()" class="text-blue-600 font-semibold hover:underline">Details &amp; Ledger ↗</button>
          </div>

          <div class="grid grid-cols-7 gap-1.5 items-end pt-2">
            ${vel.map(d => {
              const hList = d.listed > 0 ? Math.max(8, Math.round((d.listed / maxBar) * 68)) : 3;
              const hSold = d.sold > 0 ? Math.max(8, Math.round((d.sold / maxBar) * 68)) : 3;
              return `
                <div class="flex flex-col items-center">
                  <div class="text-[10px] font-bold text-emerald-600 leading-tight">+${d.listed}</div>
                  <div class="text-[10px] font-bold text-rose-500 leading-tight mb-2">-${d.sold}</div>
                  <div class="h-[70px] flex items-end justify-center gap-1 w-full">
                    <div class="w-2.5 rounded-t-md bg-emerald-500 bar-grow" style="height:${hList}px"></div>
                    <div class="w-2.5 rounded-t-md bg-rose-500 bar-grow" style="height:${hSold}px"></div>
                  </div>
                  <div class="text-[10px] font-medium text-slate-400 mt-2 truncate max-w-full">${esc(d.label.split(' ')[0])}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    function renderBranches() {
      const code = state.perfStore;
      const { list, summary } = computeBranchStats(code);
      const ranges = [
        { id: 'today', label: 'Today' },
        { id: 'yesterday', label: 'Yesterday' },
        { id: '7days', label: 'Last 7 Days' },
        { id: 'custom', label: 'Custom' }
      ];

      return `
        <!-- Header -->
        <div class="flex items-center gap-3 mb-4">
          <button onclick="state.view='home'; render()" class="w-10 h-10 rounded-xl soft-card flex items-center justify-center text-slate-700 active:scale-95">
            ${ICONS.back}
          </button>
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <div class="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">${ICONS.store}</div>
              <h2 class="text-lg font-extrabold text-slate-900 truncate">${code} Performance</h2>
            </div>
            <div class="text-xs font-medium text-slate-500 mt-0.5 truncate">
              ${summary.storeStock.toLocaleString('en-IN')} in stock •
              <span class="text-emerald-600 font-bold">+${summary.storeAdded} added</span> •
              <span class="text-rose-600 font-bold">-${summary.storeSold} sold</span> •
              <span class="text-slate-700 font-bold">${formatCompactINR(summary.storeInvVal)}</span>
            </div>
          </div>
        </div>

        <!-- Date Range Pills -->
        <div class="soft-card rounded-2xl p-1.5 grid grid-cols-4 gap-1 mb-3">
          ${ranges.map(r => `
            <button onclick="state.perfRange='${r.id}'; render()" class="py-2 rounded-xl text-xs font-bold transition ${state.perfRange === r.id ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}">
              ${r.label}
            </button>
          `).join('')}
        </div>

        ${state.perfRange === 'custom' ? `
          <div class="soft-card rounded-2xl p-3 grid grid-cols-2 gap-2.5 mb-3">
            <div>
              <label class="text-[10px] font-bold uppercase text-slate-400">From</label>
              <input type="date" value="${esc(state.customStart)}" onchange="state.customStart=this.value; render()" class="w-full mt-1 text-xs font-semibold border border-slate-200 rounded-xl px-2.5 py-2 outline-none focus:border-blue-500" />
            </div>
            <div>
              <label class="text-[10px] font-bold uppercase text-slate-400">To</label>
              <input type="date" value="${esc(state.customEnd)}" onchange="state.customEnd=this.value; render()" class="w-full mt-1 text-xs font-semibold border border-slate-200 rounded-xl px-2.5 py-2 outline-none focus:border-blue-500" />
            </div>
          </div>
        ` : ''}

        <!-- Store Switcher -->
        <div class="soft-card rounded-2xl p-1.5 grid grid-cols-5 gap-1 mb-3">
          ${STORE_ORDER.map(s => `
            <button onclick="state.perfStore='${s}'; state.branchSearch=''; render()" class="py-2 rounded-xl text-xs font-extrabold transition ${state.perfStore === s ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}">
              ${s}
            </button>
          `).join('')}
        </div>

        <!-- Search & Sort Branches -->
        <div class="soft-card rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 mb-2.5">
          ${ICONS.search}
          <input id="branch-search-input" type="text" value="${esc(state.branchSearch)}" oninput="state.branchSearch=this.value; renderBranchListOnly()" placeholder="Search branches by name..." class="w-full text-sm font-medium bg-transparent outline-none text-slate-800 placeholder:text-slate-400" />
          ${state.branchSearch ? `<button onclick="state.branchSearch=''; render()" class="text-slate-400 text-xs font-bold px-1">✕</button>` : ''}
        </div>

        <div class="mb-4">
          <select onchange="state.branchSort=this.value; render()" class="w-full soft-card rounded-2xl px-4 py-3 text-sm font-semibold text-slate-700 outline-none">
            <option value="revenue" ${state.branchSort === 'revenue' ? 'selected' : ''}>Highest Revenue</option>
            <option value="inventory" ${state.branchSort === 'inventory' ? 'selected' : ''}>Highest Inventory Value</option>
            <option value="listed" ${state.branchSort === 'listed' ? 'selected' : ''}>Most Listed Devices</option>
            <option value="sold" ${state.branchSort === 'sold' ? 'selected' : ''}>Most Sold</option>
            <option value="added" ${state.branchSort === 'added' ? 'selected' : ''}>Most Added</option>
            <option value="name" ${state.branchSort === 'name' ? 'selected' : ''}>Branch Name (A–Z)</option>
          </select>
        </div>

        <!-- Branch Cards -->
        <div id="branch-cards-container" class="space-y-3">
          ${renderBranchCardsHTML(code, list)}
        </div>
      `;
    }

    function renderBranchCardsHTML(code, list) {
      if (!list.length) {
        return `
          <div class="soft-card rounded-3xl p-8 text-center">
            <div class="text-sm font-bold text-slate-700">No branches found for ${code}</div>
            <div class="text-xs text-slate-400 mt-1">Once ${code} stock is synced, branch-wise performance will appear here.</div>
          </div>
        `;
      }

      return list.map(b => `
        <div onclick="goToBranchDevices('${code}', '${esc(b.branch).replace(/'/g, "\\'")}')" class="soft-card rounded-3xl p-4 cursor-pointer active:scale-[0.99] transition">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">${ICONS.store}</div>
            <div class="font-extrabold text-slate-900 text-base tracking-tight truncate">${esc(b.branch)}</div>
          </div>

          <div class="grid grid-cols-2 gap-3 mb-3.5 px-1">
            <div>
              <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Revenue</div>
              <div class="text-lg font-extrabold text-slate-900 mt-0.5">${formatCompactINR(b.revenue)}</div>
            </div>
            <div>
              <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Inventory</div>
              <div class="text-lg font-extrabold text-slate-900 mt-0.5">${formatCompactINR(b.inventory)}</div>
            </div>
          </div>

          <div class="grid grid-cols-4 gap-2">
            <div class="bg-slate-50/90 border border-slate-100 rounded-xl py-2.5 text-center">
              <div class="text-[9px] font-bold uppercase tracking-wider text-slate-400">Listed</div>
              <div class="text-sm font-extrabold text-slate-900 mt-0.5">${b.listed}</div>
            </div>
            <div class="bg-slate-50/90 border border-slate-100 rounded-xl py-2.5 text-center">
              <div class="text-[9px] font-bold uppercase tracking-wider text-slate-400">Added</div>
              <div class="text-sm font-extrabold text-emerald-600 mt-0.5">+${b.added}</div>
            </div>
            <div class="bg-slate-50/90 border border-slate-100 rounded-xl py-2.5 text-center">
              <div class="text-[9px] font-bold uppercase tracking-wider text-slate-400">Sold</div>
              <div class="text-sm font-extrabold text-slate-800 mt-0.5">${b.sold}</div>
            </div>
            <button onclick="event.stopPropagation(); openBranchInsights('${code}', '${esc(b.branch).replace(/'/g, "\\'")}')" class="bg-slate-50/90 hover:bg-blue-50 border border-slate-100 rounded-xl py-2.5 text-center">
              <div class="text-[9px] font-bold uppercase tracking-wider text-slate-400">Insights</div>
              <div class="text-sm mt-0.5">✨</div>
            </button>
          </div>
        </div>
      `).join('');
    }

    function renderBranchListOnly() {
      const el = document.getElementById('branch-cards-container');
      if (!el) return;
      const { list } = computeBranchStats(state.perfStore);
      el.innerHTML = renderBranchCardsHTML(state.perfStore, list);
    }

    function renderList() {
      const filtered = getFilteredProducts();
      const visible = filtered.slice(0, state.pageLimit);

      return `
        <!-- Top Header -->
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2.5">
            <button onclick="state.view='home'; render()" class="w-9 h-9 rounded-xl soft-card flex items-center justify-center text-slate-700 active:scale-95">
              ${ICONS.back}
            </button>
            <h2 class="text-lg font-extrabold text-slate-900">Max Tracker</h2>
          </div>
          <div class="flex items-center gap-1.5">
            <span class="text-[11px] font-semibold text-blue-600 mr-1">${esc(state.data?.lastUpdated || '')}</span>
            <button onclick="state.showPriceBar=!state.showPriceBar; render()" title="Price Adjust" class="w-9 h-9 rounded-xl soft-card flex items-center justify-center ${state.priceAdjust !== 0 || state.showPriceBar ? 'text-blue-600 border-blue-200 bg-blue-50' : 'text-slate-600'}">
              ${ICONS.tag}
            </button>
            <div class="soft-card rounded-xl p-0.5 flex items-center">
              <button onclick="state.viewMode='list'; render()" class="w-8 h-8 rounded-lg flex items-center justify-center ${state.viewMode === 'list' ? 'bg-blue-50 text-blue-600' : 'text-slate-400'}">${ICONS.list}</button>
              <button onclick="state.viewMode='grid'; render()" class="w-8 h-8 rounded-lg flex items-center justify-center ${state.viewMode === 'grid' ? 'bg-blue-50 text-blue-600' : 'text-slate-400'}">${ICONS.grid}</button>
            </div>
          </div>
        </div>

        <!-- Search Input Row -->
        <div class="flex items-center gap-2 mb-3">
          <div class="flex-1 soft-card rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 focus-within:border-blue-500">
            ${ICONS.search}
            <input id="list-search-input" type="text" value="${esc(state.search)}" oninput="state.search=this.value; state.pageLimit=50; renderProductsOnly()" placeholder="Search models, branch, ref..." class="w-full text-sm font-medium bg-transparent outline-none text-slate-900 placeholder:text-slate-400" />
          </div>
          <button onclick="state.search=''; state.branchFilter=''; render()" class="w-11 h-11 rounded-2xl soft-card flex items-center justify-center text-slate-500 font-bold active:scale-95">✕</button>
        </div>

        <!-- Optional Price Adjust Bar -->
        ${state.showPriceBar ? `
          <div class="soft-card rounded-2xl px-3.5 py-2.5 flex items-center justify-between mb-3 bg-blue-50/40">
            <span class="text-xs font-bold text-slate-600">Price Adjust (₹):</span>
            <div class="flex items-center gap-1.5">
              <button onclick="state.priceAdjust-=500; render()" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 text-xs font-bold">-500</button>
              <span class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-extrabold min-w-[54px] text-center">${state.priceAdjust > 0 ? '+' : ''}${state.priceAdjust}</span>
              <button onclick="state.priceAdjust+=500; render()" class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-600 text-xs font-bold">+500</button>
              <button onclick="state.priceAdjust=0; render()" class="px-2 py-1 text-xs font-semibold text-slate-500">Reset</button>
            </div>
          </div>
        ` : ''}

        <!-- Active Branch Chip -->
        ${state.branchFilter ? `
          <div class="mb-3 flex items-center gap-2">
            <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-600 text-white text-xs font-bold shadow-sm">
              📍 ${esc(state.branchFilter)}
              <button onclick="state.branchFilter=''; render()" class="ml-1 opacity-80 hover:opacity-100">✕</button>
            </span>
          </div>
        ` : ''}

        <!-- Pro Filter Card -->
        <div class="soft-card rounded-3xl p-3 space-y-2.5 mb-4">
          <!-- Status Tabs -->
          <div class="bg-slate-100/80 rounded-xl p-1 grid grid-cols-3 gap-1">
            ${['In Stock', 'Sold Out', 'All'].map(st => `
              <button onclick="state.status='${st}'; state.pageLimit=50; render()" class="py-1.5 rounded-lg text-xs font-bold transition ${state.status === st ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}">${st}</button>
            `).join('')}
          </div>

          <!-- Store Tabs -->
          <div class="bg-slate-100/80 rounded-xl p-1 grid grid-cols-6 gap-1">
            ${['All', ...STORE_ORDER].map(s => {
              const color = s === 'All' ? 'text-blue-600' : STORE_META[s].text;
              return `
                <button onclick="state.storeFilter='${s}'; state.branchFilter=''; state.pageLimit=50; render()" class="py-1.5 rounded-lg text-xs font-extrabold transition ${state.storeFilter === s ? `bg-white ${color} shadow-sm` : color + ' opacity-70'}">${s}</button>
              `;
            }).join('')}
          </div>

          <!-- Condition Row -->
          <div class="flex items-center gap-1.5">
            <div class="flex-1 bg-slate-100/80 rounded-xl p-1 grid grid-cols-4 gap-1">
              ${['All', 'Good', 'Mint', 'Su.Mint'].map(c => `
                <button onclick="state.condition='${c}'; state.pageLimit=50; render()" class="py-1.5 rounded-lg text-[11px] font-bold transition ${state.condition === c ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'}">${c}</button>
              `).join('')}
            </div>
            <button onclick="state.condition = state.condition === 'Other' ? 'All' : 'Other'; render()" class="px-2.5 py-2 rounded-xl border text-[11px] font-bold ${state.condition === 'Other' ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-slate-200 text-slate-600 bg-white'}">Other</button>
          </div>

          <!-- Storage Row -->
          <div class="flex items-center gap-1.5">
            <div class="flex-1 bg-slate-100/80 rounded-xl p-1 grid grid-cols-4 gap-1">
              ${['All', '128GB', '256GB', '512GB'].map(st => `
                <button onclick="state.storage='${st}'; state.pageLimit=50; render()" class="py-1.5 rounded-lg text-[11px] font-bold transition ${state.storage === st ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'}">${st}</button>
              `).join('')}
            </div>
            <button onclick="state.storage = state.storage === 'Other' ? 'All' : 'Other'; render()" class="px-2.5 py-2 rounded-xl border text-[11px] font-bold ${state.storage === 'Other' ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-slate-200 text-slate-600 bg-white'}">Other</button>
          </div>

          <!-- Price Range + Show All -->
          <div class="flex items-center gap-1.5">
            <div class="flex-1 flex items-center border border-slate-200 rounded-xl px-2.5 py-1.5 bg-white gap-1.5">
              <span class="text-xs font-bold text-slate-400">₹</span>
              <input type="number" value="${esc(state.minPrice)}" oninput="state.minPrice=this.value; renderProductsOnly()" placeholder="Min" class="w-full text-xs font-semibold outline-none bg-transparent" />
              <span class="text-slate-300">-</span>
              <input type="number" value="${esc(state.maxPrice)}" oninput="state.maxPrice=this.value; renderProductsOnly()" placeholder="Max" class="w-full text-xs font-semibold outline-none bg-transparent" />
            </div>
            <button onclick="resetFilters()" class="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 whitespace-nowrap active:scale-95">Show All</button>
          </div>

          <!-- Battery, Warranty & Sort -->
          <div class="grid grid-cols-3 gap-1.5">
            <select onchange="state.battery=this.value; render()" class="border border-slate-200 rounded-xl px-2 py-2 text-[11px] font-semibold text-slate-600 bg-white outline-none">
              <option value="All" ${state.battery === 'All' ? 'selected' : ''}>All Batteries</option>
              <option value="100" ${state.battery === '100' ? 'selected' : ''}>100% Only</option>
              <option value="90" ${state.battery === '90' ? 'selected' : ''}>90%+</option>
              <option value="85" ${state.battery === '85' ? 'selected' : ''}>85%+</option>
              <option value="80" ${state.battery === '80' ? 'selected' : ''}>80%+</option>
            </select>
            <select onchange="state.warranty=this.value; render()" class="border border-slate-200 rounded-xl px-2 py-2 text-[11px] font-semibold text-slate-600 bg-white outline-none">
              <option value="All" ${state.warranty === 'All' ? 'selected' : ''}>All Warranties</option>
              <option value="warranty" ${state.warranty === 'warranty' ? 'selected' : ''}>With Warranty</option>
              <option value="box" ${state.warranty === 'box' ? 'selected' : ''}>With Box</option>
            </select>
            <select onchange="state.productSort=this.value; render()" class="border border-slate-200 rounded-xl px-2 py-2 text-[11px] font-semibold text-slate-600 bg-white outline-none">
              <option value="newest" ${state.productSort === 'newest' ? 'selected' : ''}>Sort: Newest</option>
              <option value="price_asc" ${state.productSort === 'price_asc' ? 'selected' : ''}>Price: Low → High</option>
              <option value="price_desc" ${state.productSort === 'price_desc' ? 'selected' : ''}>Price: High → Low</option>
            </select>
          </div>
        </div>

        <!-- Count Bar -->
        <div id="product-count-bar" class="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2.5 px-1">
          <span>Showing ${visible.length} of ${filtered.length} devices</span>
          ${state.priceAdjust !== 0 ? `<span class="text-blue-600">Adjusted ${state.priceAdjust > 0 ? '+' : ''}${state.priceAdjust}</span>` : ''}
        </div>

        <!-- Product List / Grid -->
        <div id="product-cards-container">
          ${renderProductCardsHTML(filtered)}
        </div>
      `;
    }

    function renderProductCardsHTML(filtered) {
      if (!filtered.length) {
        return `
          <div class="soft-card rounded-3xl p-8 text-center">
            <div class="text-sm font-bold text-slate-700">No matching devices found</div>
            <button onclick="resetFilters()" class="mt-3 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">Reset All Filters</button>
          </div>
        `;
      }

      const visible = filtered.slice(0, state.pageLimit);
      const gridClass = state.viewMode === 'grid' ? 'grid grid-cols-2 gap-2.5' : 'space-y-2.5';

      const cards = visible.map(p => {
        const m = STORE_META[p.store] || STORE_META.MP;
        const adjPrice = Math.max(0, Number(p.price || 0) + state.priceAdjust);
        const showMrp = p.mrp && p.mrp > p.price;
        const statusBadge = p.status === 'Sold Out'
          ? `<span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-600">SOLD OUT</span>`
          : `<span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700">IN STOCK</span>`;
        const ageText = p.status === 'Sold Out'
          ? `Sold ${p.soldDaysAgo ?? 0}d ago`
          : `Listed ${p.addedDaysAgo ?? 0}d ago`;

        if (state.viewMode === 'grid') {
          return `
            <div onclick="copyDevice('${esc(p.id)}')" class="soft-card rounded-2xl p-3 flex flex-col justify-between cursor-pointer active:scale-[0.98] transition">
              <div>
                <div class="flex items-center justify-between gap-1 mb-1.5">
                  <span class="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${m.badge}">${esc(p.store)}</span>
                  ${statusBadge}
                </div>
                <div class="font-extrabold text-slate-900 text-xs leading-snug line-clamp-2">${esc(p.model)}</div>
                <div class="text-[11px] font-medium text-slate-500 mt-1">
                  ${esc(p.storage || '—')} • ${esc(p.condition || 'GOOD')}
                  ${p.battery ? ` • 🔋${p.battery}%` : ''}
                </div>
              </div>
              <div class="mt-2.5 pt-2 border-t border-slate-100">
                <div class="font-extrabold text-blue-600 text-sm">${formatINR(adjPrice)}</div>
                <div class="text-[10px] text-slate-400 truncate mt-0.5">📍 ${esc(p.branch || p.store)}</div>
              </div>
            </div>
          `;
        }

        return `
          <div onclick="copyDevice('${esc(p.id)}')" class="soft-card rounded-2xl p-3.5 cursor-pointer active:scale-[0.99] transition">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0 flex-1">
                <div class="flex items-center flex-wrap gap-1.5 mb-1">
                  <span class="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${m.badge}">${esc(p.store)}</span>
                  <span class="text-[11px] font-semibold text-slate-400">${esc(p.ref || '')}</span>
                  ${statusBadge}
                </div>
                <div class="font-extrabold text-slate-900 text-sm leading-snug">${esc(p.model)}</div>
                <div class="text-xs font-medium text-slate-500 mt-1 flex items-center flex-wrap gap-x-1.5 gap-y-0.5">
                  <span>${esc(p.storage || '—')}</span>
                  <span>•</span>
                  <span>${esc(p.condition || 'GOOD')}</span>
                  ${p.color ? `<span>•</span><span>${esc(p.color)}</span>` : ''}
                  ${p.battery ? `<span>•</span><span class="text-emerald-600 font-semibold">🔋 ${p.battery}%</span>` : ''}
                  ${p.hasBox ? `<span>•</span><span>📦 Box</span>` : ''}
                  ${p.warranty ? `<span>•</span><span class="text-blue-600">🛡 ${esc(p.warranty)}</span>` : ''}
                </div>
              </div>
              <div class="text-right shrink-0">
                <div class="text-base font-extrabold text-blue-600">${formatINR(adjPrice)}</div>
                ${showMrp ? `<div class="text-[11px] text-slate-400 line-through">${formatINR(p.mrp)}</div>` : ''}
              </div>
            </div>
            <div class="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span class="font-semibold truncate pr-2">📍 ${esc(p.branch || p.store)}</span>
              <span class="text-slate-400 shrink-0">${ageText}</span>
            </div>
          </div>
        `;
      }).join('');

      const loadMore = filtered.length > state.pageLimit
        ? `<button onclick="state.pageLimit+=60; renderProductsOnly()" class="w-full mt-3 py-3 rounded-2xl soft-card text-xs font-bold text-blue-600 active:scale-[0.99]">Load More (${filtered.length - state.pageLimit} remaining)</button>`
        : '';

      return `<div class="${gridClass}">${cards}</div>${loadMore}`;
    }

    function renderProductsOnly() {
      const filtered = getFilteredProducts();
      const visibleCount = Math.min(filtered.length, state.pageLimit);
      const countEl = document.getElementById('product-count-bar');
      if (countEl) {
        countEl.innerHTML = `<span>Showing ${visibleCount} of ${filtered.length} devices</span>${state.priceAdjust !== 0 ? `<span class="text-blue-600">Adjusted ${state.priceAdjust > 0 ? '+' : ''}${state.priceAdjust}</span>` : ''}`;
      }
      const listEl = document.getElementById('product-cards-container');
      if (listEl) listEl.innerHTML = renderProductCardsHTML(filtered);
    }

    function render() {
      const root = document.getElementById('app');
      if (state.loading && !state.data) {
        root.innerHTML = `
          <div class="soft-card rounded-3xl p-10 text-center mt-10">
            <div class="w-10 h-10 rounded-full border-4 border-blue-100 border-t-blue-600 spin mx-auto mb-3"></div>
            <div class="text-sm font-bold text-slate-700">Loading Max Tracker...</div>
          </div>
        `;
        return;
      }
      if (state.error && !state.data) {
        root.innerHTML = `
          <div class="soft-card rounded-3xl p-8 text-center mt-10">
            <div class="text-sm font-bold text-rose-600 mb-2">${esc(state.error)}</div>
            <button onclick="loadInventory(true)" class="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">Retry</button>
          </div>
        `;
        return;
      }

      if (state.view === 'branches') root.innerHTML = renderBranches();
      else if (state.view === 'list') root.innerHTML = renderList();
      else root.innerHTML = renderHome();
    }

    loadInventory(false);
  </script>
</body>
</html>
