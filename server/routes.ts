import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import { storage } from "./storage";
import { emailService } from "./emailService";
import { 
  insertConsultationSchema, 
  insertEssaySchema, 
  insertContactMessageSchema,
  insertPaymentSchema,
  insertAvailableSlotSchema,
  insertNotificationSchema 
} from "@shared/schema";
import { z } from "zod";
import session from "express-session";
import bcrypt from "bcrypt";
import crypto from "crypto";

declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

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
  // Session middleware for authentication
  app.use(session({
    secret: process.env.SESSION_SECRET || 'college-essay-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, // Set to true in production with HTTPS
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  }));

  // Authentication middleware
  const requireAuth = async (req: any, res: any, next: any) => {
    if (req.session?.userId) {
      const user = await storage.getUser(req.session.userId);
      if (user && user.role === 'admin') {
        req.user = user;
        next();
      } else if (user && !user.isEmailVerified) {
        res.status(403).json({ message: "Please verify your email address. Check your inbox for the verification link." });
      } else if (user && user.isEmailVerified && !user.isApproved) {
        res.status(403).json({ message: "Account pending approval. Please contact Elizabeth May for access." });
      } else if (user && user.isEmailVerified && user.isApproved) {
        req.user = user;
        next();
      } else {
        res.status(401).json({ message: "Authentication required" });
      }
    } else {
      res.status(401).json({ message: "Authentication required" });
    }
  };

  const requireAdmin = async (req: any, res: any, next: any) => {
    if (!req.session?.userId) {
      return res.status(401).json({ message: "Authentication required" });
    }
    
    const user = await storage.getUser(req.session.userId);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    
    req.user = user;
    next();
  };
  
  // Consultation booking
  app.post("/api/consultations", async (req, res) => {
    try {
      const validatedData = insertConsultationSchema.parse(req.body);
      const consultation = await storage.createConsultation(validatedData);

      // Create in-app notification for Elizabeth
      const notificationData = {
        type: 'consultation_scheduled',
        title: 'New Consultation Scheduled',
        message: `${validatedData.studentName} has scheduled a consultation for ${new Date(validatedData.scheduledDate + 'T00:00:00').toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })} at ${new Date(`2024-01-01T${validatedData.scheduledTime}`).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        })}`,
        relatedId: consultation.id,
      };

      await storage.createNotification(notificationData);

      // Send email notification (if configured)
      try {
        await emailService.sendConsultationNotification({
          studentName: validatedData.studentName,
          parentName: validatedData.parentName,
          email: validatedData.email,
          phone: validatedData.phone,
          sessionType: validatedData.sessionType,
          scheduledDate: validatedData.scheduledDate,
          scheduledTime: validatedData.scheduledTime,
        });
      } catch (emailError) {
        console.log('Email notification failed, but consultation was created successfully');
      }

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

  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { username, password, email, firstName, lastName } = req.body;

      // Validate email for students
      const isAdmin = username === 'elizabeth' || username === 'elizabeth2' || username === 'admin';
      if (!isAdmin && !email) {
        return res.status(400).json({ message: "Email address is required for student registration" });
      }

      // Check if user already exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const userData = {
        username,
        password: hashedPassword,
        email: email || null,
        firstName: firstName || null,
        lastName: lastName || null,
        role: isAdmin ? 'admin' : 'student',
      };

      const user = await storage.createUser(userData);
      
      // Admin accounts are auto-approved and verified
      if (isAdmin) {
        await storage.updateUserRole(user.id, 'admin');
        user.role = 'admin';
        user.isEmailVerified = true;
        user.isApproved = true;
      } else {
        // Generate email verification token for students
        const verificationToken = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

        await storage.setEmailVerificationToken(user.id, verificationToken, expiresAt);

        // Send verification email - CRITICAL: Must succeed for security
        const emailSent = await emailService.sendEmailVerification({
          email: user.email!,
          firstName: user.firstName || undefined,
          lastName: user.lastName || undefined,
          username: user.username,
          verificationToken: verificationToken,
        });
        
        if (!emailSent) {
          // If email service is not configured, prevent login but allow account creation
          console.log('Email verification could not be sent. User account created but email verification required.');
        }
      }
      
      // Only log in admin accounts automatically - students must verify email first
      if (isAdmin) {
        req.session.userId = user.id;
      }

      // Return appropriate response based on role
      const { password: _, ...userWithoutPassword } = user;
      
      if (isAdmin) {
        res.json({ 
          user: userWithoutPassword,
          message: "Admin account created successfully!"
        });
      } else {
        // For students, don't return user object to prevent auto-login
        res.json({ 
          message: "Registration successful! Please check your email to verify your account before logging in.",
          requiresVerification: true
        });
      }
    } catch (error: any) {
      res.status(500).json({ message: "Error creating user: " + error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Update admin role if needed (fix for existing accounts)
      if (user.username === 'elizabeth' || user.username === 'elizabeth2' || user.username === 'admin') {
        await storage.updateUserRole(user.id, 'admin');
        user.role = 'admin';
        user.isEmailVerified = true;
        user.isApproved = true;
      }
      
      // Security check: Enforce email verification and approval for students
      if (user.role === 'student') {
        if (!user.isEmailVerified) {
          return res.status(403).json({ 
            message: "Please verify your email address. Check your inbox for the verification link.",
            requiresEmailVerification: true
          });
        }
        if (!user.isApproved) {
          return res.status(403).json({ 
            message: "Account pending approval. Please contact Elizabeth May for access.",
            requiresApproval: true
          });
        }
      }
      
      req.session.userId = user.id;

      // Return user without password
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      res.status(500).json({ message: "Error logging in: " + error.message });
    }
  });

  app.post("/api/auth/logout", (req: any, res) => {
    req.session.destroy((err: any) => {
      if (err) {
        return res.status(500).json({ message: "Error logging out" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", async (req: any, res) => {
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Return user without password
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching user: " + error.message });
    }
  });

  // Student essay upload (authenticated)
  app.post("/api/student/essays", upload.single('essayFile'), requireAuth, async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const user = req.user;

      const essayData = {
        userId: user.id,
        studentName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username,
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

      // Create initial progress step
      const progressStep = await storage.createProgressStep({
        essayId: essay.id,
        step: 'initial_submission',
        description: 'Essay submitted for review',
        isActive: true,
      });

      res.json({ essay, initialProgress: progressStep });
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.errors });
      } else {
        res.status(500).json({ message: "Error creating essay: " + error.message });
      }
    }
  });

  // Get student's essays
  app.get("/api/student/essays", requireAuth, async (req: any, res) => {
    try {
      const essays = await storage.getEssaysByUserId(req.user.id);
      res.json(essays);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching essays: " + error.message });
    }
  });

  // Get progress for an essay
  app.get("/api/student/essays/:essayId/progress", requireAuth, async (req: any, res) => {
    try {
      const { essayId } = req.params;
      
      // Verify the essay belongs to the user
      const essay = await storage.getEssayById(essayId);
      if (!essay || essay.userId !== req.user.id) {
        return res.status(404).json({ message: "Essay not found" });
      }

      const progress = await storage.getProgressStepsByEssayId(essayId);
      res.json(progress);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching progress: " + error.message });
    }
  });

  // Admin routes
  app.get("/api/admin/essays", requireAdmin, async (req: any, res) => {
    try {
      const essays = await storage.getEssays();
      res.json(essays);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching essays: " + error.message });
    }
  });

  app.get("/api/admin/students", requireAdmin, async (req: any, res) => {
    try {
      const users = await storage.getAllUsers();
      const students = users.filter(user => user.role === 'student').map(user => {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
      });
      res.json(students);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching students: " + error.message });
    }
  });

  app.put("/api/admin/essays/:essayId", requireAdmin, async (req: any, res) => {
    try {
      const { essayId } = req.params;
      const { status, feedbackNotes } = req.body;

      let essay = await storage.getEssayById(essayId);
      if (!essay) {
        return res.status(404).json({ message: "Essay not found" });
      }

      // Update status if provided
      if (status && status !== essay.status) {
        essay = await storage.updateEssayStatus(essayId, status);
        
        // Create progress step for status change
        await storage.createProgressStep({
          essayId: essayId,
          step: `status_${status}`,
          description: `Essay status updated to: ${status.replace('-', ' ')}`,
          isActive: true,
        });
      }

      // Update feedback if provided
      if (feedbackNotes !== undefined) {
        essay = await storage.updateEssayFeedback(essayId, feedbackNotes);
        
        if (feedbackNotes.trim()) {
          // Create progress step for feedback
          await storage.createProgressStep({
            essayId: essayId,
            step: 'feedback_provided',
            description: 'Feedback provided by Elizabeth',
            isActive: true,
          });
        }
      }

      res.json({ essay });
    } catch (error: any) {
      res.status(500).json({ message: "Error updating essay: " + error.message });
    }
  });

  // Available slots management routes
  app.get("/api/admin/available-slots", requireAdmin, async (req: any, res) => {
    try {
      const slots = await storage.getAvailableSlots();
      res.json(slots);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching available slots: " + error.message });
    }
  });

  app.post("/api/admin/available-slots", requireAdmin, async (req: any, res) => {
    try {
      const validatedData = insertAvailableSlotSchema.parse(req.body);
      const slot = await storage.createAvailableSlot(validatedData);
      res.json({ slot });
    } catch (error: any) {
      res.status(400).json({ message: "Error creating available slot: " + error.message });
    }
  });

  app.delete("/api/admin/available-slots/:slotId", requireAdmin, async (req: any, res) => {
    try {
      const { slotId } = req.params;
      const deleted = await storage.deleteAvailableSlot(slotId);
      if (deleted) {
        res.json({ message: "Slot deleted successfully" });
      } else {
        res.status(404).json({ message: "Slot not found" });
      }
    } catch (error: any) {
      res.status(500).json({ message: "Error deleting slot: " + error.message });
    }
  });

  // Public route for fetching available slots for booking
  app.get("/api/available-slots", async (req, res) => {
    try {
      const slots = await storage.getAvailableSlotsForBooking();
      res.json(slots);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching available slots: " + error.message });
    }
  });

  // Admin notification routes
  app.get("/api/admin/notifications", requireAdmin, async (req: any, res) => {
    try {
      const notifications = await storage.getNotifications();
      res.json(notifications);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching notifications: " + error.message });
    }
  });

  app.get("/api/admin/notifications/unread", requireAdmin, async (req: any, res) => {
    try {
      const notifications = await storage.getUnreadNotifications();
      res.json(notifications);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching unread notifications: " + error.message });
    }
  });

  app.put("/api/admin/notifications/:id/read", requireAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const notification = await storage.markNotificationAsRead(id);
      if (notification) {
        res.json(notification);
      } else {
        res.status(404).json({ message: "Notification not found" });
      }
    } catch (error: any) {
      res.status(500).json({ message: "Error marking notification as read: " + error.message });
    }
  });

  app.put("/api/admin/notifications/read-all", requireAdmin, async (req: any, res) => {
    try {
      await storage.markAllNotificationsAsRead();
      res.json({ message: "All notifications marked as read" });
    } catch (error: any) {
      res.status(500).json({ message: "Error marking all notifications as read: " + error.message });
    }
  });

  // Admin user approval routes
  app.get("/api/admin/pending-users", requireAdmin, async (req: any, res) => {
    try {
      const pendingUsers = await storage.getPendingUsers();
      const usersWithoutPasswords = pendingUsers.map(user => {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
      });
      res.json(usersWithoutPasswords);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching pending users: " + error.message });
    }
  });

  app.put("/api/admin/approve-user/:userId", requireAdmin, async (req: any, res) => {
    try {
      const { userId } = req.params;
      const approvedUser = await storage.approveUser(userId, req.user.id);
      
      if (!approvedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      // Create notification for admin
      await storage.createNotification({
        type: 'user_approved',
        title: 'User Account Approved',
        message: `Student account ${approvedUser.username} has been approved and can now access the platform.`,
        relatedId: approvedUser.id,
      });

      const { password, ...userWithoutPassword } = approvedUser;
      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      res.status(500).json({ message: "Error approving user: " + error.message });
    }
  });

  // Email verification routes
  app.get("/api/auth/verify-email", async (req, res) => {
    try {
      const { token } = req.query;
      
      if (!token) {
        return res.status(400).json({ message: "Verification token is required" });
      }

      const user = await storage.verifyEmailToken(token as string);
      
      if (!user) {
        return res.status(400).json({ message: "Invalid or expired verification token" });
      }

      // Create notification for admin about verified user
      await storage.createNotification({
        type: 'user_verified',
        title: 'New User Email Verified',
        message: `${user.username} has verified their email and is ready for account approval.`,
        relatedId: user.id,
      });

      res.json({ 
        message: "Email verified successfully! Your account is now pending approval by Elizabeth May.",
        user: { username: user.username, email: user.email }
      });
    } catch (error: any) {
      res.status(500).json({ message: "Error verifying email: " + error.message });
    }
  });

  app.post("/api/auth/resend-verification", async (req, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: "Email address is required" });
      }

      // Find user by email
      const users = await storage.getAllUsers();
      const user = users.find(u => u.email === email && !u.isEmailVerified);
      
      if (!user) {
        return res.status(404).json({ message: "User not found or email already verified" });
      }

      // Generate new verification token
      const verificationToken = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      await storage.setEmailVerificationToken(user.id, verificationToken, expiresAt);

      // Resend verification email
      try {
        await emailService.sendEmailVerification({
          email: user.email!,
          firstName: user.firstName || undefined,
          lastName: user.lastName || undefined,
          username: user.username,
          verificationToken: verificationToken,
        });
        
        res.json({ message: "Verification email sent! Please check your inbox." });
      } catch (emailError) {
        res.status(500).json({ message: "Failed to send verification email. Please try again later." });
      }
    } catch (error: any) {
      res.status(500).json({ message: "Error resending verification: " + error.message });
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
