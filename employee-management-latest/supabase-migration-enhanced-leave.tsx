// This is not a real file, but a reference for the SQL you need to run in Supabase SQL Editor
// Run this SQL to add the new columns to your existing leave_requests table

/*
-- Step 1: Add new columns with default values to avoid breaking existing functionality
ALTER TABLE leave_requests 
ADD COLUMN IF NOT EXISTS leave_category TEXT DEFAULT 'VACATION',
ADD COLUMN IF NOT EXISTS duration_type TEXT DEFAULT 'FULL_DAY',
ADD COLUMN IF NOT EXISTS half_day_period TEXT,
ADD COLUMN IF NOT EXISTS other_remarks TEXT;

-- Step 2: Update existing records to have proper values
UPDATE leave_requests 
SET 
  leave_category = CASE 
    WHEN leave_type = 'LEAVE' THEN 'VACATION'
    WHEN leave_type = 'OD' THEN 'OFFICIAL'
    ELSE 'VACATION'
  END,
  duration_type = 'FULL_DAY'
WHERE leave_category IS NULL OR leave_category = '';

-- Step 3: Make leave_category NOT NULL after setting default values
ALTER TABLE leave_requests 
ALTER COLUMN leave_category SET NOT NULL;

ALTER TABLE leave_requests 
ALTER COLUMN duration_type SET NOT NULL;

-- Step 4: Add check constraints for the new columns
ALTER TABLE leave_requests 
ADD CONSTRAINT IF NOT EXISTS check_leave_category 
CHECK (leave_category IN ('VACATION', 'OFFICIAL', 'SICK', 'CASUAL', 'MATERNITY_PATERNITY', 'WORK_FROM_HOME', 'BEREAVEMENT', 'OTHER'));

ALTER TABLE leave_requests 
ADD CONSTRAINT IF NOT EXISTS check_duration_type 
CHECK (duration_type IN ('FULL_DAY', 'HALF_DAY'));

ALTER TABLE leave_requests 
ADD CONSTRAINT IF NOT EXISTS check_half_day_period 
CHECK (half_day_period IS NULL OR half_day_period IN ('MORNING', 'AFTERNOON'));

-- Step 5: Add constraint to ensure half_day_period is provided when duration_type is HALF_DAY
ALTER TABLE leave_requests 
ADD CONSTRAINT IF NOT EXISTS check_half_day_period_required 
CHECK (
  (duration_type = 'FULL_DAY' AND half_day_period IS NULL) OR
  (duration_type = 'HALF_DAY' AND half_day_period IS NOT NULL)
);

-- Step 6: Add constraint to ensure other_remarks is provided when leave_category is OTHER
ALTER TABLE leave_requests 
ADD CONSTRAINT IF NOT EXISTS check_other_remarks_required 
CHECK (
  (leave_category != 'OTHER') OR
  (leave_category = 'OTHER' AND other_remarks IS NOT NULL AND LENGTH(TRIM(other_remarks)) > 0)
);

-- Step 7: Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_leave_requests_category ON leave_requests(leave_category);
CREATE INDEX IF NOT EXISTS idx_leave_requests_duration ON leave_requests(duration_type);

-- Step 8: Verify the changes
SELECT column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_name = 'leave_requests' 
ORDER BY ordinal_position;
*/
