import { venues, sessions, type Venue, type InsertVenue, type Session, type InsertSession } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // Venue methods
  getVenues(): Promise<Venue[]>;
  getVenue(id: string): Promise<Venue | undefined>;
  createVenue(venue: InsertVenue): Promise<Venue>;
  updateVenue(id: string, venue: Partial<InsertVenue>): Promise<Venue | undefined>;
  
  // Session methods
  getSessions(): Promise<Session[]>;
  getSession(id: string): Promise<Session | undefined>;
  getSessionsByVenue(venueId: string): Promise<Session[]>;
  createSession(session: InsertSession): Promise<Session>;
  updateSession(id: string, session: Partial<InsertSession>): Promise<Session | undefined>;
  deleteSession(id: string): Promise<boolean>;
  
  // Analytics methods
  getSessionStats(): Promise<{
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

  async getSessions(): Promise<Session[]> {
    return await db.select().from(sessions).orderBy(desc(sessions.date));
  }

  async getSession(id: string): Promise<Session | undefined> {
    const [session] = await db.select().from(sessions).where(eq(sessions.id, id));
    return session || undefined;
  }

  async getSessionsByVenue(venueId: string): Promise<Session[]> {
    return await db
      .select()
      .from(sessions)
      .where(eq(sessions.venueId, venueId))
      .orderBy(desc(sessions.date));
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const [session] = await db
      .insert(sessions)
      .values(insertSession)
      .returning();
    return session;
  }

  async updateSession(id: string, sessionUpdate: Partial<InsertSession>): Promise<Session | undefined> {
    const [updatedSession] = await db
      .update(sessions)
      .set(sessionUpdate)
      .where(eq(sessions.id, id))
      .returning();
    return updatedSession || undefined;
  }

  async deleteSession(id: string): Promise<boolean> {
    const result = await db.delete(sessions).where(eq(sessions.id, id));
    return result.rowCount > 0;
  }

  async getSessionStats(): Promise<{
    totalSessions: number;
    totalSpent: number;
    totalWon: number;
    netLoss: number;
    uniqueVenues: number;
    bestWin: number;
    monthlySpent: number;
  }> {
    const allSessions = await db.select().from(sessions);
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
