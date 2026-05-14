// This is not a real file, but a reference for the SQL you need to run in Supabase SQL Editor

/*
-- Create a table for general employee tasks
CREATE TABLE IF NOT EXISTS employee_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL,
  task_description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'INCOMPLETE', -- 'INCOMPLETE', 'ONGOING', 'COMPLETED'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  FOREIGN KEY (employee_id) REFERENCES employees(id)
);

-- Set up Row Level Security
ALTER TABLE employee_tasks ENABLE ROW LEVEL SECURITY;

-- Create policy for employees to view only their own tasks
CREATE POLICY "Employees can view their own tasks" 
  ON employee_tasks 
  FOR SELECT 
  USING (EXISTS (
    SELECT 1 FROM employees 
    WHERE employees.id = employee_tasks.employee_id 
    AND employees.user_id = auth.uid()
  ));

-- Create policy for employees to update their own tasks
CREATE POLICY "Employees can update their own tasks" 
  ON employee_tasks 
  FOR UPDATE 
  USING (EXISTS (
    SELECT 1 FROM employees 
    WHERE employees.id = employee_tasks.employee_id 
    AND employees.user_id = auth.uid()
  ));

-- Create policy for public to view all tasks (for managers)
CREATE POLICY "Public can view all tasks" 
  ON employee_tasks 
  FOR SELECT 
  TO PUBLIC;

-- Create policy for public to insert tasks (for managers)
CREATE POLICY "Public can insert tasks" 
  ON employee_tasks 
  FOR INSERT 
  TO PUBLIC
  WITH CHECK (true);

-- Create policy for public to update tasks (for managers)
CREATE POLICY "Public can update tasks" 
  ON employee_tasks 
  FOR UPDATE 
  TO PUBLIC;
*/
