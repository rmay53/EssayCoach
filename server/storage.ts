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
  type InsertPayment
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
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
  updateEssayStatus(id: string, status: string): Promise<Essay | undefined>;
  
  // Contact message methods
  createContactMessage(message: InsertContactMessage): Promise<ContactMessage>;
  getContactMessages(): Promise<ContactMessage[]>;
  
  // Payment methods
  createPayment(payment: InsertPayment): Promise<Payment>;
  getPayments(): Promise<Payment[]>;
  updatePaymentStatus(id: string, status: string, stripePaymentIntentId?: string): Promise<Payment | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private consultations: Map<string, Consultation>;
  private essays: Map<string, Essay>;
  private contactMessages: Map<string, ContactMessage>;
  private payments: Map<string, Payment>;

  constructor() {
    this.users = new Map();
    this.consultations = new Map();
    this.essays = new Map();
    this.contactMessages = new Map();
    this.payments = new Map();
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

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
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

  async updateEssayStatus(id: string, status: string): Promise<Essay | undefined> {
    const essay = this.essays.get(id);
    if (essay) {
      essay.status = status;
      this.essays.set(id, essay);
      return essay;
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
}

export const storage = new MemStorage();
