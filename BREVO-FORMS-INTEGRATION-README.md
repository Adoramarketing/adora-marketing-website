
# Adora Marketing — Brevo Form-to-Contact Integration Patch

**Version: 2.2**
**Status: INTERNAL — PENDING BOTH PARTNERS’ EXACT-VERSION APPROVAL.**
**Prepared: December 14, 2026**

## Version 2.2 update

Version 2.2 adds optional, explicit marketing consent to the Contact and Consultation forms. Contacts are added to the Adora Marketing Subscribers Brevo list (List ID 3) only when the visitor checks the consent box, subject to existing unsubscribe and blacklist preferences.

The Contact and Consultation forms require a phone number. Inquiry submissions and internal notifications remain independent of marketing consent.

All testing described below was performed on the Netlify Deploy Preview. No production deployment or live-site modification is represented by these results.

## Current authentication evidence

- **Brevo domain authentication: PASS (user-provided Brevo dashboard screenshot, December 1, 2026).** The dashboard showed `adoramktg.com` with Authentication status **Authenticated**.
- **Brevo code TXT: MATCH (user-provided screenshot).**
- **DKIM 1 CNAME: MATCH (user-provided screenshot).**
- **DKIM 2 CNAME: MATCH (user-provided screenshot).**
- **DMARC TXT: MATCH (user-provided screenshot).**
- **Branding status: Not branded.** This is a separate optional branding setting and is not represented as an authentication failure.
- **Sender identity verification: PASS (user-confirmed Brevo dashboard status, December 2, 2026).** `hello@adoramktg.com` is a verified sender in Brevo.

## Partner approval record

- **v2.0:** Both partners expressed approval in chat; this is recorded as reported approval of v2.0 only.
- **v2.1:** Exact-version approval is not established for the current v2.2 pull request.
- **v2.2:** Exact-version approval is **PENDING**. Franchesca and Bianca must separately approve the exact final v2.2 version. Previous approvals of earlier versions do not approve this version.

## What this patch changes

- Adds `netlify/functions/form-notification.js`, a server-side Netlify Function that creates or updates Brevo contacts and sends transactional inquiry notifications through Brevo's `POST /v3/smtp/email` API.
- Adds `assets/js/forms.js` to submit the Contact and Consultation forms to that function and display success/error feedback.
- Updates `contact.html` and `consultation.html` to enable the forms, add a honeypot field, require phone numbers, and include optional marketing consent.
- Updates `netlify.toml` to declare the Netlify Functions directory.
- Removes the old consultation preview-only submit handler from `assets/js/main.js`.

## Email and contact behavior

- **Sender:** `hello@adoramktg.com` (must be an active, verified Brevo sender).
- **Recipient:** `hello@adoramktg.com`.
- **Reply-to:** the visitor's submitted email address.
- Every valid Contact or Consultation submission creates a Brevo contact, or updates the existing contact with the same email address.
- Contact attributes saved: first name and last name. Phone is saved to Brevo's SMS attribute only when supplied in valid international E.164 format. The required phone number is retained in the internal notification.
- Company and other form details are included in the internal notification email but are not saved as contact attributes in this version.
- Both forms display an optional, unchecked marketing consent checkbox with the wording: “I would like to receive occasional marketing emails, updates, and news from Adora Marketing. I understand that I can unsubscribe at any time.”
- **Consent unchecked:** the inquiry is still processed and the Brevo contact is created or updated without adding the contact to the Adora Marketing Subscribers list.
- **Consent checked:** the integration attempts to add the contact to Adora Marketing Subscribers (List ID 3), provided existing Brevo unsubscribe and blacklist preferences do not block subscription.
- Existing contacts marked `emailBlacklisted` or unsubscribed from target List ID 3 are not intentionally resubscribed. The code checks these preferences before attempting list membership updates. Dedicated end-to-end testing of these existing-contact preference cases remains pending.
- Creating or updating a contact is not, by itself, marketing consent. Marketing subscription is conditional on the explicit checkbox selection.
- Consultation topic, preferred date/time, and message remain in the internal notification email; they are not mapped to custom Brevo attributes because no custom attributes have been confirmed as configured in the account.
- A consultation submission is a request only. It does not reserve a calendar slot or confirm a meeting.

## Netlify environment variable

In the Netlify site environment variables, the variable is named exactly `BREVO_API_KEY`.

**Functions scope: PASS (user-provided Netlify settings screenshot, December 2, 2026).** Builds, Functions, and Runtime scopes were checked. The Versions-specific value field was left empty to retain the existing value.

Successful Deploy Preview submissions and notification deliveries provide runtime evidence that the function could access the required credential in that preview context.

Keep the value private. Do not add it to HTML, JavaScript, GitHub, this README, or any ZIP. Production-context verification remains pending.

## Before upload / activation gates

1. **Exact-version approval:** obtain separate explicit approval from Franchesca and Bianca for the complete final v2.2 version.
2. **Sender:** `hello@adoramktg.com` was confirmed as a verified Brevo sender on December 2, 2026.
3. **Netlify secret:** `BREVO_API_KEY` was confirmed in the Adora Netlify project with Functions scope checked. Preview end-to-end tests succeeded. Production-context verification remains pending.
4. **GitHub patch review:** inspect all changed files and confirm no unrelated files are deleted or overwritten.
5. **Preview only:** use a separate branch and Netlify Deploy Preview. Do not merge to production, connect/change DNS, or activate live forms until authorized QA is complete.
6. **Human release control:** even after both partners approve the exact version and QA passes, only a partner may personally merge, deploy, publish, or release it. AI does not perform those actions.

## Manual test plan (dummy data and an authorized test inbox)

- Contact form: required fields, invalid email, success, API failure, and email receipt.
- Consultation form: required fields, invalid email, past date, Sunday/Tuesday/Saturday rejection, eligible weekday, allowed time, and email receipt.
- Confirm notification has all expected fields and Reply-To is the submitter.
- Confirm a new Brevo contact is created for a new email address.
- Submit again using the same email and confirm the existing contact is updated rather than duplicated.
- Confirm unchecked consent does not create marketing list membership.
- Confirm checked consent adds an eligible contact to Adora Marketing Subscribers (List ID 3).
- Confirm existing unsubscribe/blacklist status is not cleared or overridden.
- Confirm first and last name attributes are saved; confirm phone is saved to SMS only when supplied in valid E.164 format.
- Confirm no API key is present in browser source, page source, repository history, or network response.
- Test keyboard navigation, screen-reader status announcement, mobile layout, spam honeypot behavior, and repeated submissions.

## QA status

- **PASS:** JavaScript syntax checks were completed locally for `assets/js/main.js`, `assets/js/forms.js`, and `netlify/functions/form-notification.js` in the earlier review.
- **PASS (evidence-limited):** Brevo domain authentication status, DNS code, DKIM 1, DKIM 2, and DMARC showed matching/authenticated in user-provided screenshots on December 1, 2026.
- **PASS (user-confirmed):** `hello@adoramktg.com` is an active/verified Brevo sender.
- **PASS (screenshot-confirmed):** `BREVO_API_KEY` exists in the Adora Netlify project; Builds, Functions, and Runtime scopes are checked.
- **PASS (Deploy Preview, user-confirmed):** Contact form submission with marketing consent unchecked succeeded. The Brevo contact was created and remained a member of no list.
- **PASS (Deploy Preview, user-confirmed):** Contact form submission with marketing consent checked succeeded. The contact was added to Adora Marketing Subscribers.
- **PASS (Deploy Preview, user-confirmed):** Contact form internal notification email was received at `hello@adoramktg.com`.
- **PASS (Deploy Preview, user-confirmed):** Consultation form submission with marketing consent unchecked succeeded. The Brevo contact was created and remained a member of no list.
- **PASS (Deploy Preview, user-confirmed):** Consultation request-only confirmation displayed correctly; no meeting was represented as booked.
- **PASS (Deploy Preview, user-confirmed):** Consultation internal notification email was received at `hello@adoramktg.com`.
- **NOT VERIFIED:** Consultation form with marketing consent checked.
- **NOT VERIFIED:** Existing-contact update behavior for repeated submissions using the same email address.
- **NOT VERIFIED:** Existing unsubscribed and blacklisted contact preservation through dedicated end-to-end tests.
- **NOT VERIFIED:** Invalid input, API failure, honeypot, repeated submissions, accessibility, mobile, and API-key exposure tests.
- **NOT VERIFIED:** Production Netlify Function runtime, production-context secret availability, live-site form behavior, and production inbox delivery. Testing described above was performed on the Deploy Preview only.
- **NEEDS REVIEW:** Honeypot and same-origin checks are basic abuse controls, not complete rate-limiting or CAPTCHA. Consider privacy-reviewed anti-abuse protection before broad public launch.
- **BLOCKER:** Exact-version approval by both partners is required before production release. Preview test results do not constitute production approval.

## Files in this incremental patch

- `netlify.toml`
- `netlify/functions/form-notification.js`
- `assets/js/forms.js`
- `assets/js/main.js`
- `contact.html`
- `consultation.html`
- `assets/css/contact.css`
- `assets/css/consultation.css`
- `BREVO-FORMS-INTEGRATION-README.md`

Shared stylesheets, images, and unrelated site pages are not included because they are not changed by this patch.

## Change log

### Version 2.2 — December 14, 2026

- Documented optional, unchecked-by-default marketing consent on both forms.
- Documented conditional subscription to Adora Marketing Subscribers (Brevo List ID 3).
- Documented required phone fields and the separation between inquiry processing and marketing consent.
- Recorded user-confirmed Deploy Preview tests for Contact form consent unchecked and checked.
- Recorded user-confirmed Consultation form submission with consent unchecked.
- Recorded receipt of both internal notification emails.
- Distinguished preview verification from pending production, existing-contact preference, and additional QA checks.
- No production deployment, DNS change, or live-site modification is represented by this update.

### Version 2.1 — December 1, 2026

- Corrected documentation to reflect Brevo domain authentication evidence.
- Clarified that branding status is separate from domain authentication.
- Recorded sender verification and Netlify environment variable evidence.
- Distinguished preview execution from production verification.

### Version 2.0 — prior

- Changed form processing to create or update a Brevo contact before sending the internal notification.
- Added first name, last name, and conditionally validated E.164 phone mapping.
- Kept list membership and marketing subscription separate from inquiry capture.
- Added duplicate-email upsert and failure-handling test requirements.

---

**INTERNAL — PENDING BOTH PARTNERS’ EXACT-VERSION APPROVAL.** This patch does not deploy, publish, send messages, change DNS, or modify the live site.
