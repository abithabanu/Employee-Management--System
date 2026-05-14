-- Add new columns to leave_requests table for leave types and duration
ALTER TABLE leave_requests
ADD COLUMN IF NOT EXISTS leave_type VARCHAR(50) DEFAULT 'casual',
ADD COLUMN IF NOT EXISTS duration VARCHAR(20) DEFAULT 'full_day';

-- Update existing records to have default values
UPDATE leave_requests 
SET leave_type = 'casual', duration = 'full_day' 
WHERE leave_type IS NULL OR duration IS NULL;
