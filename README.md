# ISTWA Saree – frontend

The website for the ISTWA Saree barcode and invoice software. It needs the separate `istwa-backend` project.

**Uses:** React, Vite, Tailwind CSS, Lucide icons, React Query, React Hook Form, Zod, zxing-wasm.

## 1. Start it

You need Node.js 22.24 or newer (26 LTS recommended). Start the backend first, then:

```
npm install
npm run dev
```

Open http://localhost:5173 and log in with the owner login you created in the backend.

## 2. Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the website for development |
| `npm run build` | Builds the live website into `dist` |
| `npm run deploy` | Builds the website and puts it on Cloudflare |
| `npm run lint` | Checks the code, including the no-hardcoded-CSS rule |
| `npm test` | Runs unit and component tests |

## 3. Folders

```
cloudflare/             sends /api from Cloudflare to the backend
scripts/                puts the website on Cloudflare
dev/                    secure address for phones during development
src/
  main.jsx, App.jsx, routes.jsx
  styles/index.css    the only CSS file: Tailwind and design tokens
  api/                calls to the server
  components/
    ui/               reusable parts: Button, Input, Modal, DataList, Toast…
    layout/           menu, page frame, offline bar, error page
    sarees/ customers/ receipts/ import/ labels/ scanner/ invoices/ settings/
  context/            login and toasts
  hooks/              state and data
  pages/              one file for each screen
  shared/             validation and GST rules, same as in the backend
  utils/
  tests/
```

## 4. Styling rules

- Use Tailwind classes only. ESLint stops inline styles, colour codes, fixed sizes such as `w-[37px]` and extra CSS files.
- To change the brand colour, edit `--color-brand-*` in `src/styles/index.css`. Label and paper sizes are there too.
- A new font size token must also be added to `src/utils/cn.js`.

## 5. Adding stock

**Purchases > Scan receipt** reads a photo or PDF of any supplier's receipt. Check the rows, then save: new sarees get a barcode,
selling price and stock, and known sarees get more pieces. It needs `OPENAI_API_KEY` in the backend.

### From Excel

Open **Sarees > Import from Excel**, download the sheet, fill one saree in each row (up to 1,000) and choose the file.
The software checks every row first. Rows with problems are not imported; correct them and choose the file again. Sarees
already imported are not added twice.

After the import, print all new stickers, tick only some, or click the printer beside one saree. You can also tick sarees
later in the **Sarees** list, on several pages, and print their stickers together.

## 6. Changing an invoice

The owner can open an invoice and use **Edit customer** (same number; earlier details are kept) or **Correct items** (a new
bill replaces the old one, which is cancelled automatically).

## 7. Printing stickers

The software prints through the normal Windows print window, so any sticker printer with an installed driver works.

1. Connect the printer by USB or Wi-Fi and install its driver.
2. In Windows printer settings, set the paper to the size of your stickers.
3. Open **Stickers** and click **Print test sticker**. Choose the sticker printer, **100% scale** and **no margins**.
4. Scan the test sticker before printing many.

## 8. Phone as a scanner for the computer

1. On the computer open **New bill** and click **Use phone as scanner**.
2. On the phone open the link shown there, or scan its QR code.
3. Enter the 6-digit security code from the computer. It works once, for 5 minutes.
4. Scan stickers with the phone. The sarees appear in the bill on the computer.

The phone can only send barcodes; it cannot open sarees, bills or settings. **Disconnect** on the computer stops it.

**On your own computer:** `npm run dev` also opens a secure address for phones on the same Wi-Fi (port 5174), because phone
cameras need `https`. Its certificate is made on this computer, so the phone shows a warning the first time; choose to
continue. If the link does not open, allow **Node.js** in Windows Firewall for private networks, and check that both devices
use the same Wi-Fi (guest Wi-Fi often blocks this).

**Live system:** the link uses your normal `https://` address, without a warning.

## 9. Going live on Cloudflare

Cloudflare serves the website and `cloudflare/worker.js` sends `/api` to the backend, so everything uses one address.

1. Copy `.env.example` to `.env` and set `API_ORIGIN` to the https address of the backend.
2. `npx wrangler@4 login`, then `npm run deploy`. It shows the address of the website.
3. `npx wrangler@4 secret put PROXY_SECRET` and enter a long random value.
4. In the backend set the same `PROXY_SECRET`, set `APP_ORIGIN` to the website address, and leave `FRONTEND_DIR` empty.

## 10. Logo and colours

The logo is `public/istwa-logo.svg` and the browser icon is `public/icon.svg`. The maroon and gold colours are at the top
of `src/styles/index.css`. Bills always use `public/istwa-invoice-logo.svg` and `istwa-receipt-logo.svg`; the PDF uses `src/assets/logo.png` of the server.
