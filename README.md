# The Corporate Times · corporate-times.com

Malta’s corporate observatory, within the wider work of Corporate ID Group, developed in collaboration with ThinkPeople Nexus. Developed by C-ai.US.

## What is here
- `index.html` — the whole portal (single page, hash-routed). Articles from the January–November 2026 print editions are embedded as data; the November edition also has its printed pages as a PDF in `editions/`.
- `img/` — article photos, adverts, illustrations, Thinking images and the v3 horizontal logo.
- `api/live.js` — Vercel function that gathers, every minute (edge cache; open pages re-check every 2 minutes and when the tab is reopened):
  - Malta Observer World News Dispatch: `maltaobserver.com/api/world-dispatch`
  - Malta Observer headline figures: `maltaobserver.com/api/glance`
  - Thinking listings: `thinkpeoplenexus.com/thinking/` and `leonardo2050.com/thinking.html`
  The page loads with a built-in copy and swaps in the live content when `/api/live` answers.

## The Accountant (since 23 Nov 2026)
The magazine of the Malta Institute of Accountants, as its own section with its own masthead: every issue on miamalta.org from March 2021 and Issues 1, 2 and 4 of 2024 supplied by Jes as PDFs (not on miamalta.org; their PDFs are hosted here). Credit: "Content produced by Corporate ID Group for the Malta Institute of Accountants".
- Routes: `#accountant` (latest issue and every issue by year), `#accountant/<year-issue>` (e.g. 2025-4), articles `#t-<id>`. On the-accountant.eu.com the site opens on `#accountant`.
- `accountant.js` — `window.ACC`: issues and the article index (loaded with the page).
- `accountant/<year-issue>.json` — each issue's texts, pictures, authors and notes (loaded when an article is opened, or all of them on the Search page).
- `img/accountant/` — covers, portraits, event photos and figures cut from the issues; `accountant/*.pdf` — the 2026 issue PDFs (earlier issues link to miamalta.org).
- Each edition's own full-page adverts (img/accountant/ads/, listed per issue in accountant.js) show in the side bars: two beside every article (varying by article), all of them on the issue page, two of the latest edition on the section page. MIA's CPE calendars show in the side bars and lead to https://members.miamalta.org/EventBrochure. Paid advertorials are carried as articles labelled 'Paid advertorial'. To add an issue, send its PDF.

## Adding a new print edition
Send the edition folder (Word files + photos); the build script turns it into the embedded data and images.

## Sharing headlines with other sites (e.g. the Malta Observer)
- `print.json` — the print editions' adverts and opinion pieces (Opinion and Corporate Commentary), read by the Daily and Weekly Dispatch.
- `feed.json` — the latest edition's stories (title, dek, section, image, link), open to any site (CORS `*`).
- `embed.js` — drop-in widget. On the other site:

```html
<div data-ct-headlines data-limit="6"></div>
<script src="https://corporate-times.com/embed.js" defer></script>
```
Options: `data-layout="list"`, `data-images="off"`, `data-title="…"`. The widget inherits the host page's fonts and text colour (works in light and dark themes).

Menu link: `<a href="https://corporate-times.com/" target="_blank" rel="noopener">Corporate Times</a>`
