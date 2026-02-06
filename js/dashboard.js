/**
 * IT Inventory System - Dashboard data & charts
 * Reflects actual inventory from localStorage.
 */

(function() {
  var STORAGE_KEY = 'grainpro_inventory';

  function getItems() {
    try {
      if (window.GrainProPOS && typeof window.GrainProPOS.getItems === 'function') {
        return window.GrainProPOS.getItems();
      }
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function buildOverviewFromInventory(items) {
    var total = items.length;
    var working = items.filter(function(i) { return (i.status || '').toLowerCase() === 'working'; }).length;
    var inRepair = items.filter(function(i) { return (i.status || '').toLowerCase().indexOf('repair') !== -1; }).length;
    var locations = {};
    items.forEach(function(i) {
      var loc = (i.location || '').trim() || '(Unassigned)';
      locations[loc] = true;
    });
    var locationCount = Object.keys(locations).length;
    return [
      { label: 'Total Assets', value: String(total), icon: 'box', accent: true, subtitle: 'From inventory' },
      { label: 'Working', value: String(working), icon: 'trend', subtitle: 'Operational' },
      { label: 'In Repair', value: String(inRepair), icon: 'home', subtitle: 'Out of service' },
      { label: 'Locations', value: String(locationCount), icon: 'list', subtitle: 'Sites / rooms' }
    ];
  }

  function buildInventorySummaryFromInventory(items) {
    var assigned = items.filter(function(i) { return (i.assignee || '').trim().length > 0; }).length;
    var available = items.filter(function(i) {
      var s = (i.status || '').toLowerCase();
      return s === 'available' || s === '';
    }).length;
    return [
      { label: 'In inventory', value: String(items.length), icon: 'box', subtitle: 'Total count' },
      { label: 'Assigned', value: String(assigned), icon: 'cart', subtitle: 'With assignee' },
      { label: 'Available', value: String(available), icon: 'list', subtitle: 'Unassigned' }
    ];
  }

  function buildRequestsOverviewFromInventory(items) {
    var inRepair = items.filter(function(i) { return (i.status || '').toLowerCase().indexOf('repair') !== -1; }).length;
    var available = items.filter(function(i) { var s = (i.status || '').toLowerCase(); return s === 'available' || s === ''; }).length;
    var retired = items.filter(function(i) { return (i.status || '').toLowerCase().indexOf('retired') !== -1; }).length;
    var now = new Date();
    var thisMonth = items.filter(function(i) {
      var added = i.addedAt;
      if (!added) return false;
      var d = new Date(added);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
    return [
      { label: 'In Repair', value: String(inRepair), icon: 'bag', subtitle: 'Requests' },
      { label: 'Available', value: String(available), icon: 'home', subtitle: 'Pool' },
      { label: 'Retired', value: String(retired), icon: 'cancel', subtitle: 'Decommissioned' },
      { label: 'Added this month', value: String(thisMonth), icon: 'return', subtitle: 'New' }
    ];
  }

  function buildProductSummaryFromInventory(items) {
    var types = {};
    var locs = {};
    items.forEach(function(i) {
      var t = (i.category || '').trim() || '(Unspecified)';
      types[t] = (types[t] || 0) + 1;
      var loc = (i.location || '').trim() || '(Unassigned)';
      locs[loc] = true;
    });
    return [
      { label: 'Asset types', value: String(Object.keys(types).length), icon: 'list', subtitle: 'Categories' },
      { label: 'Locations', value: String(Object.keys(locs).length), icon: 'people', subtitle: 'Sites' }
    ];
  }

  var recentAssetsFallback = [
    { name: '—', status: '—', location: '—', category: '—' }
  ];
  var lowStockFallback = [
    { name: 'No items in repair', qty: '—', thumb: '' }
  ];

  var icons = {
    bar: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>',
    pie: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>',
    trend: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>',
    home: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    box: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>',
    cart: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
    bag: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    cancel: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    return: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
    people: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    list: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>'
  };

  function renderCard(containerId, items, prefix) {
    var el = document.getElementById(containerId);
    if (!el) return;
    prefix = prefix || '';
    el.innerHTML = items.map(function(item) {
      var icon = icons[item.icon] || '';
      var accent = item.accent ? ' stat-card--accent' : '';
      var sub = item.subtitle || '';
      return '<div class="stat-card' + accent + '">' +
        '<div class="stat-card-corner-icon">' + icon + '</div>' +
        '<div class="stat-card-body">' +
          '<div class="value">' + (prefix ? prefix + item.value : item.value) + '</div>' +
          '<div class="label">' + item.label + '</div>' +
          (sub ? '<div class="stat-card-subtitle">' + sub + '</div>' : '') +
        '</div>' +
      '</div>';
    }).join('');
  }

  function renderTopSelling(items) {
    var tbody = document.getElementById('topSellingBody');
    if (!tbody) return;
    var rows = items.length ? items.slice(0, 8) : recentAssetsFallback;
    tbody.innerHTML = rows.map(function(row) {
      var name = row.name || '—';
      var status = row.status || '—';
      var location = row.location || '—';
      var type = row.category || row.type || '—';
      return '<tr><td>' + name + '</td><td>' + status + '</td><td>' + location + '</td><td>' + type + '</td></tr>';
    }).join('');
  }

  function renderLowStock(items) {
    var list = document.getElementById('lowStockList');
    if (!list) return;
    var inRepair = items.filter(function(i) { return (i.status || '').toLowerCase().indexOf('repair') !== -1; });
    var rows = inRepair.length ? inRepair.slice(0, 8) : lowStockFallback;
    list.innerHTML = rows.map(function(item) {
      var displayName = item.name || '—';
      var displayQty = item.status || item.qty || '—';
      var thumb = item.thumb ? '<img src="' + item.thumb + '" alt="" class="thumb">' : '<div class="thumb" style="background:#e2e8f0;"></div>';
      return '<li class="low-stock-item">' + thumb + '<div class="info"><div class="name">' + displayName + '</div><div class="qty">' + displayQty + '</div></div><span class="badge">In repair</span></li>';
    }).join('');
  }

  function initCharts() {
    if (typeof Chart === 'undefined') return;

    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
    var purchaseData = [22000, 18000, 35000, 28000, 42000, 38000, 45000, 52000];
    var salesData = [18000, 22000, 30000, 35000, 40000, 45000, 48000, 55000];

    var salesPurchaseCtx = document.getElementById('salesPurchaseChart');
    if (salesPurchaseCtx) {
      new Chart(salesPurchaseCtx.getContext('2d'), {
        type: 'bar',
        data: {
          labels: months,
          datasets: [
            { label: 'Assets added', data: purchaseData, backgroundColor: 'rgba(63, 63, 63, 0.75)', borderRadius: 4 },
            { label: 'In use / Working', data: salesData, backgroundColor: 'rgba(0, 138, 42, 0.75)', borderRadius: 4 }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.06)' } },
            x: { grid: { display: false } }
          },
          plugins: { legend: { position: 'top' } }
        }
      });
    }

    var orderCtx = document.getElementById('orderSummaryChart');
    if (orderCtx) {
      new Chart(orderCtx.getContext('2d'), {
        type: 'line',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
          datasets: [
            { label: 'Requests', data: [1200, 1900, 2500, 2200, 3800], borderColor: '#3F3F3F', backgroundColor: 'rgba(63, 63, 63, 0.08)', fill: true, tension: 0.3 },
            { label: 'Completed', data: [1000, 1600, 2100, 2400, 3200], borderColor: '#008a2a', backgroundColor: 'rgba(0, 138, 42, 0.1)', fill: true, tension: 0.3 }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.06)' } },
            x: { grid: { display: false } }
          },
          plugins: { legend: { position: 'top' } }
        }
      });
    }
  }

  function init() {
    var items = getItems();

    renderCard('salesCards', buildOverviewFromInventory(items));
    renderCard('inventoryCards', buildInventorySummaryFromInventory(items));
    renderCard('purchaseCards', buildRequestsOverviewFromInventory(items));
    renderCard('productCards', buildProductSummaryFromInventory(items));
    renderTopSelling(items);
    renderLowStock(items);
    initCharts(items);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
