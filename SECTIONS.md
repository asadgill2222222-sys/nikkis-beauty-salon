# Nikkis Beauty Salon

## Art direction

A nail with a gold curve and a hand with a fine line of henna give this lookbook its two central details. On the phone, the cover opens on a manicure table. A salon interior takes its place on wide screens. Each service opens with a different view of the care in progress.

### Typography

Philosopher Regular (400) is the display face. Its open N, curved terminals and close double k give Nikkis a distinctive shape. Give the two words Beauty Salon their own clear line on a phone. Use Kulim Park Regular (400) for the conversational passages, directions and controls. Its round shapes and short ascenders keep the service names easy to scan. Both faces use local Latin WOFF2 subsets. The site is in English.

### Layout signature

Take a fine vine from the mehndi close-up and the almond shape from the nail photographs. A short stroke with paired leaves reaches towards the name on the cover. Set the name low against the right edge of the photograph with generous light above it. Place Menu on the left, opposite the small Nikkis wordmark. Open the directory down from the top, with the main destinations and the six service names aligned to opposite edges on a phone.

Give the salon story a large opening line, an oval photograph and a fine champagne contour. Group the six services in pairs like almond nail tips with the smaller picture beginning a little lower. On the full index let a taller portrait share a spread with a shorter one and give the names space for a note about each service. Run a single champagne stem through the changes of paper. On the visit pages, place a small step number in the curve at the foot of a full 4:5 print. The print and its paragraph change sides on desktop. On phones, turn the details by hand. Open a style photo for a closer look. Motion follows deliberate choices and stops under reduced motion.

The last page of the lookbook brings booking, directions and reviews together on blush. Use a dark cocoa button only for the primary action. Three link columns fold into disclosures below the salon description. Let an oversized Nikkis and the vine fade into champagne mist at the foot of the page.

### Colour and contrast

The light grounds use ivory silk #FCF8F4, blush veil #F5EAE4 and champagne mist #EEE6DA. Cocoa ink #2E2421, rose taupe #7A4E46 and soft umber #5E514C carry the copy. Buttons use cocoa taupe #5A4640 with ivory text. Warm champagne #C9A97E and muted blush #D9B8AE are decorative. The soft shade at the foot of the cover follows the height of the text. The top fade ends at 80px.

The [palette table](BRAND.md) records the text colours on each surface. [Cover contrast](qa/hero-contrast.mjs) measures the brightness behind the title, supporting line, links, menu and wordmark. The [brightness check](qa/hero-brightness.mjs) compares the clear band with the same photograph and crop in isolation.

## Salon details

- The full address is Street 1 D591, Zen 1, Building 3, Shop 6, Discovery Gardens, Dubai. The short location is Discovery Gardens, Dubai.
- The salon lists [058 115 6106 on WhatsApp](https://wa.me/971581156106) in its Maps post and on Instagram. Confirmation from Asad is pending. Each service page uses its heading in the prefilled request. Calls go to the landline [04 432 4084](tel:+97144324084).
- Only Contact and the footer carry the [Instagram](https://www.instagram.com/nikkis.salon/) and [Facebook](https://www.facebook.com/nikkis.salon) links.
- Only the closing section carries “4.5 on Google”, in plain text beside the [review link](https://www.google.com/maps/search/?api=1&query=Nikkis%20Beauty%20Salon%20Zen%201%20Discovery%20Gardens%20Dubai). Visitors ask about opening times on WhatsApp.

## Sections by page

Each page opens with a photograph beneath the header. The floating WhatsApp link appears once the photograph leaves the viewport. It carries the same request as the closing invitation. Each page ends with “Come to Nikkis” and the [Footer with Big Wordmark by @vilqor](https://21st.dev/@vilqor/components/wordmark-footer).

| Page | Sections in reading order |
| --- | --- |
| [Home](index.html) | It starts with one nail / At the salon / Your visit / What to put in a message / Style inspiration |
| [Services](services.html) | A choice of six / Something caught your eye? |
| [Manicure & pedicure](services/manicure-pedicure.html) | How short feels right? / What to expect / From soak to colour / A note on shape / Who it’s for / Your questions on manicure & pedicure / Service enquiry |
| [Nail art](services/nail-art.html) | Where would you put a flower? / What to expect / Placing a small motif / Where a line can go / Who it’s for / Your questions on nail art / Service enquiry |
| [Hair colour](services/hair-colour.html) | Which kind of brown? / What to expect / Choosing a tone / Talking about colour / Who it’s for / Your questions on hair colour / Service enquiry |
| [Hair care & treatments](services/hair-care.html) | What happens on wash day? / What to expect / From basin to mirror / What to notice between washes / Who it’s for / Your questions on hair care & treatments / Service enquiry |
| [Facials](services/facials.html) | Would you like a little warmth? / What to expect / Settling in for a facial / What you might feel / Who it’s for / Your questions on facials / Service enquiry |
| [Mehndi](services/mehndi.html) | Start with the empty spaces / What to expect / Following a henna line / Reading a pattern / Who it’s for / Your questions on mehndi / Service enquiry |
| [Your visit](your-visit.html) | Eight moments at Nikkis / Planning a first visit? |
| [Style inspiration](style-inspiration.html) | A detail to bring along / What would you borrow? |
| [About](about.html) | A neighbourhood salon / What you bring to the chair / From fingertips to palms |
| [FAQ & booking](faq.html) | How to book / Before your visit / Taking a seat |
| [Contact](contact.html) | Get in touch / Coming to Discovery Gardens? |

## Photography

The 32 approved images illustrate the services and the mood of the salon. They do not identify the salon’s staff or customers. The [sharing preview](images/whatsapp-preview.jpg) uses the wide Home photograph with the salon name and location in a 1200 × 630 crop.

The six service covers show a service in progress. Style inspiration opens on a hand with a rose. The other covers show interiors or the entrance. On the service pages the two square detail images sit in 4:5 frames. The henna cone introduces the Mehndi sequence, while the folded towels in the same photograph introduce Facials.

## Hero and body photographs

The two Home sources serve one responsive cover. Body slots follow reading order. Each closing uses type and links, leaving the shopfront for Contact.

| Page | Hero | Body in reading order |
|---|---|---|
| [Home](index.html) | hero-mobile / hero-wide | nailart-detail, svc-manicure, svc-nail-art, svc-hair-colour, svc-hair-care, svc-facial, svc-mehndi, step-consult, gallery-1, gallery-2 |
| [Services](services.html) | services-room | svc-manicure, svc-nail-art, svc-hair-colour, svc-hair-care, svc-facial, svc-mehndi |
| [Manicure & pedicure](services/manicure-pedicure.html) | svc-manicure | step-soak, polish-detail, step-polish |
| [Nail art](services/nail-art.html) | svc-nail-art | detail-1, step-nail-art-brush, nailart-detail |
| [Hair colour](services/hair-colour.html) | svc-hair-colour | step-consult, colour-swatch, step-colour-apply |
| [Hair care & treatments](services/hair-care.html) | svc-hair-care | step-wash, vanity, step-blowdry |
| [Facials](services/facials.html) | svc-facial | detail-2, facial-steam, step-mask |
| [Mehndi](services/mehndi.html) | svc-mehndi | detail-2, step-henna-cone, henna-detail |
| [Your visit](your-visit.html) | lounge | step-welcome, step-consult, step-soak, step-polish, step-wash, step-blowdry, step-mask, step-henna-cone |
| [Style inspiration](style-inspiration.html) | gallery-1 | gallery-2, nailart-detail, henna-detail |
| [About](about.html) | about-salon | step-welcome, step-henna-cone |
| [FAQ & booking](faq.html) | vanity | lounge |
| [Contact](contact.html) | closing | Text only |

## Image register

| Slot | Ratio | Largest WebP | Alt text |
|---|---|---|---|
| hero-mobile | 9:16 | [720px](images/hero-mobile-720.webp) | A sunlit manicure table with rows of soft nail colours, a round mirror and a cream chair. |
| hero-wide | 16:9 | [1280px](images/hero-wide-1280.webp) | Daylight falls across the blush chairs, tall mirrors and long counter of a salon. |
| svc-manicure | 4:5 | [864px](images/svc-manicure-864.webp) | A fine file meets the edge of a fingernail above a pink towel. |
| svc-nail-art | 4:5 | [864px](images/svc-nail-art-864.webp) | A fine brush touches a pale nail beside flakes of gold leaf. |
| svc-hair-colour | 4:5 | [864px](images/svc-hair-colour-864.webp) | A brush lays warm brown colour on dark hair divided with foil. |
| svc-hair-care | 4:5 | [864px](images/svc-hair-care-864.webp) | Hands work a lather through dark hair over a white basin. |
| svc-facial | 4:5 | [864px](images/svc-facial-864.webp) | A woman rests with a towel around her hair as a soft brush spreads a pale mask. |
| svc-mehndi | 4:5 | [864px](images/svc-mehndi-864.webp) | A henna cone traces the petals of a flower across an open palm. |
| services-room | 4:5 | [864px](images/services-room-864.webp) | A copper foot bowl by a padded chair and a manicure table set with folded towels. |
| step-welcome | 4:5 | [864px](images/step-welcome-864.webp) | Two women greet each other at a counter beside white roses. |
| step-consult | 4:5 | [864px](images/step-consult-864.webp) | A fan of colour samples is held beside a section of dark hair. |
| step-soak | 4:5 | [864px](images/step-soak-864.webp) | Feet rest among pink petals in a hammered copper bowl. |
| step-polish | 4:5 | [864px](images/step-polish-864.webp) | A brush paints a soft pink shade onto a fingernail. |
| step-nail-art-brush | 4:5 | [864px](images/step-nail-art-brush-864.webp) | Fine brushes, small pearls and pale colours on a glass tray beside a hand. |
| step-colour-apply | 4:5 | [864px](images/step-colour-apply-864.webp) | Gloved hands mix brown colour in a bowl next to folded foil. |
| step-wash | 4:5 | [864px](images/step-wash-864.webp) | Water runs from a hand shower through long hair into a white basin. |
| step-blowdry | 4:5 | [864px](images/step-blowdry-864.webp) | A round brush and a dryer follow a length of wavy brown hair. |
| step-mask | 4:5 | [864px](images/step-mask-864.webp) | Two cotton pads rest against the towel around a woman’s face as she lies back with a pale mask on. |
| step-henna-cone | 4:5 | [864px](images/step-henna-cone-864.webp) | A cone draws a slender leafy vine along the back of a hand. |
| polish-detail | 4:5 | [864px](images/polish-detail-864.webp) | Glass bottles of blush and taupe nail colours gathered on an ivory tray. |
| nailart-detail | 4:5 | [864px](images/nailart-detail-864.webp) | Pale almond nails with fine gold curves and white flowers against blush satin. |
| colour-swatch | 4:5 | [864px](images/colour-swatch-864.webp) | Strands of brown and caramel hair colour fanned beside an ivory comb. |
| vanity | 4:5 | [864px](images/vanity-864.webp) | A pale chair and a row of brushes face a tall mirror with a gold rim. |
| facial-steam | 4:5 | [864px](images/facial-steam-864.webp) | A wisp of steam rises between rolled towels, a bowl of cream and soft brushes. |
| henna-detail | 4:5 | [864px](images/henna-detail-864.webp) | Fine henna flowers cover a pair of hands resting on pink silk. |
| detail-1 | 1:1 | [1024px](images/detail-1-1024.webp) | A loop of pearls, a nail file and a blush bottle lie on folded satin. |
| detail-2 | 1:1 | [1024px](images/detail-2-1024.webp) | A henna cone, dried rose petals and three rolled towels on a square tray. |
| about-salon | 4:5 | [864px](images/about-salon-864.webp) | Daylight through an arch falls on two pink chairs and a tall mirror. |
| gallery-1 | 4:5 | [864px](images/gallery-1-864.webp) | Fingers with pale decorated nails hold a pink rose against ivory folds. |
| gallery-2 | 4:5 | [864px](images/gallery-2-864.webp) | Caramel ribbons run through long dark waves beside a manicure table. |
| lounge | 4:5 | [864px](images/lounge-864.webp) | White tulips and two glasses of rose tea on a table in front of a cream sofa. |
| closing | 4:5 | [864px](images/closing-864.webp) | Two potted trees stand beside the warmly lit glass doors of a salon. |
