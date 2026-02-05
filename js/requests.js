/**
 * IT Inventory System – Requests (system unit, laptop, subscription)
 * List + form; PDF download of request form.
 */

(function() {
  var STORAGE_KEY = 'it_requests';

  function getRequests() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveRequests(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function addRequest(data) {
    var list = getRequests();
    var req = {
      id: 'req_' + Date.now(),
      dateRequested: new Date().toISOString(),
      type: data.type || '',
      department: data.department || '',
      requesterName: data.requesterName || '',
      requesterEmail: data.requesterEmail || '',
      details: data.details || '',
      status: 'Pending'
    };
    list.unshift(req);
    saveRequests(list);
    return req;
  }

  function esc(s) {
    if (s == null || s === '') return '—';
    var div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function renderList() {
    var tbody = document.getElementById('requestListBody');
    var emptyEl = document.getElementById('requestListEmpty');
    if (!tbody) return;

    var list = getRequests();
    var showEmpty = list.length === 0;
    if (emptyEl) emptyEl.style.display = showEmpty ? 'block' : 'none';

    tbody.innerHTML = list.map(function(r) {
      var date = r.dateRequested ? new Date(r.dateRequested).toLocaleDateString() : '—';
      var details = (r.details || '').substring(0, 40);
      if ((r.details || '').length > 40) details += '…';
      return '<tr><td>' + esc(date) + '</td><td>' + esc(r.type) + '</td><td>' + esc(r.department) + '</td><td>' + esc(r.requesterName) + '</td><td>' + esc(details) + '</td><td>' + esc(r.status) + '</td></tr>';
    }).join('');
  }

  function getFormData() {
    return {
      type: (document.getElementById('requestType') || {}).value || '',
      department: (document.getElementById('requestDepartment') || {}).value.trim() || '',
      requesterName: (document.getElementById('requesterName') || {}).value.trim() || '',
      requesterEmail: (document.getElementById('requesterEmail') || {}).value.trim() || '',
      details: (document.getElementById('requestDetails') || {}).value.trim() || ''
    };
  }

  function downloadRequestPdf() {
    var JsPDF = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF || null;
    if (!JsPDF) {
      alert('PDF library not loaded. Please refresh the page.');
      return;
    }

    var d = getFormData();
    var doc = new JsPDF();
    var y = 18;
    var left = 14;

    doc.setFontSize(16);
    doc.text('IT Inventory System', left, y);
    y += 8;
    doc.setFontSize(14);
    doc.text('Request for Unit / Laptop / Subscription', left, y);
    y += 10;
    doc.setDrawColor(200, 200, 200);
    doc.line(left, y, 196, y);
    y += 10;

    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text('Request type:', left, y);
    doc.setFont(undefined, 'normal');
    doc.text(d.type || '—', left + 45, y);
    y += 7;

    doc.setFont(undefined, 'bold');
    doc.text('Department:', left, y);
    doc.setFont(undefined, 'normal');
    doc.text(d.department || '—', left + 45, y);
    y += 7;

    doc.setFont(undefined, 'bold');
    doc.text('Requester name:', left, y);
    doc.setFont(undefined, 'normal');
    doc.text(d.requesterName || '—', left + 45, y);
    y += 7;

    doc.setFont(undefined, 'bold');
    doc.text('Email:', left, y);
    doc.setFont(undefined, 'normal');
    doc.text(d.requesterEmail || '—', left + 45, y);
    y += 7;

    doc.setFont(undefined, 'bold');
    doc.text('Justification / details:', left, y);
    y += 6;
    doc.setFont(undefined, 'normal');
    var details = (d.details || '—').substring(0, 500);
    var lines = doc.splitTextToSize(details, 180);
    doc.text(lines, left, y);
    y += lines.length * 5 + 8;

    doc.setFont(undefined, 'bold');
    doc.text('Date:', left, y);
    doc.setFont(undefined, 'normal');
    doc.text(new Date().toLocaleDateString(), left + 45, y);
    y += 10;

    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('Generated from IT Inventory System – Requests. Submit this form for approval.', left, doc.internal.pageSize.height - 10);
    doc.setTextColor(0, 0, 0);

    var filename = 'Request-Form-' + (d.type || 'Request').replace(/\s+/g, '-') + '-' + new Date().toISOString().slice(0, 10) + '.pdf';
    doc.save(filename);
  }

  function init() {
    renderList();

    var form = document.getElementById('requestForm');
    if (form) {
      form.addEventListener('submit', function(e) {
        e.preventDefault();
        var d = getFormData();
        if (!d.type || !d.department || !d.requesterName || !d.details) {
          alert('Please fill required fields: Request type, Department, Requester name, Justification.');
          return;
        }
        addRequest(d);
        renderList();
        alert('Request submitted. You can download the request form as PDF below.');
      });
    }

    var pdfBtn = document.getElementById('downloadRequestPdf');
    if (pdfBtn) {
      pdfBtn.addEventListener('click', function() {
        downloadRequestPdf();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
