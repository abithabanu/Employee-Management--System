-- Enable RLS on employee_tasks table
ALTER TABLE employee_tasks ENABLE ROW LEVEL SECURITY;

-- Policy 1: Employees can view their own tasks
CREATE POLICY "Employees can view their own tasks" 
  ON employee_tasks 
  FOR SELECT 
  USING (EXISTS (
    SELECT 1 FROM employees 
    WHERE employees.id = employee_tasks.employee_id 
    AND employees.user_id = auth.uid()
  ));

-- Policy 2: Employees can update their own tasks
CREATE POLICY "Employees can update their own tasks" 
  ON employee_tasks 
  FOR UPDATE 
  USING (EXISTS (
    SELECT 1 FROM employees 
    WHERE employees.id = employee_tasks.employee_id 
    AND employees.user_id = auth.uid()
  ));

-- Policy 3: Public can view all tasks
CREATE POLICY "Public can view all tasks" 
  ON employee_tasks 
  FOR SELECT 
  TO PUBLIC;

-- Policy 4: Public can insert tasks
CREATE POLICY "Public can insert tasks" 
  ON employee_tasks 
  FOR INSERT 
  TO PUBLIC
  WITH CHECK (true);

-- Policy 5: Public can update tasks
CREATE POLICY "Public can update tasks" 
  ON employee_tasks 
  FOR UPDATE 
  TO PUBLIC;
