import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertScreeningSchema, insertCountrySchema, insertVerifierSchema, insertUserSchema, vendorScreeningSchema } from "@shared/schema";
import { z } from "zod";

// API Key authentication middleware for vendor endpoints
async function validateVendorApiKey(req: Request, res: Response, next: NextFunction) {
  const apiKey = req.headers['x-api-key'] as string;
  
  if (!apiKey) {
    return res.status(401).json({ error: "Missing X-API-Key header" });
  }
  
  const validKey = await storage.validateApiKey(apiKey);
  if (!validKey) {
    return res.status(401).json({ error: "Invalid or inactive API key" });
  }
  
  (req as any).vendorName = validKey.vendor_name;
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ===== Auth Routes =====
  
  app.post("/api/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      console.log("Login attempt:", { username, passwordLength: password?.length });
      
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password required" });
      }
      
      const user = await storage.getUserByUsername(username.trim());
      console.log("User found:", user ? { id: user.id, username: user.username } : "NOT FOUND");
      
      if (!user) {
        return res.status(401).json({ error: "Invalid username or password" });
      }
      
      // Direct password comparison (plain text for now)
      const passwordMatch = user.password === password.trim();
      console.log("Password match:", passwordMatch);
      
      if (!passwordMatch) {
        return res.status(401).json({ error: "Invalid username or password" });
      }
      
      res.json({ id: user.id, username: user.username });
    } catch (error) {
      console.error("Error during login:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });
  
  // ===== User Routes =====
  
  app.get("/api/users", async (req, res) => {
    try {
      const allUsers = await storage.getAllUsers();
      res.json(allUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(validatedData);
      res.status(201).json(user);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        console.error("Error creating user:", error);
        res.status(500).json({ error: "Failed to create user" });
      }
    }
  });

  app.patch("/api/users/:id/password", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { password } = req.body;
      
      if (!password) {
        return res.status(400).json({ error: "Password is required" });
      }
      
      const user = await storage.updateUserPassword(id, password);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error updating password:", error);
      res.status(500).json({ error: "Failed to update password" });
    }
  });

  app.patch("/api/screenings/:id/verification", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { verification_status } = req.body;
      
      const screening = await storage.updateVerificationStatus(id, verification_status || null);
      if (!screening) {
        return res.status(404).json({ error: "Screening not found" });
      }
      res.json(screening);
    } catch (error) {
      console.error("Error updating verification status:", error);
      res.status(500).json({ error: "Failed to update verification status" });
    }
  });

  app.delete("/api/users/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteUser(id);
      if (!success) {
        return res.status(404).json({ error: "User not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ error: "Failed to delete user" });
    }
  });
  
  // ===== Screening Routes =====
  
  app.get("/api/screenings", async (req, res) => {
    try {
      const screenings = await storage.getAllScreenings();
      res.json(screenings);
    } catch (error) {
      console.error("Error fetching screenings:", error);
      res.status(500).json({ error: "Failed to fetch screenings" });
    }
  });

  app.post("/api/screenings", async (req, res) => {
    try {
      const validatedData = insertScreeningSchema.parse(req.body);
      const screening = await storage.createScreening(validatedData);
      res.status(201).json(screening);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        console.error("Error creating screening:", error);
        res.status(500).json({ error: "Failed to create screening" });
      }
    }
  });

  app.patch("/api/screenings/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const screening = await storage.updateScreening(id, req.body);
      if (!screening) {
        return res.status(404).json({ error: "Screening not found" });
      }
      res.json(screening);
    } catch (error) {
      console.error("Error updating screening:", error);
      res.status(500).json({ error: "Failed to update screening" });
    }
  });

  app.delete("/api/screenings/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteScreening(id);
      if (!success) {
        return res.status(404).json({ error: "Screening not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting screening:", error);
      res.status(500).json({ error: "Failed to delete screening" });
    }
  });

  app.post("/api/screenings/bulk", async (req, res) => {
    try {
      const screeningList = z.array(insertScreeningSchema).parse(req.body);
      const screenings = await storage.bulkCreateScreenings(screeningList);
      res.status(201).json(screenings);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        console.error("Error bulk creating screenings:", error);
        res.status(500).json({ error: "Failed to bulk create screenings" });
      }
    }
  });

  app.post("/api/screenings/bulk-update", async (req, res) => {
    try {
      const updates = req.body; // Array of {screening_id, date_closed, additional_fees}
      const results = [];
      
      for (const update of updates) {
        const existing = await storage.getScreeningByScreeningId(update.screening_id);
        if (existing) {
          const newAdditionalFees = parseFloat(update.additional_fees || "0");
          const existingAdditionalFees = parseFloat(existing.additional_fees || "0");
          const totalAdditionalFees = (existingAdditionalFees + newAdditionalFees).toFixed(2);
          
          const updated = await storage.updateScreening(existing.id, {
            status: "Closed",
            date_closed: update.date_closed,
            additional_fees: totalAdditionalFees
          });
          results.push(updated);
        }
      }
      
      res.json(results);
    } catch (error) {
      console.error("Error bulk updating screenings:", error);
      res.status(500).json({ error: "Failed to bulk update screenings" });
    }
  });

  // ===== Country Routes =====
  
  app.get("/api/countries", async (req, res) => {
    try {
      const countriesList = await storage.getAllCountries();
      res.json(countriesList);
    } catch (error) {
      console.error("Error fetching countries:", error);
      res.status(500).json({ error: "Failed to fetch countries" });
    }
  });

  app.post("/api/countries", async (req, res) => {
    try {
      const validatedData = insertCountrySchema.parse(req.body);
      const country = await storage.createCountry(validatedData);
      res.status(201).json(country);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        console.error("Error creating country:", error);
        res.status(500).json({ error: "Failed to create country" });
      }
    }
  });

  app.patch("/api/countries/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const country = await storage.updateCountry(id, req.body);
      if (!country) {
        return res.status(404).json({ error: "Country not found" });
      }
      res.json(country);
    } catch (error) {
      console.error("Error updating country:", error);
      res.status(500).json({ error: "Failed to update country" });
    }
  });

  app.delete("/api/countries/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteCountry(id);
      if (!success) {
        return res.status(404).json({ error: "Country not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting country:", error);
      res.status(500).json({ error: "Failed to delete country" });
    }
  });

  // ===== Verifier Routes =====
  
  app.get("/api/verifiers", async (req, res) => {
    try {
      const verifiersList = await storage.getAllVerifiers();
      res.json(verifiersList);
    } catch (error) {
      console.error("Error fetching verifiers:", error);
      res.status(500).json({ error: "Failed to fetch verifiers" });
    }
  });

  app.post("/api/verifiers", async (req, res) => {
    try {
      const validatedData = insertVerifierSchema.parse(req.body);
      const verifier = await storage.createVerifier(validatedData);
      res.status(201).json(verifier);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        console.error("Error creating verifier:", error);
        res.status(500).json({ error: "Failed to create verifier" });
      }
    }
  });

  app.patch("/api/verifiers/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const verifier = await storage.updateVerifier(id, req.body);
      if (!verifier) {
        return res.status(404).json({ error: "Verifier not found" });
      }
      res.json(verifier);
    } catch (error) {
      console.error("Error updating verifier:", error);
      res.status(500).json({ error: "Failed to update verifier" });
    }
  });

  app.delete("/api/verifiers/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteVerifier(id);
      if (!success) {
        return res.status(404).json({ error: "Verifier not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting verifier:", error);
      res.status(500).json({ error: "Failed to delete verifier" });
    }
  });

  // ===== API Key Management Routes (Admin) =====
  
  app.get("/api/api-keys", async (req, res) => {
    try {
      const keys = await storage.getAllApiKeys();
      res.json(keys.map(k => ({
        id: k.id,
        vendor_name: k.vendor_name,
        api_key: k.api_key.substring(0, 8) + "..." + k.api_key.substring(k.api_key.length - 4),
        is_active: k.is_active === 1,
        created_at: k.created_at
      })));
    } catch (error) {
      console.error("Error fetching API keys:", error);
      res.status(500).json({ error: "Failed to fetch API keys" });
    }
  });

  app.post("/api/api-keys", async (req, res) => {
    try {
      const { vendor_name } = req.body;
      if (!vendor_name) {
        return res.status(400).json({ error: "vendor_name is required" });
      }
      const apiKey = await storage.createApiKey(vendor_name);
      res.status(201).json({
        id: apiKey.id,
        vendor_name: apiKey.vendor_name,
        api_key: apiKey.api_key,
        is_active: apiKey.is_active === 1,
        created_at: apiKey.created_at
      });
    } catch (error) {
      console.error("Error creating API key:", error);
      res.status(500).json({ error: "Failed to create API key" });
    }
  });

  app.delete("/api/api-keys/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deactivateApiKey(id);
      if (!success) {
        return res.status(404).json({ error: "API key not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deactivating API key:", error);
      res.status(500).json({ error: "Failed to deactivate API key" });
    }
  });

  // ===== Vendor API Routes (API Key Protected) =====
  
  app.post("/api/vendor/screenings", validateVendorApiKey, async (req, res) => {
    try {
      const validatedData = vendorScreeningSchema.parse(req.body);
      const screeningData = {
        ...validatedData,
        initial_price: "0",
        additional_fees: "0",
      };
      const screening = await storage.createScreening(screeningData);
      console.log(`Vendor ${(req as any).vendorName} created screening ${screening.screening_id}`);
      res.status(201).json(screening);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        console.error("Error creating vendor screening:", error);
        res.status(500).json({ error: "Failed to create screening" });
      }
    }
  });

  app.post("/api/vendor/screenings/bulk", validateVendorApiKey, async (req, res) => {
    try {
      const screeningList = z.array(vendorScreeningSchema).parse(req.body);
      const screeningsWithDefaults = screeningList.map(s => ({
        ...s,
        initial_price: "0",
        additional_fees: "0",
      }));
      const screenings = await storage.bulkCreateScreenings(screeningsWithDefaults);
      console.log(`Vendor ${(req as any).vendorName} bulk created ${screenings.length} screenings`);
      res.status(201).json({
        created: screenings.length,
        screenings
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        console.error("Error bulk creating vendor screenings:", error);
        res.status(500).json({ error: "Failed to bulk create screenings" });
      }
    }
  });

  return httpServer;
}
