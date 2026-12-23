# IndiaHelpDesk – Data Coverage Report

Generated from live MongoDB (`india_helpdesk`) via `node backend/scripts/coverageReport.js`.

## Summary Statistics

| Metric | Count |
| --- | ---: |
| Published Main Categories | 20 |
| Subcategories | 41 |
| Geographic Regions (28 States + 8 Union Territories) | 36 |
| Total Services in Database | 53 |
| Published Services | 53 |
| Draft Services | 0 |
| Archived Services | 0 |
| Verified Services (`verificationStatus: "verified"`) | 24 |
| Unverified / Pending Review Services | 29 |

## Breakdown by Government Level

| Government Level | Services |
| --- | ---: |
| Central Government (`central`) | 38 |
| State Government (`state`) | 14 |
| Local / Municipal Body (`local`) | 1 |
| Union Territory (`ut`) | 0 (covered via Central / All-India baseline; UT-specific portals indexed in `geographies`) |
| District Administration (`district`) | 0 (schema & filter ready; progressive district batch pending) |

## Breakdown by Geographical Scope

| Scope / Region | Services | Notes |
| --- | ---: | --- |
| All India (Central / National) | 37 | Applicable across all 28 States and 8 Union Territories |
| Gujarat | 16 | Existing Gujarat services preserved and mapped to the 20 categories |
| Other 27 States & 8 UTs | 0 state-specific | Official state/UT portals and major districts seeded in `geographies` collection; state-specific services to be added progressively from official portals without fabricating records |

## Breakdown by Category (All 20 Categories)

| # | Category | Slug | Published Services |
| ---: | --- | --- | ---: |
| 1 | Aadhaar & Identity | `aadhaar-identity` | 8 |
| 2 | PAN & Taxation | `pan-taxation` | 2 |
| 3 | Certificates & Civil Registration | `certificates-civil-registration` | 8 |
| 4 | Voter & Election Services | `voter-election-services` | 1 |
| 5 | Passport & Immigration | `passport-immigration` | 1 |
| 6 | Driving Licence & Transport | `driving-licence-transport` | 3 |
| 7 | Education & Scholarships | `education-scholarships` | 3 |
| 8 | Health & Medical | `health-medical` | 1 |
| 9 | Agriculture & Farmer Services | `agriculture-farmer-services` | 2 |
| 10 | Employment & Government Jobs | `employment-government-jobs` | 4 |
| 11 | Business & Startup | `business-startup` | 3 |
| 12 | Banking, Finance & Insurance | `banking-finance-insurance` | 1 |
| 13 | Pension & Senior Citizens | `pension-senior-citizens` | 1 |
| 14 | Women & Child Welfare | `women-child-welfare` | 1 |
| 15 | Disability Welfare | `disability-welfare` | 1 |
| 16 | Food & Public Distribution | `food-public-distribution` | 2 |
| 17 | Housing & Rural Development | `housing-rural-development` | 1 |
| 18 | Land, Property & Legal | `land-property-legal` | 5 |
| 19 | Travel, Railway & Utilities | `travel-railway-utilities` | 1 |
| 20 | Digital Government & Citizen Services | `digital-government-citizen-services` | 4 |
