// This is not a real file, but a reference for the SQL you need to run in Supabase SQL Editor

/*
-- Create a table for leave requests
CREATE TABLE IF NOT EXISTS leave_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL,
  from_date DATE NOT NULL,
  to_date DATE NOT NULL,
  leave_type TEXT NOT NULL, -- 'LEAVE' or 'OD' (On Duty)
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING', -- 'PENDING', 'APPROVED', 'REJECTED'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  FOREIGN KEY (employee_id) REFERENCES employees(id)
);

-- Set up Row Level Security
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;

-- Create policy for employees to view only their own leave requests
CREATE POLICY "Employees can view their own leave requests" 
  ON leave_requests 
  FOR SELECT 
  USING (EXISTS (
    SELECT 1 FROM employees 
    WHERE employees.id = leave_requests.employee_id 
    AND employees.user_id = auth.uid()
  ));

-- Create policy for employees to insert their own leave requests
CREATE POLICY "Employees can insert their own leave requests" 
  ON leave_requests 
  FOR INSERT 
  WITH CHECK (EXISTS (
    SELECT 1 FROM employees 
    WHERE employees.id = leave_requests.employee_id 
    AND employees.user_id = auth.uid()
  ));

-- Create policy for public to view all leave requests (for managers)
CREATE POLICY "Public can view all leave requests" 
  ON leave_requests 
  FOR SELECT 
  TO PUBLIC;

-- Create policy for public to update all leave requests (for managers)
CREATE POLICY "Public can update all leave requests" 
  ON leave_requests 
  FOR UPDATE 
  TO PUBLIC;
*/
