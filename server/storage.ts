import { Appointment, EssaySubmission, Payment, AvailableSlot } from "../shared/schema";

export interface IStorage {
  // Appointments
  createAppointment(appointment: Omit<Appointment, 'id' | 'createdAt'>): Promise<Appointment>;
  getAppointments(): Promise<Appointment[]>;
  getAppointmentById(id: string): Promise<Appointment | null>;
  updateAppointment(id: string, appointment: Partial<Appointment>): Promise<Appointment | null>;
  
  // Essay Submissions
  createEssaySubmission(submission: Omit<EssaySubmission, 'id' | 'submittedAt'>): Promise<EssaySubmission>;
  getEssaySubmissions(): Promise<EssaySubmission[]>;
  getEssaySubmissionById(id: string): Promise<EssaySubmission | null>;
  updateEssaySubmission(id: string, submission: Partial<EssaySubmission>): Promise<EssaySubmission | null>;
  
  // Payments
  createPayment(payment: Omit<Payment, 'id' | 'createdAt'>): Promise<Payment>;
  getPayments(): Promise<Payment[]>;
  getPaymentByAppointmentId(appointmentId: string): Promise<Payment | null>;
  
  // Available Slots
  createAvailableSlot(slot: Omit<AvailableSlot, 'id'>): Promise<AvailableSlot>;
  getAvailableSlots(): Promise<AvailableSlot[]>;
  updateAvailableSlot(id: string, slot: Partial<AvailableSlot>): Promise<AvailableSlot | null>;
  deleteAvailableSlot(id: string): Promise<boolean>;
}

// In-memory storage implementation
export class MemStorage implements IStorage {
  private appointments: Appointment[] = [];
  private essaySubmissions: EssaySubmission[] = [];
  private payments: Payment[] = [];
  private availableSlots: AvailableSlot[] = [];

  constructor() {
    // Initialize with some sample available slots
    this.initializeSampleSlots();
  }

  private initializeSampleSlots() {
    const today = new Date();
    const slots = [];
    
    // Add slots for the next 30 days
    for (let i = 1; i <= 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      // Skip weekends
      if (date.getDay() === 0 || date.getDay() === 6) continue;
      
      const dateStr = date.toISOString().split('T')[0];
      
      // Add morning and afternoon slots
      const times = ['10:00 AM', '11:00 AM', '2:00 PM', '3:00 PM', '4:00 PM'];
      times.forEach(time => {
        slots.push({
          id: `slot-${dateStr}-${time.replace(/[:\s]/g, '')}`,
          date: dateStr,
          time: time,
          isBooked: false
        });
      });
    }
    
    this.availableSlots = slots;
  }

  // Appointments
  async createAppointment(appointment: Omit<Appointment, 'id' | 'createdAt'>): Promise<Appointment> {
    const newAppointment: Appointment = {
      ...appointment,
      id: `apt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date()
    };
    this.appointments.push(newAppointment);
    return newAppointment;
  }

  async getAppointments(): Promise<Appointment[]> {
    return [...this.appointments];
  }

  async getAppointmentById(id: string): Promise<Appointment | null> {
    return this.appointments.find(apt => apt.id === id) || null;
  }

  async updateAppointment(id: string, appointment: Partial<Appointment>): Promise<Appointment | null> {
    const index = this.appointments.findIndex(apt => apt.id === id);
    if (index === -1) return null;
    
    this.appointments[index] = { ...this.appointments[index], ...appointment };
    return this.appointments[index];
  }

  // Essay Submissions
  async createEssaySubmission(submission: Omit<EssaySubmission, 'id' | 'submittedAt'>): Promise<EssaySubmission> {
    const newSubmission: EssaySubmission = {
      ...submission,
      id: `essay-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      submittedAt: new Date()
    };
    this.essaySubmissions.push(newSubmission);
    return newSubmission;
  }

  async getEssaySubmissions(): Promise<EssaySubmission[]> {
    return [...this.essaySubmissions];
  }

  async getEssaySubmissionById(id: string): Promise<EssaySubmission | null> {
    return this.essaySubmissions.find(sub => sub.id === id) || null;
  }

  async updateEssaySubmission(id: string, submission: Partial<EssaySubmission>): Promise<EssaySubmission | null> {
    const index = this.essaySubmissions.findIndex(sub => sub.id === id);
    if (index === -1) return null;
    
    this.essaySubmissions[index] = { ...this.essaySubmissions[index], ...submission };
    return this.essaySubmissions[index];
  }

  // Payments
  async createPayment(payment: Omit<Payment, 'id' | 'createdAt'>): Promise<Payment> {
    const newPayment: Payment = {
      ...payment,
      id: `pay-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date()
    };
    this.payments.push(newPayment);
    return newPayment;
  }

  async getPayments(): Promise<Payment[]> {
    return [...this.payments];
  }

  async getPaymentByAppointmentId(appointmentId: string): Promise<Payment | null> {
    return this.payments.find(pay => pay.appointmentId === appointmentId) || null;
  }

  // Available Slots
  async createAvailableSlot(slot: Omit<AvailableSlot, 'id'>): Promise<AvailableSlot> {
    const newSlot: AvailableSlot = {
      ...slot,
      id: `slot-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };
    this.availableSlots.push(newSlot);
    return newSlot;
  }

  async getAvailableSlots(): Promise<AvailableSlot[]> {
    return [...this.availableSlots];
  }

  async updateAvailableSlot(id: string, slot: Partial<AvailableSlot>): Promise<AvailableSlot | null> {
    const index = this.availableSlots.findIndex(s => s.id === id);
    if (index === -1) return null;
    
    this.availableSlots[index] = { ...this.availableSlots[index], ...slot };
    return this.availableSlots[index];
  }

  async deleteAvailableSlot(id: string): Promise<boolean> {
    const index = this.availableSlots.findIndex(s => s.id === id);
    if (index === -1) return false;
    
    this.availableSlots.splice(index, 1);
    return true;
  }
}