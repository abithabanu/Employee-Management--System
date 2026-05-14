# Supabase Schema Verification

## Current Expected Schema

The application expects the following table structure in your Supabase database:

### leave_requests Table
\`\`\`sql
CREATE TABLE leave_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id VARCHAR(255) NOT NULL,
  from_date DATE NOT NULL,
  to_date DATE NOT NULL,
  reason TEXT,
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

### employee_tasks Table
\`\`\`sql
CREATE TABLE employee_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id VARCHAR(255) NOT NULL,
  task_description TEXT NOT NULL,
  assigned_date DATE DEFAULT CURRENT_DATE,
  status VARCHAR(50) NOT NULL DEFAULT 'INCOMPLETE' CHECK (status IN ('INCOMPLETE', 'ONGOING', 'COMPLETED')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

## Important Notes

- The leave request form uses: `from_date`, `to_date`, and status as `PENDING`
- Task status must be one of: `INCOMPLETE`, `ONGOING`, or `COMPLETED` (uppercase)
- If you want to add advanced features like leave types and duration options, you'll need to add columns to the leave_requests table with a migration script

## Verification Steps

1. Go to your Supabase dashboard
2. Navigate to the SQL Editor
3. Run the queries above to check your schema
4. Ensure the constraint names and values match exactly
5. All status values should be in UPPERCASE
