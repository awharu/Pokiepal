import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertVenueSchema, insertSessionSchema } from "@shared/schema";
import * as cheerio from "cheerio";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Scrape venues from pokiesnearme.co.nz
  app.get("/api/venues/scrape", async (req, res) => {
    try {
      // Base URL for venue scraping
      const cities = ['auckland', 'wellington', 'christchurch', 'tauranga', 'hamilton'];
      const scrapedVenues = [];

      for (const city of cities) {
        try {
          const response = await fetch(`https://pokiesnearme.co.nz/venues/${city}/${city}`);
          if (!response.ok) continue;
          
          const html = await response.text();
          const $ = cheerio.load(html);
          
          // Extract venue links and scrape individual venue pages
          const venueLinks = $('a[href*="/venue/"]').map((i, el) => $(el).attr('href')).get();
          
          for (const link of venueLinks.slice(0, 10)) { // Limit to avoid overwhelming
            try {
              const venueUrl = `https://pokiesnearme.co.nz${link}`;
              const venueResponse = await fetch(venueUrl);
              if (!venueResponse.ok) continue;
              
              const venueHtml = await venueResponse.text();
              const venue$ = cheerio.load(venueHtml);
              
              const name = venue$('h2').first().text().trim();
              const address = venue$('h2').eq(1).text().trim();
              const machineText = venue$('p:contains("machines")').text();
              const machineCount = parseInt(machineText.match(/(\d+)\s*machines?/i)?.[1] || "0");
              const ratingText = venue$('p:contains("rating")').text();
              const rating = parseFloat(ratingText.match(/(\d+\.?\d*)\s*out of/i)?.[1] || "0");
              const reviewCount = parseInt(ratingText.match(/out of (\d+)/i)?.[1] || "0");
              
              // Extract coordinates from map if available
              const mapScript = venue$('script:contains("setView")').text();
              const coordMatch = mapScript.match(/setView\(\[([^\]]+)\]/);
              let latitude = "0", longitude = "0";
              
              if (coordMatch) {
                const coords = coordMatch[1].split(',');
                latitude = coords[0]?.trim() || "0";
                longitude = coords[1]?.trim() || "0";
              }
              
              if (name && address) {
                const venue = {
                  name,
                  address,
                  latitude,
                  longitude,
                  machineCount,
                  rating: rating.toString(),
                  reviewCount,
                  openingHours: null,
                  phone: null,
                  website: null,
                  suburb: city,
                  city: city.charAt(0).toUpperCase() + city.slice(1)
                };
                
                const existingVenue = await storage.getVenue(venue.name.toLowerCase().replace(/[^a-z0-9]/g, '-'));
                if (!existingVenue) {
                  await storage.createVenue(venue);
                  scrapedVenues.push(venue);
                }
              }
            } catch (error) {
              console.error(`Error scraping venue ${link}:`, error);
            }
          }
        } catch (error) {
          console.error(`Error scraping ${city}:`, error);
        }
      }
      
      res.json({ message: `Scraped ${scrapedVenues.length} venues`, venues: scrapedVenues });
    } catch (error) {
      console.error('Scraping error:', error);
      res.status(500).json({ message: "Failed to scrape venues", error: error.message });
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
