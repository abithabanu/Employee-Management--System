-- Create leave_requests table with enhanced schema
CREATE TABLE IF NOT EXISTS leave_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  from_date DATE NOT NULL,
  to_date DATE NOT NULL,
  leave_type TEXT NOT NULL DEFAULT 'LEAVE', -- 'LEAVE' or 'OD' (for backward compatibility)
  leave_category TEXT NOT NULL DEFAULT 'VACATION', -- New field
  duration_type TEXT NOT NULL DEFAULT 'FULL_DAY', -- 'FULL_DAY' or 'HALF_DAY'
  half_day_period TEXT, -- 'MORNING' or 'AFTERNOON'
  reason TEXT NOT NULL,
  other_remarks TEXT, -- For 'OTHER' leave category
  status TEXT NOT NULL DEFAULT 'PENDING', -- 'PENDING', 'APPROVED', 'REJECTED'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraints for data validation
  CONSTRAINT check_duration_type CHECK (duration_type IN ('FULL_DAY', 'HALF_DAY')),
  CONSTRAINT check_half_day_period CHECK (half_day_period IS NULL OR half_day_period IN ('MORNING', 'AFTERNOON')),
  CONSTRAINT check_leave_category CHECK (leave_category IN ('VACATION', 'OFFICIAL', 'SICK', 'CASUAL', 'MATERNITY_PATERNITY', 'WORK_FROM_HOME', 'BEREAVEMENT', 'OTHER')),
  CONSTRAINT check_half_day_required CHECK ((duration_type = 'FULL_DAY' AND half_day_period IS NULL) OR (duration_type = 'HALF_DAY' AND half_day_period IS NOT NULL)),
  CONSTRAINT check_other_remarks_required CHECK ((leave_category != 'OTHER') OR (leave_category = 'OTHER' AND other_remarks IS NOT NULL))
);

-- Create indexes
CREATE INDEX idx_leave_requests_employee_id ON leave_requests(employee_id);
CREATE INDEX idx_leave_requests_status ON leave_requests(status);
CREATE INDEX idx_leave_requests_from_date ON leave_requests(from_date);
