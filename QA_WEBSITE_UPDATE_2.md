# Website Update 2 — QA Status

## Correction 2
- DASH hero image CSS now explicitly removes fixed height and portrait aspect-ratio constraints and forces natural image height with `!important`.
- DASH stylesheet URL has a version query string to bypass stale browser/CDN CSS cache.
- Our Approach texture opacity reduced to 7% desktop and 5% mobile.
- Process-step panels increased to 97% opacity for stronger text contrast.
- Our Approach stylesheet URL has a version query string to bypass stale browser/CDN CSS cache.

## Verification
- Source image inspected: `portfolio-dash-face.webp`, 1358 × 978 pixels; both eyes are present in the original asset.
- CSS/HTML source edits: PASS.
- Live Deploy Preview visual verification: NOT VERIFIED (must be checked after this commit deploys).
- Mobile visual verification: NOT VERIFIED.
- Forms and navigation: NOT re-tested in this correction.
- Production deployment: NOT AUTHORIZED by this patch.
