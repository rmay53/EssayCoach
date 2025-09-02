import nodemailer from 'nodemailer';

export interface EmailConfig {
  service?: string;
  host?: string;
  port?: number;
  secure?: boolean;
  auth: {
    user: string;
    pass: string;
  };
}

export interface ConsultationEmailData {
  studentName: string;
  parentName: string;
  email: string;
  phone: string;
  sessionType: string;
  scheduledDate: string;
  scheduledTime: string;
}

export interface EmailVerificationData {
  email: string;
  firstName?: string;
  lastName?: string;
  username: string;
  verificationToken: string;
}

class EmailService {
  private transporter: nodemailer.Transporter | null = null;

  constructor() {
    this.setupTransporter();
  }

  private setupTransporter() {
    // Simple configuration - can be updated with actual SMTP settings
    // For now, we'll use a simple Gmail setup (user can configure their own)
    const emailConfig: EmailConfig = {
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER || 'your-email@gmail.com',
        pass: process.env.EMAIL_PASSWORD || 'your-app-password'
      }
    };

    try {
      this.transporter = nodemailer.createTransporter(emailConfig);
    } catch (error) {
      console.log('Email service not configured. Email notifications disabled.');
      this.transporter = null;
    }
  }

  async sendConsultationNotification(consultationData: ConsultationEmailData): Promise<boolean> {
    if (!this.transporter) {
      console.log('Email service not available. Skipping email notification.');
      return false;
    }

    const emailContent = this.generateConsultationEmail(consultationData);

    try {
      await this.transporter.sendMail({
        from: process.env.EMAIL_USER || 'noreply@essayconsulting.com',
        to: 'elizabeth@essayconsulting.com', // Elizabeth's email
        subject: 'New Consultation Scheduled',
        html: emailContent,
      });

      console.log('Consultation notification email sent successfully');
      return true;
    } catch (error) {
      console.error('Failed to send consultation notification email:', error);
      return false;
    }
  }

  private generateConsultationEmail(data: ConsultationEmailData): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2c5530; border-bottom: 2px solid #2c5530; padding-bottom: 10px;">
          New Consultation Scheduled
        </h2>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #2c5530; margin-top: 0;">Appointment Details</h3>
          
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; font-weight: bold; width: 140px;">Student Name:</td>
              <td style="padding: 8px 0;">${data.studentName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold;">Parent/Guardian:</td>
              <td style="padding: 8px 0;">${data.parentName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold;">Email:</td>
              <td style="padding: 8px 0;">${data.email}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold;">Phone:</td>
              <td style="padding: 8px 0;">${data.phone}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold;">Session Type:</td>
              <td style="padding: 8px 0;">${data.sessionType === 'in-person' ? 'In-Person (Pittsburgh area)' : 'Virtual (Zoom/Teams)'}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold;">Date & Time:</td>
              <td style="padding: 8px 0;">
                ${new Date(data.scheduledDate + 'T00:00:00').toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })} at ${new Date(`2024-01-01T${data.scheduledTime}`).toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                })}
              </td>
            </tr>
          </table>
        </div>
        
        <div style="background-color: #e8f5e8; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0; color: #2c5530; font-style: italic;">
            Please reach out to the family to confirm the appointment and provide any additional details needed.
          </p>
        </div>
        
        <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
        
        <p style="font-size: 12px; color: #666; text-align: center;">
          This is an automated notification from your Essay Consulting platform.
        </p>
      </div>
    `;
  }

  // Test email connectivity
  async sendEmailVerification(verificationData: EmailVerificationData): Promise<boolean> {
    if (!this.transporter) {
      console.log('Email service not available. Skipping email verification.');
      return false;
    }

    const emailContent = this.generateVerificationEmail(verificationData);

    try {
      await this.transporter.sendMail({
        from: process.env.EMAIL_USER || 'noreply@essayconsulting.com',
        to: verificationData.email,
        subject: 'Verify Your Email - Elizabeth May College Essay Consulting',
        html: emailContent,
      });

      console.log('Email verification sent successfully');
      return true;
    } catch (error) {
      console.error('Failed to send email verification:', error);
      return false;
    }
  }

  private generateVerificationEmail(data: EmailVerificationData): string {
    const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:5000'}/verify-email?token=${data.verificationToken}`;
    const displayName = data.firstName && data.lastName ? `${data.firstName} ${data.lastName}` : data.username;

    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #2c5530; margin-bottom: 10px;">Elizabeth May</h1>
          <p style="color: #666; margin: 0;">College Essay Consulting</p>
        </div>
        
        <div style="background-color: #f8f9fa; padding: 30px; border-radius: 8px; text-align: center;">
          <h2 style="color: #2c5530; margin-top: 0;">Verify Your Email Address</h2>
          
          <p style="font-size: 16px; line-height: 1.6; color: #333; margin: 20px 0;">
            Hello ${displayName},
          </p>
          
          <p style="font-size: 16px; line-height: 1.6; color: #333; margin: 20px 0;">
            Thank you for registering for Elizabeth May's College Essay Consulting platform. 
            To complete your registration and access the student portal, please verify your email address.
          </p>
          
          <div style="margin: 30px 0;">
            <a href="${verificationUrl}" 
               style="background-color: #2c5530; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
              Verify Email Address
            </a>
          </div>
          
          <p style="font-size: 14px; color: #666; margin: 20px 0;">
            If the button above doesn't work, you can also copy and paste this link into your browser:
          </p>
          <p style="font-size: 12px; color: #666; word-break: break-all;">
            ${verificationUrl}
          </p>
        </div>
        
        <div style="margin-top: 30px; padding: 20px; border-top: 1px solid #ddd;">
          <h3 style="color: #2c5530; margin-top: 0;">What happens next?</h3>
          <ol style="color: #666; line-height: 1.6;">
            <li><strong>Verify your email</strong> - Click the button above</li>
            <li><strong>Account review</strong> - Elizabeth will review and approve your account</li>
            <li><strong>Get started</strong> - Once approved, you can upload essays and track your progress</li>
          </ol>
        </div>
        
        <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
        
        <p style="font-size: 12px; color: #666; text-align: center;">
          This verification link will expire in 24 hours. If you didn't create this account, you can safely ignore this email.
        </p>
      </div>
    `;
  }

  async testConnection(): Promise<boolean> {
    if (!this.transporter) {
      return false;
    }

    try {
      await this.transporter.verify();
      return true;
    } catch (error) {
      console.error('Email service connection test failed:', error);
      return false;
    }
  }
}

export const emailService = new EmailService();