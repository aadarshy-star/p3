import {
  pgTable,
  serial,
  text,
  varchar,
  integer,
  real,
  timestamp,
  pgEnum,
  boolean,
  index,
} from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["customer", "admin"]);

export const quotationStatusEnum = pgEnum("quotation_status", [
  "pending",
  "under_review",
  "quoted",
  "accepted",
  "rejected",
  "completed",
]);

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    mobile: varchar("mobile", { length: 30 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    role: roleEnum("role").notNull().default("customer"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("users_email_idx").on(table.email)]
);

export const materials = pgTable("materials", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  density: real("density").notNull(), // g/cm^3
  pricePerKg: real("price_per_kg").notNull(), // INR
  machiningRate: real("machining_rate").notNull(), // INR per kg (proxy)
  setupCost: real("setup_cost").notNull().default(0),
  finishingCost: real("finishing_cost").notNull().default(0),
  wastagePercent: real("wastage_percent").notNull().default(5), // %
  active: boolean("active").notNull().default(true),
  custom: boolean("custom").notNull().default(false),
});

export const calculations = pgTable(
  "calculations",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    materialName: varchar("material_name", { length: 120 }).notNull(),
    shape: varchar("shape", { length: 120 }).notNull(),
    dimensions: text("dimensions").notNull(), // JSON string
    volumeCm3: real("volume_cm3").notNull(),
    weightPerPieceKg: real("weight_per_piece_kg").notNull(),
    quantity: integer("quantity").notNull().default(1),
    totalWeightKg: real("total_weight_kg").notNull(),
    materialCost: real("material_cost").notNull(),
    wastageCost: real("wastage_cost").notNull(),
    machiningCost: real("machining_cost").notNull(),
    setupCost: real("setup_cost").notNull(),
    finishingCost: real("finishing_cost").notNull(),
    pricePerPiece: real("price_per_piece").notNull(),
    totalPrice: real("total_price").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("calculations_user_idx").on(table.userId)]
);

export const quotations = pgTable(
  "quotations",
  {
    id: serial("id").primaryKey(),
    quotationNumber: varchar("quotation_number", { length: 40 }).notNull().unique(),
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    customerName: varchar("customer_name", { length: 255 }).notNull(),
    companyName: varchar("company_name", { length: 255 }).notNull().default(""),
    mobile: varchar("mobile", { length: 30 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    address: text("address").notNull().default(""),
    material: varchar("material", { length: 120 }).notNull(),
    shape: varchar("shape", { length: 120 }).notNull(),
    dimensions: text("dimensions").notNull(), // JSON string
    quantity: integer("quantity").notNull().default(1),
    weightKg: real("weight_kg").notNull(),
    materialCost: real("material_cost").notNull(),
    machiningCost: real("machining_cost").notNull(),
    setupCost: real("setup_cost").notNull(),
    finishingCost: real("finishing_cost").notNull(),
    otherCharges: real("other_charges").notNull().default(0),
    taxPercent: real("tax_percent").notNull().default(18),
    estimatedTotal: real("estimated_total").notNull(),
    finalPrice: real("final_price"),
    requiredDate: varchar("required_date", { length: 40 }).notNull().default(""),
    surfaceFinish: varchar("surface_finish", { length: 255 }).notNull().default(""),
    tolerance: varchar("tolerance", { length: 255 }).notNull().default(""),
    additionalRequirements: text("additional_requirements").notNull().default(""),
    status: quotationStatusEnum("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("quotations_user_idx").on(table.userId)]
);

export const files = pgTable(
  "files",
  {
    id: serial("id").primaryKey(),
    quotationId: integer("quotation_id")
      .references(() => quotations.id, { onDelete: "cascade" })
      .notNull(),
    filename: varchar("filename", { length: 255 }).notNull(), // original name
    storedName: varchar("stored_name", { length: 255 }).notNull(), // random name on disk
    fileType: varchar("file_type", { length: 30 }).notNull(),
    mimeType: varchar("mime_type", { length: 120 }).notNull(),
    filePath: text("file_path").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    uploadedAt: timestamp("uploaded_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("files_quotation_idx").on(table.quotationId)]
);

export type User = typeof users.$inferSelect;
export type Material = typeof materials.$inferSelect;
export type Calculation = typeof calculations.$inferSelect;
export type Quotation = typeof quotations.$inferSelect;
export type FileRecord = typeof files.$inferSelect;
