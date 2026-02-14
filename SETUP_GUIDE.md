# Gemify Quick Setup Guide

Follow these steps to get Gemify running locally in under 10 minutes.

## Step 1: Create Supabase Project

1. Go to https://supabase.com
2. Click "Start your project"
3. Sign in (or create account)
4. Click "New Project"
5. Fill in:
   - **Name**: gemify-mvp
   - **Database Password**: (choose a strong password and save it)
   - **Region**: Choose closest to you
   - **Pricing Plan**: Free
6. Click "Create new project"
7. Wait 2-3 minutes for setup to complete

## Step 2: Get API Credentials

1. In your Supabase project, go to **Settings** (gear icon) → **API**
2. Under "Project API keys", you'll see:
   - **Project URL**: Copy this
   - **anon public**: Copy this key
3. Keep this tab open - you'll need these values

## Step 3: Configure Environment Variables

1. Open the file `.env.local` in your project root
2. Replace the placeholder values:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

3. Save the file

## Step 4: Run Database Migrations

1. In Supabase, go to **SQL Editor** (left sidebar)
2. Click "New query"
3. Open `supabase/migrations/001_initial_schema.sql` in your code editor
4. Copy ALL the contents
5. Paste into Supabase SQL Editor
6. Click "Run" (or press Ctrl+Enter)
7. You should see "Success. No rows returned"

8. Repeat for seed data:
   - Click "New query" again
   - Open `supabase/migrations/002_seed_data.sql`
   - Copy and paste
   - Click "Run"

## Step 5: Verify Database Setup

1. In Supabase, go to **Table Editor** (left sidebar)
2. You should see 4 tables:
   - employers (2 rows)
   - employees (4 rows)
   - advances (2 rows)
   - audit_log (6+ rows)

If you see these tables, you're good to go!

## Step 6: Start the App

1. Open terminal in your project directory
2. Run:

```bash
npm run dev
```

3. Open http://localhost:3000 in your browser
4. You should see the Gemify home page

## Test the App

### Test Employee Flow:

1. Click "Request Advance"
2. Enter email: `sarah.chen@example.com`
3. Click "Check Eligibility"
4. You should see: "You're Eligible! You can request up to $2,000"
5. Enter amount: `800`
6. Click "Submit Request"
7. You should see: "Approved! $800.00 is on the way"

### Test Employer Flow:

1. Go back to home page
2. Click "Employer Dashboard"
3. You should see:
   - 4 total employees
   - 2 in onboarding
   - 2 total advances
   - Metrics dashboard

### Test CSV Upload:

1. In Employer Dashboard, click "Choose File"
2. Select `public/sample-employees.csv`
3. You should see: "Successfully imported 4 employees"
4. The employee table should now show 8 employees

## Troubleshooting

### "Employee not found"
- Make sure you ran BOTH migration files (001 and 002)
- Check that seed data was inserted in Supabase Table Editor

### API errors (500/404)
- Verify `.env.local` has correct Supabase URL and key
- Restart dev server: Stop (Ctrl+C) and run `npm run dev` again

### "Database connection error"
- Check Supabase project is running (not paused)
- Verify API credentials are correct
- Make sure you're using the anon/public key, not service_role

### CSV upload not working
- Check file format matches sample exactly
- Start dates must be in future (format: YYYY-MM-DD)
- Paycheck amounts must be numbers (e.g., 5000 not $5,000)

## Next Steps

Once everything is working:

1. **Customize employer settings**:
   - Go to Supabase Table Editor → employers
   - Edit `max_advance_percent` or `max_advance_amount`

2. **Add your own employees**:
   - Create a CSV with your data
   - Upload via Employer Dashboard

3. **Test different scenarios**:
   - Request amount > max allowed (should cap)
   - Request amount < $10 (should deny)
   - Try with employee who already started (should deny)

## What You've Built

You now have a fully functional pre-employment paycheck advance platform with:

- ✅ Database with proper schema and constraints
- ✅ Business rules and eligibility validation
- ✅ Employee advance request flow (5 steps)
- ✅ Employer dashboard with CSV upload
- ✅ Real-time metrics and reporting
- ✅ Automatic audit logging
- ✅ Row-level security

Ready for the next phase? Check the README.md for Phase 1 features (Stripe integration, Workday API, authentication).

---

Need help? Check the full README.md or review the business rules in `lib/business-rules.ts`
