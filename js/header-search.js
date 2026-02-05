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

  function init() {
    var input = getSearchInput();
    if (!input) return;
    if (!input.id) input.id = 'headerSearch';
    input.setAttribute('placeholder', 'Search assets, locations, laptops, assignee…');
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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
