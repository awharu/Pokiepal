import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, integer, index, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth - renamed to avoid conflict
export const authSessions = pgTable(
  "auth_sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_auth_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Venues table - shared across all users
export const venues = pgTable("venues", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  address: text("address").notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  machineCount: integer("machine_count").notNull(),
  rating: decimal("rating", { precision: 3, scale: 2 }),
  reviewCount: integer("review_count"),
  openingHours: text("opening_hours"),
  phone: text("phone"),
  website: text("website"),
  suburb: text("suburb"),
  city: text("city"),
});

// Gambling sessions table - now includes userId for multi-tenancy
export const gamblingSessions = pgTable("gambling_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  venueId: varchar("venue_id").notNull().references(() => venues.id),
  date: timestamp("date").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time"),
  gameType: text("game_type").notNull(),
  amountSpent: decimal("amount_spent", { precision: 10, scale: 2 }).notNull(),
  amountWon: decimal("amount_won", { precision: 10, scale: 2 }).default("0"),
  durationHours: integer("duration_hours"),
  durationMinutes: integer("duration_minutes"),
  notes: text("notes"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// Schema definitions for forms
export const insertVenueSchema = createInsertSchema(venues).omit({
  id: true,
});

export const insertSessionSchema = createInsertSchema(gamblingSessions).omit({
  id: true,
  createdAt: true,
});

// Type exports
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertVenue = z.infer<typeof insertVenueSchema>;
export type Venue = typeof venues.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Session = typeof gamblingSessions.$inferSelect;

// Keep legacy export names for compatibility during migration
export { gamblingSessions as sessions };
