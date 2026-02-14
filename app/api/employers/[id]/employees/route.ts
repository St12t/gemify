// API Route: Get all employees for an employer

import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const employerId = params.id;

    // Get all employees
    const { data: employees, error: employeesError } = await supabase
      .from('employees')
      .select('*')
      .eq('employer_id', employerId)
      .order('created_at', { ascending: false });

    if (employeesError) {
      return NextResponse.json(
        { error: 'Failed to fetch employees' },
        { status: 500 }
      );
    }

    // Get advances for all employees
    const employeeIds = employees?.map((e) => e.id) || [];
    const { data: advances } = await supabase
      .from('advances')
      .select('*')
      .in('employee_id', employeeIds.length > 0 ? employeeIds : ['']);

    // Combine employee with their latest advance
    const employeesWithAdvances = employees?.map((employee) => {
      const employeeAdvances = advances?.filter(
        (a) => a.employee_id === employee.id
      );
      const latestAdvance = employeeAdvances?.[0]; // Already sorted by created_at desc

      return {
        ...employee,
        advance: latestAdvance || null,
      };
    });

    return NextResponse.json(employeesWithAdvances || []);
  } catch (error) {
    console.error('Fetch employees error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
