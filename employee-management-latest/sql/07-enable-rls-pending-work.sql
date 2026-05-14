-- Enable RLS on pending_work table
ALTER TABLE pending_work ENABLE ROW LEVEL SECURITY;

-- Policy 1: Employees can view their own pending work
CREATE POLICY "Employees can view their own pending work" 
  ON pending_work 
  FOR SELECT 
  USING (EXISTS (
    SELECT 1 FROM employees 
    WHERE employees.id = pending_work.employee_id 
    AND employees.user_id = auth.uid()
  ));

-- Policy 2: Employees can update their own pending work
CREATE POLICY "Employees can update their own pending work" 
  ON pending_work 
  FOR UPDATE 
  USING (EXISTS (
    SELECT 1 FROM employees 
    WHERE employees.id = pending_work.employee_id 
    AND employees.user_id = auth.uid()
  ));

-- Policy 3: Public can view all pending work
CREATE POLICY "Public can view all pending work" 
  ON pending_work 
  FOR SELECT 
  TO PUBLIC;

-- Policy 4: Public can insert pending work
CREATE POLICY "Public can insert pending work" 
  ON pending_work 
  FOR INSERT 
  TO PUBLIC
  WITH CHECK (true);

-- Policy 5: Public can update pending work
CREATE POLICY "Public can update pending work" 
  ON pending_work 
  FOR UPDATE 
  TO PUBLIC;
