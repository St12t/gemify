// API Route: Check advance eligibility for employee

import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { checkEligibility, calculateMaxAdvance } from '@/lib/business-rules';
import { Employee, Employer, Advance } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    // Find employee by email
    const { data: employee, error: employeeError } = await supabase
      .from('employees')
      .select('*')
      .eq('email', email)
      .single();

    if (employeeError || !employee) {
      return NextResponse.json(
        { error: 'Employee not found' },
        { status: 404 }
      );
    }

    // Get employer settings
    const { data: employer, error: employerError } = await supabase
      .from('employers')
      .select('*')
      .eq('id', employee.employer_id)
      .single();

    if (employerError || !employer) {
      return NextResponse.json(
        { error: 'Employer not found' },
        { status: 404 }
      );
    }

    // Get existing advances
    const { data: advances } = await supabase
      .from('advances')
      .select('*')
      .eq('employee_id', employee.id);

    // Check eligibility
    const eligibility = checkEligibility(
      employee as Employee,
      employer as Employer,
      (advances as Advance[]) || []
    );

    return NextResponse.json({
      employee: {
        first_name: employee.first_name,
        last_name: employee.last_name,
        email: employee.email,
        start_date: employee.start_date,
        expected_first_paycheck_amount: employee.expected_first_paycheck_amount,
      },
      eligibility,
    });
  } catch (error) {
    console.error('Check eligibility error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}