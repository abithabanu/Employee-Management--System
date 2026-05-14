-- Create employee_tasks table
CREATE TABLE IF NOT EXISTS employee_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  task_description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'INCOMPLETE', -- 'INCOMPLETE', 'ONGOING', 'COMPLETED'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT check_employee_task_status CHECK (status IN ('INCOMPLETE', 'ONGOING', 'COMPLETED'))
);

-- Create indexes
CREATE INDEX idx_employee_tasks_employee_id ON employee_tasks(employee_id);
CREATE INDEX idx_employee_tasks_status ON employee_tasks(status);
