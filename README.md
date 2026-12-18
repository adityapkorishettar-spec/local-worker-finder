# Local Worker Finder

A location-based service discovery and booking platform connecting customers with trusted local skilled professionals across **Hubli**. Designed with an Apple-inspired minimalist aesthetic, clean full-stack TypeScript architecture, and a normalized MySQL relational database.

---

## 1. Project Overview & Problem Statement

In developing commercial hubs like **Hubli**, discovering reliable, skilled local technicians—such as plumbers, electricians, carpenters, AC technicians, and cleaners—remains fragmented and informal. Customers frequently face unpredictable pricing, lack of transparent reviews, and unreliable scheduling.

**Local Worker Finder** provides an intuitive, trustworthy discovery platform that allows:
- **Customers** to search by profession and Hubli localities (such as Vidyanagar, Gokul Road, Keshwapur, Shirur Park, Navanagar), evaluate upfront pricing and customer reviews, call technicians directly, schedule appointments, track status, and settle via simulated digital or cash payments.
- **Workers** to build professional digital profiles, manage their service rates, review incoming booking requests, and track payments.
- **Administrators** to oversee platform metrics, moderate accounts, manage categories, and resolve customer grievances.

---

## 2. Technology Stack

| Layer | Technologies & Tools |
| :--- | :--- |
| **Frontend Framework** | **Next.js 14 (App Router)**, React 18, TypeScript |
| **Styling & Icons** | **Tailwind CSS**, Lucide React, Apple-inspired minimal design system |
| **Backend API** | **Node.js, Express.js**, TypeScript, REST architecture |
| **Database** | **MySQL Server 8.0**, `mysql2/promise` connection pooling |
| **Security & Auth** | **bcryptjs** (10-round salted password hashing), **JWT**, HTTP-only session cookies, RBAC |
| **Validation** | **Zod** schema validation for all incoming API payloads |

---

## 3. System Architecture

The application strictly separates the Express REST backend and the Next.js frontend into independent applications:

```
local-worker-finder/
├── frontend/                     # Next.js App Router (Port 3000)
│   ├── app/
│   │   ├── (auth)/               # Login & dual-role Registration
│   │   ├── customer/             # Customer Dashboard, Bookings, Payments, Complaints
│   │   ├── worker/               # Worker Dashboard, Requests, Earnings, Reviews, Profile
│   │   ├── admin/                # Admin Dashboard, Moderation, Categories, Payments
│   │   ├── services/             # Service category directory
│   │   ├── workers/              # Discovery, filters, and worker profiles ([id])
│   │   ├── layout.tsx            # Root layout with AuthProvider, Navbar, Footer
│   │   └── page.tsx              # Apple-style landing page
│   ├── components/               # Reusable UI, modals, worker cards, buttons, badges
│   ├── lib/                      # API client, AuthContext, utility formatters
│   └── types/                    # Frontend TypeScript interfaces
│
├── backend/                      # Express REST API (Port 5000)
│   ├── src/
│   │   ├── config/               # Database pool (mysql2) and environment config
│   │   ├── controllers/          # Auth, Worker, Booking, and Admin controllers
│   │   ├── middleware/           # Session verification, RBAC, centralized error handling
│   │   ├── routes/               # Modular Express routers mounted at /api/*
│   │   ├── validators/           # Zod schemas for strict request validation
│   │   ├── utils/                # JWT signing and cookie utilities
│   │   └── server.ts             # Express server entry point & /api/health
│   ├── uploads/                  # Uploads directory
│   └── package.json
│
├── database/
│   ├── schema.sql                # Full DDL with 9 relational tables, FKs & indexes
│   └── seed.sql                  # Category definitions and seed records
│
├── start-dev.bat                 # One-click Windows launch script
├── seed-db.bat                   # One-click database re-seed script
└── README.md
```

---

## 4. Database Schema & Relational Design

The database `local_worker_finder` is normalized into 9 tables with strict foreign key constraints and indexes:

```mermaid
erDiagram
    users ||--o| customer_profiles : "has"
    users ||--o| worker_profiles : "has"
    service_categories ||--o{ worker_profiles : "categorizes"
    service_categories ||--o{ bookings : "categorizes"
    users ||--o{ bookings : "customer creates"
    users ||--o{ bookings : "worker receives"
    bookings ||--o| payments : "settles"
    bookings ||--o| reviews : "rates"
    users ||--o{ complaints : "customer files"
    users ||--o{ notifications : "receives"

    users {
        int id PK
        varchar username UK
        varchar password_hash
        enum role "customer|worker|admin"
        boolean is_active
        timestamp created_at
    }

    customer_profiles {
        int id PK
        int user_id FK
        varchar full_name
        varchar phone
        varchar email
        varchar locality
        varchar city
        varchar pincode
    }

    worker_profiles {
        int id PK
        int user_id FK
        int category_id FK
        varchar full_name
        varchar phone
        int experience_years
        enum pricing_type "fixed|starting"
        decimal service_price
        varchar locality
        varchar city
    }

    bookings {
        int id PK
        int customer_id FK
        int worker_id FK
        int service_category_id FK
        date requested_date
        varchar requested_time
        decimal service_amount
        enum status "pending|accepted|rejected|in_progress|completed|cancelled"
        enum payment_status "pending|paid|failed|refunded"
    }

    payments {
        int id PK
        int booking_id FK
        decimal amount
        enum payment_method "simulated_online|offline_cash"
        varchar transaction_reference
        enum payment_status "pending|paid|failed|refunded"
    }

    reviews {
        int id PK
        int booking_id FK, UK
        int customer_id FK
        int worker_id FK
        tinyint rating "1-5"
        text review_text
    }

    complaints {
        int id PK
        int customer_id FK
        int worker_id FK
        varchar subject
        text description
        enum status "open|under_review|resolved|rejected"
    }

    notifications {
        int id PK
        int user_id FK
        varchar title
        text message
        boolean is_read
    }
```

---

## 5. Demonstration Accounts

For the evaluation review, realistic demonstration profiles across all three roles are pre-seeded in the database:

| Role | Username | Password | Full Name / Description |
| :--- | :--- | :--- | :--- |
| **Customer (DEFAULT)** | `aditya_k` | `Customer@123` | **Aditya K (Default Login)**, Shirur Park, Vidyanagar, Hubli |
| **Administrator** | `admin` | `Admin@123` | Platform Admin (Full control panel) |
| **Customer** | `priya_sharma` | `Customer@123` | Priya Sharma, Keshwapur, Hubli |
| **Customer** | `rahul_verma` | `Customer@123` | Rahul Verma, Gokul Road, Hubli |
| **Worker (Plumber)** | `rajesh_plumber` | `Worker@123` | Rajesh Kumar, 8 yrs exp, Vidyanagar, Hubli |
| **Worker (Electrician)** | `suresh_electrician` | `Worker@123` | Suresh Gowda, 10 yrs exp, Gokul Road, Hubli |
| **Worker (Carpenter)** | `ramesh_carpenter` | `Worker@123` | Ramesh Acharya, 12 yrs exp, Keshwapur, Hubli |
| **Worker (AC Repair)** | `vikram_acrepair` | `Worker@123` | Vikram Singh, 6 yrs exp, Navanagar, Hubli |
| **Worker (Deep Cleaning)** | `kavita_cleaning` | `Worker@123` | Kavita Murthy, 5 yrs exp, Akshay Park, Hubli |

> **Default Login**: When visiting `http://localhost:3000/login`, **Aditya K** is automatically pre-filled in the login form, and a dedicated 1-click **Log In as Aditya K** button is provided.

---

## 6. How to Run Locally

### Prerequisites
- Node.js (v18+ or v26 verified)
- MySQL Server 8.0 running locally on port 3306

### Quick Launch (Windows Batch File)
Double-click `start-dev.bat` in the project root to launch both the Express backend and the Next.js frontend automatically in separate command windows.

### Manual Launch

#### 1. Backend Setup
```bash
cd backend
npm install
npm run seed     # Seeds categories, demo users, bookings, payments, and reviews
npm run dev      # Starts Express on http://localhost:5000
```

Verify backend health at:
[http://localhost:5000/api/health](http://localhost:5000/api/health)

#### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev      # Starts Next.js on http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 7. Step-by-Step Evaluation Walkthrough

The following sequence demonstrates complete two-sided functionality across real database records:

1. **Browse & Discovery**:
   - Visit [http://localhost:3000](http://localhost:3000) and explore service categories (Plumbing, Electrical, Carpentry, AC Repair, Cleaning).
   - Click **Find Workers** or filter by category (`Plumbing`) and locality (`Koramangala`).
2. **View Worker Profile**:
   - Click **View** on *Rajesh Kumar*. Observe his experience (8 years), rating, past customer reviews, and the **Call** button (`tel:+919844011223`).
3. **Submit Booking Request**:
   - Click **Book Appointment**. Choose a preferred service date, select a time slot, enter service description, and click **Confirm Booking Request**.
4. **Worker Acceptance**:
   - Log out and log in as worker `rajesh_plumber` / `Worker@123`.
   - On the Worker Dashboard, review the **Incoming Booking Request**.
   - Click **Accept Booking**. The status transitions to `accepted`.
5. **Customer Payment Simulation**:
   - Log back in as `priya_sharma`.
   - Navigate to **My Bookings**. See the updated `accepted` status.
   - Click **Settle Payment**. Select **Simulated Digital Payment** and confirm. A transaction reference is recorded in MySQL.
6. **Job Completion & Review**:
   - Log in as `rajesh_plumber` and click **Mark Job Completed**.
   - Log in as `priya_sharma` and click **Write Review** to publish a 5-star rating and comment.
7. **Administration Audit**:
   - Log in as `admin` / `Admin@123`.
   - Access the **Admin Portal** to view real-time platform revenue, total bookings, customer moderation, and grievance tracking.

---

## 8. Known Limitations & Future Enhancements

### Current Version Scope (Major Project Milestone)
- Location discovery utilizes verified city, locality, and PIN code text matching (maps/GPS excluded by design).
- Payments use a secure simulated checkout and offline cash ledger (real gateway credentials like Razorpay are stubbed for evaluation safety).
- Worker appointments are manually confirmed by the professional rather than auto-reserved slots.

### Future Roadmap
- Geolocation and interactive map overlays (Leaflet/Mapbox).
- Document verification and government ID approval workflows for workers.
- Real-time in-app messaging between customer and technician.
- Production payment gateway integration (Razorpay / Stripe Webhooks).
