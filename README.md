# Fullstack Monorepo Template

A production-ready monorepo template for building fullstack applications with Next.js, NestJS, PostgreSQL, and more.

## Tech Stack

### Frontend (`apps/web`)
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Beautiful, accessible UI components
- **Radix UI** - Unstyled, accessible components

### Backend (`apps/api`)
- **NestJS** - Progressive Node.js framework
- **Prisma** - Type-safe ORM for PostgreSQL
- **PostgreSQL** - Relational database
- **BetterAuth** - Simple authentication (structure ready)

### DevOps
- **pnpm** - Fast, disk space efficient package manager
- **Docker** - Containerized development environment
- **ESLint + Prettier** - Code quality and formatting

## Project Structure

```
monorepo/
├── apps/
│   ├── web/               # Next.js frontend
│   │   ├── src/
│   │   │   ├── app/       # App Router pages
│   │   │   ├── components/# React components
│   │   │   └── lib/       # Utilities and API client
│   │   └── ...
│   └── api/               # NestJS backend
│       ├── src/
│       │   ├── auth/      # Authentication module
│       │   ├── users/    # Users module
│       │   └── prisma/    # Database service
│       └── prisma/        # Schema and migrations
├── packages/
│   ├── types/             # Shared TypeScript types
│   └── config/           # Shared ESLint, Prettier, TSConfig
├── docker-compose.yml    # PostgreSQL + Adminer
└── pnpm-workspace.yaml   # pnpm workspace config
```

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 9+
- Docker Desktop

### Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Start the database
docker-compose up -d

# 3. Set up environment variables
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env

# 4. Generate Prisma client and push schema
pnpm db:generate
pnpm db:push

# 5. (Optional) Seed the database
pnpm db:seed

# 6. Start development servers
pnpm dev
```

Your application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Adminer (DB GUI): http://localhost:8080

## Available Scripts

### Root Scripts
```bash
pnpm dev              # Start all services
pnpm build            # Build all applications
pnpm lint             # Lint all applications
pnpm db:up           # Start database
pnpm db:down         # Stop database
```

### Frontend Scripts
```bash
pnpm dev:web         # Start Next.js dev server
pnpm build:web      # Build Next.js application
pnpm lint:web       # Lint Next.js code
```

### Backend Scripts
```bash
pnpm dev:api        # Start NestJS dev server
pnpm build:api      # Build NestJS application
pnpm lint:api       # Lint NestJS code
pnpm db:generate   # Generate Prisma client
pnpm db:push       # Push schema to database
pnpm db:migrate    # Run database migrations
pnpm db:seed       # Seed database with sample data
pnpm db:studio     # Open Prisma Studio
```

## Environment Variables

### Root (`.env`)
```env
POSTGRES_USER=app
POSTGRES_PASSWORD=changeme
POSTGRES_DB=app
POSTGRES_PORT=5432
ADMINER_PORT=8080
```

### Backend (`apps/api/.env`)
```env
DATABASE_URL="postgresql://app:changeme@localhost:5432/app?schema=public"
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
BETTER_SECRET=your-secret-key-at-least-32-characters-long
```

### Frontend (`apps/web/.env`)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Creating a New Project from This Template

### Option 1: Using GitHub Template

1. Click the "Use this template" button on GitHub
2. Clone your new repository
3. Follow the Quick Start steps above
4. Rename "app" references to your project name

### Option 2: Manual Setup

```bash
# Clone the template
git clone https://github.com/your-org/your-repo.git my-project
cd my-project

# Install dependencies
pnpm install

# Update project name in package.json files
# Update DATABASE_URL in apps/api/.env
# Update POSTGRES_DB in docker-compose.yml
```

### Renaming the Project

Search and replace these generic names:
- `app` → `your-project`
- `App` → `YourProject`
- `monorepo` → `your-project`

Files to update:
- Root `package.json` - name field
- `apps/web/package.json` - name field
- `apps/api/package.json` - name field
- `apps/api/prisma/schema.prisma` - database name
- `docker-compose.yml` - container names and database name
- Environment files

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/logout` | Logout user |
| GET | `/api/auth/me` | Get current user |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | Get all users |
| GET | `/api/users/:id` | Get user by ID |
| POST | `/api/users` | Create user |
| PUT | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Delete user |

## Architecture

### Clean Architecture Principles

The backend follows clean architecture with clear separation:
- **Controllers** - Handle HTTP requests/responses
- **Services** - Business logic
- **Prisma** - Data access layer

### Shared Types

All TypeScript types are defined in `@app/types` and shared across applications:
```typescript
import type { User, ApiResponse } from "@app/types";
```

### Absolute Imports

Both apps use absolute imports from the root:
```typescript
// Instead of relative
import { Button } from "@/components/ui/button";

// Use package imports
import { api } from "@app/types";
```

## Development Best Practices

1. **Always use TypeScript** - No `any` types unless absolutely necessary
2. **Validate input** - Use DTOs and class-validator
3. **Handle errors** - Use NestJS exceptions
4. **Log appropriately** - Use the Logger service
5. **Environment variables** - Never hardcode configuration
6. **Run lint before commit** - `pnpm lint`

## Troubleshooting

### Database Connection Issues
```bash
# Check if Docker is running
docker ps

# Check database logs
docker logs app-postgres

# Restart database
docker-compose restart postgres
```

### Prisma Issues
```bash
# Regenerate Prisma client
pnpm db:generate

# Reset database
pnpm db:push --force-reset

# Open Prisma Studio
pnpm db:studio
```

### Port Conflicts
If ports 3000, 3001, or 5432 are in use, update the `.env` files.

## License

MIT
