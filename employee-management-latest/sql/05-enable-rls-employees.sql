-- Enable RLS on employees table
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

-- Policy 1: Employees can view their own data
CREATE POLICY "Employees can view their own data" 
  ON employees 
  FOR SELECT 
  USING (auth.uid() = user_id);

-- Policy 2: Employees can update their own data
CREATE POLICY "Employees can update their own data" 
  ON employees 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Policy 3: Employees can insert their own data
CREATE POLICY "Employees can insert their own data" 
  ON employees 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Policy 4: Public (managers) can view all employee data
CREATE POLICY "Public can view all employee data" 
  ON employees 
  FOR SELECT 
  TO PUBLIC;
