// API Route: Get employer metrics

import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { EmployerMetrics } from '@/lib/types';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const employerId = params.id;

    // Get all employees for this employer
    const { data: employees, error: employeesError } = await supabase
      .from('employees')
      .select('*')
      .eq('employer_id', employerId);

    if (employeesError) {
      return NextResponse.json(
        { error: 'Failed to fetch employees' },
        { status: 500 }
      );
    }

    const employeeIds = employees?.map((e) => e.id) || [];

    // Get all advances for these employees
    const { data: advances, error: advancesError } = await supabase
      .from('advances')
      .select('*')
      .in('employee_id', employeeIds.length > 0 ? employeeIds : ['']);

    if (advancesError) {
      return NextResponse.json(
        { error: 'Failed to fetch advances' },
        { status: 500 }
      );
    }

    // Calculate metrics
    const totalEmployees = employees?.length || 0;
    const onboardingEmployees =
      employees?.filter((e) => e.status === 'onboarding').length || 0;

    const totalAdvances = advances?.length || 0;
    const pendingAdvances =
      advances?.filter((a) => a.status === 'pending').length || 0;
    const approvedAdvances =
      advances?.filter((a) => ['approved', 'disbursed', 'recovered'].includes(a.status))
        .length || 0;

    const totalDisbursed =
      advances
        ?.filter((a) => ['disbursed', 'recovered'].includes(a.status))
        .reduce((sum, a) => sum + (a.approved_amount || 0), 0) || 0;

    const totalRecovered =
      advances
        ?.filter((a) => a.status === 'recovered')
        .reduce((sum, a) => sum + (a.approved_amount || 0), 0) || 0;

    const approvalRate =
      totalAdvances > 0
        ? Math.round((approvedAdvances / totalAdvances) * 100)
        : 0;

    const metrics: EmployerMetrics = {
      total_employees: totalEmployees,
      onboarding_employees: onboardingEmployees,
      total_advances: totalAdvances,
      pending_advances: pendingAdvances,
      approved_advances: approvedAdvances,
      total_disbursed: totalDisbursed,
      total_recovered: totalRecovered,
      approval_rate: approvalRate,
    };

    return NextResponse.json(metrics);
  } catch (error) {
    console.error('Metrics error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}