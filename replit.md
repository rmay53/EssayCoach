# Elizabeth May College Essay Consulting

## Overview

This is a full-stack web application for Elizabeth May's college essay consulting business. The platform provides a comprehensive solution for students and parents to book consultations, upload essays for review, make payments, and contact the consultant. Built with modern web technologies, it features a clean, professional design that reflects the educational consulting nature of the business.

The application handles the complete workflow from initial consultation booking through essay submission and payment processing, with integrated Stripe payments for the $400 complete essay package service.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

- **Major Security Enhancement**: Implemented three-tier security system with email verification and admin approval workflow
- Added comprehensive email verification system using nodemailer with 24-hour expiring tokens
- Enhanced admin dashboard with user approval management and real-time pending user notifications
- Created secure verification email templates with professional styling and clear instructions
- Integrated email verification status tracking with proper authentication middleware
- Removed essay upload section from main website (students now use dedicated portal)
- Completed scheduling system integration between admin and public site
- Fixed admin authentication and role management

## Test Accounts

**Admin Account (Elizabeth):**
- Username: `admin`
- Password: `admin123`
- Role: Administrator
- Access: Admin dashboard with scheduling, essay management, and student oversight

**Student Account:**
- Username: `teststudent` 
- Password: `password123`
- Role: Student
- Access: Student dashboard with essay submission and consultation booking

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite for fast development and building
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Extensive use of Radix UI primitives with shadcn/ui component library for consistent, accessible design
- **Styling**: Tailwind CSS with custom design system using CSS variables for theming
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **State Management**: TanStack Query for server state management and caching
- **Typography**: Custom font setup with Crimson Text for elegant, academic styling

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API endpoints for consultations, essays, payments, and contact messages
- **File Handling**: Multer middleware for essay file uploads with type and size validation
- **Request Logging**: Custom middleware for API request/response logging
- **Error Handling**: Centralized error handling with proper HTTP status codes

### Data Storage Solutions
- **Database**: PostgreSQL with Neon serverless database hosting
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle migrations with shared schema definitions
- **Fallback Storage**: In-memory storage implementation for development/testing
- **Data Models**: Users, consultations, essays, contact messages, and payments with proper relationships

### Authentication and Authorization
- **Three-Tier Security System**: Email verification → admin approval → platform access
- **Email Verification**: Secure token-based email verification with 24-hour expiration
- **Admin Approval Workflow**: Manual account approval by Elizabeth with notification system
- **Session Management**: Express sessions with PostgreSQL session store using connect-pg-simple
- **User System**: Comprehensive user authentication with role-based access control
- **Security**: Multi-layer security with email verification, admin approval, and secure sessions

## External Dependencies

### Payment Processing
- **Stripe Integration**: Complete Stripe payment system with React Stripe.js components
- **Payment Flows**: Secure payment processing for the $400 essay package
- **Environment Configuration**: Separate public and secret Stripe keys for client/server

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Database URL**: Environment-based configuration for different deployment environments

### File Upload Services
- **Local File Storage**: Server-side file handling for essay uploads
- **File Validation**: Type checking for DOC, DOCX, PDF, and TXT files
- **Size Limits**: 10MB maximum file size for uploads

### Development Tools
- **Replit Integration**: Custom Replit plugins for development environment
- **Vite Plugins**: Runtime error overlay and cartographer for enhanced development experience
- **Build System**: ESBuild for production server bundling

### Email/Communication
- **Email Verification Service**: Nodemailer integration for cost-effective email delivery
- **Security Notifications**: Automated emails for account verification and approval status
- **Professional Email Templates**: Branded email templates with clear instructions and security information
- **Contact System**: Form-based contact system with email service integration
- **Admin Notifications**: Real-time notification system for pending user approvals
- **Toast Notifications**: User feedback system using Radix UI Toast components

### UI/UX Libraries
- **Component Library**: Comprehensive Radix UI primitive collection
- **Icons**: Lucide React for consistent iconography
- **Animations**: CSS-based animations and transitions
- **Responsive Design**: Mobile-first approach with Tailwind responsive utilities