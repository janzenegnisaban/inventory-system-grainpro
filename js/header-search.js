/**
 * IT Inventory System – Header search: jump to Inventory with query
 * Search by asset name, location, device type (e.g. laptops), assignee, department.
 */
(function() {
  function getSearchInput() {
    return document.getElementById('headerSearch') || document.querySelector('.search-header input[type="search"]');
  }

  function goToInventorySearch(q) {
    var trimmed = (q || '').trim();
    if (!trimmed) return;
    var url = 'inventory.html?q=' + encodeURIComponent(trimmed);
    window.location.href = url;
  }

  function initSidebarToggle() {
    var dashboard = document.querySelector('.dashboard');
    var toggle = document.getElementById('sidebarToggle');
    var overlay = document.getElementById('sidebarOverlay');
    if (!dashboard || !toggle || !overlay) return;
    function open() {
      dashboard.classList.add('sidebar-open');
      overlay.setAttribute('aria-hidden', 'false');
      toggle.setAttribute('aria-label', 'Close menu');
    }
    function close() {
      dashboard.classList.remove('sidebar-open');
      overlay.setAttribute('aria-hidden', 'true');
      toggle.setAttribute('aria-label', 'Open menu');
    }
    toggle.addEventListener('click', function() {
      if (dashboard.classList.contains('sidebar-open')) close(); else open();
    });
    overlay.addEventListener('click', close);
    document.querySelectorAll('.sidebar .nav-item').forEach(function(link) {
      link.addEventListener('click', close);
    });
  }

  function init() {
    var input = getSearchInput();
    if (input) {
      if (!input.id) input.id = 'headerSearch';
      input.setAttribute('placeholder', 'Search items, locations, category, assignee…');
      input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          goToInventorySearch(input.value);
        }
      });
      var form = input.closest('form');
      if (form) {
        form.addEventListener('submit', function(e) {
          e.preventDefault();
          goToInventorySearch(input.value);
        });
      }
    }
    initSidebarToggle();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
