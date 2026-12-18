# Local Worker Finder — Complete System & Architecture Documentation

**Product Name:** Local Worker Finder  
**Target Location:** Hubli, Karnataka, India  
**Default Evaluation Profile:** Aditya K (`aditya_k`)  
**Project Classification:** Academic Major Project / Full-Stack Production Architecture  

---

## 1. Executive Summary & Problem Statement

In developing commercial hubs such as **Hubli**, discovering reliable, skilled local tradespeople (plumbers, electricians, carpenters, AC technicians, appliance repairers, and painters) is traditionally characterized by informal word-of-mouth, lack of price transparency, unverified service claims, and friction in scheduling appointments.

**Local Worker Finder** is a location-based service discovery and appointment management platform. It bridges the gap between urban households and verified local technical professionals through:
1. **Locality-Centric Search & Discovery**: Finding professionals by trade category across Hubli neighborhoods (Vidyanagar, Gokul Road, Keshwapur, Shirur Park, Navanagar, etc.).
2. **Transparent Evaluation**: Viewing genuine customer reviews, verifiable experience, pricing models, and direct phone contact.
3. **Structured Two-Sided Booking**: A state-machine-driven appointment workflow (Request $\rightarrow$ Pending $\rightarrow$ Accepted/Rejected $\rightarrow$ In Progress $\rightarrow$ Completed $\rightarrow$ Reviewed).
4. **Demonstration Settlement**: Simulated online digital payments and cash settlement recording with database ledger persistence.
5. **Administrative Moderation**: Platform statistics, user access toggles, category management, and customer grievance redressal.

---

## 2. Complete Technology Stack

```mermaid
flowchart TD
    subgraph ClientLayer["Frontend Client (Port 3000)"]
        A["Next.js 14 App Router"]
        B["React 18 + TypeScript"]
        C["Tailwind CSS (Apple Design)"]
        D["Lucide React Icons"]
        E["AuthContext + LocalStorage"]
    end

    subgraph Gateway["Communication & Proxy"]
        F["Next.js Rewrite Proxy: /api/* -> :5000/api/*"]
        G["HTTP-Only Session Cookies + JWT Header"]
    end

    subgraph ServerLayer["Backend API Server (Port 5000)"]
        H["Express.js + Node.js (TypeScript)"]
        I["Zod Schema Validation Middleware"]
        J["RBAC & Session Authentication"]
        K["Controllers & Business Services"]
    end

    subgraph DataLayer["Relational Persistence (Port 3306)"]
        L["MySQL Server 8.0"]
        M["mysql2/promise Connection Pool"]
        N["InnoDB ACID Transactions"]
    end

    ClientLayer --> Gateway
    Gateway --> ServerLayer
    ServerLayer --> DataLayer
```

### 2.1 Frontend Framework & Tooling
* **Next.js 14 (App Router)**: Utilizing server-side rendering (SSR), client-side routing, static site generation (SSG) for discovery pages, and dynamic route parameters (e.g. `/workers/[id]`, `/customer/payment/[id]`).
* **React 18 & TypeScript**: Component-based user interface with compile-time type safety, custom hooks, and shared interfaces.
* **Tailwind CSS**: Apple-inspired design system:
  * Restrained palette: `#F8F9FA` background, `#FFFFFF` card surfaces, `#171717` primary typography, `#737373` muted text, `#2563EB` primary action accent.
  * Generous whitespace, subtle shadows (`0 4px 12px rgba(0,0,0,0.05)`), rounded corners (`rounded-2xl`, `rounded-3xl`), and responsive breakpoints for mobile, tablet, and desktop.
* **Lucide React**: Clean, modern vector iconography without emoji or distracting graphics.

### 2.2 Backend Architecture & APIs
* **Node.js & Express.js**: RESTful service architecture organized into modular routers, controllers, services, middleware, and validators.
* **TypeScript & tsx**: Strict typing for API requests, database queries, and response payloads.
* **Zod Validation**: Robust schema validation for authentication credentials, booking requests, status transitions, review ratings, and complaints.
* **bcryptjs**: 10-round salted cryptographic password hashing (zero plaintext storage).
* **jsonwebtoken & cookie-parser**: Stateless, tamper-proof session tokens issued as HTTP-only cookies (`lwf_session`) alongside fallback Bearer headers.

### 2.3 Database Management
* **MySQL Server 8.0**: Industry-standard relational DBMS utilizing the InnoDB storage engine for ACID compliance, referential integrity via foreign keys, and performant B-tree indexes.
* **mysql2/promise**: High-performance Node.js MySQL driver utilizing non-blocking connection pooling (up to 15 concurrent pooled connections) and parameterized prepared statements preventing SQL injection.

---

## 3. How the Frontend, Backend, and Database Are Linked

### 3.1 Reverse Proxy & Communication Link
* The Next.js frontend runs on `http://localhost:3000`.
* The Express backend API runs on `http://localhost:5000`.
* In `frontend/next.config.mjs`, a **reverse proxy rewrite rule** is defined:
  ```javascript
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://127.0.0.1:5000/api/:path*',
      },
    ];
  }
  ```
* **Why this is critical**:
  1. The browser makes requests directly to `/api/*` on origin `3000`.
  2. Eliminates CORS cross-origin blocking in strict browsers.
  3. Seamlessly sets and passes **HTTP-only session cookies** across client and server.
  4. Both client and server can run on separate ports during local development while functioning as a unified domain.

### 3.2 Authentication & Session Flow
```mermaid
sequenceDiagram
    autonumber
    actor Customer as User (Aditya K)
    participant Client as Next.js (Port 3000)
    participant API as Express API (Port 5000)
    participant DB as MySQL Database

    Customer->>Client: Open /login (Aditya K prefilled)
    Client->>API: POST /api/auth/login { username, password }
    API->>DB: SELECT * FROM users WHERE username = 'aditya_k'
    DB-->>API: Returns user record + password_hash
    API->>API: bcrypt.compare(password, password_hash)
    API->>DB: SELECT * FROM customer_profiles WHERE user_id = ?
    DB-->>API: Returns Customer Profile (Hubli, Vidyanagar)
    API->>API: Sign JWT with user_id, role='customer'
    API-->>Client: Set-Cookie: lwf_session (HTTP-Only) + JSON User
    Client->>Client: Store user in AuthContext & redirect to /customer/dashboard
```

### 3.3 Search & Discovery Query Flow
* When a user searches for *"Plumber"* in *"Vidyanagar"*:
  1. Frontend navigates to `/workers?category=plumbing&locality=Vidyanagar`.
  2. Frontend client triggers `GET /api/workers?category=plumbing&locality=Vidyanagar`.
  3. Express executes an optimized parameterized SQL query:
     ```sql
     SELECT wp.*, sc.name AS categoryName,
            ROUND(COALESCE(AVG(r.rating), 0), 1) AS averageRating,
            COUNT(r.id) AS totalReviews
     FROM worker_profiles wp
     JOIN users u ON u.id = wp.user_id
     JOIN service_categories sc ON sc.id = wp.category_id
     LEFT JOIN reviews r ON r.worker_id = wp.user_id
     WHERE u.is_active = true AND sc.slug = ? AND wp.locality LIKE ?
     GROUP BY wp.id, sc.id
     ORDER BY averageRating DESC;
     ```
  4. Aggregated ratings and worker records are returned as JSON and rendered into Apple-style cards.

---

## 4. Relational Database Schema Design

The `local_worker_finder` database consists of **9 normalized tables**:

```mermaid
erDiagram
    users ||--o| customer_profiles : "has"
    users ||--o| worker_profiles : "has"
    service_categories ||--o{ worker_profiles : "categorizes"
    service_categories ||--o{ bookings : "categorizes"
    users ||--o{ bookings : "customer requests"
    users ||--o{ bookings : "worker receives"
    bookings ||--o| payments : "settles"
    bookings ||--o| reviews : "rates"
    users ||--o{ complaints : "customer files"
    users ||--o{ notifications : "receives"

    users {
        int id PK
        varchar username UK
        varchar password_hash
        enum role "customer,worker,admin"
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
        enum pricing_type "fixed,starting"
        decimal service_price
        varchar locality
        varchar city
    }

    service_categories {
        int id PK
        varchar name UK
        varchar slug UK
        varchar icon
        text description
        boolean is_active
    }

    bookings {
        int id PK
        int customer_id FK
        int worker_id FK
        int service_category_id FK
        date requested_date
        varchar requested_time
        decimal service_amount
        enum status "pending,accepted,rejected,in_progress,completed,cancelled"
        enum payment_status "pending,paid,failed,refunded"
    }

    payments {
        int id PK
        int booking_id FK
        decimal amount
        enum payment_method "simulated_online,offline_cash"
        varchar transaction_reference
        enum payment_status "pending,paid,failed,refunded"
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
        enum status "open,under_review,resolved,rejected"
        text admin_notes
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

## 5. Booking Workflow State Machine

The platform strictly enforces valid status transitions on the backend to prevent unauthorized state manipulation:

```mermaid
stateDiagram-v2
    [*] --> Pending: Customer submits Booking Request
    Pending --> Accepted: Worker manually accepts
    Pending --> Rejected: Worker declines (with reason)
    Pending --> Cancelled: Customer cancels request

    Accepted --> In_Progress: Worker starts job on-site
    Accepted --> Completed: Worker finishes service
    Accepted --> Cancelled: Customer cancels before start

    In_Progress --> Completed: Worker finishes service
    
    Completed --> Paid: Customer settles via Simulated Online / Cash
    Completed --> Reviewed: Customer submits 1-5 Star Review

    Rejected --> [*]
    Cancelled --> [*]
    Reviewed --> [*]
```

### Access Control & Integrity Checks
* **Customers** can only view their own bookings and can only cancel `pending` or `accepted` bookings. Customers cannot approve or complete their own bookings.
* **Workers** can only accept, reject, start, or complete bookings assigned directly to their user ID.
* **Reviews** can only be created by the customer associated with a booking that has reached `status = 'completed'`, enforced by a unique constraint `UNIQUE KEY (booking_id)` in MySQL.
* **Database Transactions**: Operations creating bookings, processing payments, or submitting reviews are wrapped in `conn.beginTransaction() ... conn.commit()` blocks with automatic rollback on error.

---

## 6. Simulated Payment Engine

To ensure evaluation safety without exposing financial gateway keys or collecting real sensitive banking data, a simulated checkout system is implemented:

1. **Simulated Online Digital Payment**:
   * Customer reviews the service breakdown.
   * Selecting simulated payment generates a verifiable reference string: `TXN-HUBLI-<bookingId>-<timestamp>`.
   * The payment record is inserted into `payments` table with status `'paid'`.
   * Booking `payment_status` is updated to `'paid'`.
   * An in-app receipt is displayed and a notification is dispatched to the worker.
2. **Offline Cash Payment**:
   * Customer selects cash on service.
   * Generates a reference: `CASH-HUBLI-<bookingId>-<timestamp>`.
   * Records cash settlement in database ledger for worker earnings accounting.
3. **Safety Disclaimers**: Clear visual alerts are rendered stating that no actual money is transferred and no real card numbers or UPI PINs should be entered.

---

## 7. Role Functionality Breakdown

### A. Customer Role (Default: Aditya K)
* Browse and search Hubli tradespeople by category, locality, experience, and price.
* View worker profiles with live ratings and direct `tel:` click-to-call links.
* Submit booking requests with requested date, time slot, and service address.
* Customer Dashboard displaying pending, active, and completed appointments.
* Settle payments via simulated online checkout or cash recording.
* Write authentic 1 to 5-star reviews for completed jobs.
* Submit formal complaints and track administrative resolution.

### B. Worker Role (e.g. Rajesh Kumar, Suresh Gowda)
* Professional Dashboard with incoming appointment request notifications.
* Accept or decline pending booking requests.
* Transition confirmed bookings to *"In Progress"* and *"Completed"*.
* Manage professional profile: adjust service rates (Fixed vs. Starting), experience years, service description, and trade category.
* Dedicated **Earnings & Transactions** ledger detailing digital vs. cash revenue.
* View authentic customer reviews and feedback breakdown.

### C. Administrator Role (`admin`)
* Real-time platform KPI statistics: total customers, workers, bookings, completed jobs, and total recorded revenue.
* User moderation: search customers and workers; toggle account status (`is_active = true/false`).
* Service category directory: add new trade categories and toggle active status.
* Centralized complaints desk: review customer grievances, update status (`under_review`, `resolved`, `rejected`), and persist administrative notes.
* Platform-wide booking and payment audit logs.

---

## 8. Directory Structure

```
local-worker-finder/
├── frontend/                               # Next.js 14 Web Application
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx             # Login (Pre-filled as Aditya K)
│   │   │   └── register/page.tsx          # Dual Customer & Worker registration
│   │   ├── customer/
│   │   │   ├── dashboard/page.tsx         # Customer home, KPIs, recent bookings
│   │   │   ├── bookings/page.tsx          # Booking history, cancellation, review modal
│   │   │   ├── payment/[id]/page.tsx      # Simulated checkout & printable receipt
│   │   │   └── complaints/page.tsx        # Grievance submission & status tracking
│   │   ├── worker/
│   │   │   ├── dashboard/page.tsx         # Worker home, incoming alerts, KPIs
│   │   │   ├── bookings/page.tsx          # Request acceptance & job completion actions
│   │   │   ├── earnings/page.tsx          # Digital & cash revenue ledger
│   │   │   ├── profile/page.tsx           # Rate and specialization management
│   │   │   └── reviews/page.tsx           # Customer review inspection
│   │   ├── admin/
│   │   │   ├── dashboard/page.tsx         # Live platform metrics & summary tables
│   │   │   ├── customers/page.tsx         # Customer moderation & deactivation
│   │   │   ├── workers/page.tsx           # Worker moderation & category review
│   │   │   ├── categories/page.tsx        # Service trade categories management
│   │   │   ├── complaints/page.tsx        # Grievance investigation & notes
│   │   │   ├── payments/page.tsx          # Master payment transaction log
│   │   │   ├── bookings/page.tsx          # Master booking audit log
│   │   │   └── reviews/page.tsx           # Master reviews overview
│   │   ├── services/page.tsx              # Public service categories directory
│   │   ├── workers/
│   │   │   ├── page.tsx                   # Service discovery & search/filter grid
│   │   │   └── [id]/page.tsx              # Detailed worker profile & reviews
│   │   ├── globals.css                    # Tailwind directives & Apple scrollbars
│   │   └── layout.tsx                     # Global App layout, Navbar, and Footer
│   ├── components/
│   │   ├── ui/                            # Button, Badge, Card, Input, Modal
│   │   ├── layout/                        # Navbar, Footer
│   │   ├── workers/                       # WorkerCard
│   │   └── bookings/                      # BookingModal
│   ├── lib/
│   │   ├── api.ts                         # Fetch client with cookie credentials
│   │   ├── auth-context.tsx               # Global user authentication context
│   │   └── utils.ts                       # Currency and date formatters
│   ├── types/index.ts                     # TypeScript shared client types
│   ├── next.config.mjs                    # Reverse proxy API configuration
│   └── package.json
│
├── backend/                                # Express REST API Application
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.ts                      # mysql2/promise connection pool
│   │   │   └── env.ts                     # Typed environment variables
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts         # Register, login, logout, me, updateProfile
│   │   │   ├── worker.controller.ts       # Discovery query, worker profile, categories
│   │   │   ├── booking.controller.ts      # Bookings, payments, reviews, complaints
│   │   │   └── admin.controller.ts        # Dashboard metrics, moderation, audit
│   │   ├── middleware/
│   │   │   ├── auth.ts                    # JWT verification & requireRole() RBAC
│   │   │   └── errorHandler.ts            # Centralized exception & Zod error handling
│   │   ├── routes/
│   │   │   ├── auth.routes.ts             # /api/auth/*
│   │   │   ├── worker.routes.ts           # /api/workers/*
│   │   │   ├── category.routes.ts         # /api/categories/*
│   │   │   ├── booking.routes.ts          # /api/bookings/*
│   │   │   ├── notification.routes.ts     # /api/notifications/*
│   │   │   └── admin.routes.ts            # /api/admin/*
│   │   ├── scripts/
│   │   │   └── seed.ts                    # Hubli database seeder (bcrypt passwords)
│   │   ├── validators/
│   │   │   ├── auth.validator.ts          # Zod validation schemas
│   │   │   └── booking.validator.ts       # Booking validation schemas
│   │   └── server.ts                      # Express app setup, CORS, /api/health
│   ├── .env                               # Database host, port, credentials
│   ├── tsconfig.json
│   └── package.json
│
├── database/
│   ├── schema.sql                         # Full normalized DDL schema
│   └── seed.sql                           # Categories and basic seeds
│
├── start-dev.bat                          # One-click Windows starter script
├── seed-db.bat                            # One-click Windows database seeder
├── README.md                              # Project setup & demo accounts
└── PROJECT_DOCUMENTATION.md               # This comprehensive documentation file
```

---

## 9. Demonstration Credentials Table (Hubli)

| Role | Username | Password | Full Name / Description | City & Locality |
| :--- | :--- | :--- | :--- | :--- |
| **Customer (DEFAULT)** | `aditya_k` | `Customer@123` | **Aditya K (Default Evaluation Account)** | Shirur Park, Vidyanagar, Hubli |
| **Administrator** | `admin` | `Admin@123` | Master Administrator (Operations Desk) | Hubli Central |
| **Worker (Plumber)** | `rajesh_plumber` | `Worker@123` | Rajesh Kumar (8 yrs exp, ₹349 rate) | Vidyanagar, Hubli |
| **Worker (Electrician)** | `suresh_electrician` | `Worker@123` | Suresh Gowda (10 yrs exp, ₹299 rate) | Gokul Road, Hubli |
| **Worker (Carpenter)** | `ramesh_carpenter` | `Worker@123` | Ramesh Acharya (12 yrs exp, ₹449 rate) | Keshwapur, Hubli |
| **Worker (AC Repair)** | `vikram_acrepair` | `Worker@123` | Vikram Singh (6 yrs exp, ₹449 rate) | Navanagar, Hubli |
| **Worker (Cleaning)** | `kavita_cleaning` | `Worker@123` | Kavita Murthy (5 yrs exp, ₹549 rate) | Akshay Park, Hubli |
| **Customer** | `priya_sharma` | `Customer@123` | Priya Sharma | Keshwapur, Hubli |
| **Customer** | `rahul_verma` | `Customer@123` | Rahul Verma | Gokul Road, Hubli |

---

## 10. Verification & Execution Status

1. **Database Connectivity**: Connected to local native MySQL Server 8.0 on port 3306 using database `local_worker_finder`.
2. **Backend Server**: Actively running on `http://localhost:5000` with health check verified at `http://localhost:5000/api/health`.
3. **Frontend Server**: Actively running on `http://localhost:3000` with production App Router compilation verified across all 24 pages.
4. **End-to-End Workflow**: Fully verified through automated scripts testing registration, login, worker discovery, booking creation, acceptance, payment confirmation, and rating submission against live database tables.
