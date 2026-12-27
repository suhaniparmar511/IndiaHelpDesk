# IndiaHelpDesk – Complete Responsive Audit

Date: 2026-12-26

## Breakpoint System
Using Tailwind CSS v4 mobile-first breakpoints aligned with target device widths:

| Device Tier | Width Range | Tailwind Prefix |
|---|---|---|
| Small mobile | 320–374px | default (base) |
| Standard mobile | 375–479px | default (base) |
| Large mobile | 480–639px | default (base) |
| Small tablet | 640–767px | `sm:` |
| Tablet | 768–1023px | `md:` |
| Laptop | 1024–1279px | `lg:` |
| Desktop | 1280–1535px | `xl:` |
| Large desktop | 1536px+ | `2xl:` |

## Key Issues Identified

1. **Missing explicit `viewport` export (`layout.tsx`):**
   - `viewport` should explicitly configure `width: "device-width"`, `initialScale: 1`, and `viewportFit: "cover"` so iOS safe-area insets (`env(safe-area-inset-bottom)`) work properly on notched devices.
2. **Global CSS horizontal overflow safety & fluid typography (`globals.css`):**
   - Add safe `overflow-x: clip` on `body` (without blocking `position: sticky`!) and ensure long multilingual strings (`gu`, `hi`, `mr`) wrap gracefully with `overflow-wrap: break-word`.
3. **Navbar mobile drawer usability (`Navbar.tsx`):**
   - Mobile menu did not close on `Escape` key press and did not lock background scroll when open.
   - Touch targets on mobile search/menu buttons can be kept cleanly at `h-10 w-10`–`h-11 w-11`.
4. **SmartSearchBar (`SmartSearchBar.tsx`):**
   - When `voice.status === "LISTENING"`, the input has `pr-36`, which is tight on 320px screens. Tightening to `pr-28 sm:pr-36` and allowing the listening pill label to hide its text on very narrow phones keeps the input readable and usable at 320px.
5. **AuthModal (`AuthModal.tsx`):**
   - On very short mobile viewports or when mobile keyboard opens, modal cards need `max-h-[calc(100dvh-2rem)] overflow-y-auto` so submit buttons and footer links remain reachable via internal scrolling.
   - On mobile (`< 640px`), align modal nicely near the bottom or centered with comfortable padding (`p-3 sm:p-4`).
6. **EligibilityWizardClient (`EligibilityWizardClient.tsx`):**
   - Stepper uses `min-w-[340px]`, which causes a slight horizontal scrollbar on 320px–360px phones. Reducing to `min-w-0` with compact mobile spacing eliminates horizontal overflow at 320px.
7. **CategoriesSection (`CategoriesSection.tsx`):**
   - Mobile card width `w-[248px]` fits 320px cleanly; we'll verify drag/touch swipe and arrow visibility on small viewports.
8. **AI Assistant (`AssistantWorkspaceClient.tsx`):**
   - Check mobile sidebar drawer, message composer `env(safe-area-inset-bottom)`, and ensure no horizontal overflow from long URLs or action buttons.
9. **Admin Dashboard & Tables (`admin/services`, `admin/schemes`, `admin/guides`, `admin/sources`, `admin/feedback`):**
   - Filter toolbars already stack cleanly, and tables use `overflow-x-auto`. Ensure `admin/feedback/page.tsx` doesn't force excessive `min-w-[680px]` overflow on tablets/phones and `admin/sources/page.tsx` action controls wrap cleanly.
10. **Service & Scheme Detail pages:**
    - `ServiceStepper.tsx` is already touch-scrollable on mobile/tablet and full-width on `lg+`. We'll ensure sticky top offset matches the navbar cleanly and long titles wrap properly.
