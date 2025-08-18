import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertVenueSchema, insertSessionSchema } from "@shared/schema";
import { scrapeAllVenues, BACKUP_VENUES } from "./scraper";
import { setupAuth, isAuthenticated } from "./replitAuth";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  
  // Scrape venues from multiple sources
  app.get("/api/venues/scrape", async (req, res) => {
    try {
      const scrapedVenues = [];
      
      // Try to scrape venues from pokiesnearme.co.nz
      console.log('Starting comprehensive venue scraping...');
      const allVenues = await scrapeAllVenues();

      // Add comprehensive venue list to storage
      for (const venueData of allVenues) {
        try {
          const existingVenue = await storage.getVenue(venueData.name.toLowerCase().replace(/[^a-z0-9]/g, '-'));
          if (!existingVenue) {
            const fullVenueData = {
              ...venueData,
              openingHours: venueData.openingHours || "10:00 AM - 11:00 PM",
              website: venueData.website || null
            };
            const createdVenue = await storage.createVenue(fullVenueData);
            scrapedVenues.push(createdVenue);
          }
        } catch (error) {
          console.error(`Error adding venue ${venueData.name}:`, error);
        }
      }
      
      res.json({ 
        message: `Added ${scrapedVenues.length} venues from ${new Set(allVenues.map(v => v.city)).size} cities`, 
        venues: scrapedVenues,
        totalVenues: await storage.getVenues().then(v => v.length)
      });
    } catch (error) {
      console.error('Scraping error:', error);
      res.status(500).json({ message: "Failed to add venues", error: (error as Error).message });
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

  // Create custom venue
  app.post("/api/venues/custom", async (req, res) => {
    try {
      const { name, address } = req.body;
      
      if (!name || !address) {
        return res.status(400).json({ message: "Name and address are required" });
      }
      
      // Create venue ID from name
      const venueId = name.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-custom-' + Date.now();
      
      const customVenueData = {
        name,
        address,
        latitude: "-36.8485", // Default Auckland latitude
        longitude: "174.7633", // Default Auckland longitude
        machineCount: 0, // Custom venues don't have machine count
        rating: null,
        reviewCount: null,
        openingHours: null,
        phone: null,
        website: null,
        suburb: address.split(',')[1]?.trim() || "Custom",
        city: address.split(',')[2]?.trim() || "Auckland",
      };
      
      const venue = await storage.createVenue(customVenueData);
      res.status(201).json(venue);
    } catch (error) {
      console.error('Error creating custom venue:', error);
      res.status(500).json({ message: "Failed to create custom venue" });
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

  // Get all sessions for authenticated user
  app.get("/api/sessions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessions = await storage.getSessions(userId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching sessions:", error);
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });

  // Get sessions by venue for authenticated user
  app.get("/api/sessions/venue/:venueId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessions = await storage.getSessionsByVenue(req.params.venueId, userId);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch venue sessions" });
    }
  });

  // Create session for authenticated user
  app.post("/api/sessions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      console.log("Creating session for user:", userId);
      console.log("Request body:", req.body);
      
      // Convert date string to Date object and ensure amounts are strings for decimal type
      const processedBody = {
        ...req.body,
        userId,
        date: req.body.date ? new Date(req.body.date) : undefined,
        amountSpent: String(req.body.amountSpent || "0"),
        amountWon: String(req.body.amountWon || "0"),
        durationHours: parseInt(req.body.durationHours) || 0,
        durationMinutes: parseInt(req.body.durationMinutes) || 0
      };
      
      console.log("Processed body:", processedBody);
      
      const result = insertSessionSchema.safeParse(processedBody);
      if (!result.success) {
        console.error("Validation errors:", result.error.errors);
        return res.status(400).json({ 
          message: "Invalid session data", 
          errors: result.error.errors 
        });
      }
      
      const session = await storage.createSession(result.data);
      console.log("Session created successfully:", session.id);
      res.status(201).json(session);
    } catch (error) {
      console.error("Error creating session:", error);
      res.status(500).json({ message: "Failed to create session" });
    }
  });

  // Update session for authenticated user
  app.patch("/api/sessions/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const session = await storage.updateSession(req.params.id, userId, req.body);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to update session" });
    }
  });

  // Delete session for authenticated user
  app.delete("/api/sessions/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const deleted = await storage.deleteSession(req.params.id, userId);
      if (!deleted) {
        return res.status(404).json({ message: "Session not found" });
      }
      res.json({ message: "Session deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete session" });
    }
  });

  // Get analytics/stats for authenticated user
  app.get("/api/analytics", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getSessionStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
