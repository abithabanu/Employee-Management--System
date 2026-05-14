# Employee Management System - Supabase Setup Manual

Complete step-by-step guide to set up this project in Supabase from scratch.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Create Supabase Account & Project](#create-supabase-account--project)
3. [Get API Credentials](#get-api-credentials)
4. [Set Up Environment Variables](#set-up-environment-variables)
5. [Create Database Tables](#create-database-tables)
6. [Set Up Row Level Security (RLS)](#set-up-row-level-security-rls)
7. [Test the Setup](#test-the-setup)
8. [Troubleshooting](#troubleshooting)

---

## Prerequisites

- A web browser
- A text editor (VS Code recommended)
- Node.js installed locally (for running the development server)
- Git (optional, for version control)

---

## Create Supabase Account & Project

### Step 1: Create a Supabase Account

1. Go to [https://supabase.com](https://supabase.com)
2. Click **"Sign Up"** in the top right corner
3. Choose your preferred sign-up method:
   - GitHub (recommended)
   - Google
   - Email

### Step 2: Create a New Project

1. After logging in, click **"New Project"** or **"Create a new project"**
2. Fill in the project details:
   - **Name**: `employee-management` (or any name you prefer)
   - **Database Password**: Create a strong password and save it somewhere safe
   - **Region**: Choose the region closest to you
3. Click **"Create new project"**

⏳ The project will take 1-2 minutes to set up. Wait until you see the Supabase dashboard.

---

## Get API Credentials

### Step 1: Navigate to Project Settings

1. In the Supabase dashboard, click **Settings** (bottom left) or the gear icon
2. Select **API** from the left sidebar

### Step 2: Copy Your Credentials

You'll see two important keys:

- **Project URL**: Copy this (looks like `https://xxxxx.supabase.co`)
- **Anon Key**: Copy this (long string starting with `eyJ...`)

Save these safely - you'll need them for environment variables.

⚠️ **Important**: Keep these credentials secure. The Anon Key is public-safe, but the Service Role Key (if you see it) should never be exposed.

---

## Set Up Environment Variables

### Step 1: Create `.env.local` File

In your project root directory, create a new file called `.env.local`:

\`\`\`bash
# In your terminal, from the project root:
touch .env.local
\`\`\`

### Step 2: Add Supabase Credentials

Open `.env.local` and add:

\`\`\`env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
\`\`\`

Replace:
- \`https://xxxxx.supabase.co\` with your Project URL
- \`your_anon_key_here\` with your Anon Key

### Step 3: Restart Your Development Server

\`\`\`bash
# If the server is running, stop it (Ctrl+C)
# Then restart it:
npm run dev
\`\`\`

The app should now be able to connect to Supabase.

---

## Create Database Tables

### Step 1: Open SQL Editor

1. In the Supabase dashboard, click **SQL Editor** in the left sidebar
2. Click **"New query"** or **"+"** button

### Step 2: Create the Employees Table

1. Open the file: \`sql/01-create-employees-table.sql\` from the project folder
2. Copy the entire SQL content
3. Paste it into the Supabase SQL Editor
4. Click **"Run"** button (or Ctrl+Enter)

✅ You should see a success message

### Step 3: Create the Leave Requests Table

1. Open the file: \`sql/02-create-leave-requests-table.sql\` from the project folder
2. Copy the entire SQL content
3. Paste it into a **new query** in the Supabase SQL Editor
4. Click **"Run"** button

✅ You should see a success message

### Step 4: Create the Pending Work Table

1. Open the file: \`sql/03-create-pending-work-table.sql\` from the project folder
2. Copy the entire SQL content
3. Paste it into a **new query** in the Supabase SQL Editor
4. Click **"Run"** button

✅ You should see a success message

### Step 5: Create the Employee Tasks Table

1. Open the file: \`sql/04-create-employee-tasks-table.sql\` from the project folder
2. Copy the entire SQL content
3. Paste it into a **new query** in the Supabase SQL Editor
4. Click **"Run"** button

✅ You should see a success message

---

## Set Up Row Level Security (RLS)

### Important: Enable RLS for all tables

Row Level Security (RLS) controls who can access what data. Let's set it up.

### Step 1: Enable RLS on Employees Table

1. Open the file: \`sql/05-enable-rls-employees.sql\` from the project folder
2. Copy the entire SQL content
3. Paste it into a **new query** in the Supabase SQL Editor
4. Click **"Run"** button

✅ You should see a success message

### Step 2: Enable RLS on Leave Requests Table

1. Open the file: \`sql/06-enable-rls-leave-requests.sql\` from the project folder
2. Copy the entire SQL content
3. Paste it into a **new query** in the Supabase SQL Editor
4. Click **"Run"** button

✅ You should see a success message

### Step 3: Enable RLS on Pending Work Table

1. Open the file: \`sql/07-enable-rls-pending-work.sql\` from the project folder
2. Copy the entire SQL content
3. Paste it into a **new query** in the Supabase SQL Editor
4. Click **"Run"** button

✅ You should see a success message

### Step 4: Enable RLS on Employee Tasks Table

1. Open the file: \`sql/08-enable-rls-employee-tasks.sql\` from the project folder
2. Copy the entire SQL content
3. Paste it into a **new query** in the Supabase SQL Editor
4. Click **"Run"** button

✅ You should see a success message

---

## Test the Setup

### Step 1: Start the Development Server

\`\`\`bash
npm run dev
\`\`\`

Navigate to \`http://localhost:3000\`

### Step 2: Test Employee Registration

1. Click **"Register as Employee"**
2. Fill in the registration form with test data:
   - **Email**: \`employee1@example.com\`
   - **Name**: \`John Doe\`
   - **Mobile**: \`9876543210\`
   - **DOB**: \`1990-01-15\`
   - **Address**: \`123 Main Street, City, State\`
   - **Joining Date**: \`2023-01-15\`
   - **Salary**: \`50000\`
   - **Password**: \`Test@1234\`

3. Click **"Register"**
4. Check your email for verification link (check spam folder too)
5. Verify your email

### Step 3: Test Employee Login

1. Go to \`http://localhost:3000/login\`
2. Switch to **"Employee"** tab
3. Login with the credentials you just created:
   - **Email**: \`employee1@example.com\`
   - **Password**: \`Test@1234\`

4. You should see the Employee Dashboard

### Step 4: Test Manager Login

1. Go to \`http://localhost:3000/login\`
2. Switch to **"Manager"** tab
3. Login with demo credentials:
   - **Username**: \`managerABC\`
   - **Password**: \`mana@ABC\`

4. You should see the Manager Dashboard with the employee you just created

### Step 5: Test Leave Application

1. As an employee, go to **"Apply Leave"** tab
2. Fill in leave details:
   - **Leave Type**: Vacation Leave
   - **Duration**: Full Day
   - **From Date**: Pick a future date
   - **To Date**: Pick a future date (same or later)
   - **Reason**: Test leave request

3. Click **"Submit Leave Request"**
4. Check the Manager Dashboard to see the pending leave request

---

## Verify Database Setup

### Check Tables Created

In Supabase dashboard:

1. Click **"Table Editor"** in the left sidebar
2. You should see:
   - \`employees\`
   - \`leave_requests\`
   - \`pending_work\`
   - \`employee_tasks\`

### Check Data

1. Click on each table to see if your test data was inserted
2. Verify that RLS policies are working (employees should only see their own data)

---

## Troubleshooting

### Issue: "Supabase configuration missing" Error

**Solution:**
- Make sure \`.env.local\` file exists in your project root
- Verify you copied the correct URL and Anon Key
- Restart your development server after adding environment variables

### Issue: "Email not confirmed" Error on Login

**Solution:**
- Check your email (and spam folder) for verification link
- Click the link to verify your email
- If you don't receive an email:
  1. Go to Supabase dashboard → Authentication
  2. Find your user in the "Users" list
  3. Click the user and manually confirm their email

### Issue: "Permission denied" or "violates row-level security" Error

**Solution:**
- Make sure you've set up all RLS policies correctly
- Run all RLS SQL queries from the files:
  - \`sql/05-enable-rls-employees.sql\`
  - \`sql/06-enable-rls-leave-requests.sql\`
  - \`sql/07-enable-rls-pending-work.sql\`
  - \`sql/08-enable-rls-employee-tasks.sql\`
- Double-check that policies are enabled for all tables

### Issue: "Table does not exist" Error

**Solution:**
- Verify all tables were created by checking Table Editor
- Re-run the table creation SQL queries from:
  - \`sql/01-create-employees-table.sql\`
  - \`sql/02-create-leave-requests-table.sql\`
  - \`sql/03-create-pending-work-table.sql\`
  - \`sql/04-create-employee-tasks-table.sql\`
- Make sure there were no SQL syntax errors when running queries

### Issue: Can't Access Other Employee's Data as Manager

**Solution:**
This is expected behavior due to RLS policies:
- Managers can view and update leave requests (they use \`TO PUBLIC\` policies)
- Employees can only view their own data
- To allow managers to view employee data, RLS policies are designed this way

### Issue: Password Reset or Account Issues

**Solution:**
1. Go to Supabase dashboard → Authentication → Users
2. Find the user email
3. Click the user → Edit → Set a new password
4. Or disable/delete and re-register

### Issue: Database Connection Fails

**Solution:**
1. Verify your project is still active in Supabase
2. Check that the Project URL is correct (no typos)
3. Verify your Anon Key hasn't been accidentally changed
4. Check your internet connection

---

## Production Deployment

### Before Deploying:

1. **Disable New Signups** (optional):
   - Supabase Dashboard → Authentication → Providers
   - Disable email/password signup if you want to manually create accounts

2. **Set Up Email Templates** (optional):
   - Supabase Dashboard → Authentication → Email Templates
   - Customize verification and password reset emails

3. **Enable SSL/TLS** (automatic):
   - Supabase handles this automatically

4. **Set Environment Variables**:
   - In your hosting platform (Vercel, etc.), add:
     \`\`\`
     NEXT_PUBLIC_SUPABASE_URL=your_production_url
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your_production_key
     \`\`\`

### Recommended Supabase Settings:

1. **Enable Backups**:
   - Settings → Database → Backups
   - Enable automated daily backups

2. **Monitor Performance**:
   - Logs → Database logs
   - Check for slow queries

3. **Set Up Alerts**:
   - Settings → Infrastructure → Alerts
   - Enable email alerts for quota limits

---

## SQL Files Reference

All SQL files are located in the \`sql/\` folder:

| File | Purpose |
|------|---------|
| \`sql/01-create-employees-table.sql\` | Creates employees table |
| \`sql/02-create-leave-requests-table.sql\` | Creates leave requests table |
| \`sql/03-create-pending-work-table.sql\` | Creates pending work table |
| \`sql/04-create-employee-tasks-table.sql\` | Creates employee tasks table |
| \`sql/05-enable-rls-employees.sql\` | Sets up RLS for employees |
| \`sql/06-enable-rls-leave-requests.sql\` | Sets up RLS for leave requests |
| \`sql/07-enable-rls-pending-work.sql\` | Sets up RLS for pending work |
| \`sql/08-enable-rls-employee-tasks.sql\` | Sets up RLS for employee tasks |

---

## Additional Resources

- **Supabase Docs**: [https://supabase.com/docs](https://supabase.com/docs)
- **Supabase Auth**: [https://supabase.com/docs/guides/auth](https://supabase.com/docs/guides/auth)
- **Row Level Security**: [https://supabase.com/docs/guides/auth/row-level-security](https://supabase.com/docs/guides/auth/row-level-security)
- **SQL Queries**: [https://supabase.com/docs/guides/database/tables](https://supabase.com/docs/guides/database/tables)

---

## Quick Reference

### Demo Credentials:

**Manager Login:**
- Username: \`managerABC\`
- Password: \`mana@ABC\`

**Test Employee (after registration):**
- Email: \`employee1@example.com\`
- Password: \`Test@1234\`

### Database Tables:

| Table | Purpose |
|-------|---------|
| \`employees\` | Stores employee information |
| \`leave_requests\` | Stores leave applications |
| \`pending_work\` | Stores tasks during leave periods |
| \`employee_tasks\` | Stores general employee tasks |

---

## Need Help?

If you encounter issues:

1. Check this manual's **Troubleshooting** section
2. Check Supabase logs: Dashboard → Logs → Database logs
3. Check browser console: F12 → Console tab
4. Review Supabase documentation links above

---

**Last Updated**: 2024
**Project**: Employee Management System
**Version**: 1.0
