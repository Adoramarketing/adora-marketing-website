# DASH Image Fix — Exact Supplied Photo

- Replaced `assets/images/portfolio-dash-face.webp` with the exact image uploaded in the user's latest message.
- Photo copied byte-for-byte; no crop, retouching, or recompression.
- Verified dimensions: 1344 × 966 pixels.
- SHA-256: `d7407b6c5d2deb01b06ec94d4c68429a6681d097d050d773833b664beab4bbaf`.
- Retained the no-crop display rules and updated stylesheet cache-busting identifier in `dash.html`.
- Apply to the existing `update-2-final` branch; verify visually in a fresh Netlify Deploy Preview before any production release.
