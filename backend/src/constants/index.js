const SUPPORTED_LANGUAGES = ["en", "hi", "gu"];
const DEFAULT_LANGUAGE = "en";

const USER_ROLES = ["user", "admin"];
const ADMIN_ROLES = ["admin"];

const USER_STATUSES = ["active", "suspended"];

const CONTENT_STATUSES = ["draft", "published", "archived"];
const VERIFICATION_STATUSES = [
  "unverified",
  "pending",
  "verified",
  "needs_review",
];

const SERVICE_TYPES = ["central", "state", "both"];
const SCHEME_TYPES = ["central", "state", "joint", "both"];
const SOURCE_TYPES = [
  "central_portal",
  "state_portal",
  "gazette",
  "ministry",
  "other",
  "officialPortal",
  "departmentWebsite",
  "applicationPortal",
  "informationPortal",
];
const GOVERNMENT_LEVELS = ["central", "state", "local"];
const BOOKMARK_ITEM_TYPES = ["service", "scheme"];
const FEEDBACK_STATUSES = ["open", "reviewed", "resolved"];

module.exports = {
  SUPPORTED_LANGUAGES,
  DEFAULT_LANGUAGE,
  USER_ROLES,
  ADMIN_ROLES,
  USER_STATUSES,
  CONTENT_STATUSES,
  VERIFICATION_STATUSES,
  SERVICE_TYPES,
  SCHEME_TYPES,
  SOURCE_TYPES,
  GOVERNMENT_LEVELS,
  BOOKMARK_ITEM_TYPES,
  FEEDBACK_STATUSES,
};
