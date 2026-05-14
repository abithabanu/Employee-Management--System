-- Create pending_work table
CREATE TABLE IF NOT EXISTS pending_work (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  leave_request_id UUID NOT NULL REFERENCES leave_requests(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  task_description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ON_GOING', -- 'ON_GOING', 'INCOMPLETE', 'COMPLETE'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT check_pending_work_status CHECK (status IN ('ON_GOING', 'INCOMPLETE', 'COMPLETE'))
);

-- Create indexes
CREATE INDEX idx_pending_work_leave_request_id ON pending_work(leave_request_id);
CREATE INDEX idx_pending_work_employee_id ON pending_work(employee_id);
