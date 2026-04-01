# Car Marketplace

A full-stack car marketplace (AutoTrader/Avito-style) with React (Vite), Node/Express, PostgreSQL, and Prisma.

## Tech Stack

- **Frontend:** React 18, Vite, TailwindCSS, React Router, Axios
- **Backend:** Node.js, Express.js, JWT auth
- **Database:** MySQL with Prisma ORM
- **Storage:** Local file uploads for car images

## Prerequisites

- Node.js 18+
- MySQL (or use a cloud DB URL)

## Setup

### 1. Database

Create a MySQL database and set its URL in the backend `.env`:

```bash
# Example (mysql client)
mysql -u root -p -e "CREATE DATABASE car_marketplace;"
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: set DATABASE_URL and JWT_SECRET

npm install
npx prisma generate
npx prisma db push
npm run db:seed   # optional: creates admin@carplace.com / admin123

npm run dev
```

Backend runs at **http://localhost:4000**.

### 3. Frontend

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:3000** and proxies `/api` and `/uploads` to the backend.

## Run (quick start)

**Option A – from project root (one terminal)**

```bash
npm install
npm run install:all
cd backend && npx prisma generate && npx prisma db push
npm run dev
```

Then open **http://localhost:3000**. (Backend and frontend start together.)

**Option B – two terminals**

Terminal 1 – backend:
```bash
cd backend && npm install && npx prisma generate && npx prisma db push && npm run dev
```

Terminal 2 – frontend:
```bash
cd frontend && npm install && npm run dev
```

Then open **http://localhost:3000**.

## Deploy (production)

See **[DEPLOY.md](./DEPLOY.md)** for hosting the API and static frontend, including `VITE_API_URL` and database setup.

## Default admin (after seed)

- Email: `admin@carplace.com`
- Password: `admin123`

## API Routes

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/cars` | List cars (query: search, minPrice, maxPrice, brand, year, fuelType, location, page, limit) |
| GET | `/api/cars/:id` | Get one car |
| POST | `/api/cars` | Create car (auth, multipart with `images[]`) |
| PUT | `/api/cars/:id` | Update car (auth) |
| DELETE | `/api/cars/:id` | Delete car (auth, owner or admin) |
| GET | `/api/users/me` | Current user (auth) |
| GET | `/api/users/me/cars` | Current user's cars (auth) |
| GET | `/api/admin/stats` | Stats (admin) |
| GET | `/api/admin/users` | List users (admin) |
| DELETE | `/api/admin/users/:id` | Delete user (admin) |
| DELETE | `/api/admin/listings/:id` | Delete listing (admin) |

## Frontend routes

- `/` – Home
- `/listings` – Marketplace with filters
- `/listing/:id` – Car detail
- `/login`, `/register` – Auth
- `/dashboard` – User profile + my listings (edit/delete)
- `/add-car` – Add listing
- `/edit-car/:id` – Edit listing
- `/admin` – Admin panel (stats, users, delete listings)

## Project structure

```
car-marketplace/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── server.js
│   ├── uploads/          # created at runtime
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── lib/
│   │   └── pages/
│   └── package.json
└── README.md
```
