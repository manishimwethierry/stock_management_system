# Thierry Tech Solution — Stock Management System (MERN Stack)

A full-stack Stock Management System rebuilt with the **MERN stack** (MongoDB, Express, React, Node.js).

## Project Structure

```
/
├── server/          ← Express + MongoDB REST API
│   ├── config/      ← Database connection
│   ├── middleware/  ← JWT auth middleware
│   ├── models/      ← Mongoose models
│   ├── routes/      ← API routes
│   ├── index.js     ← Server entry point
│   ├── seed.js      ← Database seeder
│   └── .env         ← Environment variables
│
└── client/          ← React frontend
    ├── public/
    └── src/
        ├── context/     ← Auth context (JWT)
        ├── pages/
        │   ├── auth/    ← Login, Register
        │   ├── admin/   ← Dashboard, Users, Suppliers, Products, Reports
        │   ├── staff/   ← Dashboard, RecordSale, AddStock
        │   └── shared/  ← Products, ProductDetails, SalesHistory
        ├── components/  ← Layout, Sidebar
        └── utils/       ← API client, Socket.IO, formatters
```

## Prerequisites

- Node.js v18+
- MongoDB (local or Atlas)

## Setup & Run

### 1. Backend

```bash
cd server
npm install
# Edit .env — set MONGO_URI to your MongoDB connection string
npm run seed      # Seed demo data
npm run dev       # Start API on port 5000
```

### 2. Frontend

```bash
cd client
npm install
npm start         # Start React app on port 3000
```

## Demo Accounts

| Role  | Email                      | Password  |
|-------|----------------------------|-----------|
| Admin | admin@thierrytech.com      | admin123  |
| Staff | staff@thierrytech.com      | staff123  |

## API Endpoints

| Method | Endpoint                  | Auth     | Description              |
|--------|---------------------------|----------|--------------------------|
| POST   | /api/auth/login           | Public   | Login                    |
| POST   | /api/auth/register        | Public   | Register                 |
| GET    | /api/auth/me              | JWT      | Get current user         |
| GET    | /api/products             | JWT      | List products            |
| POST   | /api/products             | Admin    | Create product           |
| PUT    | /api/products/:id         | Admin    | Update product           |
| DELETE | /api/products/:id         | Admin    | Delete product           |
| GET    | /api/sales                | JWT      | List sales               |
| POST   | /api/sales                | Staff+   | Record sale              |
| POST   | /api/stock/add            | Staff+   | Add stock                |
| GET    | /api/suppliers            | JWT      | List suppliers           |
| POST   | /api/suppliers            | Admin    | Create supplier          |
| GET    | /api/users                | Admin    | List users               |
| POST   | /api/users                | Admin    | Create user              |
| GET    | /api/dashboard/admin      | Admin    | Admin dashboard data     |
| GET    | /api/dashboard/staff      | Staff+   | Staff dashboard data     |
| GET    | /api/reports/sales        | Admin    | Sales report             |
| GET    | /api/reports/inventory    | Admin    | Inventory report         |
| GET    | /api/reports/profit       | Admin    | Profit/loss report       |
| GET    | /api/reports/most-sold    | Admin    | Most sold products       |

## Features

- **JWT Authentication** — stateless, token-based auth
- **Role-based access** — Admin and Staff roles
- **Real-time notifications** — Socket.IO for low stock alerts and sale events
- **Admin Dashboard** — KPI cards, 7-day sales chart, category doughnut chart
- **Product Management** — CRUD with stock status indicators
- **Sales Recording** — validates stock, updates inventory, emits real-time events
- **Stock Management** — add incoming stock with full audit trail
- **Reports** — Sales, Inventory, Profit/Loss, Most Sold
- **Responsive UI** — Bootstrap 5 with dark sidebar
