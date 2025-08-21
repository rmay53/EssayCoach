import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Define the data models for the college essay consulting business
export interface Appointment {
  id: string;
  studentName: string;
  studentEmail: string;
  phone: string;
  date: string;
  time: string;
  type: 'initial-consultation' | 'essay-review' | 'brainstorming';
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: Date;
}

export interface EssaySubmission {
  id: string;
  studentName: string;
  studentEmail: string;
  appointmentId?: string;
  essayTitle: string;
  essayContent: string;
  prompt: string;
  status: 'submitted' | 'in-review' | 'reviewed' | 'completed';
  feedback?: string;
  submittedAt: Date;
}

export interface Payment {
  id: string;
  appointmentId: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  paymentMethod: string;
  transactionId?: string;
  createdAt: Date;
}

export interface AvailableSlot {
  id: string;
  date: string;
  time: string;
  isBooked: boolean;
  appointmentId?: string;
}

// Zod schemas for validation
export const appointmentInsertSchema = z.object({
  studentName: z.string().min(2, "Name must be at least 2 characters"),
  studentEmail: z.string().email("Please enter a valid email address"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  date: z.string(),
  time: z.string(),
  type: z.enum(['initial-consultation', 'essay-review', 'brainstorming']),
  notes: z.string().optional(),
});

export const essaySubmissionInsertSchema = z.object({
  studentName: z.string().min(2, "Name must be at least 2 characters"),
  studentEmail: z.string().email("Please enter a valid email address"),
  appointmentId: z.string().optional(),
  essayTitle: z.string().min(1, "Essay title is required"),
  essayContent: z.string().min(50, "Essay must be at least 50 characters long"),
  prompt: z.string().min(1, "Essay prompt is required"),
});

export const availableSlotInsertSchema = z.object({
  date: z.string(),
  time: z.string(),
  isBooked: z.boolean().default(false),
  appointmentId: z.string().optional(),
});

export type AppointmentInsert = z.infer<typeof appointmentInsertSchema>;
export type EssaySubmissionInsert = z.infer<typeof essaySubmissionInsertSchema>;
export type AvailableSlotInsert = z.infer<typeof availableSlotInsertSchema>;