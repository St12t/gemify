// Gemify MVP Types

export type EmployeeStatus = 'onboarding' | 'active' | 'terminated';
export type AdvanceStatus = 'pending' | 'approved' | 'denied' | 'disbursed' | 'recovered';

export interface Employer {
  id: string;
  name: string;
  max_advance_percent: number;
  max_advance_amount: number; // in cents
  created_at: string;
  updated_at: string;
}

export interface Employee {
  id: string;
  employer_id: string;
  email: string;
  first_name: string;
  last_name: string;
  start_date: string; // ISO date string
  expected_first_paycheck_amount: number; // in cents
  status: EmployeeStatus;
  created_at: string;
  updated_at: string;
}

export interface Advance {
  id: string;
  employee_id: string;
  requested_amount: number; // in cents
  approved_amount: number | null; // in cents
  denial_reason: string | null;
  status: AdvanceStatus;
  requested_at: string;
  approved_at: string | null;
  disbursed_at: string | null;
  recovered_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuditLogEntry {
  id: string;
  entity_type: string;
  entity_id: string;
  action: string;
  actor_id: string | null;
  metadata: Record<string, any> | null;
  timestamp: string;
}

// CSV Upload Types
export interface EmployeeCSVRow {
  email: string;
  first_name: string;
  last_name: string;
  start_date: string;
  expected_first_paycheck_amount: string | number;
}

export interface CSVUploadResult {
  success: boolean;
  imported: number;
  errors: Array<{
    row: number;
    email?: string;
    error: string;
  }>;
}

// Advance Request Types
export interface AdvanceEligibility {
  eligible: boolean;
  max_amount: number; // in cents
  reason?: string;
}

export interface AdvanceRequest {
  email: string;
  requested_amount: number; // in cents
}

export interface AdvanceResponse {
  success: boolean;
  advance?: Advance;
  employee?: Employee;
  error?: string;
}

// Dashboard Metrics
export interface EmployerMetrics {
  total_employees: number;
  onboarding_employees: number;
  total_advances: number;
  pending_advances: number;
  approved_advances: number;
  total_disbursed: number; // in cents
  total_recovered: number; // in cents
  approval_rate: number; // percentage
}

// Helper type for employee with advance info
export interface EmployeeWithAdvance extends Employee {
  advance?: Advance;
}

// Utility functions for money formatting
export const formatCurrency = (cents: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(cents / 100);
};

export const parseCurrency = (value: string): number => {
  const cleaned = value.replace(/[^0-9.]/g, '');
  return Math.round(parseFloat(cleaned) * 100);
};
