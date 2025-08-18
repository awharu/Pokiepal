import { 
  venues, 
  gamblingSessions,
  users,
  type Venue, 
  type InsertVenue, 
  type Session, 
  type InsertSession,
  type User,
  type UpsertUser
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Venue methods
  getVenues(): Promise<Venue[]>;
  getVenue(id: string): Promise<Venue | undefined>;
  createVenue(venue: InsertVenue): Promise<Venue>;
  updateVenue(id: string, venue: Partial<InsertVenue>): Promise<Venue | undefined>;
  
  // Session methods - now filtered by user
  getSessions(userId: string): Promise<Session[]>;
  getSession(id: string, userId: string): Promise<Session | undefined>;
  getSessionsByVenue(venueId: string, userId: string): Promise<Session[]>;
  createSession(session: InsertSession): Promise<Session>;
  updateSession(id: string, userId: string, session: Partial<InsertSession>): Promise<Session | undefined>;
  deleteSession(id: string, userId: string): Promise<boolean>;
  
  // Analytics methods - now filtered by user
  getSessionStats(userId: string): Promise<{
    totalSessions: number;
    totalSpent: number;
    totalWon: number;
    netLoss: number;
    uniqueVenues: number;
    bestWin: number;
    monthlySpent: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Venue operations (shared across all users)
  async getVenues(): Promise<Venue[]> {
    return await db.select().from(venues);
  }

  async getVenue(id: string): Promise<Venue | undefined> {
    const [venue] = await db.select().from(venues).where(eq(venues.id, id));
    return venue || undefined;
  }

  async createVenue(insertVenue: InsertVenue): Promise<Venue> {
    const id = insertVenue.name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
    const [venue] = await db
      .insert(venues)
      .values({ ...insertVenue, id })
      .returning();
    return venue;
  }

  async updateVenue(id: string, venueUpdate: Partial<InsertVenue>): Promise<Venue | undefined> {
    const [updatedVenue] = await db
      .update(venues)
      .set(venueUpdate)
      .where(eq(venues.id, id))
      .returning();
    return updatedVenue || undefined;
  }

  // Session operations (filtered by user for multi-tenancy)
  async getSessions(userId: string): Promise<Session[]> {
    return await db
      .select()
      .from(gamblingSessions)
      .where(eq(gamblingSessions.userId, userId))
      .orderBy(desc(gamblingSessions.date));
  }

  async getSession(id: string, userId: string): Promise<Session | undefined> {
    const [session] = await db
      .select()
      .from(gamblingSessions)
      .where(and(
        eq(gamblingSessions.id, id),
        eq(gamblingSessions.userId, userId)
      ));
    return session || undefined;
  }

  async getSessionsByVenue(venueId: string, userId: string): Promise<Session[]> {
    return await db
      .select()
      .from(gamblingSessions)
      .where(and(
        eq(gamblingSessions.venueId, venueId),
        eq(gamblingSessions.userId, userId)
      ))
      .orderBy(desc(gamblingSessions.date));
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const [session] = await db
      .insert(gamblingSessions)
      .values(insertSession)
      .returning();
    return session;
  }

  async updateSession(id: string, userId: string, sessionUpdate: Partial<InsertSession>): Promise<Session | undefined> {
    const [updatedSession] = await db
      .update(gamblingSessions)
      .set(sessionUpdate)
      .where(and(
        eq(gamblingSessions.id, id),
        eq(gamblingSessions.userId, userId)
      ))
      .returning();
    return updatedSession || undefined;
  }

  async deleteSession(id: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(gamblingSessions)
      .where(and(
        eq(gamblingSessions.id, id),
        eq(gamblingSessions.userId, userId)
      ));
    return result.rowCount !== null && result.rowCount > 0;
  }

  // Analytics operations (filtered by user)
  async getSessionStats(userId: string): Promise<{
    totalSessions: number;
    totalSpent: number;
    totalWon: number;
    netLoss: number;
    uniqueVenues: number;
    bestWin: number;
    monthlySpent: number;
  }> {
    const allSessions = await db
      .select()
      .from(gamblingSessions)
      .where(eq(gamblingSessions.userId, userId));
    
    const now = new Date();
    const thisMonth = allSessions.filter(s => {
      const sessionDate = new Date(s.date);
      return sessionDate.getMonth() === now.getMonth() && 
             sessionDate.getFullYear() === now.getFullYear();
    });

    const totalSpent = allSessions.reduce((sum, s) => sum + parseFloat(s.amountSpent || "0"), 0);
    const totalWon = allSessions.reduce((sum, s) => sum + parseFloat(s.amountWon || "0"), 0);
    const monthlySpent = thisMonth.reduce((sum, s) => sum + parseFloat(s.amountSpent || "0"), 0);
    const bestWin = allSessions.reduce((max, s) => Math.max(max, parseFloat(s.amountWon || "0")), 0);
    const uniqueVenues = new Set(allSessions.map(s => s.venueId)).size;

    return {
      totalSessions: allSessions.length,
      totalSpent,
      totalWon,
      netLoss: totalSpent - totalWon,
      uniqueVenues,
      bestWin,
      monthlySpent
    };
  }
}

export const storage = new DatabaseStorage();
