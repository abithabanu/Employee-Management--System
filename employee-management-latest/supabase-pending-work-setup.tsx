// This is not a real file, but a reference for the SQL you need to run in Supabase SQL Editor

/*
-- Create a table for pending work/tasks
CREATE TABLE IF NOT EXISTS pending_work (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  leave_request_id UUID NOT NULL,
  employee_id UUID NOT NULL,
  task_description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ON_GOING', -- 'ON_GOING', 'INCOMPLETE', 'COMPLETE'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  FOREIGN KEY (leave_request_id) REFERENCES leave_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (employee_id) REFERENCES employees(id)
);

-- Set up Row Level Security
ALTER TABLE pending_work ENABLE ROW LEVEL SECURITY;

-- Create policy for employees to view only their own pending work
CREATE POLICY "Employees can view their own pending work" 
  ON pending_work 
  FOR SELECT 
  USING (EXISTS (
    SELECT 1 FROM employees 
    WHERE employees.id = pending_work.employee_id 
    AND employees.user_id = auth.uid()
  ));

-- Create policy for employees to update their own pending work
CREATE POLICY "Employees can update their own pending work" 
  ON pending_work 
  FOR UPDATE 
  USING (EXISTS (
    SELECT 1 FROM employees 
    WHERE employees.id = pending_work.employee_id 
    AND employees.user_id = auth.uid()
  ));

-- Create policy for public to view all pending work (for managers)
CREATE POLICY "Public can view all pending work" 
  ON pending_work 
  FOR SELECT 
  TO PUBLIC;

-- Create policy for public to insert pending work (for managers)
-- This policy allows any authenticated user to insert rows
CREATE POLICY "Public can insert pending work" 
  ON pending_work 
  FOR INSERT 
  TO PUBLIC
  WITH CHECK (true);

-- Create policy for public to update pending work (for managers)
CREATE POLICY "Public can update pending work" 
  ON pending_work 
  FOR UPDATE 
  TO PUBLIC;
*/
