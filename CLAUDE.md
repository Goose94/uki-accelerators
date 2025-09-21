# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an AI-powered slide deck builder that recreates the functionality of ai-plays-builder using Next.js 15 and Firebase. The application allows users to:

1. Upload PDF slide decks with notes and PPTX files to a slide library
2. Process and categorize uploaded presentations with AI-generated summaries
3. Search and discover relevant slides using natural language queries
4. Create new slide decks by combining slides from existing presentations
5. Generate PowerPoint presentations from selected slides

The app uses a conversational interface to guide users through selecting source presentations, choosing specific slides, reviewing narrative flow, and finalizing new presentations with downloadable PPTX files.

## Development Commands

```bash
# Install dependencies
pnpm install

# Start development server with Turbopack
pnpm run dev

# Build production application with Turbopack
pnpm run build

# Start production server
pnpm start

# Run linting and formatting checks
pnpm run lint

# Format code with Biome
pnpm run format

# Build Firebase auth service worker
pnpm run build-service-worker

# Run tests
pnpm test

# Run e2e tests
pnpm test:e2e
```

## Environment Setup

- Configure Firebase project credentials
- Set up Google Cloud Storage for slide library
- Configure Gemini AI API key for slide analysis
- Set up backend services for PDF/PPTX processing

## Architecture

### Frontend Stack
- **Next.js 15** with App Router and Turbopack
- **React 19** with TypeScript
- **Tailwind CSS** with Shadcn/ui components
- **Firebase Authentication** for user management
- **Firebase Firestore** for metadata storage

### Backend Services
- **PDF Processing Service** - Extract slides and notes from PDFs
- **PPTX Processing Service** - Parse PowerPoint files and extract content
- **AI Summary Service** - Generate JSON summaries using Gemini AI
- **PPTX Generator Service** - Create downloadable presentations
- **Google Cloud Storage** - Store slide images and metadata

### Key Features
- **File Upload Interface** - Support for PDF and PPTX uploads
- **AI-Powered Search** - Natural language queries to find relevant slides
- **Slide Selection Workflow** - Multi-step process for creating presentations
- **Presentation Builder** - Drag-and-drop slide arrangement with talk tracks
- **Export Functionality** - Generate downloadable PowerPoint files

### State Management
The app uses React useState and Context for state management with workflow states:
- `UPLOAD` - File upload and processing
- `SEARCH` - Query input and presentation discovery
- `SELECT_PRESENTATIONS` - Choose source presentations
- `SELECT_SLIDES` - Choose individual slides
- `REVIEW_ORDER` - Arrange slides and create narrative
- `EXPORT` - Generate and download presentation

### Core Components
- `app/page.tsx` - Main application with workflow orchestration
- `components/upload/` - File upload and processing components
- `components/search/` - Search and discovery interface
- `components/slides/` - Slide selection and arrangement components
- `components/export/` - Presentation generation and download
- `lib/services/` - API services for backend integration
- `lib/types/` - TypeScript interfaces for all data models

### AI Integration
- **Presentation Analysis** - Analyze which presentations match user queries
- **Slide Discovery** - Find relevant individual slides from selected presentations
- **Narrative Ordering** - Create coherent story flow using presentation frameworks
- **Content Summarization** - Generate searchable metadata from uploaded files

### Data Models
- `Presentation` - Contains slides, metadata, and summary information
- `Slide` - Individual slide with content, notes, and relevance scoring
- `SearchQuery` - User queries with context and filtering options
- `PresentationBuilder` - Workflow state for creating new presentations

## Testing

- **Jest** for unit testing
- **Playwright** for end-to-end testing
- **Testing Library** for React component testing

## Deployment

- Firebase Hosting for frontend
- Google Cloud Functions for backend services
- Google Cloud Storage for file storage
- Firebase Firestore for metadata persistence