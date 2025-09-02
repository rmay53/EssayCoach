import { 
  type User, 
  type InsertUser, 
  type Consultation, 
  type InsertConsultation,
  type Essay,
  type InsertEssay,
  type ContactMessage,
  type InsertContactMessage,
  type Payment,
  type InsertPayment,
  type ProgressStep,
  type InsertProgressStep,
  type AvailableSlot,
  type InsertAvailableSlot,
  type Notification,
  type InsertNotification
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  
  // Consultation methods
  createConsultation(consultation: InsertConsultation): Promise<Consultation>;
  getConsultations(): Promise<Consultation[]>;
  getConsultationById(id: string): Promise<Consultation | undefined>;
  updateConsultationStatus(id: string, status: string): Promise<Consultation | undefined>;
  
  // Essay methods
  createEssay(essay: InsertEssay): Promise<Essay>;
  getEssays(): Promise<Essay[]>;
  getEssayById(id: string): Promise<Essay | undefined>;
  getEssaysByStudent(studentName: string): Promise<Essay[]>;
  getEssaysByUserId(userId: string): Promise<Essay[]>;
  updateEssayStatus(id: string, status: string): Promise<Essay | undefined>;
  updateEssayFeedback(id: string, feedbackNotes: string): Promise<Essay | undefined>;
  
  // Progress tracking methods
  createProgressStep(step: InsertProgressStep): Promise<ProgressStep>;
  getProgressStepsByEssayId(essayId: string): Promise<ProgressStep[]>;
  updateProgressStepStatus(stepId: string, isActive: boolean): Promise<ProgressStep | undefined>;
  
  // Contact message methods
  createContactMessage(message: InsertContactMessage): Promise<ContactMessage>;
  getContactMessages(): Promise<ContactMessage[]>;
  
  // Payment methods
  createPayment(payment: InsertPayment): Promise<Payment>;
  getPayments(): Promise<Payment[]>;
  updatePaymentStatus(id: string, status: string, stripePaymentIntentId?: string): Promise<Payment | undefined>;

  // Available slots methods
  createAvailableSlot(slot: InsertAvailableSlot): Promise<AvailableSlot>;
  getAvailableSlots(): Promise<AvailableSlot[]>;
  getAvailableSlotsForBooking(): Promise<AvailableSlot[]>; // Only unbooked slots
  deleteAvailableSlot(id: string): Promise<boolean>;
  bookSlot(slotId: string, consultationId: string): Promise<AvailableSlot | undefined>;

  // User role management
  updateUserRole(id: string, role: string): Promise<User | undefined>;
  approveUser(userId: string, approvedBy: string): Promise<User | undefined>;
  getPendingUsers(): Promise<User[]>;
  
  // Email verification
  setEmailVerificationToken(userId: string, token: string, expiresAt: Date): Promise<User | undefined>;
  verifyEmailToken(token: string): Promise<User | undefined>;
  getUserByEmailVerificationToken(token: string): Promise<User | undefined>;

  // Notification methods
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotifications(): Promise<Notification[]>;
  getUnreadNotifications(): Promise<Notification[]>;
  markNotificationAsRead(id: string): Promise<Notification | undefined>;
  markAllNotificationsAsRead(): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private consultations: Map<string, Consultation>;
  private essays: Map<string, Essay>;
  private contactMessages: Map<string, ContactMessage>;
  private payments: Map<string, Payment>;
  private progressSteps: Map<string, ProgressStep>;
  private availableSlots: Map<string, AvailableSlot>;
  private notifications: Map<string, Notification>;

  constructor() {
    this.users = new Map();
    this.consultations = new Map();
    this.essays = new Map();
    this.contactMessages = new Map();
    this.progressSteps = new Map();
    this.payments = new Map();
    this.availableSlots = new Map();
    this.notifications = new Map();
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async updateUserRole(id: string, role: string): Promise<User | undefined> {
    const user = this.users.get(id);
    if (user) {
      user.role = role;
      this.users.set(id, user);
      return user;
    }
    return undefined;
  }

  async approveUser(userId: string, approvedBy: string): Promise<User | undefined> {
    const user = this.users.get(userId);
    if (user) {
      user.isApproved = true;
      user.approvedBy = approvedBy;
      user.approvedAt = new Date();
      this.users.set(userId, user);
      return user;
    }
    return undefined;
  }

  async getPendingUsers(): Promise<User[]> {
    return Array.from(this.users.values())
      .filter(user => user.role === 'student' && user.isEmailVerified && !user.isApproved)
      .sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());
  }

  async setEmailVerificationToken(userId: string, token: string, expiresAt: Date): Promise<User | undefined> {
    const user = this.users.get(userId);
    if (user) {
      user.emailVerificationToken = token;
      user.emailVerificationExpires = expiresAt;
      this.users.set(userId, user);
      return user;
    }
    return undefined;
  }

  async verifyEmailToken(token: string): Promise<User | undefined> {
    const user = Array.from(this.users.values()).find(
      u => u.emailVerificationToken === token && u.emailVerificationExpires && u.emailVerificationExpires > new Date()
    );
    
    if (user) {
      user.isEmailVerified = true;
      user.emailVerificationToken = null;
      user.emailVerificationExpires = null;
      this.users.set(user.id, user);
      return user;
    }
    return undefined;
  }

  async getUserByEmailVerificationToken(token: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      u => u.emailVerificationToken === token
    );
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values()).sort(
      (a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const isAdmin = insertUser.role === 'admin';
    const user: User = { 
      ...insertUser, 
      id,
      role: insertUser.role || 'student',
      isEmailVerified: isAdmin ? true : false, // Auto-verify admin accounts
      emailVerificationToken: null,
      emailVerificationExpires: null,
      isApproved: isAdmin ? true : false, // Auto-approve admin accounts
      approvedBy: isAdmin ? id : null,
      approvedAt: isAdmin ? new Date() : null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  // Consultation methods
  async createConsultation(insertConsultation: InsertConsultation): Promise<Consultation> {
    const id = randomUUID();
    const consultation: Consultation = {
      ...insertConsultation,
      id,
      status: "scheduled",
      createdAt: new Date(),
    };
    this.consultations.set(id, consultation);
    return consultation;
  }

  async getConsultations(): Promise<Consultation[]> {
    return Array.from(this.consultations.values()).sort(
      (a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getConsultationById(id: string): Promise<Consultation | undefined> {
    return this.consultations.get(id);
  }

  async updateConsultationStatus(id: string, status: string): Promise<Consultation | undefined> {
    const consultation = this.consultations.get(id);
    if (consultation) {
      consultation.status = status;
      this.consultations.set(id, consultation);
      return consultation;
    }
    return undefined;
  }

  // Essay methods
  async createEssay(insertEssay: InsertEssay): Promise<Essay> {
    const id = randomUUID();
    const essay: Essay = {
      ...insertEssay,
      id,
      status: "submitted",
      uploadDate: new Date(),
      wordLimit: insertEssay.wordLimit || null,
      dueDate: insertEssay.dueDate || null,
      additionalNotes: insertEssay.additionalNotes || null,
      feedbackNotes: null,
      lastUpdated: new Date(),
    };
    this.essays.set(id, essay);
    return essay;
  }

  async getEssays(): Promise<Essay[]> {
    return Array.from(this.essays.values()).sort(
      (a, b) => new Date(b.uploadDate!).getTime() - new Date(a.uploadDate!).getTime()
    );
  }

  async getEssayById(id: string): Promise<Essay | undefined> {
    return this.essays.get(id);
  }

  async getEssaysByStudent(studentName: string): Promise<Essay[]> {
    return Array.from(this.essays.values())
      .filter(essay => essay.studentName.toLowerCase() === studentName.toLowerCase())
      .sort((a, b) => new Date(b.uploadDate!).getTime() - new Date(a.uploadDate!).getTime());
  }

  async getEssaysByUserId(userId: string): Promise<Essay[]> {
    return Array.from(this.essays.values())
      .filter(essay => essay.userId === userId)
      .sort((a, b) => new Date(b.uploadDate!).getTime() - new Date(a.uploadDate!).getTime());
  }

  async updateEssayStatus(id: string, status: string): Promise<Essay | undefined> {
    const essay = this.essays.get(id);
    if (essay) {
      essay.status = status;
      essay.lastUpdated = new Date();
      this.essays.set(id, essay);
      return essay;
    }
    return undefined;
  }

  async updateEssayFeedback(id: string, feedbackNotes: string): Promise<Essay | undefined> {
    const essay = this.essays.get(id);
    if (essay) {
      essay.feedbackNotes = feedbackNotes;
      essay.lastUpdated = new Date();
      this.essays.set(id, essay);
      return essay;
    }
    return undefined;
  }

  // Progress tracking methods
  async createProgressStep(insertStep: InsertProgressStep): Promise<ProgressStep> {
    const id = randomUUID();
    const step: ProgressStep = {
      ...insertStep,
      id,
      completedAt: new Date(),
      isActive: true,
    };
    this.progressSteps.set(id, step);
    return step;
  }

  async getProgressStepsByEssayId(essayId: string): Promise<ProgressStep[]> {
    return Array.from(this.progressSteps.values())
      .filter(step => step.essayId === essayId)
      .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime());
  }

  async updateProgressStepStatus(stepId: string, isActive: boolean): Promise<ProgressStep | undefined> {
    const step = this.progressSteps.get(stepId);
    if (step) {
      step.isActive = isActive;
      this.progressSteps.set(stepId, step);
      return step;
    }
    return undefined;
  }

  // Contact message methods
  async createContactMessage(insertMessage: InsertContactMessage): Promise<ContactMessage> {
    const id = randomUUID();
    const message: ContactMessage = {
      ...insertMessage,
      id,
      createdAt: new Date(),
      responded: false,
    };
    this.contactMessages.set(id, message);
    return message;
  }

  async getContactMessages(): Promise<ContactMessage[]> {
    return Array.from(this.contactMessages.values()).sort(
      (a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  // Payment methods
  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const id = randomUUID();
    const payment: Payment = {
      ...insertPayment,
      id,
      createdAt: new Date(),
      stripePaymentIntentId: insertPayment.stripePaymentIntentId || null,
    };
    this.payments.set(id, payment);
    return payment;
  }

  async getPayments(): Promise<Payment[]> {
    return Array.from(this.payments.values()).sort(
      (a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async updatePaymentStatus(id: string, status: string, stripePaymentIntentId?: string): Promise<Payment | undefined> {
    const payment = this.payments.get(id);
    if (payment) {
      payment.status = status;
      if (stripePaymentIntentId) {
        payment.stripePaymentIntentId = stripePaymentIntentId;
      }
      this.payments.set(id, payment);
      return payment;
    }
    return undefined;
  }

  // Available slots methods
  async createAvailableSlot(insertSlot: InsertAvailableSlot): Promise<AvailableSlot> {
    const id = randomUUID();
    const slot: AvailableSlot = {
      ...insertSlot,
      id,
      isBooked: false,
      consultationId: null,
      createdAt: new Date(),
    };
    this.availableSlots.set(id, slot);
    return slot;
  }

  async getAvailableSlots(): Promise<AvailableSlot[]> {
    return Array.from(this.availableSlots.values()).sort((a, b) => {
      // Sort by date first, then by time
      if (a.date !== b.date) {
        return a.date.localeCompare(b.date);
      }
      return a.time.localeCompare(b.time);
    });
  }

  async getAvailableSlotsForBooking(): Promise<AvailableSlot[]> {
    const today = new Date().toISOString().split('T')[0];
    return Array.from(this.availableSlots.values())
      .filter(slot => !slot.isBooked && slot.date >= today)
      .sort((a, b) => {
        if (a.date !== b.date) {
          return a.date.localeCompare(b.date);
        }
        return a.time.localeCompare(b.time);
      });
  }

  async deleteAvailableSlot(id: string): Promise<boolean> {
    return this.availableSlots.delete(id);
  }

  async bookSlot(slotId: string, consultationId: string): Promise<AvailableSlot | undefined> {
    const slot = this.availableSlots.get(slotId);
    if (slot && !slot.isBooked) {
      slot.isBooked = true;
      slot.consultationId = consultationId;
      this.availableSlots.set(slotId, slot);
      return slot;
    }
    return undefined;
  }

  // Notification methods
  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const id = randomUUID();
    const notification: Notification = {
      ...insertNotification,
      id,
      isRead: false,
      createdAt: new Date(),
    };
    this.notifications.set(id, notification);
    return notification;
  }

  async getNotifications(): Promise<Notification[]> {
    return Array.from(this.notifications.values()).sort(
      (a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getUnreadNotifications(): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .filter(notification => !notification.isRead)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async markNotificationAsRead(id: string): Promise<Notification | undefined> {
    const notification = this.notifications.get(id);
    if (notification) {
      notification.isRead = true;
      this.notifications.set(id, notification);
      return notification;
    }
    return undefined;
  }

  async markAllNotificationsAsRead(): Promise<void> {
    for (const [id, notification] of this.notifications) {
      notification.isRead = true;
      this.notifications.set(id, notification);
    }
  }
}

export const storage = new MemStorage();
