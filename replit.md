# Pokies Tracker NZ

## Overview

Pokies Tracker NZ is a full-stack web application designed to help users track their gambling sessions at pokies (slot machine) venues across New Zealand. The application allows users to record gambling sessions, view analytics about their spending patterns, and discover nearby venues with pokies machines. The system includes automated venue data scraping from pokiesnearme.co.nz to provide up-to-date venue information including locations, machine counts, and ratings.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

### Multi-Tenant Architecture Implementation (August 18, 2025)
- Implemented complete multi-tenant architecture with Replit Auth for user authentication
- Added user isolation ensuring each user only sees their own gambling sessions and analytics
- Created auth_sessions and users tables in PostgreSQL database
- Updated all API routes to filter data by authenticated userId
- Added landing page for unauthenticated users with sign-in functionality
- Protected all sensitive routes requiring authentication
- Each user now has completely private and isolated data

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: Tailwind CSS with shadcn/ui component library for consistent, accessible design
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Build Tool**: Vite for fast development and optimized production builds
- **Map Integration**: Leaflet for displaying venue locations and user positioning

### Backend Architecture
- **Server**: Express.js with TypeScript running on Node.js
- **API Design**: RESTful API endpoints with proper HTTP status codes and JSON responses
- **Database Integration**: Drizzle ORM for type-safe database operations
- **Session Logging**: Custom middleware for API request/response logging and performance monitoring
- **Error Handling**: Centralized error handling middleware with proper status code mapping
- **Development**: Hot module replacement via Vite integration in development mode

### Data Storage Solutions
- **Primary Database**: PostgreSQL configured for production use (implemented January 2025)
- **ORM**: Drizzle ORM with Zod schema validation for type-safe database operations
- **Connection**: Neon Database serverless PostgreSQL for cloud deployment
- **Migrations**: Drizzle Kit for database schema migrations and management
- **Storage Implementation**: DatabaseStorage class using Drizzle ORM for all venue and session operations
- **Data Persistence**: All venue data from pokiesnearme.co.nz is stored permanently in PostgreSQL database

### Database Schema Design
- **Venues Table**: Stores venue information including name, address, coordinates, machine count, ratings, and contact details
- **Sessions Table**: Records gambling sessions with venue references, timestamps, game types, amounts spent/won, and session notes
- **Relationships**: Foreign key relationships between sessions and venues for data integrity

### Authentication and Authorization
- **Current Implementation**: Full multi-tenant authentication using Replit Auth (OpenID Connect)
- **Session Management**: PostgreSQL-backed session storage with secure authentication
- **User Isolation**: Complete data isolation per user - each user only sees their own gambling sessions
- **Protected Routes**: All sensitive endpoints require authentication with automatic redirects

### Data Scraping and Integration
- **Web Scraping**: Cheerio-based scraper for extracting venue data from pokiesnearme.co.nz
- **Data Processing**: Automated parsing of venue names, addresses, machine counts, ratings, and coordinates
- **Error Handling**: Robust error handling for network failures and parsing issues during scraping operations

## External Dependencies

### Core Framework Dependencies
- **@vitejs/plugin-react**: React support for Vite build system
- **express**: Web server framework for API endpoints
- **react** and **react-dom**: Core React framework for UI development
- **typescript**: Static type checking throughout the application

### Database and ORM
- **@neondatabase/serverless**: Serverless PostgreSQL database connection
- **drizzle-orm**: Type-safe ORM for database operations
- **drizzle-kit**: Database migration and schema management tools
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### UI and Styling
- **tailwindcss**: Utility-first CSS framework for responsive design
- **@radix-ui/react-***: Accessible, unstyled React components for complex UI patterns
- **class-variance-authority**: Utility for creating variant-based component APIs
- **clsx** and **tailwind-merge**: Conditional CSS class composition utilities

### Form Management and Validation
- **react-hook-form**: Performant forms library with minimal re-renders
- **@hookform/resolvers**: Validation resolvers for React Hook Form
- **zod**: TypeScript-first schema validation library
- **drizzle-zod**: Integration between Drizzle ORM and Zod validation

### Data Fetching and State Management
- **@tanstack/react-query**: Server state management with caching and synchronization
- **wouter**: Minimalist routing library for single-page applications

### Web Scraping and Data Processing
- **cheerio**: Server-side jQuery-like HTML parsing for venue data extraction
- **date-fns**: Modern date utility library for date formatting and manipulation

### Development and Build Tools
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay for Replit environment
- **@replit/vite-plugin-cartographer**: Replit-specific development enhancements
- **esbuild**: Fast JavaScript bundler for server-side code compilation

### Map and Geolocation
- **leaflet**: Open-source JavaScript library for interactive maps and venue visualization