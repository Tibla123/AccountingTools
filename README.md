# Accounting Tools

Marketing website for Accounting Tools (accounting, tax, payroll and advisory services). Built with React, Vite and Tailwind CSS, and deployed on Vercel.

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (typically `http://localhost:5173`).

The quote form's email option calls the `/api/send-contact-email` Vercel function, which only runs on Vercel or under `npx vercel dev`. The WhatsApp option works anywhere.

## Build

```bash
npm run build
```

Output goes to `dist/`.

## Deploy on Vercel

1. Import this repository in Vercel (Add New → Project). Settings come from `vercel.json`: framework Vite, build `npm run build`, output `dist`.
2. Under Project → Settings → Environment Variables, add:
   - `RESEND_API_KEY`: API key from Resend, used to email quote-form enquiries.
3. Deploy. Every push to `main` redeploys automatically.

`vercel.json` also sends every non-`/api` path to `index.html`, so page routes such as `/about` and `/contact` work on refresh and direct links.

## Contact form email

`api/send-contact-email.js` sends enquiries through Resend to the addresses in `TO_EMAILS`, from `noreply@accountingtoolz.co.za`. The sending domain must be verified in Resend.

## Project structure

- `src/App.jsx`: routes
- `src/components/accounting/`: site pages and sections
- `src/lib/accountingData.js`, `faqData.js`, `locationData.js`: site content
- `api/`: Vercel serverless functions
- `public/`: static files served as-is (robots.txt, sitemap.xml, Google verification)
