# nexora-videos

The official NEXORA PRO page, and the finished films (`01.mp4`...) with their covers.

- `index.html`, `site/`: the page. Plain files, no build. Cloudflare Pages serves them at https://nexorapro-mr.pages.dev
  (project `nexorapro-mr`, direct upload: a push here does not change the site, upload the files again).
- The owner changes the price, its term, the free days, the download link and the WhatsApp number in the Google Sheet
  «لوحة موقع NEXORA PRO». `site/site.js` reads it at each visit. The values written in `index.html` are shown when the
  sheet cannot be reached, so keep them in step after a lasting change.
- The sheet is readable by anyone with its link: only what the page shows belongs in it.
- `NEXORA-PRO-Setup.exe` is the shops' installer the download button gives. Only this file may ever be offered for download, never the owner's installer.
- Try it: `python3 -m http.server`, then open the address it prints.
