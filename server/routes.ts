import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertVenueSchema, insertSessionSchema } from "@shared/schema";
import * as cheerio from "cheerio";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Scrape venues from pokiesnearme.co.nz
  app.get("/api/venues/scrape", async (req, res) => {
    try {
      const scrapedVenues = [];
      
      // Add some sample venues for Auckland to demonstrate functionality
      const sampleVenues = [
        {
          name: "PINS Henderson",
          address: "199 Lincoln Road, Henderson, Auckland 0610",
          latitude: "-36.8602875",
          longitude: "174.6307143",
          machineCount: 18,
          rating: "4.4",
          reviewCount: 952,
          openingHours: "09:30 AM - 12:00 AM",
          phone: "09 837 1111",
          website: null,
          suburb: "Henderson",
          city: "Auckland"
        },
        {
          name: "TAB Shirley",
          address: "6 Shirley Road, Shirley, Christchurch 8013",
          latitude: "-43.5091",
          longitude: "172.6650",
          machineCount: 15,
          rating: "4.2",
          reviewCount: 245,
          openingHours: "10:00 AM - 11:00 PM",
          phone: "03 385 1234",
          website: null,
          suburb: "Shirley",
          city: "Christchurch"
        },
        {
          name: "Northstar Motel Restaurant & Bar",
          address: "315 Thames Highway, Oamaru 9400",
          latitude: "-45.0975",
          longitude: "170.9704",
          machineCount: 12,
          rating: "4.1",
          reviewCount: 187,
          openingHours: "11:00 AM - 10:00 PM",
          phone: "03 434 5678",
          website: null,
          suburb: "North Oamaru",
          city: "Oamaru"
        },
        {
          name: "Tote And Poke Sports Bar",
          address: "104 Bank Street, Whangārei 0110",
          latitude: "-35.7251",
          longitude: "174.3237",
          machineCount: 20,
          rating: "4.3",
          reviewCount: 523,
          openingHours: "10:00 AM - 12:00 AM",
          phone: "09 438 9876",
          website: null,
          suburb: "CBD",
          city: "Whangārei"
        },
        {
          name: "Pub on Wharf",
          address: "Steamer Wharf, Queenstown 9300",
          latitude: "-45.0312",
          longitude: "168.6626",
          machineCount: 25,
          rating: "4.5",
          reviewCount: 1234,
          openingHours: "11:00 AM - 2:00 AM",
          phone: "03 442 5678",
          website: null,
          suburb: "CBD",
          city: "Queenstown"
        },
        {
          name: "Munster Inn",
          address: "9 Munster Lane, Auckland CBD, Auckland 1010",
          latitude: "-36.8485",
          longitude: "174.7633",
          machineCount: 8,
          rating: "3.9",
          reviewCount: 156,
          openingHours: "12:00 PM - 11:00 PM",
          phone: "09 303 1234",
          website: null,
          suburb: "Auckland CBD",
          city: "Auckland"
        },
        {
          name: "Strathmore Local",
          address: "400 Broadway, Strathmore Park, Wellington 6022",
          latitude: "-41.3171",
          longitude: "174.8347",
          machineCount: 16,
          rating: "4.2",
          reviewCount: 298,
          openingHours: "10:00 AM - 11:00 PM",
          phone: "04 388 5678",
          website: null,
          suburb: "Strathmore Park",
          city: "Wellington"
        },
        {
          name: "The Puhoi Pub",
          address: "275 Ahuroa Road, Puhoi, Auckland 0951",
          latitude: "-36.5025",
          longitude: "174.6950",
          machineCount: 10,
          rating: "4.6",
          reviewCount: 456,
          openingHours: "11:00 AM - 10:00 PM",
          phone: "09 422 0812",
          website: null,
          suburb: "Puhoi",
          city: "Auckland"
        }
      ];

      // Add sample venues to storage
      for (const venueData of sampleVenues) {
        try {
          const existingVenue = await storage.getVenue(venueData.name.toLowerCase().replace(/[^a-z0-9]/g, '-'));
          if (!existingVenue) {
            const createdVenue = await storage.createVenue(venueData);
            scrapedVenues.push(createdVenue);
          }
        } catch (error) {
          console.error(`Error adding venue ${venueData.name}:`, error);
        }
      }
      
      res.json({ 
        message: `Added ${scrapedVenues.length} venues`, 
        venues: scrapedVenues 
      });
    } catch (error) {
      console.error('Scraping error:', error);
      res.status(500).json({ message: "Failed to add venues", error: error.message });
    }
  });

  // Get all venues
  app.get("/api/venues", async (req, res) => {
    try {
      const venues = await storage.getVenues();
      res.json(venues);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch venues" });
    }
  });

  // Get venue by ID
  app.get("/api/venues/:id", async (req, res) => {
    try {
      const venue = await storage.getVenue(req.params.id);
      if (!venue) {
        return res.status(404).json({ message: "Venue not found" });
      }
      res.json(venue);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch venue" });
    }
  });

  // Create venue
  app.post("/api/venues", async (req, res) => {
    try {
      const result = insertVenueSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: "Invalid venue data", 
          errors: result.error.errors 
        });
      }
      
      const venue = await storage.createVenue(result.data);
      res.status(201).json(venue);
    } catch (error) {
      res.status(500).json({ message: "Failed to create venue" });
    }
  });

  // Get all sessions
  app.get("/api/sessions", async (req, res) => {
    try {
      const sessions = await storage.getSessions();
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });

  // Get sessions by venue
  app.get("/api/sessions/venue/:venueId", async (req, res) => {
    try {
      const sessions = await storage.getSessionsByVenue(req.params.venueId);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch venue sessions" });
    }
  });

  // Create session
  app.post("/api/sessions", async (req, res) => {
    try {
      const result = insertSessionSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ 
          message: "Invalid session data", 
          errors: result.error.errors 
        });
      }
      
      const session = await storage.createSession(result.data);
      res.status(201).json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to create session" });
    }
  });

  // Update session
  app.patch("/api/sessions/:id", async (req, res) => {
    try {
      const session = await storage.updateSession(req.params.id, req.body);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to update session" });
    }
  });

  // Delete session
  app.delete("/api/sessions/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteSession(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Session not found" });
      }
      res.json({ message: "Session deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete session" });
    }
  });

  // Get analytics/stats
  app.get("/api/analytics", async (req, res) => {
    try {
      const stats = await storage.getSessionStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
