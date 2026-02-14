// API Route: Upload employees via CSV

import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { validateEmployeeData } from '@/lib/business-rules';
import { CSVUploadResult } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const { employees, employer_id } = await request.json();

    if (!employees || !Array.isArray(employees)) {
      return NextResponse.json(
        { error: 'Invalid employees data' },
        { status: 400 }
      );
    }

    if (!employer_id) {
      return NextResponse.json(
        { error: 'Employer ID is required' },
        { status: 400 }
      );
    }

    const result: CSVUploadResult = {
      success: true,
      imported: 0,
      errors: [],
    };

    // Process each employee
    for (let i = 0; i < employees.length; i++) {
      const rowData = employees[i];
      const rowNumber = i + 2; // Account for header row

      // Validate data
      const validation = validateEmployeeData(rowData);

      if (!validation.valid) {
        result.errors.push({
          row: rowNumber,
          email: rowData.email,
          error: validation.errors.join(', '),
        });
        continue;
      }

      // Convert paycheck amount to cents
      const paycheckCents =
        typeof rowData.expected_first_paycheck_amount === 'string'
          ? Math.round(
              parseFloat(rowData.expected_first_paycheck_amount.replace(/[^0-9.]/g, '')) * 100
            )
          : Math.round(rowData.expected_first_paycheck_amount * 100);

      // Insert employee
      const { error: insertError } = await supabase.from('employees').insert({
        employer_id,
        email: rowData.email.toLowerCase().trim(),
        first_name: rowData.first_name.trim(),
        last_name: rowData.last_name.trim(),
        start_date: rowData.start_date,
        expected_first_paycheck_amount: paycheckCents,
        status: 'onboarding',
      });

      if (insertError) {
        // Check if duplicate email
        if (insertError.code === '23505') {
          result.errors.push({
            row: rowNumber,
            email: rowData.email,
            error: 'Email already exists',
          });
        } else {
          result.errors.push({
            row: rowNumber,
            email: rowData.email,
            error: insertError.message,
          });
        }
        continue;
      }

      result.imported++;
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Employee upload error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
