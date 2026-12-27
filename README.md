# PrintFlow Pro — Enterprise Printing, PVC Card & Magic Eraser Studio

A full-featured, RBAC-protected web application built with **React + TypeScript + Vite + Tailwind CSS** for authorized print studios, ID/PVC card centers, and document operations.

## Key Features

### 1. Authorized Users Only — Login Screen
- Enforces strict authentication with **SHA-256 salted password hashing** (Web Crypto API).
- No public sign-up — only administrators can provision accounts.
- Session persistence ("Keep session active"), show/hide password, brute-force warning, and full security audit logging.

### 2. Admin Dashboard & Control Center
- **Overview**: KPI metrics, studio workload breakdown, printer fleet status, quick actions, and recent print history.
- **User Management (CRUD)**: Create, update, suspend/activate, reset passwords, and delete authorized users.
- **Role Creation & Live RBAC Access Matrix**: Create custom roles, assign colors, and toggle granular module permissions (`PVC Studio`, `Document Studio`, `Magic Eraser`, `Export Files`, `Printer Settings`, `Admin Dashboard`, `Manage Users`, `Manage Roles`, `View Audit Logs`).
- **Audit & Print Logs**: Filterable security audit trail + exportable CSV report + full print/export job history.
- **System Settings**: Default printer, paper size, paper type, print quality, DPI, security watermark toggle, and demo data reset.

### 3. PVC Card Studio (One-Click Auto Fit to A4)
- **One-Click Auto Fit to A4**: Automatically packs CR80 PVC cards (`85.6 × 53.98 mm`) onto an A4 sheet with crop marks, rounded corners, and centered margins.
- **Card Queue**: Upload custom Front & Back images (or test with the built-in sample ID card) and print multiple copies or mixed holders.
- **Duplex Front & Back Printing**: Side-by-Side on A4, Duplex Flip Long Edge (mirrored back sheet), Duplex Flip Short Edge (mirrored back sheet), Front Only, or Back Only.
- **Full PVC Printer Settings**: Printer profile selector, custom margins (linked/free), Gap X/Y, bleed, print quality, media/paper type, Color/Grayscale/B&W, and preset or custom DPI (`72–1200 DPI`).

### 4. Document Studio (Auto Crop, Any Size → A4 & Export)
- Supports **Images** (`JPG`, `PNG`, `WEBP`, `BMP`) and **Multi-page PDFs** (rendered directly client-side via `pdfjs-dist`).
- **Auto Crop**: Intelligent border-detection trims gray scanner borders and excess whitespace automatically, plus interactive **Manual Crop** drag selection.
- **One-Click Convert to A4** + complete size catalog: `A4`, `Legal`, `4×6 Photo`, `ID Card (CR80)`, `Passport (35×45 mm)`, `Passport US (2×2")`, `Letter`, `A5`, and **Custom Size Settings** (`mm`, `cm`, `in`, `px`).
- **Fit Options**: Auto Resize, Fit (Contain), Stretch Fill, Crop to Fill, plus **Passport Photo Grid Auto-Tile** (`35 × 45 mm`).
- **Background Color Change**: Presets (White, Passport Blue, Sky Blue, Gray, Cream, Red, Slate, Transparent) + full custom hex color picker.
- **Adjustments**: Brightness, contrast, saturation, rotate 90°, flip H/V, Color/Grayscale/B&W, custom margins & DPI.

### 5. Magic Eraser Studio
- **Object Click Auto-Erase**: Click any object or uniform region to automatically flood-fill and erase it cleanly with anti-aliased edge feathering.
- **1-Click Auto Erase Background**: Detects and removes outer background automatically.
- **Global Color Eraser**, **Manual Erase Brush**, and **Restore Brush**.
- Undo/Redo stack (`Ctrl+Z` / `Ctrl+Y`), zoom, **Hold Original** comparison, background replacement swatches, and **one-click handoff back to Document Studio or PVC Card Studio**.

### 6. Unified Multi-Format Export & Printing
Every studio supports direct export for the selected size, DPI, color mode, and printer profile:
- **PDF** (exact physical dimensions via `jsPDF`)
- **Word (`.docx`)** (valid Word document via `docx` with exact page size)
- **JPG** & **PNG** (with transparency option)
- **TIFF** (genuine Baseline TIFF 6.0 uncompressed RGB binary with embedded DPI resolution tags)
- **Print Now** (clean isolated print frame with exact `@page` mm dimensions)

## Pre-Seeded Authorized Accounts

| Role | Username | Password | Access |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin` | `Admin@123` | Full control (Admin Center, Users, Roles, Studios, Exports) |
| **Print Operator** | `operator` | `Operator@123` | PVC Studio, Document Studio, Magic Eraser, Printer Settings, Exports |
| **Staff Viewer** | `viewer` | `Viewer@123` | View-only studios (Export & Admin locked) |

## Getting Started

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```
