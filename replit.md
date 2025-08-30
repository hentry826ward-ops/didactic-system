# EnglishCert Pro

## Overview

EnglishCert Pro is a comprehensive English proficiency testing platform that provides internationally recognized certification. The application offers a 1-hour structured test covering reading, listening, writing, and speaking sections, with automated scoring and certificate generation. Built as a full-stack web application, it serves both individual test-takers seeking certification for academic, professional, or immigration purposes and organizations requiring standardized English assessment.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side application is built with React and TypeScript, utilizing a modern component-based architecture. The UI framework leverages shadcn/ui components built on Radix UI primitives for accessibility and consistency. State management is handled through React Query for server state and local React state for component-level data. The application uses Wouter for lightweight client-side routing and implements a responsive design with Tailwind CSS for styling.

### Backend Architecture
The server follows a RESTful API design pattern built with Express.js and TypeScript. The application implements a modular architecture with separate route handlers and storage layers. The storage layer uses an abstraction pattern (IStorage interface) allowing for flexible data persistence implementations - currently supporting both in-memory storage for development and database storage for production.

### Database Design
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The schema includes four main entities: users (authentication and profile data), tests (assessment sessions and results), payments (transaction records with Paystack integration), and test_questions (structured question bank organized by sections). The design supports complex test workflows including progress tracking, section-based scoring, and certificate generation.

### Authentication System
User authentication is implemented through Supabase Auth, providing secure sign-up, sign-in, and session management. The system integrates email-based authentication with user profile management, supporting both individual test-takers and potential organizational accounts.

### Payment Processing
Payment handling is integrated with Paystack for secure transaction processing. The system supports one-time test purchases ($29 USD) with automatic payment verification and test access provisioning. Payment records are maintained for audit trails and customer support.

### Test Engine
The core test engine implements a sophisticated assessment system with four distinct sections (reading, listening, writing, speaking). Each section contains multiple question types including multiple choice, essays, and audio responses. The system tracks user progress, implements time limits, and provides real-time navigation between sections and questions.

### Scoring and Certification
The application includes an automated scoring system that evaluates responses across all sections and generates overall proficiency levels (A1-C2 according to CEFR standards). Upon test completion, the system generates unique certificates with downloadable PDF capability and shareable credentials.

### Development Workflow
The build system uses Vite for fast development and optimized production builds. The application supports both development and production modes with environment-specific configurations. TypeScript compilation is handled separately for client and server code, with shared schemas for type consistency across the stack.

## External Dependencies

### Core Infrastructure
- **Supabase**: Provides authentication services, user management, and session handling
- **Neon Database**: PostgreSQL hosting with Drizzle ORM for type-safe database operations
- **Paystack**: Payment processing for test purchases and transaction management

### UI and Styling
- **Radix UI**: Accessible component primitives for building the user interface
- **Tailwind CSS**: Utility-first CSS framework for responsive design and styling
- **Lucide Icons**: Icon library for consistent visual elements

### Development and Build Tools
- **Vite**: Build tool and development server with fast hot module replacement
- **TypeScript**: Type safety across client, server, and shared code
- **React Query**: Server state management and caching for API interactions
- **Wouter**: Lightweight client-side routing solution

### Testing and Quality
- **Drizzle Kit**: Database migration and schema management
- **ESBuild**: Fast JavaScript bundling for production builds
- **PostCSS**: CSS processing pipeline with Tailwind integration

### Runtime Dependencies
- **Express.js**: Node.js web framework for API development
- **React 18**: Frontend framework with modern features and concurrent rendering
- **Date-fns**: Date manipulation and formatting utilities
- **Class Variance Authority**: Utility for managing component variant styles