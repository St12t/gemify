// API Route: Request an advance

import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { checkEligibility, determineApproval } from '@/lib/business-rules';
import { Employee, Employer, Advance } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const { email, requested_amount } = await request.json();

    if (!email || !requested_amount) {
      return NextResponse.json(
        { error: 'Email and requested amount are required' },
        { status: 400 }
      );
    }

    // Validate requested amount
    const amountCents = Math.round(requested_amount);
    if (amountCents < 1000) {
      return NextResponse.json(
        { error: 'Minimum advance is $10' },
        { status: 400 }
      );
    }

    // Find employee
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

    // Get employer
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

    // Determine approval
    const decision = determineApproval(amountCents, eligibility);

    // Create advance record
    const advanceData: any = {
      employee_id: employee.id,
      requested_amount: amountCents,
      status: decision.approved ? 'approved' : 'denied',
      requested_at: new Date().toISOString(),
    };

    if (decision.approved) {
      advanceData.approved_amount = decision.approved_amount;
      advanceData.approved_at = new Date().toISOString();
    } else {
      advanceData.denial_reason = decision.denial_reason;
    }

    const { data: advance, error: advanceError } = await supabase
      .from('advances')
      .insert(advanceData)
      .select()
      .single();

    if (advanceError) {
      console.error('Advance creation error:', advanceError);
      return NextResponse.json(
        { error: 'Failed to create advance' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      advance,
      employee: {
        first_name: employee.first_name,
        last_name: employee.last_name,
        email: employee.email,
      },
    });
  } catch (error) {
    console.error('Request advance error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
