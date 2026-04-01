# CarPlace – Multi-Agency Car Rental Platform

## Setup

### 1. Database

Ensure MySQL is running and create the database:

```sql
CREATE DATABASE car_marketplace;
```

### 2. Backend

```bash
cd backend
```

Update `backend/.env` with your MySQL credentials:

```
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/car_marketplace"
JWT_SECRET="your-secret-key"
PORT=4000
UPLOAD_DIR=./uploads
```

Install and run migrations (schema changed – use reset for clean setup):

```bash
npm install
npx prisma migrate reset   # Drops DB, applies migrations, runs seed
# OR for existing DB: npx prisma db push
npm run db:seed
npm run dev
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

## Demo Accounts

| Role         | Email                  | Password   |
|--------------|------------------------|------------|
| SUPER_ADMIN  | admin@carplace.com     | admin123   |
| AGENCY_ADMIN | agency1@carplace.com   | agency123  |
| AGENCY_ADMIN | agency2@carplace.com   | agency123  |
| AGENCY_ADMIN | agency3@carplace.com   | agency123  |
| CUSTOMER     | customer1@carplace.com | customer123 |
| CUSTOMER     | customer2@carplace.com | customer123 |
| CUSTOMER     | customer3@carplace.com | customer123 |

## Routes

- **SUPER_ADMIN** (`/admin`): Create agencies, manage users, view stats
- **AGENCY_ADMIN** (`/agency`): My agency profile, my cars (CRUD), my bookings
- **CUSTOMER** (`/listings`, `/car/:id`, `/dashboard`): Browse cars, book, view my bookings

## Business Rules

- Agencies cannot self-register; only SUPER_ADMIN creates them
- Each agency admin sees only their own agency’s cars and bookings
- Customers can self-register and create bookings
