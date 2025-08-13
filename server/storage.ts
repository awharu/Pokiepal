import { type Venue, type InsertVenue, type Session, type InsertSession } from "@shared/schema";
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

export class MemStorage implements IStorage {
  private venues: Map<string, Venue>;
  private sessions: Map<string, Session>;

  constructor() {
    this.venues = new Map();
    this.sessions = new Map();
  }

  async getVenues(): Promise<Venue[]> {
    return Array.from(this.venues.values());
  }

  async getVenue(id: string): Promise<Venue | undefined> {
    return this.venues.get(id);
  }

  async createVenue(insertVenue: InsertVenue): Promise<Venue> {
    const id = insertVenue.name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
    const venue: Venue = { ...insertVenue, id };
    this.venues.set(id, venue);
    return venue;
  }

  async updateVenue(id: string, venueUpdate: Partial<InsertVenue>): Promise<Venue | undefined> {
    const venue = this.venues.get(id);
    if (!venue) return undefined;
    
    const updatedVenue = { ...venue, ...venueUpdate };
    this.venues.set(id, updatedVenue);
    return updatedVenue;
  }

  async getSessions(): Promise<Session[]> {
    return Array.from(this.sessions.values()).sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }

  async getSession(id: string): Promise<Session | undefined> {
    return this.sessions.get(id);
  }

  async getSessionsByVenue(venueId: string): Promise<Session[]> {
    return Array.from(this.sessions.values())
      .filter(session => session.venueId === venueId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const id = randomUUID();
    const session: Session = { 
      ...insertSession, 
      id,
      createdAt: new Date()
    };
    this.sessions.set(id, session);
    return session;
  }

  async updateSession(id: string, sessionUpdate: Partial<InsertSession>): Promise<Session | undefined> {
    const session = this.sessions.get(id);
    if (!session) return undefined;
    
    const updatedSession = { ...session, ...sessionUpdate };
    this.sessions.set(id, updatedSession);
    return updatedSession;
  }

  async deleteSession(id: string): Promise<boolean> {
    return this.sessions.delete(id);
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
    const sessions = Array.from(this.sessions.values());
    const now = new Date();
    const thisMonth = sessions.filter(s => {
      const sessionDate = new Date(s.date);
      return sessionDate.getMonth() === now.getMonth() && 
             sessionDate.getFullYear() === now.getFullYear();
    });

    const totalSpent = sessions.reduce((sum, s) => sum + parseFloat(s.amountSpent || "0"), 0);
    const totalWon = sessions.reduce((sum, s) => sum + parseFloat(s.amountWon || "0"), 0);
    const monthlySpent = thisMonth.reduce((sum, s) => sum + parseFloat(s.amountSpent || "0"), 0);
    const bestWin = sessions.reduce((max, s) => Math.max(max, parseFloat(s.amountWon || "0")), 0);
    const uniqueVenues = new Set(sessions.map(s => s.venueId)).size;

    return {
      totalSessions: sessions.length,
      totalSpent,
      totalWon,
      netLoss: totalSpent - totalWon,
      uniqueVenues,
      bestWin,
      monthlySpent
    };
  }
}

export const storage = new MemStorage();
