/**
 * IT Inventory System – Inventory list by device type
 * Reads assets from localStorage, grouped by category. Replace with API when using Supabase/Node.
 */

(function() {
  var CATEGORY_ORDER = ['Laptop', 'Desktop', 'Monitor', 'Tablet', 'Peripheral', 'Printer', 'Printer consumable', 'Ink / Toner', 'Consumable', 'Accessory', 'Cable', 'Adapter', 'Mouse', 'Keyboard', 'Headset', 'Webcam', 'Battery', 'Docking station', 'USB hub', 'Other'];
  var currentFilter = 'all';
  var searchQuery = '';

  function getSearchQueryFromUrl() {
    var m = (window.location.search || '').match(/[?&]q=([^&]*)/);
    return m ? decodeURIComponent(m[1]).trim() : '';
  }

  function itemMatchesSearch(item, q) {
    if (!q) return true;
    var lower = q.toLowerCase();
    var fields = [item.name, item.code, item.category, item.status, item.location, item.assignee, item.notes];
    for (var i = 0; i < fields.length; i++) {
      if (fields[i] != null && String(fields[i]).toLowerCase().indexOf(lower) !== -1) return true;
    }
    return false;
  }

  function esc(s) {
    if (s == null || s === '') return '—';
    var div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function getCategoryKey(item) {
    var c = (item.category || '').trim();
    return c || 'Other';
  }

  function groupByDevice(items) {
    var groups = {};
    items.forEach(function(item) {
      var key = getCategoryKey(item);
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    return groups;
  }

  function categoryToSlug(category) {
    return (category || '').toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'other';
  }

  function orderedCategories(groups) {
    var ordered = [];
    CATEGORY_ORDER.forEach(function(cat) {
      if (groups[cat] && groups[cat].length > 0) ordered.push(cat);
    });
    Object.keys(groups).sort().forEach(function(cat) {
      if (CATEGORY_ORDER.indexOf(cat) === -1) ordered.push(cat);
    });
    return ordered;
  }

  function isAdmin() {
    return !!(window.Auth && typeof window.Auth.isAdmin === 'function' && window.Auth.isAdmin());
  }

  function renderRow(item, showActions) {
    var actions = '';
    if (showActions && item.id) {
      actions = '<td class="inventory-actions-cell"><button type="button" class="inventory-action-btn inventory-edit-btn" data-id="' + esc(item.id) + '" title="Edit">Edit</button> <button type="button" class="inventory-action-btn inventory-relocate-btn" data-id="' + esc(item.id) + '" title="Relocate">Relocate</button> <button type="button" class="inventory-action-btn inventory-delete-btn" data-id="' + esc(item.id) + '" title="Delete">Delete</button></td>';
    }
    return '<tr data-id="' + esc(item.id || '') + '"><td>' + esc(item.name) + '</td><td>' + esc(item.code) + '</td><td>' + esc(item.category) + '</td><td>' + esc(item.status) + '</td><td>' + esc(item.location) + '</td><td>' + esc(item.assignee) + '</td><td>' + (item.quantity != null ? esc(String(item.quantity)) : '—') + '</td><td>' + esc(item.warrantyEnd) + '</td><td>' + esc(item.notes) + '</td>' + actions + '</tr>';
  }

  function render() {
    var container = document.getElementById('inventoryByDevice');
    var emptyEl = document.getElementById('inventoryEmpty');
    if (!container) return;

    searchQuery = getSearchQueryFromUrl();
    var headerSearch = document.getElementById('headerSearch');
    if (headerSearch) headerSearch.value = searchQuery;

    var items = window.GrainProPOS ? window.GrainProPOS.getItems() : [];
    if (searchQuery) {
      items = items.filter(function(item) { return itemMatchesSearch(item, searchQuery); });
    }
    var showEmpty = items.length === 0;

    if (emptyEl) {
      if (showEmpty) {
        emptyEl.innerHTML = searchQuery
          ? 'No items match "<strong>' + esc(searchQuery) + '</strong>". <a href="inventory.html">Clear search</a> or <a href="pos.html">Add item</a>.'
          : 'No items yet. <a href="pos.html">Add your first item</a>.';
      }
      emptyEl.style.display = showEmpty ? 'block' : 'none';
    }

    var filtersWrap = document.getElementById('inventoryFiltersWrap');
    var filtersEl = document.getElementById('inventoryFilters');
    var jumpEl = document.getElementById('inventoryJump');
    var jumpLinksEl = document.getElementById('inventoryJumpLinks');
    var adminHint = document.getElementById('inventoryAdminHint');
    var admin = isAdmin();
    if (adminHint) adminHint.style.display = admin && !showEmpty ? 'block' : 'none';
    if (filtersWrap) filtersWrap.style.display = showEmpty ? 'none' : 'block';
    if (jumpEl) jumpEl.style.display = showEmpty ? 'none' : 'block';
    if (jumpLinksEl) jumpLinksEl.innerHTML = '';
    if (filtersEl) filtersEl.innerHTML = '';

    if (showEmpty) {
      container.innerHTML = '';
      return;
    }

    var groups = groupByDevice(items);
    var categories = orderedCategories(groups);

    if (filtersEl) {
      filtersEl.innerHTML = '<button type="button" class="inventory-filter-btn active" data-filter="all">All</button>' +
        categories.map(function(cat) {
          var slug = categoryToSlug(cat);
          return '<button type="button" class="inventory-filter-btn" data-filter="' + slug + '">' + esc(cat) + '</button>';
        }).join('');
    }
    if (jumpLinksEl) {
      jumpLinksEl.innerHTML = categories.map(function(cat) {
        var slug = categoryToSlug(cat);
        var count = groups[cat].length;
        return '<a href="#inventory-section-' + slug + '" class="inventory-jump-link" data-filter="' + slug + '">' + esc(cat) + ' (' + count + ')</a>';
      }).join(' | ');
    }

    var html = '';

    categories.forEach(function(category) {
      var list = groups[category];
      var count = list.length;
      var slug = categoryToSlug(category);
      html += '<div class="inventory-device-section table-card card" id="inventory-section-' + slug + '">';
      html += '<div class="inventory-device-header">';
      html += '<h2 class="inventory-device-title">' + esc(category) + '</h2>';
      html += '<span class="inventory-device-count">' + count + ' item' + (count !== 1 ? 's' : '') + '</span>';
      html += '</div>';
      html += '<table><thead><tr>';
      html += '<th>Item name</th><th>Tag / Serial</th><th>Category</th><th>Status</th><th>Location</th><th>Assignee</th><th>Qty</th><th>Warranty end</th><th>Notes</th>';
      if (admin) html += '<th class="inventory-actions-cell">Actions</th>';
      html += '</tr></thead><tbody>';
      list.forEach(function(item) { html += renderRow(item, admin); });
      html += '</tbody></table></div>';
    });

    container.innerHTML = html;
    attachFilterAndJumpHandlers();
    applyFilter(currentFilter);
    scrollToRequestedSection();
    if (searchQuery) {
      var scrollTarget = currentFilter !== 'all'
        ? document.getElementById('inventory-section-' + currentFilter)
        : container.querySelector('.inventory-device-section');
      if (scrollTarget) {
        setTimeout(function() {
          scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
          scrollTarget.classList.add('inventory-section-highlight');
          setTimeout(function() { scrollTarget.classList.remove('inventory-section-highlight'); }, 2000);
        }, 150);
      }
    }
  }

  function getItemById(id) {
    var items = window.GrainProPOS ? window.GrainProPOS.getItems() : [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) return items[i];
    }
    return null;
  }

  function openEditModal(item) {
    if (!item) return;
    document.getElementById('editAssetId').value = item.id || '';
    document.getElementById('editName').value = item.name || '';
    document.getElementById('editCode').value = item.code || '';
    document.getElementById('editCategory').value = item.category || '';
    document.getElementById('editStatus').value = item.status || 'Working';
    document.getElementById('editLocation').value = item.location || '';
    document.getElementById('editAssignee').value = item.assignee || '';
    document.getElementById('editQuantity').value = item.quantity != null ? item.quantity : 1;
    document.getElementById('editWarrantyEnd').value = item.warrantyEnd || '';
    document.getElementById('editNotes').value = item.notes || '';
    document.getElementById('editAssetModal').setAttribute('aria-hidden', 'false');
    document.getElementById('editAssetModal').classList.add('inventory-modal-open');
  }

  function openRelocateModal(item) {
    if (!item) return;
    document.getElementById('relocateAssetId').value = item.id || '';
    document.getElementById('relocateLocation').value = item.location || '';
    document.getElementById('relocateAssignee').value = item.assignee || '';
    document.getElementById('relocateAssetModal').setAttribute('aria-hidden', 'false');
    document.getElementById('relocateAssetModal').classList.add('inventory-modal-open');
  }

  function closeEditModal() {
    document.getElementById('editAssetModal').setAttribute('aria-hidden', 'true');
    document.getElementById('editAssetModal').classList.remove('inventory-modal-open');
  }

  function closeRelocateModal() {
    document.getElementById('relocateAssetModal').setAttribute('aria-hidden', 'true');
    document.getElementById('relocateAssetModal').classList.remove('inventory-modal-open');
  }

  function initModalHandlers() {
    var editForm = document.getElementById('editAssetForm');
    if (editForm) {
      editForm.addEventListener('submit', function(e) {
        e.preventDefault();
        var id = document.getElementById('editAssetId').value;
        if (!id || !window.GrainProPOS || typeof window.GrainProPOS.updateItem !== 'function') return;
        var updates = {
          name: document.getElementById('editName').value.trim(),
          code: document.getElementById('editCode').value.trim() || null,
          category: document.getElementById('editCategory').value.trim() || null,
          status: document.getElementById('editStatus').value,
          location: document.getElementById('editLocation').value || null,
          assignee: document.getElementById('editAssignee').value.trim() || null,
          quantity: parseInt(document.getElementById('editQuantity').value, 10) || 1,
          warrantyEnd: document.getElementById('editWarrantyEnd').value || null,
          notes: document.getElementById('editNotes').value.trim() || null
        };
        if (window.GrainProPOS.updateItem(id, updates) === null) {
          alert('That serial / asset tag is already in use.');
          return;
        }
        closeEditModal();
        render();
      });
    }
    var editCancel = document.getElementById('editAssetCancel');
    if (editCancel) editCancel.addEventListener('click', closeEditModal);
    var relocateForm = document.getElementById('relocateAssetForm');
    if (relocateForm) {
      relocateForm.addEventListener('submit', function(e) {
        e.preventDefault();
        var id = document.getElementById('relocateAssetId').value;
        if (!id || !window.GrainProPOS || typeof window.GrainProPOS.updateItem !== 'function') return;
        window.GrainProPOS.updateItem(id, {
          location: document.getElementById('relocateLocation').value || null,
          assignee: document.getElementById('relocateAssignee').value.trim() || null
        });
        closeRelocateModal();
        render();
      });
    }
    var relocateCancel = document.getElementById('relocateCancel');
    if (relocateCancel) relocateCancel.addEventListener('click', closeRelocateModal);
    var editOverlay = document.getElementById('editAssetModal');
    if (editOverlay) editOverlay.addEventListener('click', function(e) { if (e.target === this) closeEditModal(); });
    var relocateOverlay = document.getElementById('relocateAssetModal');
    if (relocateOverlay) relocateOverlay.addEventListener('click', function(e) { if (e.target === this) closeRelocateModal(); });
  }

  function applyFilter(slug) {
    currentFilter = slug || 'all';
    var sections = document.querySelectorAll('.inventory-device-section');
    sections.forEach(function(el) {
      var sectionSlug = el.id ? el.id.replace('inventory-section-', '') : '';
      el.style.display = (currentFilter === 'all' || sectionSlug === currentFilter) ? '' : 'none';
    });
    var btns = document.querySelectorAll('.inventory-filter-btn');
    btns.forEach(function(btn) {
      var f = btn.getAttribute('data-filter');
      btn.classList.toggle('active', f === currentFilter);
    });
  }

  function attachFilterAndJumpHandlers() {
    var filtersEl = document.getElementById('inventoryFilters');
    if (filtersEl) {
      filtersEl.addEventListener('click', function(e) {
        var btn = e.target.closest('.inventory-filter-btn');
        if (!btn) return;
        var slug = btn.getAttribute('data-filter') || 'all';
        applyFilter(slug);
      });
    }
    var jumpLinksEl = document.getElementById('inventoryJumpLinks');
    if (jumpLinksEl) {
      jumpLinksEl.addEventListener('click', function(e) {
        var link = e.target.closest('.inventory-jump-link');
        if (!link) return;
        e.preventDefault();
        var slug = link.getAttribute('data-filter') || (link.getAttribute('href') || '').replace('#inventory-section-', '').replace('#', '');
        applyFilter(slug);
        var el = document.getElementById('inventory-section-' + slug);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          el.classList.add('inventory-section-highlight');
          setTimeout(function() { el.classList.remove('inventory-section-highlight'); }, 2000);
        }
      });
    }
  }

  function scrollToRequestedSection() {
    var hash = (location.hash || '').replace(/^#/, '');
    var param = (function() {
      var m = location.search.match(/[?&]device=([^&]+)/);
      return m ? decodeURIComponent(m[1]).toLowerCase().replace(/\s+/g, '-') : '';
    })();
    var slug = (hash && hash.indexOf('inventory-section-') === 0) ? hash.replace('inventory-section-', '') : (hash || param);
    if (!slug) return;
    applyFilter(slug);
    var el = document.getElementById('inventory-section-' + slug);
    if (el) {
      setTimeout(function() {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el.classList.add('inventory-section-highlight');
        setTimeout(function() { el.classList.remove('inventory-section-highlight'); }, 2000);
      }, 100);
    }
  }

  function init() {
    document.body.addEventListener('click', function(e) {
      if (!isAdmin()) return;
      var editBtn = e.target.closest('.inventory-edit-btn');
      var relocateBtn = e.target.closest('.inventory-relocate-btn');
      var deleteBtn = e.target.closest('.inventory-delete-btn');
      if (editBtn) {
        e.preventDefault();
        openEditModal(getItemById(editBtn.getAttribute('data-id')));
      } else if (relocateBtn) {
        e.preventDefault();
        openRelocateModal(getItemById(relocateBtn.getAttribute('data-id')));
      } else if (deleteBtn) {
        e.preventDefault();
        var id = deleteBtn.getAttribute('data-id');
        if (id && confirm('Delete this asset from inventory? This cannot be undone.')) {
          if (window.GrainProPOS && typeof window.GrainProPOS.deleteItem === 'function') {
            window.GrainProPOS.deleteItem(id);
            render();
          }
        }
      }
    });
    initModalHandlers();
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
