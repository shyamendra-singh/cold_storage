# Cold Storage Management System

A full-stack web application for managing farmer accounts and storage records.

## Features

- Dashboard with farmer list, search, and stats
- Farmer ledger with season-wise records and transactions
- Add deposits, withdrawals, and payments
- Export ledger to Excel
- Print ledger
- Settings for storage capacity and rent per bag

## Tech Stack

- Frontend: React (Next.js with App Router)
- Styling: Tailwind CSS
- Backend: Next.js API Routes
- Database: Prisma with SQLite

## Getting Started

1. Install dependencies: `npm install`
2. Set up database: `npm run db:push`
3. Generate Prisma client: `npm run db:generate`
4. Run development server: `npm run dev`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

- Add farmers from the dashboard
- Click on a farmer to view their ledger
- Add seasons and transactions for each farmer
- Use settings to configure capacity and default rent

## API Routes

- `/api/farmers` - CRUD for farmers
- `/api/farmers/[id]/seasons` - Seasons for a farmer
- `/api/farmers/[id]/seasons/[seasonId]/transactions` - Transactions for a season
- `/api/settings` - App settings