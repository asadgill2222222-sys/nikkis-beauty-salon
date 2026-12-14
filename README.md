# Nikkis Beauty Salon

Nikkis Beauty Salon is an independent ladies’ salon in Discovery Gardens, Dubai. Visitors can explore six services, choose a detail to discuss and arrange a visit by WhatsApp or phone.

## Pages

| Page | File |
| --- | --- |
| Home | [index.html](index.html) |
| Services | [services.html](services.html) |
| Manicure & pedicure | [services/manicure-pedicure.html](services/manicure-pedicure.html) |
| Nail art | [services/nail-art.html](services/nail-art.html) |
| Hair colour | [services/hair-colour.html](services/hair-colour.html) |
| Hair care & treatments | [services/hair-care.html](services/hair-care.html) |
| Facials | [services/facials.html](services/facials.html) |
| Mehndi | [services/mehndi.html](services/mehndi.html) |
| Your visit | [your-visit.html](your-visit.html) |
| Style inspiration | [style-inspiration.html](style-inspiration.html) |
| About | [about.html](about.html) |
| FAQ & booking | [faq.html](faq.html) |
| Contact | [contact.html](contact.html) |

## Before sharing

- **Asad has not yet confirmed WhatsApp on 058 115 6106.** The salon lists this number in its own Maps post and on Instagram. Confirm that [the chat](https://wa.me/971581156106) reaches the salon and check the prefilled messages on a phone.
- Verify the separate landline [04 432 4084](tel:+97144324084), the [Maps search](https://www.google.com/maps/search/?api=1&query=Nikkis%20Beauty%20Salon%20Zen%201%20Discovery%20Gardens%20Dubai) and the street address on [Contact](contact.html). Check the [Instagram](https://www.instagram.com/nikkis.salon/) and [Facebook](https://www.facebook.com/nikkis.salon) profiles with the owner.
- Confirm that the service descriptions, illustrative images and closing rating are current. Visitors ask the salon directly about opening times.
- Review the [sharing preview](images/whatsapp-preview.jpg) and repeat the mobile checks on the deployed site.

## Deploy on Vercel

Import the GitHub repository, choose its root as the project directory and select **Other** as the framework. Leave the install and build commands empty and set the output directory to `.`. [vercel.json](vercel.json) sets the response headers. The deployment excludes documentation, maintenance scripts, QA and local reports.

The configured origin is `https://nikkis-beauty-salon.vercel.app`. Home uses `/`. The other pages keep their `.html` paths. [404.html](404.html) uses root-relative links and assets so it works at any depth. It carries `noindex` and stays out of [sitemap.xml](sitemap.xml).

### Change the site origin

Run this command from the repository root with the new HTTP or HTTPS origin. Omit any path, credentials, query or fragment.

```sh
node scripts/set-site-url.mjs https://example.com
```

The script reads the current origin from the canonical link in [index.html](index.html). It updates every page, including the six pages in `services/` and the 404, plus [robots.txt](robots.txt), the sitemap and this README. Running the command again with the same origin leaves the files untouched. Redeploy after a change.

## Mobile loading

- Each page preloads its WebP hero at high priority. Home switches from the portrait to the wide salon view at 768 pixels.
- Image tags specify dimensions, alternative text and responsive widths. Below the hero, the browser loads images lazily and decodes them asynchronously.
- [site.css](site.css) contains the palette, type and layout rules. Both local WOFF2 fonts preload with `font-display: swap`. The browser defers [site.js](site.js) until it has parsed the page.
- Use new filenames when replacing images, fonts or the icon. Those files have a long cache lifetime. HTML, CSS and JavaScript revalidate on each visit.

## Local verification

Run the checks from the repository root with Node.js, Chrome, Hallmark and Python 3 with Pillow and NumPy. The local `qa/node_modules` symlink supplies `playwright-core`, `puppeteer-core`, `lighthouse` and `chrome-launcher`. In a fresh clone, install those packages under `qa/` or link an existing installation. [qa/server.mjs](qa/server.mjs) sets the Chrome executable path.

```sh
node qa/sloplint.mjs
node qa/check.mjs
node qa/hero-contrast.mjs
node qa/hero-brightness.mjs
python3 qa/contrast.py
node qa/shots.mjs
node qa/lh.mjs
```

The browser tests start and close their own local servers. The layout and content checks cover all 13 pages and the 404 at 360, 390 and 430 pixels. The photo checks span seven widths from 360 to 1920 pixels. The 390 × 844 screenshots go to `qa/reports/shots/`.

Lighthouse audits one page at a time. The local run writes JSON reports to `lighthouse/` and the scores to `lighthouse-summary.md`. After deployment, `node qa/lh.mjs --live` tests the configured origin and saves separate reports and scores under `lighthouse/live/`.
