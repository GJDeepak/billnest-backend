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