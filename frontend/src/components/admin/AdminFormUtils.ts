import axios from "axios";

export const INDIAN_STATES = [
  "All India",
  // 28 States
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  // 8 Union Territories
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function linesToArray(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function arrayToLines(items?: string[]): string {
  return Array.isArray(items) ? items.join("\n") : "";
}

export function commaToArray(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function arrayToComma(items?: string[]): string {
  return Array.isArray(items) ? items.join(", ") : "";
}

export function getApiErrorMessage(err: unknown, fallback = "Operation failed"): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as
      | { message?: string; errors?: Array<{ message?: string; field?: string }> }
      | undefined;
    if (data?.errors && data.errors.length > 0) {
      const first = data.errors[0];
      return first.message
        ? `${data.message ?? fallback}: ${first.message}`
        : data.message ?? fallback;
    }
    if (data?.message) return data.message;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export function getVerificationBadgeVariant(
  status: string
): "success" | "warning" | "neutral" | "default" {
  switch (status) {
    case "verified":
      return "success";
    case "pending":
    case "needs_review":
      return "warning";
    default:
      return "neutral";
  }
}

export function getStatusBadgeVariant(
  status: string
): "success" | "warning" | "neutral" {
  switch (status) {
    case "published":
      return "success";
    case "draft":
      return "warning";
    default:
      return "neutral";
  }
}
