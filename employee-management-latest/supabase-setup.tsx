// This is not a real file, but a reference for the SQL you need to run in Supabase SQL Editor

/*
-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create a table for employees
CREATE TABLE IF NOT EXISTS employees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  employee_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  dob DATE NOT NULL,
  address TEXT NOT NULL,
  joining_date DATE NOT NULL,
  salary NUMERIC NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Set up Row Level Security
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

-- Create policy for employees to view only their own data
CREATE POLICY "Employees can view their own data" 
  ON employees 
  FOR SELECT 
  USING (auth.uid() = user_id);

-- Create policy for employees to update only their own data
CREATE POLICY "Employees can update their own data" 
  ON employees 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Create policy for employees to insert their own data
CREATE POLICY "Employees can insert their own data" 
  ON employees 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Create policy for managers to view all employee data
-- This assumes you'll create a separate authentication for managers
-- For this example, we're using a static login, so we'll allow public read access
CREATE POLICY "Public can view all employee data" 
  ON employees 
  FOR SELECT 
  TO PUBLIC;
*/
