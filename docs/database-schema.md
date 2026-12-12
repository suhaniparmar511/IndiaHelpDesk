# Database Schema (`india_helpdesk`)

All 9 Mongoose models live in `backend/src/models/` and share the single Mongoose connection to database `india_helpdesk`.

## Multilingual Sub-Schemas (`subSchemas.js`)
- **`multilingualRequiredStringSchema`**: `{ en: String (required), hi: String, gu: String }`
- **`multilingualStringSchema`**: `{ en: String, hi: String, gu: String }`
- **`multilingualArraySchema`**: `{ en: [String], hi: [String], gu: [String] }`

## Models & Indexes

1. **`User` (`users`)**
   - Fields: `name`, `email` (unique, lowercase), `passwordHash` (`select: false`), `role` (`user|admin`), `preferredLanguage` (`en|hi|gu`), `status` (`active|suspended`), `lastLoginAt`, `timestamps`.
   - Indexes: `{ role: 1, status: 1 }`, unique `email`.

2. **`Category` (`categories`)**
   - Fields: `name` (multilingual required), `slug` (unique), `description` (multilingual), `icon`, `image`, `displayOrder`, `status` (`draft|published|archived`), `timestamps`.
   - Indexes: `{ status: 1, displayOrder: 1 }`, text index on `name.en`, `name.hi`, `name.gu`, `description.en`.

3. **`Service` (`services`)**
   - Fields: `title` (multilingual required), `slug` (unique), `shortDescription`, `description`, `eligibility`, `fees`, `processingTime` (multilingual strings); `requiredDocuments`, `applicationSteps` (multilingual arrays); `category` (ref `Category`), `department`, `state`, `serviceType` (`central|state|both`), `officialApplicationUrl`, `officialWebsite`, `officialSources` (refs `OfficialSource`), `tags`, `keywords`, `aliases`, `featured`, `status`, `verificationStatus` (default `unverified`), `lastVerifiedAt`, `createdBy`, `updatedBy`, `timestamps`.
   - Indexes: `{ status: 1, featured: -1, createdAt: -1 }`, `{ category: 1, state: 1, serviceType: 1 }`, `{ verificationStatus: 1 }`, text index on multilingual titles, descriptions, keywords, aliases, tags.

4. **`Scheme` (`schemes`)**
   - Fields: `name` (multilingual required), `slug` (unique), `shortDescription`, `description`, `eligibility`, `benefits` (multilingual strings); `requiredDocuments`, `applicationProcess` (multilingual arrays); `category` (ref `Category`), `department`, `state`, `schemeType` (`central|state|joint`), `officialApplicationUrl`, `officialWebsite`, `officialSources` (refs `OfficialSource`), `launchDate`, `lastDate`, `tags`, `keywords`, `aliases`, `status`, `verificationStatus` (default `unverified`), `lastVerifiedAt`, `featured`, `createdBy`, `updatedBy`, `timestamps`.
   - Indexes: `{ status: 1, featured: -1, createdAt: -1 }`, `{ category: 1, state: 1, schemeType: 1 }`, `{ verificationStatus: 1 }`, text index.

5. **`ServiceGuide` (`serviceguides`)**
   - Fields: `title` (multilingual required), `slug` (unique), `service` (ref `Service`), `introduction`, `applicationSteps`, `requiredDocuments`, `importantInstructions`, `commonMistakes`, `faqs` (`question`/`answer` multilingual), `language` (`en|hi|gu`), `status`, `seo` (`metaTitle`, `metaDescription`, `keywords`), `createdBy`, `updatedBy`, `timestamps`.
   - Indexes: `{ service: 1, status: 1, language: 1 }`, text index.

6. **`OfficialSource` (`officialsources`)**
   - Fields: `title`, `url`, `domain`, `sourceType` (`central_portal|state_portal|gazette|ministry|other`), `state`, `relatedServices` (refs `Service`), `relatedSchemes` (refs `Scheme`), `verificationStatus` (default `unverified`), `lastCheckedAt`, `lastVerifiedAt`, `verifiedBy` (ref `User`), `notes`, `timestamps`.
   - Indexes: `{ verificationStatus: 1, state: 1 }`, `{ domain: 1 }`.

7. **`Bookmark` (`bookmarks`)**
   - Fields: `user` (ref `User`), `itemType` (`service|scheme`), `itemId` (`ObjectId`), `timestamps`.
   - Indexes: unique compound `{ user: 1, itemType: 1, itemId: 1 }`.

8. **`Feedback` (`feedbacks`)**
   - Fields: `name`, `email`, `subject`, `message`, `relatedService` (ref `Service`), `status` (`open|reviewed|resolved`), `timestamps`.
   - Indexes: `{ status: 1, createdAt: -1 }`.

9. **`AdminLog` (`adminlogs`)**
   - Fields: `admin` (ref `User`), `action`, `entityType`, `entityId`, `description`, `timestamp`.
   - Indexes: `{ timestamp: -1 }`, `{ admin: 1, entityType: 1 }`.
