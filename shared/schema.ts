import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, integer, decimal, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const screenings = pgTable("screenings", {
  id: serial("id").primaryKey(),
  screening_id: varchar("screening_id", { length: 50 }).notNull().unique(),
  country: text("country").notNull(),
  service: text("service").notNull(),
  applicant_name: text("applicant_name").notNull(),
  date_submitted: date("date_submitted").notNull(),
  date_closed: date("date_closed"),
  initial_price: decimal("initial_price", { precision: 10, scale: 2 }).notNull().default("0"),
  additional_fees: decimal("additional_fees", { precision: 10, scale: 2 }).notNull().default("0"),
  total_fee: decimal("total_fee", { precision: 10, scale: 2 }).notNull().default("0"),
  status: text("status").notNull().default("Open"),
  verifier: text("verifier"),
  verification_status: text("verification_status"),
  created_at: timestamp("created_at").notNull().defaultNow(),
});

export const countries = pgTable("countries", {
  id: serial("id").primaryKey(),
  country: text("country").notNull().unique(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
});

export const verifiers = pgTable("verifiers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  countries: text("countries").array().notNull().default(sql`ARRAY[]::text[]`),
});

export const apiKeys = pgTable("api_keys", {
  id: serial("id").primaryKey(),
  vendor_name: text("vendor_name").notNull(),
  api_key: varchar("api_key", { length: 64 }).notNull().unique(),
  is_active: integer("is_active").notNull().default(1),
  created_at: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
});

export const insertScreeningSchema = createInsertSchema(screenings).omit({
  id: true,
  created_at: true,
  total_fee: true,
  verification_status: true,
});

export const insertCountrySchema = createInsertSchema(countries).omit({
  id: true,
});

export const insertVerifierSchema = createInsertSchema(verifiers).omit({
  id: true,
});

export const insertApiKeySchema = createInsertSchema(apiKeys).omit({
  id: true,
  created_at: true,
});

export const vendorScreeningSchema = z.object({
  screening_id: z.string().min(1),
  applicant_name: z.string().min(1),
  country: z.string().min(1),
  service: z.string().min(1),
  date_submitted: z.string().min(1),
  status: z.string().default("Open"),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertScreening = z.infer<typeof insertScreeningSchema>;
export type Screening = typeof screenings.$inferSelect;

export type InsertCountry = z.infer<typeof insertCountrySchema>;
export type Country = typeof countries.$inferSelect;

export type InsertVerifier = z.infer<typeof insertVerifierSchema>;
export type Verifier = typeof verifiers.$inferSelect;

export type InsertApiKey = z.infer<typeof insertApiKeySchema>;
export type ApiKey = typeof apiKeys.$inferSelect;

export type VendorScreening = z.infer<typeof vendorScreeningSchema>;
