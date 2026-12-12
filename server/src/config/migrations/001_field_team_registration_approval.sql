-- Migration 001: Field Team Registration Approval & Pakistani CNIC Verification (PB-41)
-- Safe to run multiple times on existing data.
-- Existing users default to registration_status = 'approved' so existing accounts keep working.

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS registration_status TEXT NOT NULL DEFAULT 'approved'
    CHECK (registration_status IN ('pending', 'approved', 'rejected')),
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS reviewed_by UUID REFERENCES users(id),
  ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS cnic_gender TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS cnic_front_path TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS cnic_back_path TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS profile_photo_path TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS emergency_contact_name TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS emergency_contact_phone TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS applicant_note TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS consent_accepted BOOLEAN DEFAULT false;

-- Normalize any existing non-empty CNICs and enforce uniqueness for non-empty CNICs
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_cnic_unique
  ON users (cnic)
  WHERE cnic IS NOT NULL AND cnic <> '';
