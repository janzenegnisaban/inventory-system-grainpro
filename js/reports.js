/**
 * IT Inventory System – Reports & PDF export
 * Uses jsPDF + autoTable. Data from localStorage (grainpro_inventory).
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

  function safe(val) {
    if (val == null || val === '') return '—';
    return String(val);
  }

  function addHeader(doc, title, subtitle) {
    doc.setFontSize(16);
    doc.text('IT Inventory System', 14, 18);
    doc.setFontSize(12);
    doc.text(title, 14, 26);
    if (subtitle) doc.text(subtitle, 14, 32);
    doc.setDrawColor(200, 200, 200);
    doc.line(14, 36, 196, 36);
    doc.setFontSize(10);
  }

  function addFooter(doc, pageNumber) {
    var pageCount = doc.internal.getNumberOfPages();
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('Generated ' + new Date().toLocaleDateString() + ' • Page ' + pageNumber + ' of ' + pageCount, 14, doc.internal.pageSize.height - 10);
    doc.setTextColor(0, 0, 0);
  }

  var JsPDF = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF || null;

  function reportDate() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function reportFilename(summaryName) {
    var slug = (summaryName || 'Report').replace(/[/\s]+/g, '-').replace(/-+/g, '-');
    return slug + '-' + reportDate() + '.pdf';
  }

  function previewPdf(doc, filename) {
    doc.setProperties({ title: filename.replace('.pdf', '') });
    var blob = doc.output('blob');
    var url = URL.createObjectURL(blob);
    window.open(url, '_blank');
    setTimeout(function() { URL.revokeObjectURL(url); }, 60000);
  }

  function reportHardwareInventory() {
    var items = getItems();
    var doc = new JsPDF({ orientation: 'landscape' });
    addHeader(doc, 'Hardware Inventory', 'All devices with status, location, and assignee');
    doc.autoTable({
      startY: 42,
      head: [['Asset name', 'Tag / Serial', 'Type', 'Status', 'Location', 'Assignee', 'Qty', 'Warranty end', 'Notes']],
      body: items.map(function(i) {
        return [safe(i.name), safe(i.code), safe(i.category), safe(i.status), safe(i.location), safe(i.assignee), safe(i.quantity), safe(i.warrantyEnd), (i.notes || '').substring(0, 30)];
      }),
      theme: 'grid',
      styles: { fontSize: 8 },
      headStyles: { fillColor: [0, 138, 42] },
      margin: { left: 14 }
    });
    addFooter(doc, 1);
    previewPdf(doc, reportFilename('Hardware-Inventory'));
  }

  function reportInRepair() {
    var items = getItems().filter(function(i) {
      var s = (i.status || '').toLowerCase();
      return s.indexOf('repair') !== -1;
    });
    var doc = new JsPDF();
    addHeader(doc, 'In Repair / Out of Service', 'Expected return and repair history');
    doc.autoTable({
      startY: 42,
      head: [['Asset name', 'Tag / Serial', 'Type', 'Location', 'Expected return', 'Repair history / Notes']],
      body: items.length ? items.map(function(i) {
        var hist = (i.repairHistory || i.notes || '').substring(0, 45);
        return [safe(i.name), safe(i.code), safe(i.category), safe(i.location), safe(i.expectedReturn), hist];
      }) : [['No assets in repair.', '—', '—', '—', '—', '—']],
      theme: 'grid',
      styles: { fontSize: 9 },
      headStyles: { fillColor: [180, 80, 0] },
      margin: { left: 14 }
    });
    addFooter(doc, 1);
    previewPdf(doc, reportFilename('In-Repair'));
  }

  function reportByLocation() {
    var items = getItems();
    var byLoc = {};
    items.forEach(function(i) {
      var loc = i.location && i.location.trim() ? i.location.trim() : '(Unassigned)';
      if (!byLoc[loc]) byLoc[loc] = [];
      byLoc[loc].push(i);
    });
    var doc = new JsPDF();
    var startY = 42;
    addHeader(doc, 'By Location', 'Assets grouped by location');
    if (Object.keys(byLoc).length === 0) {
      doc.text('No inventory data.', 14, 42);
      addFooter(doc, 1);
      previewPdf(doc, reportFilename('By-Location'));
      return;
    }
    startY = 42;
    Object.keys(byLoc).sort().forEach(function(loc) {
      var rows = byLoc[loc];
      if (startY > 260) { doc.addPage(); startY = 20; }
      doc.setFontSize(11);
      doc.text(loc + ' (' + rows.length + ')', 14, startY);
      startY += 6;
      doc.autoTable({
        startY: startY,
        head: [['Asset name', 'Tag / Serial', 'Type', 'Status', 'Qty']],
        body: rows.map(function(i) {
          return [safe(i.name), safe(i.code), safe(i.category), safe(i.status), safe(i.quantity)];
        }),
        theme: 'grid',
        styles: { fontSize: 9 },
        headStyles: { fillColor: [63, 63, 63] },
        margin: { left: 14 }
      });
      startY = doc.lastAutoTable.finalY + 12;
    });
    addFooter(doc, 1);
    previewPdf(doc, reportFilename('By-Location'));
  }

  function reportByStatus() {
    var items = getItems();
    var byStatus = {};
    items.forEach(function(i) {
      var st = i.status && i.status.trim() ? i.status.trim() : '(No status)';
      if (!byStatus[st]) byStatus[st] = [];
      byStatus[st].push(i);
    });
    var doc = new JsPDF();
    var startY = 42;
    addHeader(doc, 'By Status', 'Assets grouped by status');
    if (Object.keys(byStatus).length === 0) {
      doc.text('No inventory data.', 14, 42);
      addFooter(doc, 1);
      previewPdf(doc, reportFilename('By-Status'));
      return;
    }
    Object.keys(byStatus).sort().forEach(function(st) {
      var rows = byStatus[st];
      if (startY > 260) { doc.addPage(); startY = 20; }
      doc.setFontSize(11);
      doc.text(st + ' (' + rows.length + ')', 14, startY);
      startY += 6;
      doc.autoTable({
        startY: startY,
        head: [['Asset name', 'Tag / Serial', 'Type', 'Location', 'Qty']],
        body: rows.map(function(i) {
          return [safe(i.name), safe(i.code), safe(i.category), safe(i.location), safe(i.quantity)];
        }),
        theme: 'grid',
        styles: { fontSize: 9 },
        headStyles: { fillColor: [63, 63, 63] },
        margin: { left: 14 }
      });
      startY = doc.lastAutoTable.finalY + 12;
    });
    addFooter(doc, 1);
    previewPdf(doc, 'IT-Inventory-By-Status.pdf');
  }

  function reportAvailable() {
    var items = getItems().filter(function(i) {
      var s = (i.status || '').toLowerCase();
      return s === 'available' || s === '';
    });
    var doc = new JsPDF();
    addHeader(doc, 'Unassigned / Available', 'Free equipment ready for assignment (by status)');
    doc.autoTable({
      startY: 42,
      head: [['Asset name', 'Tag / Serial', 'Type', 'Location', 'Assignee', 'Qty']],
      body: items.length ? items.map(function(i) {
        return [safe(i.name), safe(i.code), safe(i.category), safe(i.location), safe(i.assignee), safe(i.quantity)];
      }) : [['No available assets.', '—', '—', '—', '—', '—']],
      theme: 'grid',
      styles: { fontSize: 10 },
      headStyles: { fillColor: [0, 138, 42] },
      margin: { left: 14 }
    });
    addFooter(doc, 1);
    previewPdf(doc, reportFilename('Unassigned-Available'));
  }

  function reportSummary() {
    var items = getItems();
    var byStatus = {};
    var byType = {};
    var byLocation = {};
    items.forEach(function(i) {
      var st = i.status && i.status.trim() ? i.status.trim() : '(No status)';
      byStatus[st] = (byStatus[st] || 0) + 1;
      var ty = i.category && i.category.trim() ? i.category.trim() : '(Unspecified)';
      byType[ty] = (byType[ty] || 0) + 1;
      var loc = i.location && i.location.trim() ? i.location.trim() : '(Unassigned)';
      byLocation[loc] = (byLocation[loc] || 0) + 1;
    });
    var doc = new JsPDF();
    addHeader(doc, 'Inventory Summary', 'Counts by status, type, and location');
    var startY = 42;
    doc.setFontSize(11);
    doc.text('Total assets: ' + items.length, 14, startY);
    startY += 10;
    doc.autoTable({
      startY: startY,
      head: [['Status', 'Count']],
      body: Object.keys(byStatus).sort().map(function(k) { return [k, byStatus[k]]; }),
      theme: 'grid',
      styles: { fontSize: 10 },
      headStyles: { fillColor: [63, 63, 63] },
      margin: { left: 14 }
    });
    startY = doc.lastAutoTable.finalY + 10;
    if (startY > 240) { doc.addPage(); startY = 20; }
    doc.autoTable({
      startY: startY,
      head: [['Type', 'Count']],
      body: Object.keys(byType).sort().map(function(k) { return [k, byType[k]]; }),
      theme: 'grid',
      styles: { fontSize: 10 },
      headStyles: { fillColor: [63, 63, 63] },
      margin: { left: 14 }
    });
    startY = doc.lastAutoTable.finalY + 10;
    if (startY > 240) { doc.addPage(); startY = 20; }
    doc.autoTable({
      startY: startY,
      head: [['Location', 'Count']],
      body: Object.keys(byLocation).sort().map(function(k) { return [k, byLocation[k]]; }),
      theme: 'grid',
      styles: { fontSize: 10 },
      headStyles: { fillColor: [63, 63, 63] },
      margin: { left: 14 }
    });
    addFooter(doc, 1);
    previewPdf(doc, reportFilename('Summary'));
  }

  function reportSoftwareLicense() {
    var items = getItems().filter(function(i) {
      return (i.softwareLicenses || '').trim().length > 0;
    });
    var doc = new JsPDF();
    addHeader(doc, 'Software / License Inventory', 'Installed software and license counts/expiry');
    doc.autoTable({
      startY: 42,
      head: [['Asset name', 'Tag / Serial', 'Type', 'Software / licenses']],
      body: items.length ? items.map(function(i) {
        return [safe(i.name), safe(i.code), safe(i.category), (i.softwareLicenses || '').substring(0, 80)];
      }) : [['No software/license data recorded.', '—', '—', '—']],
      theme: 'grid',
      styles: { fontSize: 9 },
      headStyles: { fillColor: [63, 63, 63] },
      margin: { left: 14 },
      columnStyles: { 3: { cellWidth: 100 } }
    });
    addFooter(doc, 1);
    previewPdf(doc, reportFilename('Software-License'));
  }

  function reportAssetLifecycle() {
    var items = getItems();
    var doc = new JsPDF();
    addHeader(doc, 'Asset Lifecycle', 'Age, warranty end, refresh/retirement plans');
    doc.autoTable({
      startY: 42,
      head: [['Asset name', 'Tag / Serial', 'Type', 'Acquired', 'Warranty end', 'Refresh / retirement']],
      body: items.map(function(i) {
        return [safe(i.name), safe(i.code), safe(i.category), safe(i.acquiredDate), safe(i.warrantyEnd), (i.refreshRetirement || '').substring(0, 35)];
      }),
      theme: 'grid',
      styles: { fontSize: 9 },
      headStyles: { fillColor: [63, 63, 63] },
      margin: { left: 14 }
    });
    addFooter(doc, 1);
    previewPdf(doc, reportFilename('Asset-Lifecycle'));
  }

  function reportByAssignee() {
    var items = getItems();
    var byAssignee = {};
    items.forEach(function(i) {
      var who = (i.assignee || '').trim() ? i.assignee.trim() : '(Unassigned)';
      if (!byAssignee[who]) byAssignee[who] = [];
      byAssignee[who].push(i);
    });
    var doc = new JsPDF();
    addHeader(doc, 'By Assignee', 'Who has which device(s)');
    if (Object.keys(byAssignee).length === 0) {
      doc.text('No inventory data.', 14, 42);
      addFooter(doc, 1);
      previewPdf(doc, 'IT-Inventory-By-Assignee.pdf');
      return;
    }
    var startY = 42;
    Object.keys(byAssignee).sort().forEach(function(who) {
      var rows = byAssignee[who];
      if (startY > 260) { doc.addPage(); startY = 20; }
      doc.setFontSize(11);
      doc.text(who + ' (' + rows.length + ')', 14, startY);
      startY += 6;
      doc.autoTable({
        startY: startY,
        head: [['Asset name', 'Tag / Serial', 'Type', 'Status', 'Location', 'Qty']],
        body: rows.map(function(i) {
          return [safe(i.name), safe(i.code), safe(i.category), safe(i.status), safe(i.location), safe(i.quantity)];
        }),
        theme: 'grid',
        styles: { fontSize: 9 },
        headStyles: { fillColor: [63, 63, 63] },
        margin: { left: 14 }
      });
      startY = doc.lastAutoTable.finalY + 12;
    });
    addFooter(doc, 1);
    previewPdf(doc, reportFilename('By-Assignee'));
  }

  function setCardLoading(el, loading) {
    if (!el) return;
    if (loading) {
      el.classList.add('report-loading');
      el.setAttribute('aria-busy', 'true');
    } else {
      el.classList.remove('report-loading');
      el.removeAttribute('aria-busy');
    }
  }

  function init() {
    var handlers = {
      reportHardware: reportHardwareInventory,
      reportInRepair: reportInRepair,
      reportByLocation: reportByLocation,
      reportByStatus: reportByStatus,
      reportAvailable: reportAvailable,
      reportSummary: reportSummary,
      reportSoftwareLicense: reportSoftwareLicense,
      reportAssetLifecycle: reportAssetLifecycle,
      reportByAssignee: reportByAssignee
    };
    Object.keys(handlers).forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('click', function() {
        if (!JsPDF) {
          alert('PDF library not loaded. Please refresh the page.');
          return;
        }
        setCardLoading(el, true);
        setTimeout(function() {
          try {
            handlers[id]();
          } catch (err) {
            alert('Error generating PDF: ' + (err.message || err));
          }
          setCardLoading(el, false);
        }, 20);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
