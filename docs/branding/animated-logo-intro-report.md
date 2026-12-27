# IndiaHelpDesk – Sequential Logo Slide Animation Report (v5)

## 1. Exact Sequence (`5.1s` + `0.6s` Fade-Out)
1. **Stage 1 – Icon Enters First (`0 ms – 1300 ms`):**
   - Burgundy rounded-square icon (`#643143`) containing the existing white `Landmark` icon slides smoothly in from the left (`translateX(-38px) scale(0.84)` → settle) with soft pink outer glow (`ihd-seq-icon`).
2. **Stage 2 – Character-by-Character Right-to-Left Slide (`1300 ms – 2710 ms`):**
   - All **13** characters of `IndiaHelpDesk` (`I, n, d, i, a, H, e, l, p, D, e, s, k`) slide sequentially from `translateX(32px)` (`opacity: 0`) to `translateX(0)` (`opacity: 1`).
   - `450 ms` per letter, `80 ms` stagger, easing `cubic-bezier(0.22, 1, 0.36, 1)`.
   - `IndiaHelp` rendered in white (`#FFFFFF`); `Desk` rendered in soft pink (`#F4B6CC`).
3. **Stage 3 – Slogan Slides Up (`2750 ms – 3350 ms`):**
   - `"Your Services, Simplified"` (`BRAND_SLOGAN`) slides up `12px` and fades in aligned directly under the wordmark.
4. **Stage 4 – Subtle Shine Sweep (`3350 ms – 4100 ms`):**
   - Single diagonal shine sweep across the completed wordmark.
5. **Stage 5 – Final Logo Hold (`3350 ms – 5100 ms`):**
   - Holds the crisp completed lockup, then smoothly fades out (`600 ms`) revealing the ready homepage.

## 2. Files Modified
- [IndiaHelpDeskIntro.tsx](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/components/branding/IndiaHelpDeskIntro.tsx) (`SESSION_KEY = "ihd_intro_played_v5"`, zero-flash first-paint preserved, `?intro=1` replay override preserved)
- [globals.css](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/app/globals.css) (`ihd-seq-icon`, `ihd-seq-letter`, `ihd-seq-slogan`, `ihd-seq-shine` + `prefers-reduced-motion: reduce`)
- [layout.tsx](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/app/layout.tsx) (updated `<head>` session key to `ihd_intro_played_v5`)

## 3. Verification
- Verified with `npm --prefix frontend run lint` and `npm --prefix frontend run build` (exact output reported in chat response).
