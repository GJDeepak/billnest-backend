import { pgEnum } from "drizzle-orm/pg-core";

export const businessTypeEnum = pgEnum("business_type", [
  "bakery",
  "grocery",
  "retail",
  "supermarket",
  "restaurant",
  "wholesale",
  "pharmacy",
  "other",
]);

export const userRoleEnum = pgEnum("user_role", [
  "admin", "user", "vendor",
  // "staff",
]);

export const billTypeEnum = pgEnum("bill_type", [
  "admin", "user", "vendor",
  // "staff",
]);