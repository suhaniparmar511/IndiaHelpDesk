# IndiaHelpDesk AI Assistant – Footer Visibility Fix

## 1. Root Cause
When `/assistant` was locked to `100dvh` in [SiteChrome.tsx](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/components/layout/SiteChrome.tsx), the footer was omitted on `/assistant` so it would not push the page height beyond `100dvh`.

## 2. Solution Implemented
Updated [SiteChrome.tsx](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/components/layout/SiteChrome.tsx) so `/assistant` renders a three-row viewport-locked flex column (`flex h-dvh flex-col overflow-hidden bg-white`):
1. **`<Navbar />`** (`shrink-0`, fixed top).
2. **Main Assistant Content** (`min-h-0 flex-1 overflow-hidden`, where only the middle chat messages area scrolls vertically).
3. **Always-Visible Compact `<footer>`** (`relative z-20 w-full shrink-0 border-t border-[#EADFE3] bg-white px-4 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]`):
   - Preserves copyright, `assistant.headerDisclaimer`, and key translated links (`/about`, `/privacy`, `/terms`, `/disclaimer`, `/contact`).
   - Remains pinned at the bottom of the viewport with zero whole-page scroll and zero overlap with the message composer.
   - Respects mobile safe-area insets.

## 3. Verification
- `npm --prefix frontend run lint`: **Passed** (`0` errors, `5` pre-existing warnings in unrelated admin/layout files).
- `npm --prefix frontend run build`: **Passed** (`49/49` routes compiled and built cleanly, including `/assistant`).
