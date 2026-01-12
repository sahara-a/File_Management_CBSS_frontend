# React Frontend - CBSS FMS

Frontend application for the CBSS File Management System.

## Structure

```
frontend/
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── common/        # Buttons, inputs, modals
│   │   ├── file-browser/  # File list, grid, tree
│   │   └── navigation/    # Header, sidebar, breadcrumbs
│   ├── pages/             # Route components
│   ├── services/          # API communication
│   ├── hooks/             # Custom React hooks
│   ├── contexts/          # React contexts
│   └── utils/             # Helpers and utilities
├── public/                # Static assets
└── tests/                 # Jest tests
```

## Setup

See [../docs/SETUP.md](../docs/SETUP.md) for detailed setup instructions.

## Quick Start

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Start development server
npm run dev
```

## Available Scripts

```bash
# Development
npm run dev          # Start dev server at localhost:5173

# Building
npm run build        # Build for production
npm run preview      # Preview production build

# Testing
npm run test         # Run tests
npm run test:watch   # Run tests in watch mode

# Linting
npm run lint         # Run ESLint
npm run lint:fix     # Fix linting issues
```

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client
- **React Router** - Routing
- **React Hook Form** - Form handling
- **Lucide React** - Icon library

## Project Guidelines

### Component Structure
- Use functional components with hooks
- Keep components small and focused
- Use composition over inheritance
- Export named components

### State Management
- Use Context API for global state
- Use local state for UI interactions
- Custom hooks for reusable logic

### Styling
- Use Tailwind utility classes
- Create reusable component classes
- Follow mobile-first approach

### File Naming
- Components: PascalCase (e.g., `FileList.jsx`)
- Utilities: camelCase (e.g., `formatFileSize.js`)
- Constants: UPPER_SNAKE_CASE

## Environment Variables

```env
VITE_API_URL=http://localhost:8000
VITE_APP_NAME=CBSS FMS
```
