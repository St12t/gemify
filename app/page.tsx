import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2, UserCircle, ArrowRight } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Welcome to Gemify
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Pre-employment paycheck advances embedded in HR systems.
            Zero fees. Instant approval. Payroll-guaranteed recovery.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Employee Portal */}
          <Card className="hover:shadow-xl transition-shadow">
            <CardHeader className="text-center pb-4">
              <UserCircle className="h-16 w-16 text-blue-500 mx-auto mb-4" />
              <CardTitle className="text-2xl">For Employees</CardTitle>
              <CardDescription className="text-base">
                Need cash before your first paycheck? Get an instant advance.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>Request up to 50% of your first paycheck</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>Instant approval - no credit check</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>Money in 1-2 days</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>Zero fees, zero interest</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>Automatic payroll deduction</span>
                </li>
              </ul>
              <Link href="/advance" className="block">
                <Button className="w-full" size="lg">
                  Request Advance
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Employer Portal */}
          <Card className="hover:shadow-xl transition-shadow">
            <CardHeader className="text-center pb-4">
              <Building2 className="h-16 w-16 text-indigo-500 mx-auto mb-4" />
              <CardTitle className="text-2xl">For Employers</CardTitle>
              <CardDescription className="text-base">
                Manage employee advances and improve onboarding experience.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>Upload new hires via CSV</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>Set advance policies (amount limits)</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>Track all advances and metrics</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>Automated payroll recovery</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>Complete audit trail</span>
                </li>
              </ul>
              <Link href="/employer/00000000-0000-0000-0000-000000000001" className="block">
                <Button className="w-full" size="lg" variant="outline">
                  Employer Dashboard
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <p className="text-xs text-gray-500 text-center">
                Demo using Acme Corporation
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Value Props */}
        <div className="mt-16 max-w-4xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">$0</div>
              <div className="text-sm text-gray-600">Employee Fees</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">&lt;2 min</div>
              <div className="text-sm text-gray-600">Request Time</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">99%+</div>
              <div className="text-sm text-gray-600">Repayment Rate</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-16 text-center text-sm text-gray-500">
          <p className="mb-2">
            Gemify MVP - Pre-employment paycheck advance platform
          </p>
          <p className="text-xs">
            No credit checks • Zero fees • Employer-verified • Payroll-guaranteed
          </p>
        </div>
      </div>
    </div>
  );
}
