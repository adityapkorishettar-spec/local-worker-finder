# Local Worker Finder — Major Project Presentation

> **Domain:** Web Engineering / Full-Stack Cloud Architecture  
> **Target Locality:** Hubli, Karnataka  
> **Default Lead Persona:** Aditya K (`aditya_k` / `Customer@123`)  
> **Format:** 11-Topic Project Review Standard  

---

## Slide 1: Project Title
* **Title:** Local Worker Finder
* **Tagline:** A Hyperlocal Service Discovery & Booking Platform Connecting Households with Trusted, Skilled Blue-Collar Professionals in Hubli.
* **Lead Persona:** Aditya K (Customer Lead)
* **Location Scope:** Hubli, Karnataka (Focus Localities: Vidyanagar, Gokul Road, Keshwapur, Shirur Park)
* **Architecture Class:** Multi-Role Web Platform (Customer, Worker, Administrator)

---

## Slide 2: Problem Statement
> *"In rapidly expanding tier-2 urban centers like Hubli, households encounter severe friction in discovering, evaluating, and reliably booking verified skilled tradespeople (plumbers, electricians, appliance technicians), while local workers face unpredictable livelihood, zero digital visibility, and informal exploitation."*

### Key Challenge Breakdown:
1. **Customer Dilemma:** No centralized directory in Hubli; reliance on unvetted street lamp stickers and unverified strangers entering residences.
2. **Technician Dilemma:** Zero digital portfolio or reach; complete vulnerability to middleman cuts; volatile day-to-day income.
3. **Market Dilemma:** Metropolitan aggregator monopolies ignore tier-2 cities; unstandardized pricing leading to constant friction.

---

## Slide 3: Problem Description & Need for the System
### Critical Bottlenecks in the Current Local Ecosystem:
* **Asymmetric Information:** Customers have no visibility into past craftsmanship, customer ratings, or legitimate trade experience before booking.
* **Arbitrary Quotations:** No standardized rate cards exist. Technicians quote arbitrary numbers on-site, producing post-repair billing disputes.
* **Scheduling & Reliability Void:** Uncoordinated verbal agreements lead to frequent technician no-shows and unnotified delays with no tracking.
* **Zero Recourse / Safety Risks:** If property damage occurs or work is substandard, customers have no formal channel for grievance or redressal.

### The Imperative for Local Worker Finder:
* **Hyperlocal Radius Matching:** Matches households directly with technicians based in their specific Hubli locality.
* **Standardized Upfront Pricing:** Workers state transparent fixed or starting rates upfront, eliminating bargaining conflicts.
* **Verified Closed-Loop Accountability:** Reviews and ratings can only be posted after verified job completion, preventing fake feedback.
* **Empowering the Local Blue-Collar Economy:** Equips independent tradespeople with professional digital presence and predictable appointment schedules.

---

## Slide 4: Objectives of the Project
### Primary Objective:
To design, architect, and deploy a responsive, location-bounded web application tailored for Hubli that seamlessly connects households with verified local technicians through transparent discovery, two-sided scheduling, and verifiable reviews.

### Specific Objectives:
1. **Hyperlocal Discovery & Direct Contact:** Implement multi-criteria search allowing residents to filter tradespeople by Hubli locality (Vidyanagar, Gokul Road, Keshwapur) and category with 1-click direct phone dialer (`tel:`).
2. **Structured Two-Sided Booking Engine:** Develop an appointment state machine allowing customers to request time slots and workers to independently inspect, accept, decline, and complete service requests.
3. **Upfront Pricing & Settlement Ledger:** Enforce upfront price transparency (fixed vs starting rate) and provide simulated digital & cash payment accounting with distinct transaction IDs (`TXN-HUBLI-...`).
4. **Platform Trust, Reviews & Moderation:** Build a closed-loop review system restricted to completed bookings, accompanied by an administrator dashboard for category governance and customer complaint resolution.

---

## Slide 5: SDGs and Targets Addressed
### 1. SDG 8: Decent Work & Economic Growth
* **Target 8.5:** Achieve full and productive employment and decent work for all women and men, including for young people and persons with disabilities, and equal pay for work of equal value.
* **Platform Contribution:** Provides informal workers with professional digital identities; eliminates middleman commission cuts (100% earnings to workers); formalizes the blue-collar service sector.

### 2. SDG 9: Industry, Innovation & Infrastructure
* **Target 9.c:** Significantly increase access to information and communications technology and strive to provide universal and affordable access to the Internet.
* **Platform Contribution:** Democratizes modern web tooling to traditional tradespeople through an accessible, clutter-free Apple-minimalist interface; enables self-service availability and booking tracking.

### 3. SDG 11: Sustainable Cities & Communities
* **Target 11.a:** Support positive economic, social, and environmental links between urban, peri-urban, and rural areas by strengthening national and regional development planning.
* **Platform Contribution:** Organizes decentralized neighborhood trade clusters in Hubli; reduces technician transit time & vehicular carbon footprint via locality filters; enhances community economic resilience.

---

## Slide 6: Target Users / Stakeholders
### 1. Customers (Households & Residents)
* **Default Persona:** Aditya K (Resident of Vidyanagar, Hubli)
* **Needs:** Fast, trustworthy discovery of nearby tradespeople, upfront rate quotes, reliable arrival times, and transparent dispute recourse.
* **Core Actions:** Locality search, one-click calling, appointment booking, simulated checkout, and post-service ratings.

### 2. Workers (Skilled Tradespeople)
* **Example Personas:** Rajesh Kumar (Plumber), Suresh M (Electrician)
* **Needs:** Consistent customer leads without commission cuts, calendar scheduling without overlapping jobs, and digital reputation building.
* **Core Actions:** Accept/Decline requests, toggle job progression (`in_progress` → `completed`), and review earnings ledger.

### 3. Platform Administrators
* **Master Persona:** System Administrator (`admin`)
* **Needs:** Platform-wide transparency, fraud prevention, content moderation, and grievance resolution.
* **Core Actions:** Manage service trade categories, inspect complaint tickets, moderate user accounts, and review audit logs.

---

## Slide 7: Existing System and Its Limitations
### Current Approaches in Tier-2 Cities:
1. **Informal Word-of-Mouth:** Relying on friends or apartment security guards who have only 1-2 unreliable phone contacts.
2. **Physical Yellow Pages / Billboards:** Outdated static telephone directories with no operational status, ratings, or pricing visibility.
3. **Pole Advertisements & Pamphlets:** Random telephone stickers pasted on street lamps with zero identity verification or security vetting.
4. **Metropolitan Aggregators (e.g., Urban Company):** Restricted strictly to tier-1 cities (Bengaluru/Mumbai); exorbitant commission cuts that exploit independent tradespeople.

### Critical Limitations & Drawbacks:
* **Zero Locality Indexing:** Cannot determine if an electrician is in Vidyanagar or 15 km away, leading to excessive delays.
* **Unregulated & Disputed Pricing:** No baseline price quotes. Customers are held captive to unpredictable on-site labor demands.
* **No Verifiable Trust Score:** Zero record of past work quality, punctuality, or customer satisfaction history.
* **Complete Lack of Accountability:** No central ledger of service transactions, no customer receipt, and zero redressal for incomplete work.

---

## Slide 8: Proposed System — Local Worker Finder
### 1. Hyperlocal Discovery Engine
* Structured catalog across 7 essential trades (Plumbing, Electrical, Carpentry, Painting, Appliance Repair, Cleaning, Pest Control).
* Locality matching across Hubli clusters (Vidyanagar, Gokul Road, Keshwapur, Shirur Park).
* Multi-parameter sorting: Rating, Starting Price, Experience.
* Direct 1-click `tel:` phone call link.

### 2. Closed-Loop Booking Engine
* Two-sided state machine: Customer requests appointment → Worker receives instant notification → Accepts/Declines → In Progress → Completed.
* Role-based access boundaries preventing booking status tampering.

### 3. Transparent Settlement & Trust Engine
* Dual payment methods: Simulated Online (`TXN-HUBLI-...`) or Cash on Service.
* Verified review loop: review forms are strictly unlocked only after job completion.
* Automated real-time aggregate rating recalculation.
* Administrative dispute ticket investigation and official resolution logging.

---

## Slide 9: Functional and Non-Functional Requirements
### Functional Requirements (FR):
* **FR-1 (Profile Management):** Role-based registration and profile management for Customers, Workers, and Admins; Hubli locality tagging; prefilled evaluation login.
* **FR-2 (Service Catalog Discovery):** Multi-criteria search by trade category, Hubli locality, starting pricing, and rating filters with responsive profile cards.
* **FR-3 (Two-Sided Booking Workflow):** End-to-end appointment scheduling, status lifecycle transitions (`pending`, `confirmed`, `completed`, `cancelled`), and schedule validation.
* **FR-4 (Simulated Payment & Receipts):** Simulated online payment and cash-on-service tracking generating unique transaction identifiers.
* **FR-5 (Review & Grievance Tickets):** 1-to-5 star feedback gated strictly to completed bookings; customer complaint ticketing with admin resolution notes.

### Non-Functional Requirements (NFR):
* **NFR-1 (Performance & Latency):** Sub-1.5 second initial page load; backend responses under 150ms using parameterized multi-table SQL queries.
* **NFR-2 (Usability & Accessibility):** Clean Apple-inspired design system with generous whitespace, high visual hierarchy, and mobile responsive layout.
* **NFR-3 (Reliability & Consistency):** Relational ACID transactions for booking states and ledger payments, eliminating double booking conflicts.
* **NFR-4 (Scalability & Maintainability):** Modular 9-table normalized schema easily expandable to support additional tier-2 cities across Karnataka.
* **NFR-5 (Data Integrity):** Strict foreign-key constraints, cascade protections, and unique constraints ensuring exactly one review per booking.

---

## Slide 10: Sprint Planning & Agile Execution
| Sprint | Name | Duration | Activities | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- |
| **Sprint 1** | Foundation & Relational Schema | Week 1-2 | Design 9-table MySQL schema; entity relationships; scaffold Express backend & Next.js frontend; seed Hubli categories & users. | Working database, health probe, and seeded Hubli accounts. |
| **Sprint 2** | Hyperlocal Discovery & Portals | Week 3 | Develop category catalog, worker detail cards, and dynamic filter by Hubli localities (Vidyanagar, Gokul Road, Keshwapur); direct `tel:` calling link. | Interactive discovery engine and worker profile pages. |
| **Sprint 3** | Booking Lifecycle & Settlements | Week 4 | Two-sided appointment state machine; worker Accept/Decline action panel; simulated checkout with cash/digital ledger. | End-to-end appointment lifecycle from booking to settlement. |
| **Sprint 4** | Trust, Moderation & Final Polish | Week 5 | Closed-loop review submission; admin moderation console for category & complaint resolution; refine Apple UI and responsive layout. | Complete, production-ready web app, ER diagram & docs. |

---

## Slide 11: User Stories & Acceptance Criteria
### User Story 1: Customer Discovery (Aditya K)
* **Story:** *As a customer in Hubli (Aditya K), I want to filter skilled workers by trade and locality (e.g. Vidyanagar), so that I can quickly find an experienced technician with upfront pricing.*
* **Story Points:** 5 Pts
* **Acceptance Criteria:**
  * Dynamic locality & category filter without page reload.
  * Displays starting rate, star rating & experience years.
  * Provides direct 1-click calling link (`tel:`).

### User Story 2: Technician Booking Scheduling
* **Story:** *As a tradesperson (Rajesh Plumber), I want to review incoming service requests and manually accept or decline them, so that I can organize my daily schedule without job overlap.*
* **Story Points:** 5 Pts
* **Acceptance Criteria:**
  * Real-time notification badge on worker dashboard.
  * Displays appointment date, slot, address & repair note.
  * 1-click Accept / Decline immediately updates booking state.

### User Story 3: Closed-Loop Verified Review
* **Story:** *As a customer, I want to submit a 1-to-5 star review only after my booking is marked completed, so that future users can rely on honest, authentic feedback.*
* **Story Points:** 3 Pts
* **Acceptance Criteria:**
  * Review form remains locked until status is `completed`.
  * Database enforces maximum of 1 review per booking (Unique Key).
  * Live average rating re-calculated automatically in MySQL.

### User Story 4: Admin Grievance Resolution
* **Story:** *As a platform administrator, I want to review customer complaints and document formal resolution notes, so that platform integrity and dispute neutrality are upheld.*
* **Story Points:** 3 Pts
* **Acceptance Criteria:**
  * Admin complaint portal displays customer, worker & booking info.
  * Ability to inspect issue details and post official resolution text.
  * Marks status from `open` to `resolved` in real time.
