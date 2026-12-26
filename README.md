<p align="center">
  <img src="./public/logo.svg" alt="Fynvoro Logo" width="212" />
</p>

<h3 align="center">Invoicing, made effortless.</h3>

<p align="center">
  A minimalist, privacy-first A4 invoice generator built for founders, studios, freelancers, and modern teams. Create, preview, and export pixel-accurate multi-page PDF invoices directly in your browser — with zero sign-up and zero backend dependencies.
</p>

---

## Features

- **Instant Live A4 Preview** — Every edit updates the real-time A4 document immediately with proportional viewport scaling and zoom controls.
- **Pixel-Exact Multi-Page Export** — Download high-resolution multi-page **PDF**, **PNG**, or **Print** directly from a dedicated 1:1 A4 render stage with automatic pagination, repeated table headers, and `Page X of Y` footers.
- **Multi-Currency Support** — Accurate locale-aware formatting and decimal precision for **11 currencies**: `USD ($)`, `EUR (€)`, `GBP (£)`, `NGN (₦)`, `CAD (CA$)`, `AUD (A$)`, `CHF (CHF)`, `JPY (¥)`, `INR (₹)`, `SEK (kr)`, and `SGD (S$)`.
- **Precision Financial Calculations** — IEEE-754 safe currency rounding, automatic line totals, configurable percentage or fixed-amount discounts, and tax calculations.
- **Brand & Logo Customization** — Drag-and-drop local logo upload (PNG, JPG, WebP, SVG) held strictly in browser memory.
- **Smart Productivity Touches** — Auto-generated invoice numbers with one-click regeneration, quick payment term presets (`Due on receipt`, `Net 15`, `Net 30`, `Net 60`), inline required-field validation, one-click **Sample Invoice**, and clean **Reset**.
- **Fully Responsive Workspace** — Two-column sticky split view on desktop and a clean switchable `Editor` / `Preview` layout on mobile.
- **100% Client-Side & Private** — No database, no backend, no authentication, and no external API calls. Your invoice data stays exclusively in browser memory.

---

## Screenshots

### Desktop Workspace
![Fynvoro Desktop Workspace](./docs/screenshots/desktop-workspace.png)

### Exported A4 Invoice Document
![Fynvoro Exported A4 Invoice](./docs/screenshots/a4-preview.png)

### Mobile Preview
![Fynvoro Mobile View](./docs/screenshots/mobile-view.png)

---

## Technology Stack

- **Framework**: [React 19](https://react.dev/) + [TypeScript 5](https://www.typescriptlang.org/)
- **Build Tool**: [Vite 6](https://vite.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Typography**: Bundled local [Inter](https://rsms.me/inter/) (`@fontsource/inter`) with `tabular-nums`
- **Icons**: [Lucide React](https://lucide.dev/)
- **Document Export**: [jsPDF](https://github.com/parallax/jsPDF) + [html-to-image](https://github.com/bubkoo/html-to-image) (lazy-loaded on demand)
- **Testing & Quality**: [Vitest](https://vitest.dev/) + [ESLint 9](https://eslint.org/) + strict TypeScript

---

## Getting Started

### Prerequisites

- **Node.js** 20+
- **npm** 10+

### Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/thebiodundev/fynvoro.git
cd fynvoro

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Starts the local Vite development server |
| `npm run build` | Runs TypeScript build check and compiles the production bundle into `dist/` |
| `npm run preview` | Serves the production build locally for verification |
| `npm run typecheck` | Runs strict TypeScript checking (`tsc --noEmit`) |
| `npm run lint` | Runs ESLint across all TypeScript and React files |
| `npm run test` | Runs Vitest unit tests (calculations, currencies, validation, pagination) |

---

## Project Structure

```text
Fynvoro/
├── docs/
│   └── screenshots/             # README desktop, A4 & mobile screenshots
├── public/
│   ├── apple-touch-icon.png     # 180×180 Apple touch icon
│   ├── favicon-32x32.png        # 32×32 PNG favicon fallback
│   ├── favicon.svg              # Vector browser favicon
│   ├── icon-192.png             # 192×192 browser/app icon
│   ├── icon-512.png             # 512×512 high-res app icon
│   ├── logo.svg                 # Fynvoro brand wordmark SVG
│   ├── og-image.svg             # 1200×630 Open Graph preview card
│   └── site.webmanifest         # Web app manifest
├── src/
│   ├── components/
│   │   ├── ui/                  # Reusable Field, SectionCard & input styles
│   │   ├── AdditionalDetails.tsx
│   │   ├── BrandLogo.tsx
│   │   ├── BusinessDetails.tsx
│   │   ├── ClientDetails.tsx
│   │   ├── ExportActions.tsx
│   │   ├── InvoiceEditor.tsx
│   │   ├── InvoiceInformation.tsx
│   │   ├── InvoiceItems.tsx
│   │   ├── InvoicePreview.tsx
│   │   ├── InvoiceSheet.tsx
│   │   ├── InvoiceSummary.tsx
│   │   └── Navbar.tsx
│   ├── types/
│   │   └── invoice.ts
│   ├── utils/
│   │   ├── calculations.test.ts
│   │   ├── calculations.ts
│   │   ├── currency.ts
│   │   ├── exportInvoice.ts
│   │   ├── pagination.ts
│   │   ├── sampleData.ts
│   │   └── validation.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── LICENSE
├── README.md
└── package.json
```

---

## License

This project is licensed under the [MIT License](./LICENSE).
