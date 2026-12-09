# Accounting Tools website

A plain HTML website: no framework, no build step, no Base44.

## Structure

- `index.html`: home page
- `<page>.html`: every other page, e.g. `about.html` is served at `/about`
- `404.html`: page shown for unknown addresses
- `assets/styles.css`: all styling
- `assets/site.js`: interactions (services dropdown, mobile menu, FAQ topics, quote form)
- `api/send-contact-email.mjs`: Vercel function that emails quote-form enquiries through Resend
- `robots.txt`, `sitemap.xml`, `google956e454e9662a2482.html`: SEO and Google Search Console verification

## Editing

Open any `index.html` in a text editor and change the text directly. The header and footer are repeated in every page, so a change to either must be made in each file.

## Deploying on Vercel

1. Push these files to the GitHub repository linked to the Vercel project. No build settings are needed: `vercel.json` tells Vercel to serve the files as they are.
2. Add the environment variable `RESEND_API_KEY` (Project → Settings → Environment Variables) so the quote form's Email option can send. The WhatsApp option works without it.

## Images

The logo and photos are still loaded from their original Base44 image addresses. To host them yourself, put the files in an `images/` folder and replace those addresses in the HTML files and `assets/styles.css`.
