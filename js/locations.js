/**
 * IT Inventory System – Locations: count and locate units per room
 */

(function() {
  var STORAGE_KEY = 'grainpro_inventory';

  var LOCATIONS_2ND = [
    'IT Room',
    'Accounting Dept',
    'HR Dept',
    'Plan & Logistic Dept',
    'Glass Room',
    'Digital Marketing Dept',
    'Engineering Dept',
    'Main Conference'
  ];

  var LOCATIONS_1ST = [
    'Mini Conference',
    'Production Dept'
  ];

  /** Map old/informal location names to official location names */
  var LOCATION_MIGRATION_MAP = {
    'IT Office': 'IT Room',
    'Accounting': 'Accounting Dept',
    'HR': 'HR Dept',
    'Plan & Logistic': 'Plan & Logistic Dept',
    'Glass': 'Glass Room',
    'Digital Marketing': 'Digital Marketing Dept',
    'Engineering': 'Engineering Dept',
    'Main Conference': 'Main Conference',
    'Conference': 'Main Conference',
    'Mini Conference': 'Mini Conference',
    'Production': 'Production Dept',
    'Floor 2': 'IT Room',
    'Floor 1': 'Production Dept',
    '2nd Floor': 'IT Room',
    '1st Floor': 'Production Dept'
  };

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

  function esc(s) {
    if (s == null || s === '') return '—';
    var div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function render() {
    var container = document.getElementById('locationsContainer');
    if (!container) return;

    var items = getItems();
    var allLocations = LOCATIONS_2ND.concat(LOCATIONS_1ST);

    function getAssetsAt(locationName) {
      return items.filter(function(i) {
        return (i.location || '').trim() === locationName;
      });
    }

    function buildRoomCard(locationName) {
      var atLocation = getAssetsAt(locationName);
      var count = atLocation.length;
      var listHtml = atLocation.length === 0
        ? '<p class="location-no-units">No units</p>'
        : '<ul class="location-unit-list">' + atLocation.map(function(a) {
            var type = a.category || a.type || '—';
            var assignee = a.assignee ? ' · ' + esc(a.assignee) : '';
            return '<li><span class="unit-name">' + esc(a.name) + '</span><span class="unit-meta">' + esc(type) + assignee + '</span></li>';
          }).join('') + '</ul>';
      return '<div class="location-room-card">' +
        '<div class="location-room-header">' +
          '<span class="location-room-name">' + esc(locationName) + '</span>' +
          '<span class="location-room-count">' + count + ' unit' + (count !== 1 ? 's' : '') + '</span>' +
        '</div>' +
        '<div class="location-room-assets">' + listHtml + '</div>' +
      '</div>';
    }

    var otherItems = items.filter(function(i) {
      var loc = (i.location || '').trim();
      return loc === '' || allLocations.indexOf(loc) === -1;
    });

    var html = '';

    html += '<div class="location-floor-card table-card card">';
    html += '<h2 class="location-floor-title">2nd Floor</h2>';
    html += '<div class="location-rooms">';
    LOCATIONS_2ND.forEach(function(loc) {
      html += buildRoomCard(loc);
    });
    html += '</div></div>';

    html += '<div class="location-floor-card table-card card">';
    html += '<h2 class="location-floor-title">1st Floor</h2>';
    html += '<div class="location-rooms">';
    LOCATIONS_1ST.forEach(function(loc) {
      html += buildRoomCard(loc);
    });
    html += '</div></div>';

    if (otherItems.length > 0) {
      html += '<div class="location-floor-card table-card card location-other-card">';
      html += '<h2 class="location-floor-title">Other / Unassigned</h2>';
      html += '<div class="location-rooms">';
      html += '<div class="location-room-card">';
      html += '<div class="location-room-header">';
      html += '<span class="location-room-name">No location or other</span>';
      html += '<span class="location-room-count">' + otherItems.length + ' unit' + (otherItems.length !== 1 ? 's' : '') + '</span>';
      html += '</div>';
      html += '<ul class="location-unit-list">' + otherItems.map(function(a) {
        var type = a.category || a.type || '—';
        var assignee = a.assignee ? ' · ' + esc(a.assignee) : '';
        return '<li><span class="unit-name">' + esc(a.name) + '</span><span class="unit-meta">' + esc(type) + assignee + '</span></li>';
      }).join('') + '</ul>';
      html += '</div></div></div>';
    }

    container.innerHTML = html;
  }

  function saveItems(items) {
    try {
      if (window.GrainProPOS && typeof window.GrainProPOS.saveItems === 'function') {
        window.GrainProPOS.saveItems(items);
        return;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {}
  }

  function getOfficialLocations() {
    return LOCATIONS_2ND.concat(LOCATIONS_1ST);
  }

  function migrateLocations() {
    var items = getItems();
    var updated = 0;
    items.forEach(function(item) {
      var loc = (item.location || '').trim();
      if (loc && LOCATION_MIGRATION_MAP[loc]) {
        item.location = LOCATION_MIGRATION_MAP[loc];
        updated++;
      }
    });
    if (updated > 0) {
      saveItems(items);
      render();
    }
    alert(updated > 0 ? 'Updated ' + updated + ' asset(s) to official locations.' : 'No assets needed updating. All locations are already official or empty.');
  }

  function deleteNonOfficialLocations() {
    var items = getItems();
    var official = getOfficialLocations();
    var keep = items.filter(function(i) {
      var loc = (i.location || '').trim();
      return loc !== '' && official.indexOf(loc) !== -1;
    });
    var removed = items.length - keep.length;
    if (removed === 0) {
      alert('No assets to delete.'); 
      return;
    }
    if (!confirm('Delete ' + removed + ' asset(s) that have no location or a non-official location? This cannot be undone.')) {
      return;
    }
    saveItems(keep);
    render();
    alert('Removed ' + removed + ' asset(s) with non-official locations.');
  }

  function removeDuplicates() {
    var removed = 0;
    if (window.GrainProPOS && typeof window.GrainProPOS.removeDuplicateSerials === 'function') {
      removed = window.GrainProPOS.removeDuplicateSerials();
    }
    render();
    alert(removed > 0 ? 'Removed ' + removed + ' duplicate(s).' : 'No duplicates found.');
  }

  function init() {
    render();
    var btn = document.getElementById('migrateLocationsBtn');
    if (btn) btn.addEventListener('click', migrateLocations);
    var deleteBtn = document.getElementById('deleteNonOfficialBtn');
    if (deleteBtn) deleteBtn.addEventListener('click', deleteNonOfficialLocations);
    var dupBtn = document.getElementById('removeDuplicatesBtn');
    if (dupBtn) dupBtn.addEventListener('click', removeDuplicates);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
