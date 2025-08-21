import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import { storage } from "./storage";
import { 
  insertConsultationSchema, 
  insertEssaySchema, 
  insertContactMessageSchema,
  insertPaymentSchema 
} from "@shared/schema";
import { z } from "zod";

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req: any, file: any, cb: any) => {
    const allowedTypes = ['.doc', '.docx', '.pdf', '.txt'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only DOC, DOCX, PDF, and TXT files are allowed.'));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Consultation booking
  app.post("/api/consultations", async (req, res) => {
    try {
      const validatedData = insertConsultationSchema.parse(req.body);
      const consultation = await storage.createConsultation(validatedData);
      res.json(consultation);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.errors });
      } else {
        res.status(500).json({ message: "Error creating consultation: " + error.message });
      }
    }
  });

  // Get all consultations
  app.get("/api/consultations", async (req, res) => {
    try {
      const consultations = await storage.getConsultations();
      res.json(consultations);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching consultations: " + error.message });
    }
  });

  // Essay upload
  app.post("/api/essays", upload.single('essayFile'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const essayData = {
        studentName: req.body.studentName,
        essayType: req.body.essayType,
        prompt: req.body.prompt,
        wordLimit: req.body.wordLimit ? parseInt(req.body.wordLimit) : null,
        dueDate: req.body.dueDate || null,
        additionalNotes: req.body.additionalNotes || null,
        fileName: req.file.originalname,
        fileSize: req.file.size,
      };

      const validatedData = insertEssaySchema.parse(essayData);
      const essay = await storage.createEssay(validatedData);
      res.json(essay);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.errors });
      } else {
        res.status(500).json({ message: "Error uploading essay: " + error.message });
      }
    }
  });

  // Get essays by student
  app.get("/api/essays/:studentName", async (req, res) => {
    try {
      const { studentName } = req.params;
      const essays = await storage.getEssaysByStudent(studentName);
      res.json(essays);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching essays: " + error.message });
    }
  });

  // Get all essays
  app.get("/api/essays", async (req, res) => {
    try {
      const essays = await storage.getEssays();
      res.json(essays);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching essays: " + error.message });
    }
  });

  // Contact form submission
  app.post("/api/contact", async (req, res) => {
    try {
      const validatedData = insertContactMessageSchema.parse(req.body);
      const message = await storage.createContactMessage(validatedData);
      res.json(message);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.errors });
      } else {
        res.status(500).json({ message: "Error sending message: " + error.message });
      }
    }
  });

  // Simple payment placeholder (to be replaced with Stripe later)
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { email } = req.body;
      const amount = 40000; // $400.00 in cents

      // Create payment record
      const paymentData = {
        email,
        amount,
        status: "pending",
      };
      
      const payment = await storage.createPayment(paymentData);

      // Return placeholder for now
      res.json({ 
        clientSecret: "placeholder_client_secret",
        paymentId: payment.id 
      });
    } catch (error: any) {
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
