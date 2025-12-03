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

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertScreening = z.infer<typeof insertScreeningSchema>;
export type Screening = typeof screenings.$inferSelect;

export type InsertCountry = z.infer<typeof insertCountrySchema>;
export type Country = typeof countries.$inferSelect;

export type InsertVerifier = z.infer<typeof insertVerifierSchema>;
export type Verifier = typeof verifiers.$inferSelect;
