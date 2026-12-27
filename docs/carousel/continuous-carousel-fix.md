# IndiaHelpDesk – Continuous Infinite Category Carousel Fix Report

## 1. Root Cause of Static Cards
1. **Subpixel `scrollLeft` Integer Truncation + `onScroll` Feedback Loop:**
   - The previous implementation drove `el.scrollLeft` at `~35 px/s` (`~0.58 px` per 60fps frame).
   - Because `el.scrollLeft` truncates subpixel fractional values to integers (`0.58 → 0`) in browsers and fired `onScroll` (`scrollPosRef.current = el.scrollLeft`), `scrollPosRef.current` was reset back to `0` on every frame, keeping the cards stationary.

## 2. Files Changed
- **[CategoriesSection.tsx](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/components/home/CategoriesSection.tsx):**
  - Replaced `scrollLeft` animation with GPU-composited `transform: translate3d(-${wrapped}px, 0, 0)` driven by a single unified `requestAnimationFrame` loop at `DEFAULT_SPEED_PX_PER_SEC = 38` (`30–45 px/s` configurable).
  - Rendered two identical category groups (`firstGroupRef` + duplicate group with `aria-hidden="true"` and `pr-4` trailing gap) inside `trackRef`, measuring `firstGroupRef.current.offsetWidth` via `ResizeObserver` so `wrapOffset(rawOffset, width)` loops seamlessly with zero jump or blank space.
  - Added smooth `320ms` ease-out cubic tweening (`handleStep`) for **Previous** and **Next** arrows (`±296px`) that automatically resumes continuous right-to-left movement after completion.
  - Added unified pointer drag (`onPointerDown` / `onPointerMove` / `onPointerUp`) with `hasDraggedRef` click-capture guarding so dragging never accidentally opens a category link, plus `touchAction: "pan-y"`, keyboard `ArrowLeft`/`ArrowRight`, hover pause/resume, focus pause/resume, and `prefers-reduced-motion` support.

## 3. Verification Results
- `npm --prefix frontend run lint`: **Passed** (`0` errors, `5` pre-existing warnings).
- `npm --prefix frontend run build`: **Passed** (`49/49` routes compiled and built cleanly).
- **Live Browser Verification:** Could not attach Chrome DevTools (`DevToolsActivePort` not found at `C:\Users\suhan\AppData\Local\Google\Chrome\User Data\DevToolsActivePort`). Please refresh `http://localhost:3000` in your browser (or enable `chrome://inspect/#remote-debugging` if you want automated DevTools verification) to observe the continuous movement directly.
