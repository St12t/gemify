'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Papa from 'papaparse';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { EmployerMetrics, EmployeeWithAdvance, formatCurrency } from '@/lib/types';
import { Upload, RefreshCw } from 'lucide-react';

export default function EmployerDashboard() {
  const params = useParams();
  const employerId = params.id as string;

  const [metrics, setMetrics] = useState<EmployerMetrics | null>(null);
  const [employees, setEmployees] = useState<EmployeeWithAdvance[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<any>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch metrics
      const metricsRes = await fetch(`/api/employers/${employerId}/metrics`);
      const metricsData = await metricsRes.json();
      setMetrics(metricsData);

      // Fetch employees
      const employeesRes = await fetch(`/api/employers/${employerId}/employees`);
      const employeesData = await employeesRes.json();
      setEmployees(employeesData);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [employerId]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadResult(null);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          const response = await fetch('/api/employees/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              employees: results.data,
              employer_id: employerId,
            }),
          });

          const result = await response.json();
          setUploadResult(result);

          if (result.imported > 0) {
            // Refresh data
            await fetchData();
          }
        } catch (error) {
          console.error('Upload error:', error);
          setUploadResult({ success: false, imported: 0, errors: ['Upload failed'] });
        } finally {
          setUploading(false);
        }
      },
      error: (error) => {
        console.error('CSV parse error:', error);
        setUploadResult({ success: false, imported: 0, errors: ['Invalid CSV file'] });
        setUploading(false);
      },
    });
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      onboarding: 'default',
      active: 'secondary',
      terminated: 'destructive',
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  const getAdvanceStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      pending: 'outline',
      approved: 'default',
      denied: 'destructive',
      disbursed: 'secondary',
      recovered: 'secondary',
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  if (loading) {
    return (
      <div className="container mx-auto p-8">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Employer Dashboard</h1>
        <p className="text-gray-600">Manage employee advances and onboarding</p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Employees</CardDescription>
            <CardTitle className="text-3xl">{metrics?.total_employees || 0}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              {metrics?.onboarding_employees || 0} in onboarding
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Advances</CardDescription>
            <CardTitle className="text-3xl">{metrics?.total_advances || 0}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              {metrics?.pending_advances || 0} pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Disbursed</CardDescription>
            <CardTitle className="text-3xl">
              {formatCurrency(metrics?.total_disbursed || 0)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              {formatCurrency(metrics?.total_recovered || 0)} recovered
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Approval Rate</CardDescription>
            <CardTitle className="text-3xl">{metrics?.approval_rate || 0}%</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              {metrics?.approved_advances || 0} approved
            </p>
          </CardContent>
        </Card>
      </div>

      {/* CSV Upload Section */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Upload Employees</CardTitle>
          <CardDescription>
            Upload a CSV file with columns: email, first_name, last_name, start_date,
            expected_first_paycheck_amount
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              disabled={uploading}
              className="max-w-md"
            />
            {uploading && <RefreshCw className="h-4 w-4 animate-spin" />}
          </div>

          {uploadResult && (
            <div className="mt-4">
              {uploadResult.imported > 0 && (
                <p className="text-green-600 font-medium">
                  Successfully imported {uploadResult.imported} employees
                </p>
              )}
              {uploadResult.errors && uploadResult.errors.length > 0 && (
                <div className="mt-2">
                  <p className="text-red-600 font-medium">
                    {uploadResult.errors.length} errors:
                  </p>
                  <ul className="list-disc list-inside text-sm text-red-600 mt-1">
                    {uploadResult.errors.slice(0, 5).map((err: any, idx: number) => (
                      <li key={idx}>
                        Row {err.row} ({err.email || 'unknown'}): {err.error}
                      </li>
                    ))}
                    {uploadResult.errors.length > 5 && (
                      <li>...and {uploadResult.errors.length - 5} more</li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Employees Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Employees</CardTitle>
              <CardDescription>All employees and their advance status</CardDescription>
            </div>
            <Button onClick={fetchData} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Expected Paycheck</TableHead>
                <TableHead>Advance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-gray-500">
                    No employees found. Upload a CSV to get started.
                  </TableCell>
                </TableRow>
              ) : (
                employees.map((employee) => (
                  <TableRow key={employee.id}>
                    <TableCell className="font-medium">
                      {employee.first_name} {employee.last_name}
                    </TableCell>
                    <TableCell>{employee.email}</TableCell>
                    <TableCell>
                      {new Date(employee.start_date).toLocaleDateString()}
                    </TableCell>
                    <TableCell>{getStatusBadge(employee.status)}</TableCell>
                    <TableCell>
                      {formatCurrency(employee.expected_first_paycheck_amount)}
                    </TableCell>
                    <TableCell>
                      {employee.advance ? (
                        <div className="space-y-1">
                          {getAdvanceStatusBadge(employee.advance.status)}
                          <p className="text-sm text-gray-600">
                            {formatCurrency(employee.advance.approved_amount || employee.advance.requested_amount)}
                          </p>
                        </div>
                      ) : (
                        <span className="text-gray-400">No advance</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
