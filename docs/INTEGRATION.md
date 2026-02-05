# Integration Guide – GrainPro TechPOS

This document describes how to plug in backend services and third-party libraries as per the project proposal.

---

## 1. Database (Supabase / Node)

- **Auth:** Replace `js/auth.js` localStorage-based session with Supabase Auth (or your Node API). Use Supabase client for sign-in, sign-up, and session.
- **Inventory / POS:** Store items in Supabase (or Node + DB). Use `js/pos.js` and `js/inventory.js` to POST/GET items.
- **Dashboard:** Fetch sales, purchases, orders from your API and pass to `js/dashboard.js` (or keep sample data for demo).

---

## 2. Image / Code Recognition (TensorFlow.js or OpenCV)

- **Where:** POS Item Entry page (`pos.html`) has an “Scan or capture image” area.
- **Flow:** User selects image or uses camera → run recognition (barcode/QR or image model) → fill item name/code in form.
- **Libraries:** TensorFlow.js for custom models, or a barcode/QR library (e.g. QuaggaJS, ZXing) for codes. OpenCV can be used via OpenCV.js in the browser.

---

## 3. PDF Export (jsPDF or Puppeteer)

- **Where:** Reports page (`reports.html`) has “Export PDF” action.
- **Option A (client):** Use jsPDF to build PDF from current dashboard/report data in the browser.
- **Option B (server):** Use Puppeteer (Node) to render HTML report and generate PDF; expose via API and call from Reports page.

---

## 4. Folder Mapping to Proposal

| Proposal feature           | Current implementation                    |
|---------------------------|-------------------------------------------|
| POS interface for item entry | `pos.html` + `js/pos.js`                 |
| Image/code recognition    | Placeholder in POS; add TensorFlow.js/OpenCV |
| Admin dashboard & analytics | `dashboard.html` + `js/dashboard.js`     |
| PDF export & print        | `reports.html` + placeholder; add jsPDF/Puppeteer |
| Secure database           | Placeholder; add Supabase/Node            |
| Inventory list            | `inventory.html` + optional `js/inventory.js` |

---

## 5. Future: Item Location Tagging & AI Assistant

- **Item location:** Add a “location” field to item schema and to POS/Inventory UI; filter and display by location.
- **AI assistant:** Integrate via chat widget or dedicated page; call your backend or a third-party API for natural-language queries (e.g. “low stock items”, “sales this week”).
