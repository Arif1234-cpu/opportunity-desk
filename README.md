# OpportunityDesk — Student Scholarship & Opportunity Discovery Platform

**OpportunityDesk** is a transparent, full-stack scholarship discovery platform engineered from scratch. It is designed to help students discover scholarships, understand eligibility without false promises, track application deadlines, bookmark opportunities, and manage submissions through an interactive pipeline.

The platform was built with an initial focus on **Aligarh Muslim University (AMU) students, AMU-specific scholarships, Uttar Pradesh government schemes, and relevant national / private scholarships**, with an extensible architecture designed for other universities and colleges.

---

## 1. Key Principles & Data Integrity

- **Original Data Preservation:** All 47 records from the supplied extracted normalized document dataset are preserved with original names, providers, amounts, eligibility notes, source-page citations, and data quality caveats.
- **Honest Cycle Statuses:** No opportunity is marked as "Open" merely because it was documented in a university notice. Historical notices are kept distinct from verified active cycles. Past deadlines are never reused as current deadlines.
- **Grants vs. Repayable Loans:** Interest-free repayable loans (**Qard-e-Hasna**, such as the MSUS Merit-cum-Means awards) are clearly labeled and separated from non-repayable grants.
- **Transparent Rule-Based Eligibility Engine:** Instead of opaque or probabilistic matching, student profiles are evaluated with explicit checks across institution, study level, degree course, year of study, academic score, family income, and social category. Every scholarship evaluation produces a checklist explaining exactly why each criterion passed, failed, or requires further verification.
- **No Fabricated Data or Fake Statistics:** All statistics on the dashboard and homepage reflect actual database records.

---

## 2. Platform Architecture

```
OpportunityDesk/
├── server/                                # Express + Node.js Backend
│   ├── config/                            # Database connection configs
│   ├── data/
│   │   ├── initialScholarships.json       # 47 records from supplied PDF dataset
│   │   ├── expandedScholarships.json      # Researched additions (NSP, UP, AMU funds, Corporate)
│   │   └── database.json                  # Persistent JSON storage engine
│   ├── middleware/
│   │   └── auth.js                        # JWT verification & admin role authorization
│   ├── routes/
│   │   ├── scholarships.js                # Search, filtering, CRUD, and cycle management
│   │   ├── eligibility.js                 # Rule-based eligibility matching endpoint
│   │   ├── auth.js                        # Registration, login, profile updates, secure admin setup
│   │   ├── user.js                        # Saved opportunities and application tracking CRUD
│   │   └── admin.js                       # System metrics, audit scanner, community submissions
│   ├── utils/
│   │   ├── eligibilityEngine.js           # Deterministic eligibility evaluation engine
│   │   └── jsonStore.js                   # Atomic file-backed persistence engine
│   ├── seed.js                            # Database initialization & seeding script
│   ├── server.js                          # Express server entrypoint (serves API & static build)
│   └── testServer.js                      # Automated API integration test runner
│
├── src/                                   # React + Vite Frontend
│   ├── components/
│   │   ├── Navbar.jsx                     # Sticky navigation bar with authentication indicators
│   │   ├── Footer.jsx                     # Footer with data standards and AMU context
│   │   ├── ScholarshipCard.jsx            # Card with award, status, and criteria summary
│   │   ├── CycleStatusBadge.jsx           # Explicit status badges (Open, Closed, Historical, etc.)
│   │   └── HonestNoticeBanner.jsx         # Sticky banner stating cycle integrity policy
│   ├── pages/
│   │   ├── Home.jsx                       # Landing page with hero search, categories, and metrics
│   │   ├── FindScholarships.jsx           # Filterable scholarship directory with live search
│   │   ├── ScholarshipDetail.jsx          # Dedicated detail view with full source citations
│   │   ├── EligibilityMatching.jsx        # Interactive profile builder & match breakdown
│   │   ├── SavedScholarships.jsx          # Bookmarked opportunities view
│   │   ├── MyApplications.jsx             # Application tracker (Interested → Applied → Selected)
│   │   ├── AdminDashboard.jsx             # Server-authorized management dashboard
│   │   ├── Login.jsx                      # Authentication form with one-click test credentials
│   │   └── Register.jsx                   # Student account registration form
│   ├── context/
│   │   └── AuthContext.jsx                # Global authentication, profile, and bookmark state
│   ├── services/
│   │   └── api.js                         # Centralized fetch client communicating with backend
│   ├── App.jsx                            # Application shell and tab router
│   ├── index.css                          # Clean, modern light-theme stylesheet
│   └── main.jsx                           # React DOM bootstrap
│
├── index.html                             # HTML entrypoint with Inter typography
├── vite.config.js                         # Vite config with backend API proxy (/api)
└── package.json                           # Scripts and dependencies
```

---

## 3. Technology Stack

- **Frontend:** React 18, Vite 6, Lucide React icons.
- **Backend:** Node.js 25, Express 5, CORS, JSON Web Tokens (JWT), BcryptJS.
- **Database & Storage:**
  - Robust dual-mode storage: Runs out-of-the-box using an atomic file-backed JSON engine (`server/data/database.json`), requiring zero external database configuration.
  - Fully compatible with MongoDB via Mongoose when `MONGODB_URI` is provided in `.env`.
- **UI Design:** Pure light-theme interface with accessible contrast, clean typography, responsive layout, and distinct color-coded status badges.

---

## 4. Getting Started & Installation

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Initialize & Seed the Database
Run the seed script to load the 47 supplied dataset records, verified expanded schemes, and test accounts:
```bash
npm run seed
```

### Step 3: Start the Backend Server
```bash
npm run server
```
The server will start on `http://localhost:5000`.
- API Health Check: `http://localhost:5000/api/health`
- Directory API: `http://localhost:5000/api/scholarships`

### Step 4: Start the Frontend (Development Mode)
In another terminal:
```bash
npm run dev
```
Open `http://localhost:3000` in your web browser.

### Step 5: Production Build & Full-Stack Serving
To test the production distribution served directly by the Express server:
```bash
npm run build
npm run server
```
Then visit `http://localhost:5000`.

---

## 5. Test Accounts & Admin Setup

### Pre-seeded Development Accounts
For immediate testing during development:
- **Demo Student:**
  - Email: `student@amu.ac.in`
  - Password: `StudentPass123!`
  - Pre-populated with: B.Tech Computer Engineering, 3rd Year, AMU profile, sample saved scholarships, and an active application tracker entry.
- **Demo Administrator:**
  - Email: `admin@opportunitydesk.edu`
  - Password: `AdminPass123!`
  - Full access to the Admin Dashboard (scholarship management, application cycles, verification audit, student submissions).

### Secure First Administrator Setup in Production
In production, do not use hardcoded passwords. A secure setup endpoint is provided:
1. In `server/.env`, set your own `ADMIN_SETUP_SECRET`:
   ```env
   ADMIN_SETUP_SECRET=your_strong_secret_token_here
   ```
2. Navigate to the **Admin Dashboard** in the UI and expand **"Create / Promote Admin via Secret Token"** (or send a `POST /api/auth/admin-setup` request with `{ name, email, password, adminSetupSecret }`).
3. The server will verify the secret and configure the administrator securely with a hashed password.

---

## 6. How the Scholarship Data is Organized

1. **Supplied PDF Dataset (`server/data/initialScholarships.json`):**
   - Transcribed with 100% fidelity from all 36 pages of the provided OCR document.
   - Preserves:
     - Aligarh Alumni Association Washington DC Scholarship
     - Prof. Akhalaqur Rehman Kidwai Endowment Fund Scholarship
     - MSUS Merit-cum-Means Scholarships (Umbrella notice & 12 named awards, labeled as Qard-e-Hasna repayable loans)
     - Corporate scholarships (IDFC FIRST Bank, Kotak Kanya, Mahindra EmpowerHer, JK Tyre)
     - AMU Dean Students' Welfare (DSW) donor endowments (Begum Sara Shah, Tariq Ahmad, Dr. Arif Ahmad, Sherwani family scholarships, etc.)
     - AMU school and departmental awards (Economics Department, +2 Schools, Khairabad Sitapur preference, etc.)
     - Row 47 generic application form marked as `isTemplate: true` (excluded from standard directory listings, reference only).
2. **Researched Expanded Dataset (`server/data/expandedScholarships.json`):**
   - **National Scholarship Portal (NSP):**
     - Post Matric Scholarships Scheme for Minorities (Ministry of Minority Affairs)
     - Central Sector Scheme of Scholarship for College and University Students (PM-USP)
     - AICTE Pragati Scholarship for Girl Students (Degree/Diploma)
   - **Uttar Pradesh State:**
     - UP Postmatric Scholarship & Fee Reimbursement Scheme (General/OBC/SC/ST/Minority)
   - **AMU Welfare Funds:**
     - AMU Students' Aid Fund (SAF) & DSW Financial Relief
     - Sir Syed Global Scholar Award (SSGSA)
   - **Philanthropic & Corporate Foundations:**
     - Reliance Foundation Undergraduate Scholarships
     - Foundation for Excellence (FFE) Engineering and Medical Scholarship
     - Tata Trusts Higher Education Means Grant
     - Infosys Foundation STEM Stars Scholarship

---

## 7. Automated Testing

Run the automated backend test suite:
```bash
node server/testBackend.js
```
This tests:
- Dataset completeness (56 cataloged scholarships + 1 reference template).
- Identification and tagging of Qard-e-Hasna loans.
- Transparent evaluation of AMU student profile across all records.
- Strict gender enforcement (e.g. Kotak Kanya / Hamida Salim excluding male candidates).
- User authentication and session persistence.

---

## 8. Limitations & Future Roadmap

- **Live Government API Integration:** Current NSP and UP Scholarship statuses are updated periodically by administrators. In the future, automated web scrapers with scraper-audit logging can monitor `scholarships.gov.in` and `scholarship.up.gov.in` for cycle openings.
- **SMS / Email Deadlines Alerting:** Integrate Nodemailer or Twilio to dispatch reminders for user-set personal reminder deadlines.
- **Document Vault:** Allow students to store encrypted PDF scans of income certificates, marksheets, and fee receipts to quickly generate submission-ready packages for AMU DSW proformas.

---

*OpportunityDesk — Developed as a portfolio project by a Computer Engineering student at Z.H. College of Engineering & Technology, Aligarh Muslim University (AMU).*
