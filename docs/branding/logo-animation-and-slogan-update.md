# IndiaHelpDesk – Animated Brand Logo Reveal & Global Slogan Replacement

## 1. Files Created & Modified
- **Created:** [brand.ts](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/constants/brand.ts) – Centralized `BRAND_NAME` (`"IndiaHelpDesk"`) and `BRAND_SLOGAN` (`"Your Services, Simplified"`).
- **Modified:** [Logo.tsx](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/components/layout/Logo.tsx) – Added `variant?: "navbar" | "footer" | "static"` while preserving the exact existing `Landmark` government-building icon and `IndiaHelpDesk` wordmark.
- **Modified:** [Footer.tsx](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/components/layout/Footer.tsx) – Passed `variant="footer"` to enable subtle shine sweep on hover/focus.
- **Modified:** [globals.css](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/app/globals.css) – Added lightweight CSS keyframes (`ihd-logo-glow`, `ihd-logo-streak`, `ihd-logo-icon-in`, `ihd-logo-wordmark-in`, `ihd-logo-slogan-in`) and `prefers-reduced-motion: reduce` overrides.
- **Modified:** [layout.tsx](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/app/layout.tsx) – Switched page title and Open Graph title to use `BRAND_NAME` and `BRAND_SLOGAN`.
- **Modified:** [en.json](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/locales/en.json), [hi.json](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/locales/hi.json), [gu.json](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/locales/gu.json), [mr.json](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/locales/mr.json) – Updated `nav.tagline`.

## 2. Global Slogan Replacement Audit
Replaced the previous slogan (`"Government Services. Made Simple."`) across:
- `layout.tsx` (`metadata.title.default` and `metadata.openGraph.title`) → `"IndiaHelpDesk – Your Services, Simplified"`
- `en.json` (`nav.tagline`) → `"Your Services, Simplified"`
- `hi.json` (`nav.tagline`) → `"आपकी सेवाएँ, सरल"`
- `gu.json` (`nav.tagline`) → `"તમારી સેવાઓ, સરળ"`
- `mr.json` (`nav.tagline`) → `"तुमच्या सेवा, सोप्या"`

*(Note: Homepage hero headline `hero.headline` was left unchanged as it is a page heading, not the brand slogan.)*

## 3. Logo Reveal Animation Implementation
- **Navbar (`variant="navbar"`):** Runs a `2.2s` reveal once per page load (guarded by module-level `hasPlayedNavbarReveal` so internal Next.js route changes never replay it):
  1. Soft blurred burgundy glow behind the logo fades in and out.
  2. Gradient light streak sweeps across left-to-right.
  3. Existing `Landmark` government-building icon scales and settles cleanly.
  4. `IndiaHelpDesk` wordmark reveals smoothly via `clip-path`.
  5. `"Your Services, Simplified"` slogan fades and rises gently underneath.
  6. Settles to the static logo after `2300 ms`.
- **Footer (`variant="footer"`):** Static on load; subtle light shine sweep plays on mouse hover and keyboard `focus-visible`.
- **Accessibility:** Completely static with no blur/streak animations when `prefers-reduced-motion: reduce` is enabled.

## 4. Verification Results
- `npm --prefix frontend run lint`: **Passed** (`0` errors, `5` pre-existing warnings in unrelated admin/layout files).
- `npm --prefix frontend run build`: **Passed** (`49/49` routes compiled and built cleanly).
