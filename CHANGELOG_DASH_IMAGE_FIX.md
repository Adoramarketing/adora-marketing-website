# DASH Image Fix — Exact Supplied Photo

- Replaced `assets/images/portfolio-dash-face.webp` with the exact image uploaded by the user.
- Photo copied byte-for-byte; no crop, retouching, or recompression.
- Verified dimensions: 1344 × 966 pixels.
- SHA-256: `d7407b6c5d2deb01b06ec94d4c68429a6681d097d050d773833b664beab4bbaf`.
- Removed the effective portrait-frame constraints on the DASH hero image and explicitly set `object-fit: contain` with natural image height.
- Retained a cache-busting stylesheet version in `dash.html`.
- This patch must be uploaded to the existing `update-2-final` branch and checked in a fresh Netlify Deploy Preview.
