# Nikkis Beauty Salon

An independent ladies’ salon in Discovery Gardens, Dubai. The six services are manicure and pedicure, nail art, hair colour, hair care and treatments, facials and mehndi.

## Photography and mood

A curve of gold on an almond nail and a line of henna on a palm set the scale for the close-ups. Daylight, blush chairs and warm towels give the wider photographs a soft, light background. Portraits show hands, tools and small details of a service.

## Palette

[site.css](site.css) defines the colour, font and spacing tokens. Ivory silk also sets the browser theme colour. Keep the large surfaces light.

| Token | Hex | Use |
|---|---|---|
| ivory silk | #FCF8F4 | main page background |
| blush veil | #F5EAE4 | alternating section bands, cards |
| champagne mist | #EEE6DA | calm panels, image mats, footer |
| cocoa taupe | #5A4640 | primary buttons, floating WhatsApp icon, small details |
| warm champagne | #C9A97E | Decorative hairline frames, nail-shaped ovals, petal flourishes (never text) |
| muted blush | #D9B8AE | Decorative soft accents |
| cocoa ink | #2E2421 | headings, body text, links |
| rose taupe | #7A4E46 | small labels, numerals, captions |
| soft umber | #5E514C | secondary text |

### Contrast (WCAG, calculated)
| Text | ivory silk #FCF8F4 | blush veil #F5EAE4 | champagne mist #EEE6DA |
|---|---:|---:|---:|
| cocoa ink #2E2421 | 14.29 | 12.78 | 12.20 |
| rose taupe #7A4E46 | 6.61 | 5.91 | 5.64 |
| soft umber #5E514C | 7.21 | 6.45 | 6.15 |

Ivory silk on cocoa taupe measures 8.33:1. Pale champagne (#F1E3CF) on cocoa taupe measures 6.97:1. The lowest text contrast in this palette is 5.64:1 for rose taupe on champagne mist. [Check the palette](qa/contrast.py).

## Typography

Philosopher Regular (400) is the display face. Its open N, curved terminals and close double k give Nikkis a distinctive shape. Give the two words Beauty Salon their own clear line on a phone. Use Kulim Park Regular (400) for the conversational passages, directions and controls. Its round shapes and short ascenders keep the service names easy to scan. Both faces use local Latin WOFF2 subsets. The site is in English.

## Layout signature

Take a fine vine from the mehndi close-up and the almond shape from the nail photographs. A short stroke with paired leaves reaches towards the name on the cover. Set the name low against the right edge of the photograph with generous light above it. Place Menu on the left, opposite the small Nikkis wordmark. Open the directory down from the top, with the main destinations and the six service names aligned to opposite edges on a phone.

Give the salon story a large opening line, an oval photograph and a fine champagne contour. Group the six services in pairs like almond nail tips with the smaller picture beginning a little lower. On the full index let a taller portrait share a spread with a shorter one and give the names space for a note about each service. Run a single champagne stem through the changes of paper. On the visit pages, place a small step number in the curve at the foot of a full 4:5 print. The print and its paragraph change sides on desktop. On phones, turn the details by hand. Open a style photo for a closer look. Motion follows deliberate choices and stops under reduced motion.

The last page of the lookbook brings booking, directions and reviews together on blush. Use a dark cocoa button only for the primary action. Three link columns fold into disclosures below the salon description. Let an oversized Nikkis and the vine fade into champagne mist at the foot of the page.

## Cover and navigation

Keep the image full bleed. The header fade ends at 80 pixels and the lower gradient follows the text as it wraps. Leave the photograph between those fades clear. Use the vine beside the name in the header, Home title and footer.

The [Footer with Big Wordmark by @vilqor](https://21st.dev/@vilqor/components/wordmark-footer) uses the salon’s palette and typefaces. [SECTIONS.md](SECTIONS.md) records the reading order and photographs on each page.
