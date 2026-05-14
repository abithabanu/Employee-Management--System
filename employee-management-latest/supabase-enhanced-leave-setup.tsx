// This is not a real file, but a reference for the SQL you need to run in Supabase SQL Editor

/*
-- Update the leave_requests table to support enhanced leave types and options
ALTER TABLE leave_requests 
ADD COLUMN IF NOT EXISTS leave_category TEXT NOT NULL DEFAULT 'VACATION',
ADD COLUMN IF NOT EXISTS duration_type TEXT NOT NULL DEFAULT 'FULL_DAY',
ADD COLUMN IF NOT EXISTS half_day_period TEXT,
ADD COLUMN IF NOT EXISTS other_remarks TEXT;

-- Update the leave_type column to be more descriptive (optional, for backward compatibility)
-- You can keep the existing leave_type column or rename it

-- Add check constraints for the new columns
ALTER TABLE leave_requests 
ADD CONSTRAINT check_leave_category 
CHECK (leave_category IN ('VACATION', 'OFFICIAL', 'SICK', 'CASUAL', 'MATERNITY_PATERNITY', 'WORK_FROM_HOME', 'BEREAVEMENT', 'OTHER'));

ALTER TABLE leave_requests 
ADD CONSTRAINT check_duration_type 
CHECK (duration_type IN ('FULL_DAY', 'HALF_DAY'));

ALTER TABLE leave_requests 
ADD CONSTRAINT check_half_day_period 
CHECK (half_day_period IS NULL OR half_day_period IN ('MORNING', 'AFTERNOON'));

-- Add constraint to ensure half_day_period is provided when duration_type is HALF_DAY
ALTER TABLE leave_requests 
ADD CONSTRAINT check_half_day_period_required 
CHECK (
  (duration_type = 'FULL_DAY' AND half_day_period IS NULL) OR
  (duration_type = 'HALF_DAY' AND half_day_period IS NOT NULL)
);

-- Add constraint to ensure other_remarks is provided when leave_category is OTHER
ALTER TABLE leave_requests 
ADD CONSTRAINT check_other_remarks_required 
CHECK (
  (leave_category != 'OTHER') OR
  (leave_category = 'OTHER' AND other_remarks IS NOT NULL AND LENGTH(TRIM(other_remarks)) > 0)
);

-- Create an index for better query performance
CREATE INDEX IF NOT EXISTS idx_leave_requests_category ON leave_requests(leave_category);
CREATE INDEX IF NOT EXISTS idx_leave_requests_duration ON leave_requests(duration_type);
*/
