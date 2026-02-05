# GrainPro TechPOS Inventory & Analytics System

**Developer:** Janzen Egnisaban  
**Contact:** 202211535@gordoncollege.edu.ph

A modern POS inventory system for **GrainPro PH Inc.** technology assets. This project aligns with the [project proposal](docs/PROJECT_PROPOSAL.md) and is built with **HTML, CSS, and JavaScript** (ready to integrate with Next.js, Supabase, and Node per proposal).

---

## Objectives (from proposal)

1. **Dual item entry:** manual input and image/code recognition  
2. **Centralized database** for all tech items (Supabase/Node when integrated)  
3. **Real-time analytics and reporting dashboards**  
4. **PDF export and print** for administrators  
5. **Scalability, security, and usability**

---

## In-scope features (current implementation)

| Feature | Implementation |
|--------|-----------------|
| **POS interface for item entry** | `pos.html` – manual form + image/scan placeholder |
| **Image recognition (item + code)** | Placeholder on POS; ready for TensorFlow.js / OpenCV |
| **Admin dashboard with analytics** | `dashboard.html` – summary cards, charts, top/low stock |
| **PDF export and print** | `reports.html` – Export PDF button (jsPDF/Puppeteer to be added) |
| **Secure database** | LocalStorage for demo; see [Integration guide](docs/INTEGRATION.md) for Supabase/Node |

---

## How to run

1. Serve the project with a local server (recommended):
   - **VS Code:** Install “Live Server”, right-click `index.html` → “Open with Live Server”
   - **Node:** `npx serve .` or `npx http-server .`
2. Open `index.html` or `login.html`. Sign in with any email/password (demo auth).
3. **Item Entry (POS):** Add tech items manually or use the image area (camera/file). Items are stored in browser for now; connect Supabase when ready.
4. **Inventory:** View items added via POS. Use “Add item (POS)” to open the entry form.

---

## Project structure (proposal-based)

```
├── index.html              # Redirects to login or dashboard
├── login.html              # Log in
├── signup.html             # Create account
├── dashboard.html          # Admin dashboard (analytics, charts, summaries)
├── pos.html                # POS Item Entry (manual + image/scan placeholder)
├── inventory.html          # Inventory list (items from POS)
├── reports.html            # Reports + PDF export placeholder
├── orders.html             # Orders (placeholder)
├── manage-store.html       # Manage Store (placeholder)
├── settings.html           # Settings (placeholder)
├── Assets/
│   ├── Logo.svg
│   ├── grainpro assets.svg
│   ├── logo in tab.png
│   └── ...
├── css/
│   ├── base.css            # Variables, palette, base styles
│   ├── auth.css            # Login/signup
│   ├── dashboard.css       # Sidebar, cards, charts, tables
│   └── pos.css             # POS item entry layout and form
├── js/
│   ├── auth.js             # Session (localStorage); replace with Supabase
│   ├── dashboard.js        # Dashboard data and Chart.js
│   ├── pos.js              # POS form submit, image placeholder, add to inventory
│   └── inventory.js        # Render inventory table from POS data
└── docs/
    ├── PROJECT_PROPOSAL.md # Full proposal (objectives, scope, tech)
    └── INTEGRATION.md      # How to add Supabase, PDF, image recognition
```

---

## Tech stack (current vs proposal)

| Area | Current | Proposal (when scaling) |
|------|---------|-------------------------|
| Frontend | HTML, CSS, JS | Next.js |
| Backend / DB | — | Supabase + Node |
| Auth | localStorage (demo) | Supabase Auth |
| Image/code recognition | Placeholder | TensorFlow.js or OpenCV |
| PDF | Placeholder | jsPDF or Puppeteer |
| Charts | Chart.js (CDN) | Same or bundled |

---

## Next steps (see docs/INTEGRATION.md)

- **Database:** Replace `js/pos.js` and `js/inventory.js` localStorage with Supabase (or Node API).  
- **Image recognition:** On POS page, add TensorFlow.js or OpenCV to read item/code from image and fill the form.  
- **PDF:** Implement export in Reports using jsPDF (client) or Puppeteer (server).  
- **Future:** Item location tagging; AI assistant for natural-language queries.

---

## License

For GrainPro PH Inc. / Gordon College project use.
