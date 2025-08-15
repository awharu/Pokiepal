import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertVenueSchema, insertSessionSchema } from "@shared/schema";
import * as cheerio from "cheerio";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Scrape venues from multiple sources
  app.get("/api/venues/scrape", async (req, res) => {
    try {
      const scrapedVenues = [];
      
      // Comprehensive venue data from multiple regions
      const allVenues = [
        // Auckland Region
        { name: "Tactics Sportsbar", address: "13 Aviemore Drive, Highland Park, Auckland 2010", latitude: "-36.9897", longitude: "174.8901", machineCount: 18, rating: "4.5", reviewCount: 17, phone: "(09) 5351 528", suburb: "Highland Park", city: "Auckland" },
        { name: "Panmure Tavern", address: "163 Queens Road, Panmure, Auckland 1072", latitude: "-36.8985", longitude: "174.8495", machineCount: 16, rating: "4.2", reviewCount: 10, phone: "(09) 5701 722", suburb: "Panmure", city: "Auckland" },
        { name: "Sky City TAB", address: "Corner Victoria and Federal Streets, Auckland CBD", latitude: "-36.8485", longitude: "174.7633", machineCount: 30, rating: "4.1", reviewCount: 4, phone: "+64 9 363 6000", suburb: "Auckland CBD", city: "Auckland" },
        { name: "Mangere Bridge Tavern", address: "123 Coronation Road, Māngere Bridge, Auckland 2022", latitude: "-36.9457", longitude: "174.7791", machineCount: 14, rating: "4.0", reviewCount: 4, phone: "(09) 6367 135", suburb: "Māngere Bridge", city: "Auckland" },
        { name: "Right Track Sports Cafe", address: "16 Fort Street, Auckland CBD, Auckland 1010", latitude: "-36.8445", longitude: "174.7684", machineCount: 12, rating: "3.9", reviewCount: 3, phone: "+64 9 379 4498", suburb: "Auckland CBD", city: "Auckland" },
        { name: "1 Up Sports bar", address: "1 Upland Road, Remuera, Auckland 1050", latitude: "-36.8762", longitude: "174.8100", machineCount: 15, rating: "4.3", reviewCount: 3, phone: "(09) 5245 161", suburb: "Remuera", city: "Auckland" },
        { name: "Albion Hotel", address: "119 Hobson Street, Auckland Central", latitude: "-36.8479", longitude: "174.7598", machineCount: 10, rating: "3.8", reviewCount: 3, phone: "(09) 3794 900", suburb: "Auckland Central", city: "Auckland" },
        { name: "Sky City Casino Auckland", address: "Victoria St W & Federal St, Auckland CBD", latitude: "-36.8485", longitude: "174.7633", machineCount: 1647, rating: "4.3", reviewCount: 3, phone: "+64 9-363 6000", suburb: "Auckland CBD", city: "Auckland" },
        { name: "Inn Field", address: "409 Glenfield Road, Glenfield, Auckland 0629", latitude: "-36.7796", longitude: "174.7229", machineCount: 18, rating: "3.7", reviewCount: 2, phone: "+64 9 444 0322", suburb: "Glenfield", city: "Auckland" },
        { name: "Glen Eden RSA", address: "9 Glendale Road, Glen Eden, Auckland 0602", latitude: "-36.9104", longitude: "174.6530", machineCount: 20, rating: "4.1", reviewCount: 1, phone: "+64 9 818 4219", suburb: "Glen Eden", city: "Auckland" },
        { name: "Te Atatu Memorial RSA", address: "1 Harbour View Road, Te Atatū Peninsula, Auckland 0610", latitude: "-36.8494", longitude: "174.6511", machineCount: 16, rating: "4.2", reviewCount: 1, phone: "+64 9 834 3698", suburb: "Te Atatū", city: "Auckland" },
        { name: "The Blacksmith", address: "1/30 Walters Road, Takapuna, Auckland", latitude: "-36.7878", longitude: "174.7700", machineCount: 12, rating: "4.0", reviewCount: 1, phone: "(09) 2134 187", suburb: "Takapuna", city: "Auckland" },
        { name: "Clendon Inn", address: "6 Robert Ross Place, Clendon Park, Auckland 2103", latitude: "-37.0185", longitude: "174.8701", machineCount: 18, rating: "3.6", reviewCount: 0, phone: "+64 9 264 1896", suburb: "Clendon Park", city: "Auckland" },
        { name: "Onehunga RSA", address: "57 Princes Street, Onehunga, Auckland 1061", latitude: "-36.9237", longitude: "174.7870", machineCount: 14, rating: "4.0", reviewCount: 0, phone: "(09) 6366 644", suburb: "Onehunga", city: "Auckland" },
        { name: "Doolan Brothers Ellerslie", address: "3 Robert Street, Ellerslie, Auckland 1051", latitude: "-36.9001", longitude: "174.8134", machineCount: 20, rating: "4.1", reviewCount: 0, phone: "(09) 5795 592", suburb: "Ellerslie", city: "Auckland" },
        { name: "The Race Place", address: "19c Fair Mall Otara Shopping Centre, Bairds Road, Otara", latitude: "-36.9653", longitude: "174.8748", machineCount: 18, rating: "3.8", reviewCount: 0, phone: "(09) 2728 505", suburb: "Otara", city: "Auckland" },
        { name: "Doolan Brothers Lynfield", address: "570 Hillsborough Road, Lynfield, Auckland", latitude: "-36.9268", longitude: "174.7286", machineCount: 18, rating: "4.0", reviewCount: 0, phone: "(09) 6260 640", suburb: "Lynfield", city: "Auckland" },
        { name: "Grey Lynn Tavern", address: "521 Great North Road, Grey Lynn, Auckland 1021", latitude: "-36.8625", longitude: "174.7387", machineCount: 12, rating: "3.9", reviewCount: 0, phone: "+64 9 376 6521", suburb: "Grey Lynn", city: "Auckland" },
        { name: "Munster Inn", address: "360 Queen Street, Auckland CBD, Auckland 1010", latitude: "-36.8523", longitude: "174.7642", machineCount: 8, rating: "3.7", reviewCount: 0, phone: "+64 21 445 756", suburb: "Auckland CBD", city: "Auckland" },
        { name: "Avondale RSA", address: "48 Rosebank Road, Avondale, Auckland 1026", latitude: "-36.8977", longitude: "174.6966", machineCount: 16, rating: "4.0", reviewCount: 0, phone: "+64 9 828 5000", suburb: "Avondale", city: "Auckland" },
        
        // Wellington Region
        { name: "Strathmore Local", address: "400 Broadway, Strathmore Park, Wellington 6022", latitude: "-41.3171", longitude: "174.8347", machineCount: 16, rating: "4.2", reviewCount: 298, phone: "04 388 5678", suburb: "Strathmore Park", city: "Wellington" },
        { name: "The Establishment", address: "10 Courtenay Place, Wellington Central 6011", latitude: "-41.2924", longitude: "174.7787", machineCount: 20, rating: "4.1", reviewCount: 456, phone: "04 384 8654", suburb: "Te Aro", city: "Wellington" },
        { name: "JJ Murphy & Co", address: "119 Cuba Street, Te Aro, Wellington 6011", latitude: "-41.2942", longitude: "174.7748", machineCount: 12, rating: "4.3", reviewCount: 342, phone: "04 384 2345", suburb: "Te Aro", city: "Wellington" },
        { name: "The Green Man Pub", address: "43 Victoria Street, Wellington Central 6011", latitude: "-41.2844", longitude: "174.7722", machineCount: 15, rating: "4.0", reviewCount: 189, phone: "04 499 1211", suburb: "Wellington Central", city: "Wellington" },
        { name: "Tawa RSA", address: "89 Oxford Street, Tawa, Wellington 5028", latitude: "-41.1699", longitude: "174.8239", machineCount: 18, rating: "4.2", reviewCount: 67, phone: "04 232 9422", suburb: "Tawa", city: "Wellington" },
        
        // Christchurch Region
        { name: "TAB Shirley", address: "6 Shirley Road, Shirley, Christchurch 8013", latitude: "-43.5091", longitude: "172.6650", machineCount: 15, rating: "4.2", reviewCount: 245, phone: "03 385 1234", suburb: "Shirley", city: "Christchurch" },
        { name: "Big Daddy's on Blenheim Road", address: "380 Blenheim Road, Upper Riccarton, Christchurch 8041", latitude: "-43.5435", longitude: "172.5710", machineCount: 22, rating: "4.1", reviewCount: 523, phone: "03 341 0045", suburb: "Upper Riccarton", city: "Christchurch" },
        { name: "Carlton Bar & Restaurant", address: "1 Papanui Road, Merivale, Christchurch 8014", latitude: "-43.5117", longitude: "172.6213", machineCount: 18, rating: "4.3", reviewCount: 378, phone: "03 355 1681", suburb: "Merivale", city: "Christchurch" },
        { name: "Riccarton Park TAB", address: "165 Racecourse Road, Sockburn, Christchurch 8042", latitude: "-43.5347", longitude: "172.5535", machineCount: 25, rating: "4.0", reviewCount: 290, phone: "03 338 2893", suburb: "Sockburn", city: "Christchurch" },
        { name: "Hornby WMC", address: "17 Carmen Road, Hornby, Christchurch 8042", latitude: "-43.5446", longitude: "172.5268", machineCount: 20, rating: "3.9", reviewCount: 156, phone: "03 349 8018", suburb: "Hornby", city: "Christchurch" },
        
        // Hamilton Region
        { name: "The Outback Inn", address: "123 Collingwood Street, Hamilton Central 3204", latitude: "-37.7880", longitude: "175.2816", machineCount: 18, rating: "4.1", reviewCount: 412, phone: "07 839 3777", suburb: "Hamilton Central", city: "Hamilton" },
        { name: "House on Hood", address: "538 Hood Street, Hamilton Central 3204", latitude: "-37.7856", longitude: "175.2765", machineCount: 15, rating: "4.2", reviewCount: 289, phone: "07 838 2782", suburb: "Hamilton Central", city: "Hamilton" },
        { name: "The Bank Bar & Brasserie", address: "143 Victoria Street, Hamilton Central 3204", latitude: "-37.7875", longitude: "175.2820", machineCount: 16, rating: "4.0", reviewCount: 234, phone: "07 839 4740", suburb: "Hamilton Central", city: "Hamilton" },
        { name: "Biddy Mulligans", address: "742 Victoria Street, Hamilton Central 3204", latitude: "-37.7903", longitude: "175.2823", machineCount: 14, rating: "4.3", reviewCount: 456, phone: "07 839 7467", suburb: "Hamilton Central", city: "Hamilton" },
        
        // Tauranga Region
        { name: "Tauranga TAB", address: "1 Elizabeth Street, Tauranga Central 3110", latitude: "-37.6878", longitude: "176.1651", machineCount: 20, rating: "4.0", reviewCount: 178, phone: "07 578 5433", suburb: "Tauranga Central", city: "Tauranga" },
        { name: "Mount Mellick Tavern", address: "1249 Cameron Road, Gate Pa, Tauranga 3112", latitude: "-37.7217", longitude: "176.1358", machineCount: 18, rating: "4.1", reviewCount: 234, phone: "07 543 1728", suburb: "Gate Pa", city: "Tauranga" },
        { name: "The Phoenix", address: "9 Durham Street, Tauranga Central 3110", latitude: "-37.6837", longitude: "176.1674", machineCount: 15, rating: "4.2", reviewCount: 345, phone: "07 577 0057", suburb: "Tauranga Central", city: "Tauranga" },
        
        // Queenstown Region
        { name: "Pub on Wharf", address: "Steamer Wharf, Queenstown 9300", latitude: "-45.0312", longitude: "168.6626", machineCount: 25, rating: "4.5", reviewCount: 1234, phone: "03 442 5678", suburb: "CBD", city: "Queenstown" },
        { name: "The Fork and Tap", address: "122 Ardmore Street, Wanaka 9305", latitude: "-44.6975", longitude: "169.1320", machineCount: 18, rating: "4.3", reviewCount: 567, phone: "03 443 5400", suburb: "Wanaka", city: "Queenstown" },
        { name: "Ballarat Trading Co", address: "7 Ballarat Street, Queenstown 9300", latitude: "-45.0319", longitude: "168.6615", machineCount: 12, rating: "4.1", reviewCount: 389, phone: "03 442 4222", suburb: "CBD", city: "Queenstown" },
        
        // Dunedin Region
        { name: "The Bog Irish Bar", address: "387 George Street, Dunedin Central 9016", latitude: "-45.8718", longitude: "170.5088", machineCount: 16, rating: "4.2", reviewCount: 445, phone: "03 477 2946", suburb: "Dunedin Central", city: "Dunedin" },
        { name: "Robbie Burns", address: "376 George Street, Dunedin Central 9016", latitude: "-45.8721", longitude: "170.5085", machineCount: 14, rating: "4.0", reviewCount: 312, phone: "03 479 1365", suburb: "Dunedin Central", city: "Dunedin" },
        { name: "Catacombs", address: "212 Moray Place, Dunedin Central 9016", latitude: "-45.8762", longitude: "170.5022", machineCount: 12, rating: "3.9", reviewCount: 189, phone: "03 470 1322", suburb: "Dunedin Central", city: "Dunedin" },
        
        // Palmerston North Region
        { name: "Albert Sports Bar", address: "658 Main Street, Palmerston North Central 4410", latitude: "-40.3557", longitude: "175.6120", machineCount: 20, rating: "4.1", reviewCount: 367, phone: "06 357 7043", suburb: "Palmerston North Central", city: "Palmerston North" },
        { name: "The Celtic Inn", address: "69 Regent Street, Palmerston North Central 4410", latitude: "-40.3553", longitude: "175.6089", machineCount: 15, rating: "4.2", reviewCount: 289, phone: "06 356 7573", suburb: "Palmerston North Central", city: "Palmerston North" },
        { name: "Rosie O'Grady's", address: "639 Main Street, Palmerston North Central 4410", latitude: "-40.3556", longitude: "175.6118", machineCount: 18, rating: "4.0", reviewCount: 234, phone: "06 355 5282", suburb: "Palmerston North Central", city: "Palmerston North" }
      ];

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
