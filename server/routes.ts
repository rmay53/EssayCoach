import { Router } from 'express';
import { z } from 'zod';
import { IStorage } from './storage';
import { appointmentInsertSchema, essaySubmissionInsertSchema, availableSlotInsertSchema } from '../shared/schema';

export function createRoutes(storage: IStorage) {
  const router = Router();

  // Get available time slots
  router.get('/api/available-slots', async (req, res) => {
    try {
      const slots = await storage.getAvailableSlots();
      res.json(slots);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch available slots' });
    }
  });

  // Book an appointment
  router.post('/api/appointments', async (req, res) => {
    try {
      const validatedData = appointmentInsertSchema.parse(req.body);
      const appointment = await storage.createAppointment({
        ...validatedData,
        status: 'scheduled'
      });

      // Mark the slot as booked
      const slots = await storage.getAvailableSlots();
      const slot = slots.find(s => s.date === appointment.date && s.time === appointment.time);
      if (slot) {
        await storage.updateAvailableSlot(slot.id, { 
          isBooked: true, 
          appointmentId: appointment.id 
        });
      }

      res.json(appointment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: 'Failed to create appointment' });
      }
    }
  });

  // Get appointments
  router.get('/api/appointments', async (req, res) => {
    try {
      const appointments = await storage.getAppointments();
      res.json(appointments);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch appointments' });
    }
  });

  // Submit essay for review
  router.post('/api/essay-submissions', async (req, res) => {
    try {
      const validatedData = essaySubmissionInsertSchema.parse(req.body);
      const submission = await storage.createEssaySubmission({
        ...validatedData,
        status: 'submitted'
      });
      res.json(submission);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: 'Failed to submit essay' });
      }
    }
  });

  // Get essay submissions
  router.get('/api/essay-submissions', async (req, res) => {
    try {
      const submissions = await storage.getEssaySubmissions();
      res.json(submissions);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch essay submissions' });
    }
  });

  // Process payment
  router.post('/api/payments', async (req, res) => {
    try {
      const { appointmentId, amount, paymentMethod } = req.body;
      
      // Simulate payment processing
      const payment = await storage.createPayment({
        appointmentId,
        amount,
        paymentMethod,
        status: 'completed',
        transactionId: `txn_${Date.now()}`
      });

      res.json(payment);
    } catch (error) {
      res.status(500).json({ error: 'Failed to process payment' });
    }
  });

  // Admin: Add available slots
  router.post('/api/admin/available-slots', async (req, res) => {
    try {
      const validatedData = availableSlotInsertSchema.parse(req.body);
      const slot = await storage.createAvailableSlot(validatedData);
      res.json(slot);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: 'Failed to create slot' });
      }
    }
  });

  return router;
}