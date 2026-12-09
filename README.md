# Capital One Solicitors — static Next.js website

This project uses Next.js App Router, TypeScript and a static export. Every route is generated during `next build`. There is no database, API route, server action, authentication, ISR or runtime Next.js server. The `[slug]` source folders generate a fixed list of HTML pages; they are not dynamic at runtime.

## Run locally

Node 24 is used for the source-audit scripts; Next.js needs a supported Node version. On Windows PowerShell, use `npm.cmd` if the execution policy blocks `npm.ps1`.

```sh
npm ci
npm run dev
```

For the production export and its local preview:

```sh
npm run build
npm start
```

Open `http://localhost:3000`. The `start` script serves files from `out/` with gzip, genuine 404 responses and the proposed migration redirects. It is a local testing utility, not a required production backend. Deploy only `out/` to a suitable static host after approval. Original client documents and internal audit reports must not be publicly uploaded.

## Content and behaviour

- A dedicated Blogs item in the main desktop/mobile header opens /blog/, listing all seven existing articles with category filters and search.
- Four main practice areas; 63 detailed services, 35 root-level location pages and seven legal guides.
- Supplied `logo.png` preserved. Fonts and responsive WebP photographs are served locally.
- Native FAQ accordions, accessible dropdown navigation, mobile menu, searchable/filterable insights and persistent WhatsApp access.
- The homepage prioritises East London and Central London. Its five legal-issue headlines rotate every 2.5 seconds, with pause/resume, manual selection and reduced-motion support. Heading dividers use the existing brand palette.
- The contact form validates the details and prepares a `mailto:` draft. The visitor reviews and sends it from their email app. It does not submit a form, store an enquiry or pretend that an appointment has been booked.
- No analytics, tracking cookies, browser storage, embedded map or external font requests.
- Unique metadata and canonical URLs, XML sitemap, robots.txt, LegalService/WebSite/Article/BreadcrumbList JSON-LD and the required disclaimer on every page.

`content/site.ts` controls contact and corporate details. `content/services.ts`, `content/locations.ts`, `content/articles.ts` and `content/legal.ts` hold the editable copy. All changes require rebuilding the export.

## Verification

```sh
npm run check
npm run audit:site
node scripts/check-browser.mjs
node scripts/check-requested-services.mjs
node scripts/check-rendered-keywords.mjs
node scripts/check-redirects.mjs
node scripts/lighthouse.mjs
npm audit
node scripts/check-launch.mjs
```

The browser and Lighthouse scripts use an installed Google Chrome and a running static preview on port 3000. `check-launch` intentionally fails while client approvals remain outstanding. See `audit/delivery-report.html` for the measured results and remaining work.

## Source and migration records

The 46 supplied OpenDocument files were extracted and read. Every original is represented in `audit/content-inventory.csv` and retained in `audit/source-documents.json`. Distinct location articles have separate root-level pages. Only same-topic, same-location duplicate drafts share a page. Keyword instructions remain reference material.

The exact brief path `keywords/planner.pdf` was absent. The supplied root-level `Google Keyword Planner PDF.pdf` was analysed instead. `audit/keyword-planner.txt` contains both extracted pages; `seo/keyword-map.csv` contains the mapped keywords. PDF bid ranges are in PKR and search volumes are reported ranges, not UK campaign estimates. Missing volumes and competition are explicitly marked rather than estimated. Services outside the approved scope are flagged instead of being added merely for keyword demand.

`audit/existing-url-inventory.json` and `audit/existing-sitemaps.json` retain the existing site's URLs, titles, metadata, canonical URLs and text. `seo/redirect-map.csv` records every crawled URL. The proposed valid redirects are in `seo/redirects.json` and exact-match Apache/Nginx snippets. Unresolved legacy URLs are listed separately and are not redirected to an unrelated page or the homepage. Client review is required before applying migration rules.

## Publication is blocked pending approval

The website is a completed development build, **not approved for launch**. All pages intentionally use `noindex`. `audit/client-approval.json` lists the exact information still required, with editable null placeholders for statistics, pricing and complaints arrangements.

Required items include actual fees and transparency disclosures, the approved complaints policy, verified statistics/review evidence or approval to omit those claims, solicitor review, contact ownership, wills/probate scope, authorised SRA digital badge and the complete legacy migration decision. An older published complaints/fee page does not establish that the client has approved current wording. Search Console/Bing verification and production redirect QA also remain outstanding.

The client approved copying the existing firm?s Privacy Policy and About Us on 9 December 2026. These pages now use local static content in `content/approved-pages.json`; original snapshots and the small formatting adjustments are recorded in `audit/approved-source-pages/`. This approval does not approve the other draft pages or publication. Review hosting logs and any added third-party tools against the approved policy before launch.

After approvals, update the content, set `site.launchApproved` to true, rebuild, check the rendered robots metadata, apply and test host redirects, recheck registers, and perform the final host review. Do not upload draft policy notices as finished compliance pages. The actual hosting setup must serve `404.html` with HTTP 404 rather than falling back to the homepage.

The generated static output needs no Node runtime in production. On Nginx, use `try_files $uri $uri/ =404;`, an `error_page 404 /404.html;`, gzip/Brotli and appropriate cache/security headers. Apply `seo/nginx-redirects.conf` inside the chosen server block. On Apache, enable `RewriteEngine On` before the supplied exact-match rules and configure `ErrorDocument 404 /404.html`. These are deployment inputs, not proof that the existing host is configured.

## Maintaining legal information

Keep source URL, check date, reviewer and approval alongside any future numeric fee, threshold or deadline. Recheck the actual official rule before publishing, add a visible “Last checked” date and rebuild. Do not infer a current rule from an archived source or old article. No unverified fee, financial threshold or processing estimate is published. The dedicated private-life guide states the checked residence rule with an official source and a visible last-checked date.

Local duplicate comparison and targeted web spot checks were performed. They do not certify internet-wide originality. The source audit found wording overlapping the design-reference firm's material; those passages and unsupported team claims were replaced with restrained, plain-English copy. Client/solicitor review and an independent plagiarism check remain advisable before publication.

The PDF rendering audit at `seo/rendered-keyword-check.csv` checks exact phrases in exported page bodies, excluding navigation, footer, scripts and side panels. All 10 targeted PDF phrases are rendered on their mapped pages. The 13 other terms remain excluded pending service/charging confirmation; they are not inserted as unsupported claims. General London marketing references now explicitly include East London, while specific Central London, West London and Slough locations retain their correct identities.
