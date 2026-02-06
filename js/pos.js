/**
 * IT Inventory System – Add Asset
 * Manual entry + optional scan. Replace localStorage with API when backend is ready.
 */

(function() {
  var STORAGE_KEY = 'grainpro_inventory';

  function getItems() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveItems(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {}
  }

  function codeExists(items, code, excludeId) {
    var c = (code || '').trim();
    if (!c) return false;
    return items.some(function(i) {
      if (excludeId && i.id === excludeId) return false;
      return (i.code || '').trim() === c;
    });
  }

  function addItem(item) {
    var items = getItems();
    var code = (item.code || '').trim();
    if (code && codeExists(items, code)) return null;
    item.id = 'item_' + Date.now();
    item.addedAt = new Date().toISOString();
    items.unshift(item);
    saveItems(items);
    return item;
  }

  function updateItem(id, updates) {
    var items = getItems();
    var idx = items.findIndex(function(i) { return i.id === id; });
    if (idx === -1) return null;
    var item = items[idx];
    if (updates.code !== undefined) {
      var c = (updates.code || '').trim();
      if (c && codeExists(items, c, id)) return null;
    }
    Object.keys(updates).forEach(function(k) {
      if (updates[k] !== undefined) item[k] = updates[k];
    });
    saveItems(items);
    return item;
  }

  function deleteItem(id) {
    var items = getItems();
    var idx = items.findIndex(function(i) { return i.id === id; });
    if (idx === -1) return false;
    items.splice(idx, 1);
    saveItems(items);
    return true;
  }

  function getMockSamples() {
    var now = new Date();
    var pad = function(n) { return n < 10 ? '0' + n : n; };
    var past = function(monthsAgo) {
      var d = new Date(now); d.setMonth(d.getMonth() - monthsAgo); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    };
    var future = function(monthsAhead) {
      var d = new Date(now); d.setMonth(d.getMonth() + monthsAhead); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    };
    /* Locations: 2nd Floor = IT Room, Accounting Dept, HR Dept, Plan & Logistic Dept, Glass Room, Digital Marketing Dept, Engineering Dept, Main Conference. 1st Floor = Mini Conference, Production Dept. */
    return [
      { name: 'Laptop Dell XPS 15', code: 'IT-LAP-001', category: 'Laptop', status: 'Working', location: 'IT Room', assignee: 'Maria Santos', quantity: 1, acquiredDate: past(8), warrantyEnd: future(4), expectedReturn: null, softwareLicenses: 'Windows 11 Pro, Office 365. Expiry: Dec 2025', repairHistory: '', refreshRetirement: 'Refresh Q2 2026', notes: '16GB RAM' },
      { name: 'MacBook Pro 14" M3', code: 'IT-LAP-002', category: 'Laptop', status: 'In use', location: 'Engineering Dept', assignee: 'John Cruz', quantity: 1, acquiredDate: past(3), warrantyEnd: future(9), expectedReturn: null, softwareLicenses: 'macOS, Microsoft 365', repairHistory: '', refreshRetirement: '', notes: '' },
      { name: 'Dell OptiPlex 7090', code: 'IT-DSK-001', category: 'Desktop', status: 'Working', location: 'Accounting Dept', assignee: null, quantity: 1, acquiredDate: past(14), warrantyEnd: past(2), expectedReturn: null, softwareLicenses: 'Windows 11, Adobe Acrobat', repairHistory: 'HDD replaced Jan 2024', refreshRetirement: 'Retire 2025', notes: '' },
      { name: 'Monitor LG 27" 4K', code: 'IT-MON-001', category: 'Monitor', status: 'Working', location: 'Engineering Dept', assignee: 'John Cruz', quantity: 1, acquiredDate: past(6), warrantyEnd: future(6), expectedReturn: null, softwareLicenses: '', repairHistory: '', refreshRetirement: '', notes: 'Dual monitor setup' },
      { name: 'Laptop HP EliteBook 840', code: 'IT-LAP-003', category: 'Laptop', status: 'In repair', location: 'IT Room', assignee: null, quantity: 1, acquiredDate: past(18), warrantyEnd: past(6), expectedReturn: future(1), softwareLicenses: 'Windows 10', repairHistory: 'Screen crack Oct 2024. Sent for repair Nov 2024.', refreshRetirement: 'Evaluate retirement', notes: '' },
      { name: 'Keyboard Logitech MX Keys', code: 'IT-PER-001', category: 'Peripheral', status: 'Available', location: 'IT Room', assignee: null, quantity: 1, acquiredDate: past(4), warrantyEnd: future(8), expectedReturn: null, softwareLicenses: '', repairHistory: '', refreshRetirement: '', notes: 'New in box' },
      { name: 'Docking station USB-C', code: 'IT-PER-002', category: 'Peripheral', status: 'Working', location: 'HR Dept', assignee: 'Ana Reyes', quantity: 1, acquiredDate: past(10), warrantyEnd: future(2), expectedReturn: null, softwareLicenses: '', repairHistory: '', refreshRetirement: '', notes: '' },
      { name: 'Monitor Dell P2422H', code: 'IT-MON-002', category: 'Monitor', status: 'Available', location: 'IT Room', assignee: null, quantity: 2, acquiredDate: past(5), warrantyEnd: future(7), expectedReturn: null, softwareLicenses: '', repairHistory: '', refreshRetirement: '', notes: '' },
      { name: 'Laptop Lenovo ThinkPad X1', code: 'IT-LAP-004', category: 'Laptop', status: 'Working', location: 'Plan & Logistic Dept', assignee: 'Carlos Lim', quantity: 1, acquiredDate: past(7), warrantyEnd: future(5), expectedReturn: null, softwareLicenses: 'Windows 11, VPN client', repairHistory: '', refreshRetirement: '', notes: '' },
      { name: 'iMac 24" M1', code: 'IT-DSK-002', category: 'Desktop', status: 'Working', location: 'Digital Marketing Dept', assignee: 'Pat Garcia', quantity: 1, acquiredDate: past(12), warrantyEnd: future(0), expectedReturn: null, softwareLicenses: 'macOS, Creative Cloud', repairHistory: '', refreshRetirement: 'Refresh 2026', notes: '' },
      { name: 'Laptop Acer Swift 3', code: 'IT-LAP-005', category: 'Laptop', status: 'In repair', location: 'IT Room', assignee: null, quantity: 1, acquiredDate: past(20), warrantyEnd: past(8), expectedReturn: future(2), softwareLicenses: '', repairHistory: 'Battery replacement. Motherboard check.', refreshRetirement: 'Likely retire', notes: '' },
      { name: 'Webcam Logitech C920', code: 'IT-PER-003', category: 'Peripheral', status: 'Working', location: 'Engineering Dept', assignee: 'John Cruz', quantity: 1, acquiredDate: past(2), warrantyEnd: future(10), expectedReturn: null, softwareLicenses: '', repairHistory: '', refreshRetirement: '', notes: '' },
      { name: 'Laptop Dell Latitude 5520', code: 'IT-LAP-006', category: 'Laptop', status: 'In use', location: 'HR Dept', assignee: 'Ana Reyes', quantity: 1, acquiredDate: past(9), warrantyEnd: future(3), expectedReturn: null, softwareLicenses: 'Windows 11, SAP client', repairHistory: '', refreshRetirement: '', notes: '' },
      { name: 'Monitor Samsung 32"', code: 'IT-MON-003', category: 'Monitor', status: 'Working', location: 'IT Room', assignee: null, quantity: 1, acquiredDate: past(11), warrantyEnd: future(1), expectedReturn: null, softwareLicenses: '', repairHistory: '', refreshRetirement: '', notes: 'Spare' },
      { name: 'Laptop Microsoft Surface Laptop 4', code: 'IT-LAP-007', category: 'Laptop', status: 'Available', location: 'IT Room', assignee: null, quantity: 1, acquiredDate: past(6), warrantyEnd: future(6), expectedReturn: null, softwareLicenses: 'Windows 11, Office 365', repairHistory: '', refreshRetirement: '', notes: '' },
      { name: 'Desktop HP Z2 Tower', code: 'IT-DSK-003', category: 'Desktop', status: 'Working', location: 'IT Room', assignee: 'IT Team', quantity: 1, acquiredDate: past(24), warrantyEnd: past(12), expectedReturn: null, softwareLicenses: 'Windows Server 2019', repairHistory: 'RAM upgrade 2023', refreshRetirement: 'Retire 2025', notes: 'Dev server' },
      { name: 'Mouse Logitech MX Master 3', code: 'IT-PER-004', category: 'Peripheral', status: 'Working', location: 'Engineering Dept', assignee: 'Maria Santos', quantity: 1, acquiredDate: past(3), warrantyEnd: future(9), expectedReturn: null, softwareLicenses: '', repairHistory: '', refreshRetirement: '', notes: '' },
      { name: 'Laptop Asus ZenBook', code: 'IT-LAP-008', category: 'Laptop', status: 'Retired', location: 'IT Room', assignee: null, quantity: 1, acquiredDate: past(48), warrantyEnd: past(36), expectedReturn: null, softwareLicenses: '', repairHistory: 'Multiple repairs. EOL.', refreshRetirement: 'Retired Jan 2025', notes: '' },
      { name: 'Monitor BenQ 24"', code: 'IT-MON-004', category: 'Monitor', status: 'Working', location: 'Plan & Logistic Dept', assignee: 'Carlos Lim', quantity: 1, acquiredDate: past(15), warrantyEnd: past(3), expectedReturn: null, softwareLicenses: '', repairHistory: '', refreshRetirement: '', notes: '' },
      { name: 'Laptop Lenovo IdeaPad', code: 'IT-LAP-009', category: 'Laptop', status: 'Available', location: 'IT Room', assignee: null, quantity: 1, acquiredDate: past(4), warrantyEnd: future(8), expectedReturn: null, softwareLicenses: 'Windows 11', repairHistory: '', refreshRetirement: '', notes: 'New hire pool' },
      { name: 'iPad Pro 12.9"', code: 'IT-TAB-001', category: 'Tablet', status: 'In use', location: 'Digital Marketing Dept', assignee: 'Pat Garcia', quantity: 1, acquiredDate: past(5), warrantyEnd: future(7), expectedReturn: null, softwareLicenses: 'iOS, Procreate', repairHistory: '', refreshRetirement: '', notes: '' },
      { name: 'Dell Precision 3560', code: 'IT-LAP-010', category: 'Laptop', status: 'Working', location: 'Engineering Dept', assignee: 'Maria Santos', quantity: 1, acquiredDate: past(2), warrantyEnd: future(22), expectedReturn: null, softwareLicenses: 'Windows 11, CAD software', repairHistory: '', refreshRetirement: '', notes: 'Engineering' },
      { name: 'Headset Jabra Evolve 40', code: 'IT-PER-005', category: 'Peripheral', status: 'Working', location: 'HR Dept', assignee: 'Ana Reyes', quantity: 1, acquiredDate: past(7), warrantyEnd: future(5), expectedReturn: null, softwareLicenses: '', repairHistory: '', refreshRetirement: '', notes: '' },
      { name: 'Laptop HP ProBook 450', code: 'IT-LAP-011', category: 'Laptop', status: 'In repair', location: 'IT Room', assignee: null, quantity: 1, acquiredDate: past(12), warrantyEnd: future(0), expectedReturn: future(1), softwareLicenses: 'Windows 11', repairHistory: 'Power jack loose. Under warranty repair.', refreshRetirement: '', notes: '' },
      { name: 'Monitor LG UltraWide 34"', code: 'IT-MON-005', category: 'Monitor', status: 'Working', location: 'Digital Marketing Dept', assignee: 'Pat Garcia', quantity: 1, acquiredDate: past(8), warrantyEnd: future(4), expectedReturn: null, softwareLicenses: '', repairHistory: '', refreshRetirement: '', notes: '' },
      { name: 'Laptop Dell Inspiron 15', code: 'IT-LAP-012', category: 'Laptop', status: 'Available', location: 'IT Room', assignee: null, quantity: 1, acquiredDate: past(1), warrantyEnd: future(23), expectedReturn: null, softwareLicenses: 'Windows 11', repairHistory: '', refreshRetirement: '', notes: '' },
      { name: 'Desktop Lenovo ThinkCentre', code: 'IT-DSK-004', category: 'Desktop', status: 'Working', location: 'HR Dept', assignee: 'Reception', quantity: 1, acquiredDate: past(6), warrantyEnd: future(6), expectedReturn: null, softwareLicenses: 'Windows 11, Reception app', repairHistory: '', refreshRetirement: '', notes: '' },
      { name: 'Laptop Apple MacBook Air M2', code: 'IT-LAP-013', category: 'Laptop', status: 'In use', location: 'Engineering Dept', assignee: 'Jane Smith', quantity: 1, acquiredDate: past(4), warrantyEnd: future(8), expectedReturn: null, softwareLicenses: 'macOS, Xcode', repairHistory: '', refreshRetirement: '', notes: 'Dev' },
      { name: 'USB-C Hub Anker', code: 'IT-PER-006', category: 'Peripheral', status: 'Available', location: 'IT Room', assignee: null, quantity: 3, acquiredDate: past(2), warrantyEnd: future(10), expectedReturn: null, softwareLicenses: '', repairHistory: '', refreshRetirement: '', notes: 'Multi-port' },
      { name: 'Laptop Microsoft Surface Pro 8', code: 'IT-LAP-014', category: 'Laptop', status: 'Working', location: 'Plan & Logistic Dept', assignee: 'Carlos Lim', quantity: 1, acquiredDate: past(10), warrantyEnd: future(2), expectedReturn: null, softwareLicenses: 'Windows 11, OneNote', repairHistory: '', refreshRetirement: '', notes: '' },
      { name: 'Monitor AOC 27"', code: 'IT-MON-006', category: 'Monitor', status: 'Retired', location: 'IT Room', assignee: null, quantity: 1, acquiredDate: past(60), warrantyEnd: past(48), expectedReturn: null, softwareLicenses: '', repairHistory: '', refreshRetirement: 'Retired', notes: '' },
      { name: 'Laptop Razer Blade 15', code: 'IT-LAP-015', category: 'Laptop', status: 'Working', location: 'Digital Marketing Dept', assignee: 'Jane Smith', quantity: 1, acquiredDate: past(6), warrantyEnd: future(6), expectedReturn: null, softwareLicenses: 'Windows 11, Gaming suite', repairHistory: '', refreshRetirement: '', notes: 'Design/gaming' }
    ];
  }

  function loadMockSamples() {
    var samples = getMockSamples();
    var items = getItems();
    var base = Date.now();
    var existingCodes = {};
    items.forEach(function(i) {
      var c = (i.code || '').trim();
      if (c) existingCodes[c] = true;
    });
    var added = 0;
    for (var i = 0; i < samples.length; i++) {
      var item = JSON.parse(JSON.stringify(samples[i]));
      var code = (item.code || '').trim();
      if (code && existingCodes[code]) code = code + '-' + (base + i);
      if (code) existingCodes[code] = true;
      item.code = code || item.code;
      item.id = 'mock_' + (base + i);
      item.addedAt = new Date().toISOString();
      items.push(item);
      added++;
    }
    saveItems(items);
    return added;
  }

  function removeDuplicateSerials() {
    var items = getItems();
    var seen = {};
    var kept = [];
    items.forEach(function(i) {
      var c = (i.code || '').trim();
      var key = c || '___empty___';
      if (!seen[key]) {
        seen[key] = true;
        kept.push(i);
      }
    });
    var removed = items.length - kept.length;
    if (removed > 0) saveItems(kept);
    return removed;
  }

  function showFeedback(message, type) {
    var el = document.getElementById('posFeedback');
    if (!el) return;
    el.innerHTML = message;
    el.className = 'pos-feedback show ' + (type || 'success');
    setTimeout(function() {
      el.classList.remove('show');
    }, 5000);
  }

  function init() {
    var form = document.getElementById('posForm');
    var clearBtn = document.getElementById('posClear');
    var imageInput = document.getElementById('imageInput');
    var scanNote = document.getElementById('scanNote');

    if (form) {
      form.addEventListener('submit', function(e) {
        e.preventDefault();
        var name = (document.getElementById('itemName') || {}).value.trim();
        var code = (document.getElementById('itemCode') || {}).value.trim();
        var category = (document.getElementById('category') || {}).value.trim();
        var statusEl = document.getElementById('status');
        var status = statusEl && statusEl.value ? statusEl.value : null;
        var location = (document.getElementById('location') || {}).value.trim();
        var assignee = (document.getElementById('assignee') || {}).value.trim();
        var qtyEl = document.getElementById('quantity');
        var qty = parseInt(qtyEl && qtyEl.value ? qtyEl.value : 1, 10) || 1;
        var acquiredDate = (document.getElementById('acquiredDate') || {}).value.trim();
        var warrantyEnd = (document.getElementById('warrantyEnd') || {}).value.trim();
        var expectedReturn = (document.getElementById('expectedReturn') || {}).value.trim();
        var softwareLicenses = (document.getElementById('softwareLicenses') || {}).value.trim();
        var repairHistory = (document.getElementById('repairHistory') || {}).value.trim();
        var refreshRetirement = (document.getElementById('refreshRetirement') || {}).value.trim();
        var notes = (document.getElementById('notes') || {}).value.trim();

        if (!name) {
          showFeedback('Please enter an item name.', 'error');
          return;
        }
        if (code && codeExists(getItems(), code)) {
          showFeedback('That serial / asset tag is already in use.', 'error');
          return;
        }

        var item = {
          name: name,
          code: code || null,
          category: category || null,
          status: status || null,
          location: location || null,
          assignee: assignee || null,
          quantity: qty,
          acquiredDate: acquiredDate || null,
          warrantyEnd: warrantyEnd || null,
          expectedReturn: expectedReturn || null,
          softwareLicenses: softwareLicenses || null,
          repairHistory: repairHistory || null,
          refreshRetirement: refreshRetirement || null,
          notes: notes || null
        };

        if (addItem(item) === null) {
          showFeedback('That serial / asset tag is already in use.', 'error');
          return;
        }
        showFeedback('Item added. <a href="inventory.html">View in Inventory</a>', 'success');
        form.reset();
        if (qtyEl) qtyEl.value = 1;
        if (statusEl) statusEl.value = 'Working';
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', function() {
        if (form) form.reset();
        var qtyEl = document.getElementById('quantity');
        var statusEl = document.getElementById('status');
        if (qtyEl) qtyEl.value = 1;
        if (statusEl) statusEl.value = 'Working';
        showFeedback('Form cleared.', 'success');
      });
    }

    if (imageInput) {
      imageInput.addEventListener('change', function() {
        var file = this.files && this.files[0];
        if (file && scanNote) {
          scanNote.textContent = 'Selected: ' + file.name + '. Add barcode/QR recognition to auto-fill.';
        }
        this.value = '';
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.GrainProPOS = {
    getItems: getItems,
    addItem: addItem,
    updateItem: updateItem,
    deleteItem: deleteItem,
    saveItems: saveItems,
    loadMockSamples: loadMockSamples,
    removeDuplicateSerials: removeDuplicateSerials
  };
})();
