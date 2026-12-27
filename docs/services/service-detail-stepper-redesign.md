# IndiaHelpDesk – Service Detail Page Horizontal Scroll-Activated Stepper Redesign

## 1. Old Navigation Removed
- Removed the left-side vertical `"On This Page"` `<aside>` table-of-contents navigation (`lg:col-span-3`) from [ServiceDetailClient.tsx](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/components/services/ServiceDetailClient.tsx).
- Expanded the main guided content column to `lg:col-span-8` and paired it with a balanced `lg:col-span-4` right-side information panel.

## 2. New Horizontal Stepper
Created [ServiceStepper.tsx](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/components/services/ServiceStepper.tsx):
- **Sticky Placement:** Positioned at `sticky top-[4.25rem] z-30` directly below the `h-16` main `Navbar`.
- **9 Ordered Steps:**
  1. Overview (`overview`)
  2. Who can apply? (`who-can-apply`)
  3. Eligibility conditions (`eligibility`)
  4. Required documents (`documents`)
  5. Fees & processing time (`fees-time`)
  6. Step-by-step process (`steps`)
  7. How to track (`tracking`)
  8. FAQs (`faqs`)
  9. Official source & verification (`sources`)
- **Visual States (IndiaHelpDesk Burgundy Theme):**
  - **Active step:** Solid `#643143` circular indicator with white bold number, `scale-110` emphasis, `ring-4 ring-[#643143]/15`, and bold `#643143` label.
  - **Completed steps:** `#643143` border (`border-2`), `#F8F5F6` background, `#643143` number, and filled `#643143` progress track connecting completed steps.
  - **Upcoming steps:** Neutral `#F8F5F6` background, `#EADFE3` border, and `#766B71` muted text.
- **Step Progress & Quick Controls:** Includes a `"Step X of 9"` progress badge and Previous/Next step buttons.

## 3. Scroll-Based Active Step Implementation
Implemented in [ServiceDetailClient.tsx](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/components/services/ServiceDetailClient.tsx):
- Uses `IntersectionObserver` (`rootMargin: "-180px 0px -45% 0px"`) combined with a `requestAnimationFrame`-throttled `scroll` listener to determine the single active section closest to the reading line (`~195px` below the viewport top, accounting for the sticky navbar and stepper).
- Automatically activates Step 1 at the top of the page and Step 9 when scrolled to the bottom.
- Clicking any step in `ServiceStepper` smoothly scrolls to the target section with a `188px` sticky offset (respecting `prefers-reduced-motion`) and briefly locks scroll-spy updates (`programmaticLockUntilRef`) to prevent flicker during smooth scrolling.
- Cleans up `IntersectionObserver`, scroll event listener, and animation frames on unmount.

## 4. Nine-Section Content & Right Panel Improvements
- Each of the 9 sections is rendered in a distinct card (`rounded-2xl border bg-white p-6 sm:p-7`) with a numbered badge, active border highlight (`border-[#643143]/45`), `scroll-mt-48` anchor offset, and Previous/Next step footer navigation.
- **Step 1 (Overview):** Displays overview text and a structured metadata grid (Department, Ministry, Government Level, Applicable Region).
- **Steps 2 & 3 (Who Can Apply / Eligibility):** Structured readable items with check icons, or translated `sectionUnavailable` fallback when empty.
- **Step 4 (Required Documents):** Interactive document checklist synced with the right-side Quick Document Checklist, with translated `Mandatory` and `Optional` badges.
- **Step 5 (Fees & Processing Time):** Side-by-side Application Fees and Processing Time cards without fabricated values.
- **Step 6 (Step-by-Step Process):** Numbered step cards with titles and descriptions.
- **Step 7 (How to Track):** Tracking instructions and conditional `Track Application Status` official portal button.
- **Step 8 (FAQs):** Service-specific `Accordion`.
- **Step 9 (Official Source & Verification):** Official portal name, URL, `Verified Reference` / `Pending Review` badge matching actual `verificationStatus`, last verified date, `Visit Official Portal` button, and `Report Incorrect Information` form.
- **Right-Side Panel (`lg:col-span-4 lg:sticky lg:top-44`):** Preserves Quick Document Checklist, Official Website card, Important Notes, and Related Services without overlapping the stepper or main content.

## 5. Database & Multilingual Compatibility
- **Database:** No schema changes were required; [Service.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/models/Service.js) already stores all 9 sections and multilingual fields.
- **Translations:** Added `stepProgress`, `previousStep`, `nextStep`, `mandatory`, `optionalBadge`, `pendingReview`, and `applicableRegion` keys across [en.json](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/locales/en.json), [hi.json](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/locales/hi.json), [gu.json](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/locales/gu.json), and [mr.json](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/locales/mr.json).

## 6. Responsive Behaviour & Accessibility
- **Desktop (`lg:`):** All 9 steps fit horizontally in a single row above the 8+4 column layout.
- **Tablet & Mobile:** Steps stay in a single horizontal scrollable track (`overflow-x-auto`) inside the sticky card without causing page-wide horizontal overflow; the active step automatically scrolls into center view via `scrollIntoView({ inline: "center", block: "nearest" })`.
- **Accessibility:** Full keyboard support (`ArrowLeft`, `ArrowRight`, `Home`, `End`) on stepper buttons, `aria-current="step"` on the active step, `aria-label` attributes, and `prefers-reduced-motion` support.

## 7. Verification Results
- `npm --prefix frontend run lint`: **Passed** (`0` errors, `5` pre-existing warnings in unrelated admin/layout files).
- `npm --prefix frontend run build`: **Passed** (`49/49` routes compiled and built cleanly, including `/services/[slug]`).

## 8. Remaining Content Gaps
- Individual service records in MongoDB that currently lack data for any of the 9 sections display the translated fallback message (`serviceDetail.sectionUnavailable`) rather than fabricated content.
