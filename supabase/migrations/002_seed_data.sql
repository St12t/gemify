-- Seed data for Gemify MVP testing

-- Insert demo employer
INSERT INTO employers (id, name, max_advance_percent, max_advance_amount)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'Acme Corporation', 50, 200000), -- $2,000 max
  ('00000000-0000-0000-0000-000000000002', 'TechStart Inc', 75, 150000); -- $1,500 max

-- Insert demo employees
INSERT INTO employees (id, employer_id, email, first_name, last_name, start_date, expected_first_paycheck_amount, status)
VALUES
  -- Eligible employees (onboarding, future start date)
  (
    '10000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000001',
    'sarah.chen@example.com',
    'Sarah',
    'Chen',
    CURRENT_DATE + INTERVAL '21 days', -- starts in 3 weeks
    400000, -- $4,000 first paycheck
    'onboarding'
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000001',
    'james.wilson@example.com',
    'James',
    'Wilson',
    CURRENT_DATE + INTERVAL '14 days', -- starts in 2 weeks
    600000, -- $6,000 first paycheck
    'onboarding'
  ),
  -- Already active (not eligible for advance)
  (
    '10000000-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000001',
    'active.employee@example.com',
    'Active',
    'Employee',
    CURRENT_DATE - INTERVAL '30 days', -- already started
    500000,
    'active'
  ),
  -- Future employee at different company
  (
    '10000000-0000-0000-0000-000000000004',
    '00000000-0000-0000-0000-000000000002',
    'maria.garcia@example.com',
    'Maria',
    'Garcia',
    CURRENT_DATE + INTERVAL '7 days',
    350000, -- $3,500 first paycheck
    'onboarding'
  );

-- Insert sample advances
INSERT INTO advances (employee_id, requested_amount, approved_amount, status, requested_at, approved_at)
VALUES
  -- Approved advance
  (
    '10000000-0000-0000-0000-000000000001',
    80000, -- requested $800
    80000, -- approved $800 (within 50% of $4k = $2k limit)
    'approved',
    NOW() - INTERVAL '2 hours',
    NOW() - INTERVAL '1 hour'
  ),
  -- Denied advance (requested too much)
  (
    '10000000-0000-0000-0000-000000000004',
    300000, -- requested $3,000
    NULL,
    'denied',
    NOW() - INTERVAL '1 day',
    NOW() - INTERVAL '23 hours'
  );
