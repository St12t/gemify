'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, parseCurrency } from '@/lib/types';
import { CheckCircle, XCircle, Loader2, DollarSign, Calendar, Mail } from 'lucide-react';

type Step = 'email' | 'eligibility' | 'amount' | 'review' | 'result';

export default function AdvanceRequest() {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [employee, setEmployee] = useState<any>(null);
  const [eligibility, setEligibility] = useState<any>(null);
  const [requestedAmount, setRequestedAmount] = useState('');
  const [result, setResult] = useState<any>(null);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/advances/check-eligibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setEmployee(data.employee);
        setEligibility(data.eligibility);
        setStep('eligibility');
      } else {
        alert(data.error || 'Employee not found');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to check eligibility');
    } finally {
      setLoading(false);
    }
  };

  const handleAmountSubmit = async () => {
    setLoading(true);

    try {
      const amountCents = parseCurrency(requestedAmount);

      const response = await fetch('/api/advances/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          requested_amount: amountCents,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setResult(data);
        setStep('result');
      } else {
        alert(data.error || 'Failed to request advance');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to request advance');
    } finally {
      setLoading(false);
    }
  };

  // Step 1: Email Input
  if (step === 'email') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Need cash before your first paycheck?</CardTitle>
            <CardDescription className="text-base">
              Get an instant advance on your first paycheck with zero fees
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  <Mail className="inline h-4 w-4 mr-1" />
                  Work Email Address
                </label>
                <Input
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Checking...
                  </>
                ) : (
                  'Check Eligibility'
                )}
              </Button>
            </form>
            <p className="text-xs text-gray-500 text-center mt-4">
              No credit check • Zero fees • Automatic payroll deduction
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Step 2: Eligibility Result
  if (step === 'eligibility') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            {eligibility.eligible ? (
              <>
                <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-2" />
                <CardTitle className="text-2xl text-green-700">
                  You're Eligible!
                </CardTitle>
                <CardDescription>
                  Hi {employee.first_name}, you can request up to{' '}
                  <span className="font-bold text-lg text-gray-900">
                    {formatCurrency(eligibility.max_amount)}
                  </span>
                </CardDescription>
              </>
            ) : (
              <>
                <XCircle className="h-16 w-16 text-red-500 mx-auto mb-2" />
                <CardTitle className="text-2xl text-red-700">
                  Not Eligible
                </CardTitle>
                <CardDescription>{eligibility.reason}</CardDescription>
              </>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Start Date:</span>
                <span className="font-medium">
                  {new Date(employee.start_date).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Expected First Paycheck:</span>
                <span className="font-medium">
                  {formatCurrency(employee.expected_first_paycheck_amount)}
                </span>
              </div>
            </div>

            {eligibility.eligible ? (
              <Button onClick={() => setStep('amount')} className="w-full">
                Request Advance
              </Button>
            ) : (
              <Button onClick={() => setStep('email')} variant="outline" className="w-full">
                Try Different Email
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Step 3: Amount Entry
  if (step === 'amount') {
    const amountCents = requestedAmount ? parseCurrency(requestedAmount) : 0;
    const isValid = amountCents >= 1000 && amountCents <= eligibility.max_amount;

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">How much do you need?</CardTitle>
            <CardDescription>
              You can request up to {formatCurrency(eligibility.max_amount)}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                <DollarSign className="inline h-4 w-4 mr-1" />
                Requested Amount
              </label>
              <Input
                type="text"
                placeholder="$500"
                value={requestedAmount}
                onChange={(e) => setRequestedAmount(e.target.value)}
                className="w-full text-lg"
              />
              {requestedAmount && (
                <p className="text-xs text-gray-600 mt-1">
                  {isValid ? (
                    <span className="text-green-600">✓ Valid amount</span>
                  ) : amountCents < 1000 ? (
                    <span className="text-red-600">Minimum $10</span>
                  ) : (
                    <span className="text-red-600">
                      Maximum {formatCurrency(eligibility.max_amount)}
                    </span>
                  )}
                </p>
              )}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm font-medium text-blue-900">Repayment Terms</p>
              <p className="text-sm text-blue-700 mt-1">
                The advance will be automatically deducted from your first paycheck on{' '}
                {new Date(employee.start_date).toLocaleDateString()}.
              </p>
              <p className="text-xs text-blue-600 mt-2">
                Zero fees • Zero interest • Zero hassle
              </p>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => setStep('eligibility')}
                variant="outline"
                className="flex-1"
              >
                Back
              </Button>
              <Button
                onClick={handleAmountSubmit}
                disabled={!isValid || loading}
                className="flex-1"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Submit Request'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Step 4: Result
  if (step === 'result' && result) {
    const isApproved = result.advance.status === 'approved';

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            {isApproved ? (
              <>
                <CheckCircle className="h-20 w-20 text-green-500 mx-auto mb-2" />
                <CardTitle className="text-3xl text-green-700">
                  Approved!
                </CardTitle>
                <CardDescription className="text-lg">
                  {formatCurrency(result.advance.approved_amount)} is on the way
                </CardDescription>
              </>
            ) : (
              <>
                <XCircle className="h-20 w-20 text-red-500 mx-auto mb-2" />
                <CardTitle className="text-3xl text-red-700">
                  Request Denied
                </CardTitle>
                <CardDescription>{result.advance.denial_reason}</CardDescription>
              </>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {isApproved && (
              <>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 space-y-3">
                  <div>
                    <p className="text-sm font-medium text-green-900">What's Next?</p>
                    <ul className="text-sm text-green-700 mt-2 space-y-1 list-disc list-inside">
                      <li>Money will arrive in 1-2 business days</li>
                      <li>Amount will be deducted from your first paycheck</li>
                      <li>No action needed from you</li>
                    </ul>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Requested:</span>
                    <span className="font-medium">
                      {formatCurrency(result.advance.requested_amount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Approved:</span>
                    <span className="font-medium text-green-600">
                      {formatCurrency(result.advance.approved_amount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Fees:</span>
                    <span className="font-medium">$0.00</span>
                  </div>
                </div>
              </>
            )}

            <Button
              onClick={() => {
                setStep('email');
                setEmail('');
                setEmployee(null);
                setEligibility(null);
                setRequestedAmount('');
                setResult(null);
              }}
              variant="outline"
              className="w-full"
            >
              Done
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}
