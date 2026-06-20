# Atelier Luxe — Luxury Furniture Showroom

A full-stack bilingual (Arabic + English) luxury furniture showroom website with cinematic UI, RTL/LTR support, and a secure admin dashboard.

## Tech Stack

**Frontend:** Next.js 15, React, TypeScript, Tailwind CSS, Framer Motion, Swiper.js, Axios, next-intl

**Backend:** NestJS, TypeScript, PostgreSQL, Prisma ORM, REST API

## Project Structure

```
hope/
├── frontend/          # Next.js 15 App Router
├── backend/           # NestJS REST API
├── docker-compose.yml # PostgreSQL database
└── README.md
```

## Quick Start

### 1. Start PostgreSQL

```bash
docker compose up -d
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run start:dev
```

API runs at `http://localhost:3001/api/v1`

**Default admin credentials:**
- Email: `admin@luxuryshowroom.com`
- Password: `Admin123!`

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Website runs at `http://localhost:3000`

- English: `http://localhost:3000/en`
- Arabic (RTL): `http://localhost:3000/ar`
- Admin: `http://localhost:3000/admin`

## Features

### Public Website
- Cinematic fullscreen hero
- Collections (Living Room, Bedroom, Dining, Office)
- Collection detail pages with storytelling layout
- Interior design projects gallery
- Project detail with before/after slider
- About page with brand story
- Contact form + WhatsApp + Google Maps
- Full bilingual UI with language toggle
- RTL layout for Arabic, LTR for English
- Language preference persistence (localStorage + cookie)

### Admin Dashboard
- JWT authentication
- Bilingual content management (EN/AR toggle)
- CRUD for collections, projects, testimonials, hero slides
- Contact message inbox
- Media upload support

### Backend API
- Multilingual database with translation tables (scalable for future languages)
- JWT auth with role-based access
- File upload system
- DTO validation
- Global error handling

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/v1/collections?lang=en` | Public | List collections |
| GET | `/api/v1/collections/slug/:slug?lang=ar` | Public | Collection detail |
| GET | `/api/v1/projects?lang=en` | Public | List projects |
| GET | `/api/v1/testimonials?lang=en` | Public | Testimonials |
| GET | `/api/v1/hero?lang=en` | Public | Hero slides |
| POST | `/api/v1/contact` | Public | Submit contact form |
| POST | `/api/v1/auth/login` | Public | Admin login |
| POST | `/api/v1/collections` | JWT | Create collection |
| POST | `/api/v1/media/upload` | JWT | Upload file |

## Database Design

Uses a scalable translation pattern:

- `Collection` + `CollectionTranslation`
- `FurnitureItem` + `FurnitureItemTranslation`
- `Project` + `ProjectTranslation`
- `Testimonial` + `TestimonialTranslation`
- `HeroSlide` + `HeroSlideTranslation`
- `Language` table for supported locales

Each translation record uses `languageCode` (not hardcoded) — add new languages by inserting into the `Language` table.

## Color Palette

| Color | Hex |
|-------|-----|
| Warm White | `#F8F6F2` |
| Beige | `#DCCEBB` |
| Dark Charcoal | `#1E1E1E` |
| Soft Gray | `#777777` |
| Subtle Gold | `#C6A769` |

## Environment Variables

**Backend (`backend/.env`):**
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/luxury_showroom
JWT_SECRET=your-secret-key
PORT=3001
CORS_ORIGIN=http://localhost:3000
```

**Frontend (`frontend/.env.local`):**
```
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_WHATSAPP=971501234567
```
