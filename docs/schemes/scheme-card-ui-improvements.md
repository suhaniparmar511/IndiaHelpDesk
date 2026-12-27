# IndiaHelpDesk – Government Schemes Card UI/UX Improvements

## 1. Components Modified
- [SchemesDirectoryClient.tsx](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/components/schemes/SchemesDirectoryClient.tsx)
- [en.json](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/locales/en.json) (updated `common.viewDetails` from `"View details"` to `"View Details"`)

## 2. Card Design Changes
All scheme cards on `/schemes` were redesigned using the IndiaHelpDesk brand palette (`#643143`, `#643546`, `#FFFFFF`, `#F8F5F6`, `#EADFE3`, `#292329`, `#766B71`):
- **Top Section:** Displays the beneficiary group badge (`Badge variant="burgundy"`) and government level / geographical applicability badge (`Badge variant="neutral"`) with consistent spacing and wrapping.
- **Main Content:**
  - Scheme title with `line-clamp-2` for balanced height.
  - Short scheme description (`shortBenefit`) with `line-clamp-3`.
  - Conditional ministry/department row with `Building2` icon and `line-clamp-1`, rendered only when `scheme.ministry` is present in database data.
- **Eligibility Preview:** Conditionally rendered in a distinct `#F8F5F6` rounded box (`border border-[#EADFE3]`) with an uppercase `#643143` `"Eligibility Preview"` label and `line-clamp-3` summary text.
- **Bottom Section:** Equal-height cards (`flex h-full flex-col justify-between`) with a top border separator (`border-t border-[#EADFE3] pt-4`), keeping the primary action button and official portal link consistently aligned at the bottom.
- **Loading Skeletons:** Updated skeleton placeholders to match the new responsive grid and card structure.

## 3. View Details Button Implementation
- Replaced the old plain `View details →` text+arrow link with a full-width primary burgundy button:
  - Background: `#643143` (`hover:bg-[#643546]`, `active:bg-[#522837]`).
  - White semibold label (`text-sm font-semibold text-white`), height `h-10`, rounded corners (`rounded-lg`).
  - Visible keyboard focus ring (`focus-visible:ring-2 focus-visible:ring-[#643143]/40 focus-visible:ring-offset-2`).
  - Completely removed the trailing `ArrowRight` icon and unused import.
- Links directly to `/schemes/${scheme.slug}` using the actual scheme slug from the database.
- Official portal link remains cleanly accessible below the button when both `officialUrl` and `officialPortalName` exist.

## 4. Responsive Improvements
- **Mobile:** Single-column layout (`grid-cols-1` default) with full-width, easy-to-tap `View Details` buttons and clean badge wrapping.
- **Tablet:** Two-column grid (`md:grid-cols-2`).
- **Wide Desktop:** Three-column grid (`xl:grid-cols-3`) with `gap-6` spacing and equal-height cards.

## 5. Functionality Preserved
- Scheme search input.
- Beneficiary group filter pills.
- State / Central applicability dropdown filter.
- Eligibility Wizard link button.
- Reset filters empty-state control.
- Real database data (no hardcoded schemes or fabricated eligibility/ministry values).
- Four-language support (`en`, `hi`, `gu`, `mr`).
- Unrelated homepage and Explore Services components were left untouched.

## 6. Testing Results
- `npm --prefix frontend run lint`: **Passed** (`0` errors, `5` pre-existing warnings in unrelated admin/layout files).
- `npm --prefix frontend run build`: **Passed** (`49/49` routes compiled and built cleanly, including `/schemes` and `/schemes/[slug]`).
