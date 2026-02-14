# Gemify

**Pre-employment paycheck advance platform** - Get instant advances before your first paycheck. Zero fees. Payroll-guaranteed recovery.

## What It Is

Gemify bridges the 2-8 week financial gap between job offer acceptance and first paycheck. Employees request advances during onboarding, get instant approval, and repay via automatic payroll deduction.

### Key Features

- **Onboarding-only** - Not general wage access, only pre-employment gap
- **Employer-verified** - No credit scoring, based on job offer + salary
- **Payroll-deducted** - Automatic recovery, ~100% repayment rate
- **Zero employee fees** - Employer pays everything
- **HR-embedded** - Infrastructure, not a consumer app

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + React + TypeScript + Tailwind CSS
- **UI Components**: shadcn/ui
- **Backend**: Next.js API Routes (serverless)
- **Database**: Supabase (PostgreSQL + auto-generated REST API)
- **Hosting**: Vercel (frontend) + Supabase (database)

## Setup Instructions

### 1. Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier works)

### 2. Clone and Install

```bash
cd gemify-mvp
npm install
```

### 3. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Once created, go to **Project Settings** > **API**
3. Copy your **Project URL** and **anon/public key**

### 4. Configure Environment Variables

Edit `.env.local` and add your Supabase credentials:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url-here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 5. Run Database Migrations

In your Supabase project:

1. Go to **SQL Editor**
2. Copy the contents of `supabase/migrations/001_initial_schema.sql`
3. Paste and run it
4. Copy the contents of `supabase/migrations/002_seed_data.sql`
5. Paste and run it

This will create all tables and insert demo data.

### 6. Start Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Project Structure

```
gemify-mvp/
├── app/
│   ├── advance/              # Employee advance request flow
│   ├── employer/[id]/        # Employer dashboard
│   ├── api/
│   │   ├── advances/         # Advance endpoints
│   │   ├── employees/        # Employee endpoints
│   │   └── employers/        # Employer endpoints
│   └── page.tsx              # Home page
├── components/ui/            # shadcn UI components
├── lib/
│   ├── types.ts              # TypeScript types
│   ├── business-rules.ts     # Eligibility & approval logic
│   ├── supabase.ts           # Supabase client
│   └── utils.ts              # Utilities
├── supabase/migrations/      # Database schema
└── public/
    └── sample-employees.csv  # Sample CSV for testing
```

## How to Use

### For Employees

1. Click **"Request Advance"** on the home page
2. Enter your work email
3. See your eligibility and max advance amount
4. Request desired amount
5. Get instant approval

**Demo Email**: `sarah.chen@example.com`

### For Employers

1. Click **"Employer Dashboard"** on the home page
2. Upload employees via CSV (use `public/sample-employees.csv` as template)
3. View metrics and track advances
4. See all employees and their advance status

**Demo Employer**: Acme Corporation

### CSV Upload Format

Your CSV should have these columns:

```csv
email,first_name,last_name,start_date,expected_first_paycheck_amount
john.doe@company.com,John,Doe,2026-02-15,5000
```

- **start_date**: Format `YYYY-MM-DD`, must be in future
- **expected_first_paycheck_amount**: Dollar amount (e.g., `5000` for $5,000)

## Business Rules

### Eligibility Criteria

- Employee status must be "onboarding"
- Start date must be in future (not started yet)
- Start date within 60 days
- Expected paycheck amount configured
- No existing active advance

### Advance Limits

- **Default**: 50% of first paycheck, max $2,000
- **Employer-configurable**: 10-100%, up to $1M absolute cap
- **Minimum advance**: $10

### Approval Logic

```
IF eligible AND requested ≤ max allowed:
  → Approve full amount
ELSE IF eligible AND requested > max allowed:
  → Approve capped amount (max allowed)
ELSE:
  → Deny with reason
```

### Status Flow

```
pending → approved → disbursed → recovered
            ↓
          denied
```

## Database Schema

### Tables

- **employers** - Company settings (advance limits, policies)
- **employees** - New hires (email, start date, paycheck amount, status)
- **advances** - Advance requests (amount, status, dates)
- **audit_log** - Immutable audit trail (all changes logged)

### Key Fields

```sql
-- Employers
max_advance_percent (default: 50%)
max_advance_amount (default: $2,000)

-- Employees
status: 'onboarding' | 'active' | 'terminated'
expected_first_paycheck_amount (in cents)

-- Advances
status: 'pending' | 'approved' | 'denied' | 'disbursed' | 'recovered'
requested_amount, approved_amount (in cents)
```

## API Endpoints

### Advances

- `POST /api/advances/check-eligibility` - Check if employee is eligible
- `POST /api/advances/request` - Request an advance

### Employees

- `POST /api/employees/upload` - Upload employees via CSV

### Employers

- `GET /api/employers/[id]/metrics` - Get employer metrics
- `GET /api/employers/[id]/employees` - Get all employees

## Security

- Row-level security (RLS) enabled on all tables
- Automatic audit logging for all critical operations
- Email validation and data sanitization
- No credit scores or SSNs stored
- HTTPS only (enforced by Vercel/Supabase)

**Note**: MVP uses email lookup only. Phase 1 will add magic link auth for employees and SSO for employers.

## Success Metrics

- Setup time: <1 hour for employer
- Approval rate: >80% of requests approved
- Repayment rate: >99% (payroll-guaranteed)
- Request time: <2 minutes for employee
- Employee fees: $0.00

## Out of Scope (Phase 1)

These features are intentionally excluded from the MVP:

- Real Workday integration
- Actual payments via Stripe
- Authentication (currently email lookup only)
- Mobile apps
- Email notifications
- Multi-employer support

## Deployment

### Deploy to Vercel

```bash
npm run build
vercel deploy
```

Add environment variables in Vercel dashboard:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Future Enhancements

**Phase 1**:
- Stripe ACH integration for disbursements
- Workday SDK for HR integration
- Magic link authentication
- Email notifications
- Multi-employer support

**Phase 2**:
- Mobile apps (React Native)
- Real-time disbursement tracking
- Advanced analytics dashboard
- Employer API for custom integrations

## Contributing

This is an MVP for demonstration purposes. For production use, additional security, compliance, and payment processing features would be required.

## License

MIT

---

**The Pitch**: "Stripe for pre-employment liquidity: employer-funded paycheck advances embedded in HR systems, recovered via payroll deduction, zero employee fees."
