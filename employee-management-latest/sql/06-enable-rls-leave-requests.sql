-- Enable RLS on leave_requests table
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;

-- Policy 1: Employees can view their own leave requests
CREATE POLICY "Employees can view their own leave requests" 
  ON leave_requests 
  FOR SELECT 
  USING (EXISTS (
    SELECT 1 FROM employees 
    WHERE employees.id = leave_requests.employee_id 
    AND employees.user_id = auth.uid()
  ));

-- Policy 2: Employees can insert their own leave requests
CREATE POLICY "Employees can insert their own leave requests" 
  ON leave_requests 
  FOR INSERT 
  WITH CHECK (EXISTS (
    SELECT 1 FROM employees 
    WHERE employees.id = leave_requests.employee_id 
    AND employees.user_id = auth.uid()
  ));

-- Policy 3: Public (managers) can view all leave requests
CREATE POLICY "Public can view all leave requests" 
  ON leave_requests 
  FOR SELECT 
  TO PUBLIC;

-- Policy 4: Public (managers) can update leave requests
CREATE POLICY "Public can update all leave requests" 
  ON leave_requests 
  FOR UPDATE 
  TO PUBLIC;
