# Adora Marketing Website Refresh 1
**Status:** INTERNAL — PENDING BOTH PARTNERS' APPROVAL  
**Source:** User-supplied `adora-marketing-website-main(2).zip` repository snapshot.  
**Release boundary:** Draft patch only. No GitHub upload, merge, Netlify deployment, DNS change, or live-site edit was performed.

## Summary
Implemented the requested changes from `Website changes 1.pdf` across the homepage, About, Services, Portfolio, Contact, Consultation, DASH, Line Construction, and Mariano's Painting pages.

## Changed repository paths
- `index.html`
- `about.html`
- `services.html`
- `portfolio.html`
- `contact.html`
- `consultation.html`
- `dash.html`
- `line.html`
- `marianos.html`
- `assets/css/styles.css`
- `assets/css/about.css`
- `assets/css/services.css`
- `assets/css/portfolio.css`
- `assets/css/contact.css`
- `assets/css/consultation.css`
- `assets/css/dash.css`
- `assets/js/forms.js`
- `netlify/functions/form-notification.js`

## Implemented
- Homepage hero now uses the supplied team portrait with a solid `#D1C2B0` field; removed the lower “ADORA MARKETING” hero label and removed italic styling sitewide.
- Replaced the homepage image-break with a centered “Just what you need. Nothing you don't.” palm-background CTA.
- About narrative is centered and its repeated small CTA label is removed; CTA button now reads “Contact us”.
- Services section headings are emphasized; removed the two introductory headings/descriptions, renamed ongoing tier descriptors to “Your Part-Time Marketing Team” and “Your Full-Time Marketing Team”, and removed displayed package prices.
- Portfolio intro copy was removed so project cards follow the hero; closing sections were replaced with a shared “Just what you need” CTA.
- Contact form company, email, and phone fields are each on separate rows; added required preferred-contact dropdown (Email / Phone) and a “Book a consultation” link.
- Consultation intro section was removed; hero heading and image area reduced; consultation form remains directly after the hero and phone remains required.
- DASH title simplified to “DASH”; organization headline removed and copy tightened into a shorter two-column section; social bar added.
- DASH, Line Construction, and Mariano's Painting each receive a social/contact bar using the URLs and email/WhatsApp details in the supplied brief, plus the shared CTA section.
- Contact form JavaScript now sends `preferredContact`; Netlify Function validates it for contact inquiries and includes it in the internal inquiry notification email. Existing Brevo marketing-consent logic remains in place.

## QA
- **PASS:** JavaScript syntax check — `assets/js/forms.js`.
- **PASS:** JavaScript syntax check — `netlify/functions/form-notification.js`.
- **PASS:** HTML parsed for all nine modified pages; expected page sections and forms are present.
- **PASS:** Local `img`, `script`, stylesheet, and page links resolve within the supplied repository snapshot.
- **PASS:** Contact form field order and required preferred-contact selector verified in markup.
- **PASS:** `preferredContact` is included in the frontend payload, validated server-side, and included in inquiry notification content.
- **PASS:** Existing marketing consent checkbox remains present and optional in the contact form.
- **NOT VERIFIED:** Browser rendering, desktop/tablet/mobile visual review, keyboard navigation, screen-reader behavior, color contrast, live Netlify Function behavior, live Brevo behavior, production email delivery, and end-to-end form submissions on this new patch.
- **NOT VERIFIED:** Exact source ZIP commit identity. The supplied archive is treated as the source snapshot; its association with merge commit `a16a96c` was not independently established from archive metadata.

## Review notes / assumptions
- Used existing `team-photo.webp` as the supplied owners' photograph and existing `approach-palm-background.webp` for the homepage CTA.
- The DASH website URL uses the supplied base URL with the `utm_source`, `utm_medium`, and `utm_content` tracking parameters retained; the long `fbclid` tracking token was omitted.
- The requested “email or phone” dropdown is required and is included in the internal inquiry notification; it is not written to a Brevo contact attribute.
- The supplied brief requests removal of public-facing package prices. This patch removes the displayed prices from the Services cards; it does not change internal rate-card or contract rules.
- The design is an implementation draft. Review each page on the Netlify deploy preview before approving this exact patch. Do not upload to `main` or production directly.
