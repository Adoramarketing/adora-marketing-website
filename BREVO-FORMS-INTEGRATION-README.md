# Adora Marketing — Brevo Form-to-Contact Integration Patch

**Version: 2.1**  
**Status: INTERNAL — PENDING BOTH PARTNERS’ EXACT-VERSION APPROVAL.**  
**Prepared: December 1, 2026**

## Version 2.1 update
This is the same integration code as v2.0 with corrected authentication and approval documentation. The code files are unchanged from v2.0; no live system has been modified.

### Current authentication evidence
- **Brevo domain authentication: PASS (user-provided Brevo dashboard screenshot, December 1, 2026).** The dashboard showed `adoramktg.com` with Authentication status **Authenticated**.
- **Brevo code TXT: MATCH (user-provided screenshot).**
- **DKIM 1 CNAME: MATCH (user-provided screenshot).**
- **DKIM 2 CNAME: MATCH (user-provided screenshot).**
- **DMARC TXT: MATCH (user-provided screenshot).**
- **Branding status: Not branded.** This is a separate optional branding setting and is not represented as an authentication failure.
- **Sender identity verification: NOT VERIFIED by the screenshots available.** Confirm in Brevo that `hello@adoramktg.com` is an active/verified sender before live email delivery testing.

## Partner approval record
- **v2.0:** Both partners expressed approval in chat; this is recorded as reported approval of v2.0 only.
- **v2.1:** Exact-version approval is **PENDING**. Both Franchesca and Bianca must separately approve this complete v2.1 package before it is uploaded or activated.

## What this patch changes

- Adds `netlify/functions/form-notification.js`, a server-side Netlify Function that sends transactional inquiry notifications through Brevo's `POST /v3/smtp/email` API.
- Adds `assets/js/forms.js` to submit the Contact and Consultation forms to that function and display success/error feedback.
- Updates `contact.html` and `consultation.html` to enable the forms, add a honeypot field, and explain what submission does.
- Updates `netlify.toml` to declare the Netlify Functions directory.
- Removes the old consultation preview-only submit handler from `assets/js/main.js`.

## Email and contact behavior

- **Sender:** `hello@adoramktg.com` (must be an active, verified Brevo sender).
- **Recipient:** `hello@adoramktg.com`.
- **Reply-to:** the visitor's submitted email address.
- Every valid Contact or Consultation submission creates a Brevo contact, or updates the existing contact with the same email address.
- Contact attributes saved: email, first name, last name, and phone only when supplied in valid international E.164 format (stored in Brevo's SMS attribute). Company and other form details are included in the internal notification email but are not saved as contact attributes in this version.
- The integration intentionally omits `listIds` and does not set marketing subscription or consent fields. Creating a contact record is not the same as subscribing that person to marketing. Do not add these contacts to marketing lists or campaigns without the required consent. Existing unsubscribe/blacklist state is not intentionally cleared.
- Consultation topic, preferred date/time, and message remain in the internal notification email; they are not mapped to custom Brevo attributes because no custom attributes have been confirmed as configured in the account.
- A consultation submission is a request only. It does not reserve a calendar slot or confirm a meeting.

## Netlify environment variable

In the Netlify site environment variables, confirm that the variable is named exactly `BREVO_API_KEY`. The user previously reported adding it to Netlify; its current presence and availability to the Functions runtime have **not been independently verified**. Keep the value private. Do not add it to HTML, JavaScript, GitHub, this README, or any ZIP. After an approved code update, Netlify must build a new deploy for the function to receive the environment variable.

## Before upload / activation gates

1. **Exact-version approval:** obtain separate explicit approval from Franchesca and Bianca for this exact v2.1 ZIP. Prior reported approval of v2.0 does not approve v2.1.
2. **Sender:** verify `hello@adoramktg.com` is an active, verified sender in Brevo. Domain authentication alone does not prove sender identity status.
3. **Netlify secret:** verify `BREVO_API_KEY` exists in the correct Netlify site and is available to Functions in the relevant deploy context. Never share the key in chat.
4. **GitHub patch review:** upload only the files listed below, preserving their repository-relative paths. Inspect the diff and ensure no unrelated files are deleted or overwritten.
5. **Preview only:** use a separate branch and Netlify deploy preview. Do not merge to production, connect/change DNS, or activate live forms until authorized QA is complete.
6. **Human release control:** even after both partners approve the exact version and QA passes, only a partner may personally merge, deploy, publish, or release it. AI does not perform those actions.

## Manual test plan (dummy data and an authorized test inbox)

- Contact form: required fields, invalid email, success, API failure, and email receipt.
- Consultation form: required fields, invalid email, past date, Sunday/Tuesday/Saturday rejection, eligible weekday, allowed time, and email receipt.
- Confirm notification has all expected fields and Reply-To is the submitter.
- Confirm a new Brevo contact is created for a new email address.
- Submit again using the same email and confirm the existing contact is updated rather than duplicated.
- Confirm no marketing list membership or subscription is created or changed.
- Confirm existing unsubscribe/blacklist status is not cleared.
- Confirm first and last name attributes are saved; confirm phone is saved to SMS only when supplied in valid E.164 format.
- Confirm no API key is present in browser source, page source, repository history, or network response.
- Test keyboard navigation, screen-reader status announcement, mobile layout, spam honeypot behavior, and repeated submissions.

## QA status

- **PASS:** JavaScript syntax checks completed locally for `assets/js/main.js`, `assets/js/forms.js`, and `netlify/functions/form-notification.js`.
- **PASS (evidence-limited):** Brevo domain authentication status, DNS code, DKIM 1, DKIM 2, and DMARC showed matching/authenticated in user-provided screenshots on December 1, 2026.
- **NOT VERIFIED:** Active/verified sender status for `hello@adoramktg.com`.
- **NOT VERIFIED:** Current Netlify environment variable presence/availability.
- **NOT VERIFIED:** Brevo contact creation/update behavior against Adora's live account and configured attributes.
- **NOT VERIFIED:** Live Netlify Function runtime, Brevo API authentication, inbox delivery, and browser end-to-end behavior. No live email was sent during preparation.
- **NOT VERIFIED:** Production/staging deployment status after this patch.
- **NEEDS REVIEW:** Honeypot and same-origin checks are basic abuse controls, not complete rate-limiting or CAPTCHA. Consider privacy-reviewed anti-abuse protection before broad public launch.
- **BLOCKER:** Exact v2.1 approval by both partners and sender verification before live delivery testing.

## Files in this incremental patch

- `netlify.toml`
- `netlify/functions/form-notification.js`
- `assets/js/forms.js`
- `assets/js/main.js`
- `contact.html`
- `consultation.html`
- `assets/css/contact.css`
- `assets/css/consultation.css`

The patch ZIP also contains this README. Shared stylesheets, images, and unrelated site pages are not included because they are not changed by this patch.

## Change log

### Version 2.1 — December 1, 2026
- Corrected the documentation to reflect the user-provided Brevo dashboard evidence showing `adoramktg.com` as **Authenticated** and the Brevo TXT, both DKIM records, and DMARC as matching.
- Clarified that the separate Brevo branding status is not the domain-authentication status.
- Added a distinct check for the sender address `hello@adoramktg.com`; its active/verified status remains unverified from available evidence.
- Corrected the approval record: reported v2.0 approvals do not constitute approval of v2.1.
- Clarified the environment variable's reported-but-not-independently-verified state and the branch/preview-only review process.
- No integration code changes from v2.0; no DNS, Netlify, GitHub, or live website changes were made.

### Version 2.0 — prior
- Changed form processing to create or update a Brevo contact before sending the internal notification.
- Added first name, last name, and conditionally validated E.164 phone mapping.
- Kept list membership and marketing subscription separate from inquiry capture.
- Added duplicate-email upsert and failure-handling test requirements.

---

**INTERNAL — PENDING BOTH PARTNERS’ EXACT-VERSION APPROVAL.** This patch does not deploy, publish, send messages, change DNS, or modify the live site.
