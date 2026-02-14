// Gemify Business Rules & Eligibility Logic

import { Employee, Employer, Advance, AdvanceEligibility } from './types';

const MIN_ADVANCE_CENTS = 1000; // $10
const MAX_START_DATE_DAYS = 60;
const ABSOLUTE_MAX_ADVANCE = 100000000; // $1M in cents

/**
 * Check if employee is eligible for an advance
 */
export function checkEligibility(
  employee: Employee,
  employer: Employer,
  existingAdvances: Advance[]
): AdvanceEligibility {
  // Rule 1: Must be in onboarding status
  if (employee.status !== 'onboarding') {
    return {
      eligible: false,
      max_amount: 0,
      reason: 'Only employees in onboarding are eligible for advances',
    };
  }

  // Rule 2: Start date must be in the future
  const startDate = new Date(employee.start_date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (startDate <= today) {
    return {
      eligible: false,
      max_amount: 0,
      reason: 'Start date must be in the future',
    };
  }

  // Rule 3: Start date must be within 60 days
  const daysUntilStart = Math.ceil(
    (startDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysUntilStart > MAX_START_DATE_DAYS) {
    return {
      eligible: false,
      max_amount: 0,
      reason: `Start date must be within ${MAX_START_DATE_DAYS} days`,
    };
  }

  // Rule 4: Must have expected paycheck amount configured
  if (!employee.expected_first_paycheck_amount || employee.expected_first_paycheck_amount <= 0) {
    return {
      eligible: false,
      max_amount: 0,
      reason: 'Expected first paycheck amount not configured',
    };
  }

  // Rule 5: No existing active advance
  const hasActiveAdvance = existingAdvances.some(
    (advance) =>
      advance.employee_id === employee.id &&
      ['pending', 'approved', 'disbursed'].includes(advance.status)
  );

  if (hasActiveAdvance) {
    return {
      eligible: false,
      max_amount: 0,
      reason: 'Employee already has an active advance',
    };
  }

  // Calculate max allowed advance
  const maxAmount = calculateMaxAdvance(employee, employer);

  return {
    eligible: true,
    max_amount: maxAmount,
  };
}

/**
 * Calculate maximum allowed advance based on employer policy
 */
export function calculateMaxAdvance(
  employee: Employee,
  employer: Employer
): number {
  const percentageLimit =
    (employee.expected_first_paycheck_amount * employer.max_advance_percent) / 100;

  const employerAbsoluteLimit = employer.max_advance_amount;

  // Return the minimum of: percentage limit, employer absolute limit, global absolute limit
  return Math.min(
    Math.floor(percentageLimit),
    employerAbsoluteLimit,
    ABSOLUTE_MAX_ADVANCE
  );
}

/**
 * Determine approval decision for an advance request
 */
export interface ApprovalDecision {
  approved: boolean;
  approved_amount: number | null;
  denial_reason: string | null;
}

export function determineApproval(
  requestedAmount: number,
  eligibility: AdvanceEligibility
): ApprovalDecision {
  // Check minimum advance
  if (requestedAmount < MIN_ADVANCE_CENTS) {
    return {
      approved: false,
      approved_amount: null,
      denial_reason: `Minimum advance is $${MIN_ADVANCE_CENTS / 100}`,
    };
  }

  // Check eligibility
  if (!eligibility.eligible) {
    return {
      approved: false,
      approved_amount: null,
      denial_reason: eligibility.reason || 'Not eligible for advance',
    };
  }

  // Approve full amount if within limit
  if (requestedAmount <= eligibility.max_amount) {
    return {
      approved: true,
      approved_amount: requestedAmount,
      denial_reason: null,
    };
  }

  // Approve capped amount if requested exceeds limit
  if (requestedAmount > eligibility.max_amount) {
    return {
      approved: true,
      approved_amount: eligibility.max_amount,
      denial_reason: null,
    };
  }

  // Fallback denial
  return {
    approved: false,
    approved_amount: null,
    denial_reason: 'Unable to process request',
  };
}

/**
 * Validate employee CSV data
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateEmployeeData(data: {
  email?: string;
  first_name?: string;
  last_name?: string;
  start_date?: string;
  expected_first_paycheck_amount?: number | string;
}): ValidationResult {
  const errors: string[] = [];

  // Email validation
  if (!data.email) {
    errors.push('Email is required');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push('Invalid email format');
  }

  // Name validation
  if (!data.first_name || data.first_name.trim().length === 0) {
    errors.push('First name is required');
  }
  if (!data.last_name || data.last_name.trim().length === 0) {
    errors.push('Last name is required');
  }

  // Start date validation
  if (!data.start_date) {
    errors.push('Start date is required');
  } else {
    const startDate = new Date(data.start_date);
    if (isNaN(startDate.getTime())) {
      errors.push('Invalid start date format');
    } else {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (startDate <= today) {
        errors.push('Start date must be in the future');
      }
    }
  }

  // Paycheck amount validation
  if (!data.expected_first_paycheck_amount) {
    errors.push('Expected first paycheck amount is required');
  } else {
    const amount =
      typeof data.expected_first_paycheck_amount === 'string'
        ? parseFloat(data.expected_first_paycheck_amount)
        : data.expected_first_paycheck_amount;

    if (isNaN(amount) || amount <= 0) {
      errors.push('Expected first paycheck amount must be greater than 0');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
