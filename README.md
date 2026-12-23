# Local Worker Finder

A hyperlocal service discovery and booking web platform connecting residents in **Hubli, Karnataka** with trusted local skilled professionals. Built with a clean separation between a **Next.js 14 (App Router)** frontend, an **Express.js + TypeScript** REST API backend, a normalized **MySQL 8.0** database, and a **Selenium WebDriver 4** automated test suite.

**GitHub Repository:** https://github.com/adityapkorishettar-spec/local-worker-finder

---

## 1. Project Description & Features

In growing tier-2 cities such as Hubli (covering localities including Vidyanagar, Gokul Road, Keshwapur, Shirur Park, Navanagar, Deshpande Nagar, Akshay Park, Unkal, Old Hubli, and Bengeri), finding reliable household technicians—such as plumbers, electricians, carpenters, painters, AC technicians, cleaners, and appliance repairers—is often informal and unverified.

**Local Worker Finder** solves this through three dedicated role-based portals:

### Customer Features
- Register and log in securely using typed username and password authentication.
- Browse 7 service categories and filter workers by keyword, profession, Hubli locality, minimum experience, maximum price, and sort order (rating, price, experience).
- Inspect individual worker profiles (`/workers/[id]`) with experience, pricing type (`fixed` or `starting`), customer reviews, and 1-click direct telephone links (`tel:`).
- Submit booking requests specifying requested date, time, work description, and service address.
- Track booking lifecycle states (`pending`, `accepted`, `rejected`, `in_progress`, `completed`, `cancelled`) and cancel eligible bookings.
- Complete **simulated online checkout** or record **offline cash** payment with database-persisted transaction references (`TXN-HUBLI-...`).
- Submit verified 1–5 star ratings and reviews (strictly one review per completed booking).
- File customer complaints and view in-app notifications.

### Worker Features
- Register a professional profile with trade category, experience years, pricing type (`fixed` / `starting`), rate, Hubli locality, and profile photo upload.
- View incoming booking requests and manually **Accept**, **Reject**, mark **In Progress**, or mark **Completed**.
- View earnings/payment records (`simulated_online` / `offline_cash`), customer reviews, and booking notifications.

### Administrator Features
- Access live database-computed KPI statistics (`/admin/dashboard`: total customers, workers, bookings, revenue, unresolved complaints).
- View, search, and enable/disable customer and worker accounts.
- Create/manage trade service categories and inspect platform bookings and payment records.
- Investigate customer complaints and record resolution status (`open`, `under_review`, `resolved`, `rejected`) and admin notes.

---

## 2. Technology Stack & Dependencies

### Core Runtime & Dependencies

| Layer | Package / Tool | Purpose |
| :--- | :--- | :--- |
| **Frontend (`frontend/package.json`)** | `next` (`14.2.24`), `react` (`18.3.1`), `react-dom` (`18.3.1`), `typescript` (`5.7.3`) | Next.js App Router SSR/client UI & routing |
| **Frontend Styling & UI** | `tailwindcss` (`3.4.17`), `lucide-react` (`0.475.0`), `clsx`, `tailwind-merge` | Apple-inspired minimal responsive UI & vector icons |
| **Backend (`backend/package.json`)** | `express` (`4.21.2`), `tsx` (`4.19.3`), `typescript` (`5.7.3`), `cors`, `dotenv` | Modular TypeScript REST API on port `5000` |
| **Database & Auth (`backend/package.json`)** | `mysql2` (`3.12.0`), `bcryptjs` (`2.4.3`), `jsonwebtoken` (`9.0.2`), `cookie-parser`, `zod` (`3.24.2`), `multer` (`1.4.5-lts.1`), `date-fns` | MySQL 8.0 connection pool, bcrypt hashing, HTTP-only JWT cookies, Zod validation, photo uploads |
| **Automated QA (`Selenium/requirements.txt`)** | `selenium` (`>=4.20.0`, tested on `4.55.0`), Python `3.10+`, Google Chrome | Headless/headed browser E2E testing (`unittest` + Selenium Manager) |

---

## 3. Repository Structure

```text
local-worker-finder/
├── frontend/                   # Next.js 14 App Router client (http://localhost:3000)
│   ├── app/                    # Public, Auth, Customer, Worker & Admin pages
│   ├── components/             # Reusable UI, navigation, modals, worker & booking cards
│   ├── lib/                    # API client (fetchApi), AuthContext, formatters
│   ├── types/                  # Shared TypeScript interfaces
│   └── package.json
├── backend/                    # Express REST API server (http://localhost:5000)
│   ├── src/
│   │   ├── config/             # MySQL pool (mysql2/promise) & env loader
│   │   ├── controllers/        # Auth, Worker, Booking & Admin business logic
│   │   ├── middleware/         # JWT session auth, RBAC guards, Multer, error handler
│   │   ├── routes/             # /api/auth, /api/workers, /api/categories, /api/bookings, /api/admin, /api/notifications
│   │   ├── validators/         # Zod request validation schemas
│   │   ├── scripts/seed.ts     # Idempotent Hubli demonstration data seeder
│   │   └── server.ts           # Entry point & /api/health endpoint
│   ├── .env.example
│   └── package.json
├── database/
│   ├── schema.sql              # 9-table BCNF MySQL schema with FKs, indexes & constraints
│   └── seed.sql                # Reference SQL seed categories
├── Selenium/
│   ├── test_local_worker_finder.py   # 8 automated Selenium unittest test cases
│   ├── run_tests.py                  # Runner generating logs & execution_summary.json
│   ├── requirements.txt              # Selenium dependency
│   ├── .env.example                  # Test credential template
│   └── README.md
├── PROJECT_DOCUMENTATION.md    # Detailed architecture & relational flow documentation
├── PRESENTATION.md             # Project presentation summary
├── start-dev.bat               # Windows script to start backend & frontend dev servers
├── seed-db.bat                 # Windows script to seed MySQL database
└── README.md
```

---

## 4. Setup, Installation & Running Locally

### Prerequisites
- **Node.js** `v18+` (includes `npm`)
- **MySQL Server 8.0** running locally on port `3306`
- **Python 3.10+** and **Google Chrome** *(required only for running the Selenium test suite)*

### Step 1: Clone the Repository
```bash
git clone https://github.com/adityapkorishettar-spec/local-worker-finder.git
cd local-worker-finder
```

### Step 2: Configure & Initialize the MySQL Database
1. Create the database schema using [database/schema.sql](database/schema.sql):
   ```bash
   mysql -u root -p < database/schema.sql
   ```
2. Create `backend/.env` from [backend/.env.example](backend/.env.example) and enter your MySQL password:
   ```env
   PORT=5000
   NODE_ENV=development
   CLIENT_URL=http://localhost:3000

   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=local_worker_finder

   JWT_SECRET=your_jwt_secret_key_change_in_production
   JWT_EXPIRES_IN=7d
   COOKIE_NAME=lwf_session
   ```

### Step 3: Install Dependencies & Seed Demo Data

**Backend (`http://localhost:5000`):**
```bash
cd backend
npm install
npm run seed
npm run dev
```
*(For production mode after code changes: run `npm run build` then `npm start`.)*

Verify backend health in your browser or terminal:
- `http://localhost:5000/api/health` → returns `{"status":"healthy","database":"connected"}`

**Frontend (`http://localhost:3000`):**
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
*(For production mode: run `npm run build` then `npm start`.)*

**Windows Quick Launcher:**
On Windows, you can double-click [start-dev.bat](start-dev.bat) after completing `npm install` and database setup to launch both servers in separate Command Prompt windows.

Open `http://localhost:3000` in Google Chrome.

---

## 5. Login Credentials (Seeded Demonstration Accounts)

Authentication uses typed username and password credentials (`POST /api/auth/login`) with `bcryptjs` verification and HTTP-only `lwf_session` cookies. No 1-click quick-login bypass buttons are enabled.

### Administrator Account
| Role | Username | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin` | `Admin@123` | Full platform operations dashboard (`/admin/dashboard`) |

### Customer Accounts (Hubli)
| Full Name | Username | Password | Locality |
| :--- | :--- | :--- | :--- |
| **Aditya K** *(Default Prefilled)* | `aditya_k` | `Customer@123` | Vidyanagar, Hubli |
| **Priya Sharma** | `priya_sharma` | `Customer@123` | Keshwapur, Hubli |
| **Rahul Verma** | `rahul_verma` | `Customer@123` | Gokul Road, Hubli |
| **Ananya Iyer** | `ananya_iyer` | `Customer@123` | Akshay Park, Hubli |
| **Amit Patel** | `amit_patel` | `Customer@123` | Navanagar, Hubli |
| **Sneha Reddy** | `sneha_reddy` | `Customer@123` | Deshpande Nagar, Hubli |

### Worker Accounts (Hubli)
| Full Name | Category | Username | Password | Locality |
| :--- | :--- | :--- | :--- | :--- |
| **Rajesh Kumar** | Plumbing | `rajesh_plumber` | `Worker@123` | Vidyanagar |
| **Suresh Gowda** | Electrical | `suresh_electrician` | `Worker@123` | Gokul Road |
| **Ramesh Acharya** | Carpentry | `ramesh_carpenter` | `Worker@123` | Keshwapur |
| **Manoj Kumar** | Painting | `manoj_painter` | `Worker@123` | Shirur Park |
| **Vikram Singh** | AC Repair | `vikram_acrepair` | `Worker@123` | Navanagar |
| **Kavita Murthy** | Cleaning | `kavita_cleaning` | `Worker@123` | Akshay Park |
| **Dinesh Rao** | Appliance Repair | `dinesh_appliance` | `Worker@123` | Deshpande Nagar |
| **Arun Patil** | Plumbing | `arun_plumber` | `Worker@123` | Unkal |
| **Deepak N** | Electrical | `deepak_electrician` | `Worker@123` | Old Hubli |
| **Sunil Sharma** | Carpentry | `sunil_carpenter` | `Worker@123` | Bengeri |

---

## 6. Running the Automated Selenium Test Suite

With MySQL, the backend (`:5000`), and the frontend (`:3000`) running, see [Selenium/README.md](Selenium/README.md):

```bat
cd /d "c:\local worker finder\Selenium"
py -m venv .venv
.venv\Scripts\activate
python -m pip install --upgrade pip
pip install -r requirements.txt
copy .env.example .env
```
Update `Selenium/.env` with valid test account passwords, then run:
```bat
python run_tests.py
```
This runs all 8 `unittest` + Selenium WebDriver scenarios (landing page, manual login form check, empty/invalid validation, customer/worker/admin dashboard logins, and Hubli worker search filter) and writes results to `Selenium/evidence/`.

---

## 7. Quick Evaluation Walkthrough

1. Visit `http://localhost:3000/workers` and filter by **Category** (`Plumbing`) and **Locality** (`Vidyanagar`).
2. Open *Rajesh Kumar* to view his experience (`8` years), starting rate (`₹349`), customer review, and `tel:` call button.
3. Log in at `/login` as `aditya_k` / `Customer@123` (or register a new customer at `/register`) and submit a booking request.
4. Log out, sign in as `rajesh_plumber` / `Worker@123`, and accept/complete the booking on `/worker/bookings`.
5. Sign back in as the customer to complete simulated payment and submit a 1–5 star review.
6. Sign in as `admin` / `Admin@123` to audit KPIs, manage categories/users, and review complaints.

---

## 8. Documentation & Related Files

- **System & Architecture Docs:** [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md)
- **Database Schema SQL:** [database/schema.sql](database/schema.sql)
- **Selenium Automation Guide:** [Selenium/README.md](Selenium/README.md)
- **Presentation Notes:** [PRESENTATION.md](PRESENTATION.md)
