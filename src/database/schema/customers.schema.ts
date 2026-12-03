
import {
  pgTable, pgEnum, uuid, varchar, text,
  numeric, boolean, timestamp, index, uniqueIndex,
} from "drizzle-orm/pg-core";

import { sql } from "drizzle-orm";
import { shops } from "./shops.schema.js";

// Customer type
export const customerTypeEnum = pgEnum("customer_type", ["retail", "wholesale"]);

export const customers = pgTable("customers", {
    id: uuid("id").defaultRandom().primaryKey(),

    // Shop relationship
    shopId: uuid("shop_id").notNull().references(() => shops.id, { onDelete: "cascade" }),

    // Customer information
    customerName: varchar("customer_name", { length: 150 }).notNull(),

    mobile: varchar("mobile", { length: 20 }).notNull(),

    email: varchar("email", { length: 150 }),

    customerType: customerTypeEnum("customer_type").notNull().default("retail"),

    gstNumber: varchar("gst_number", { length: 20 }),

    address: text("address"),

    // Financial information
    creditLimit: numeric("credit_limit", { precision: 14, scale: 2 }).notNull().default("0"),

    openingBalance: numeric("opening_balance", { precision: 14, scale: 2, }).notNull().default("0"),

    // Status
    isActive: boolean("is_active").notNull().default(true),

    isDeleted: boolean("is_deleted").notNull().default(false),

    createdAt: timestamp("created_at").defaultNow().notNull(),

    updatedAt: timestamp("updated_at").defaultNow().notNull(),
},
  (table) => [
    // Same mobile can exist in different shops,
    // but not twice in the same shop.
    uniqueIndex("customers_shop_mobile_unique").on(table.shopId, sql`LOWER(TRIM(${table.mobile}))`).where(sql`${table.isDeleted} = false`),

    index("customers_shop_id_idx").on(table.shopId),

    index("customers_name_search_idx").on(table.shopId, sql`LOWER(${table.customerName})`),

    index("customers_customer_type_idx").on(table.shopId, table.customerType),

    index("customers_gst_number_idx").on(table.shopId, table.gstNumber),
  ],
);
