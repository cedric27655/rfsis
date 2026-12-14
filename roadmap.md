# Roadmap — Rwanda Football Financial Sustainability Intelligence System (RFSIS)

**Author:** NDAGIJIMANA Cedric (Student ID: 27655)  
**Program:** Software Engineering, Adventist University of Central Africa (AUCA)  
**Scope:** Frontend Prototype Review for Rwanda Premier League & FERWAFA Club Licensing

---

- [x] **Design system, sample data, app shell with role switcher** (`src/components/app/`, `src/routes/_app.tsx`, `src/lib/role-context.tsx`, `src/lib/mock-data.ts`)
- [x] **Sign-in page with role selection** (`src/routes/index.tsx`)
  - Includes secure role picker, 2FA OTP simulation, and background stadium imagery.
- [x] **Dashboard overview** (`src/routes/_app/dashboard.tsx`)
  - AI daily briefing, league financial totals, wage ratios, club risk rankings, and trend charts.
- [x] **Module 1: Financial Data Module** (`src/routes/_app/financial-data.tsx`)
  - Data entry forms (revenue, expenses, salaries, transfers, sponsorship, debts), file import simulator, status tags (draft, submitted, verified, flagged), AI validation errors, search & filters, CSV export.
- [x] **Module 2: Sustainability Analysis Module** (`src/routes/_app/analysis.tsx`)
  - Validated financial indicators (Wage-to-revenue ratio, Break-even result, Net debt ratio, Overdue payables), category comparisons (bar, area, pie), reporting period comparisons, AI cash-flow projections.
- [x] **Module 3: Licensing Requirements Assessment Module** (`src/routes/_app/licensing.tsx`)
  - FERWAFA Men's Club Licensing Regulation 2025 (Art. 13–17: Sporting, Infrastructure, Personnel & Admin, Legal, Financial), AI evidence linking, missing evidence alerts, assessment history timeline.
- [x] **Module 4: AI Risk & Unusual Pattern Detection Module** (`src/routes/_app/ai-risk.tsx`)
  - Risk detection dashboard, explainable factor analysis, isolation-forest anomaly curve chart, detection timeline across weeks, severity indicators, detection criteria configuration dialog, reviewer feedback loop.
- [x] **Module 5: Review & Reporting Module** (`src/routes/_app/reports.tsx`)
  - Review dashboard for authorized personnel, analysis result scorecard table, flagged items organized by licensing article, interactive report generator wizard, official reviewer notes & decision records, printable report preview modal with official signatures, PDF & Excel export.
- [x] **Module 6: Access Control & Traceability Module** (`src/routes/_app/access.tsx`)
  - Role-based access control for 6 primary personas, interactive permission matrix editor (None, View, Edit, Approve), club data isolation policies, searchable audit trail dashboard with sensitive activity tagging, active session management with revoke action.
- [x] **Inama AI Copilot Panel** (`src/components/app/AiCopilot.tsx`)
  - Interactive conversational assistant with club-scoped access enforcement, regulation article citation, and quick queries.
