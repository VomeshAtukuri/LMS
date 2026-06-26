'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { applicationAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import {
  User, Upload, Settings, CheckCircle, AlertCircle, ArrowRight, ArrowLeft, Loader2, FileCheck,
} from 'lucide-react';

const steps = [
  { label: 'Personal Details', icon: User },
  { label: 'Salary Slip', icon: Upload },
  { label: 'Loan Config', icon: Settings },
];

export default function ApplyPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const [fullName, setFullName] = useState('');
  const [pan, setPan] = useState('');
  const [dob, setDob] = useState('');
  const [monthlySalary, setMonthlySalary] = useState<number>(30000);
  const [employmentMode, setEmploymentMode] = useState('salaried');
  const [breErrors, setBreErrors] = useState<string[]>([]);
  const [breChecked, setBreChecked] = useState(false);
  const [brePassed, setBrePassed] = useState(false);

  const [salarySlip, setSalarySlip] = useState<File | null>(null);

  const [loanAmount, setLoanAmount] = useState(100000);
  const [tenure, setTenure] = useState(180);
  const [calculation, setCalculation] = useState<any>(null);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'borrower')) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const interestRate = 12;
    const totalInterest = (loanAmount * interestRate * tenure) / (365 * 100);
    const totalRepayment = loanAmount + totalInterest;
    setCalculation({
      principal: loanAmount,
      tenure,
      interestRate,
      totalInterest: Math.round(totalInterest * 100) / 100,
      totalRepayment: Math.round(totalRepayment * 100) / 100,
    });
  }, [loanAmount, tenure]);

  const checkEligibility = async () => {
    setLoading(true);
    setBreChecked(false);
    try {
      const res = await applicationAPI.checkEligibility({
        fullName, pan: pan.toUpperCase(), dob, monthlySalary, employmentMode,
      });
      setBreChecked(true);
      setBrePassed(res.data.eligible);
      setBreErrors(res.data.errors || []);
      if (res.data.eligible) {
        toast.success('Eligibility check passed!');
      } else {
        toast.error('Eligibility check failed');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error checking eligibility');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5 MB');
        return;
      }
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Only PDF, JPG, and PNG files are allowed');
        return;
      }
      setSalarySlip(file);
    }
  };

  const handleApply = async () => {
    if (!salarySlip) {
      toast.error('Please upload your salary slip');
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('salarySlip', salarySlip);
      formData.append('personalDetails[fullName]', fullName);
      formData.append('personalDetails[pan]', pan.toUpperCase());
      formData.append('personalDetails[dob]', dob);
      formData.append('personalDetails[monthlySalary]', monthlySalary.toString());
      formData.append('personalDetails[employmentMode]', employmentMode);
      formData.append('loanAmount', loanAmount.toString());
      formData.append('tenure', tenure.toString());

      await applicationAPI.apply(formData);
      toast.success('Loan application submitted successfully!');
      router.push('/my-applications');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Application failed');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="spinner h-10 w-10" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 animate-fade-in">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Loan Application</h1>
        <p className="text-sm text-gray-500 mt-1">Complete all 3 steps to submit your application</p>
      </div>

      {/* Stepper */}
      <nav className="flex items-center mb-10" aria-label="Application progress">
        {steps.map((s, i) => {
          const Icon = s.icon;
          const completed = i < step;
          const current = i === step;
          return (
            <React.Fragment key={i}>
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold transition-all duration-200 ${
                    completed
                      ? 'bg-emerald-500 text-white shadow-sm'
                      : current
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {completed ? <CheckCircle size={18} /> : <Icon size={16} />}
                </div>
                <span
                  className={`text-sm font-medium hidden sm:block ${
                    current ? 'text-gray-900' : completed ? 'text-emerald-600' : 'text-gray-400'
                  }`}
                >
                  {s.label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className={`flex-1 h-px mx-4 transition-colors ${completed ? 'bg-emerald-400' : 'bg-gray-200'}`} />
              )}
            </React.Fragment>
          );
        })}
      </nav>

      {/* Step 1: Personal Details */}
      {step === 0 && (
        <div className="card p-6 sm:p-8 animate-slide-up">
          <h2 className="text-lg font-semibold text-gray-900 mb-1">Personal Details</h2>
          <p className="text-sm text-gray-500 mb-6">We&apos;ll verify your eligibility using these details</p>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="fullName" className="label">Full Name</label>
              <input id="fullName" type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-field" placeholder="Enter your full name" required />
            </div>
            <div>
              <label htmlFor="pan" className="label">PAN Number</label>
              <input id="pan" type="text" value={pan} onChange={(e) => setPan(e.target.value.toUpperCase())} className="input-field uppercase" placeholder="ABCDE1234F" maxLength={10} required />
            </div>
            <div>
              <label htmlFor="dob" className="label">Date of Birth</label>
              <input id="dob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="input-field" required />
            </div>
            <div>
              <label htmlFor="salary" className="label">Monthly Salary (&#8377;)</label>
              <input id="salary" type="number" value={monthlySalary} onChange={(e) => setMonthlySalary(Number(e.target.value))} className="input-field" min={0} required />
            </div>
            <div>
              <label htmlFor="employment" className="label">Employment Mode</label>
              <select id="employment" value={employmentMode} onChange={(e) => setEmploymentMode(e.target.value)} className="input-field">
                <option value="salaried">Salaried</option>
                <option value="self-employed">Self-Employed</option>
                <option value="unemployed">Unemployed</option>
              </select>
            </div>
          </div>

          {/* BRE Feedback */}
          {breChecked && !brePassed && (
            <div className="mt-6 bg-red-50 border border-red-200 rounded-xl p-4 animate-slide-up" role="alert">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle size={16} className="text-red-500 shrink-0" />
                <span className="text-sm font-semibold text-red-700">Eligibility check failed</span>
              </div>
              <ul className="list-disc list-inside text-sm text-red-600 space-y-0.5 ml-1">
                {breErrors.map((err, i) => <li key={i}>{err}</li>)}
              </ul>
            </div>
          )}

          {breChecked && brePassed && (
            <div className="mt-6 bg-emerald-50 border border-emerald-200 rounded-xl p-4 animate-slide-up" role="status">
              <div className="flex items-center gap-2">
                <CheckCircle size={16} className="text-emerald-500" />
                <span className="text-sm font-semibold text-emerald-700">All eligibility checks passed!</span>
              </div>
            </div>
          )}

          <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
            <button onClick={checkEligibility} disabled={loading || !fullName || !pan || !dob || !monthlySalary} className="btn-secondary">
              {loading ? <><Loader2 size={14} className="animate-spin" /> Checking...</> : 'Check Eligibility'}
            </button>
            <button onClick={() => setStep(1)} disabled={!brePassed} className="btn-primary">
              Next <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Salary Slip */}
      {step === 1 && (
        <div className="card p-6 sm:p-8 animate-slide-up">
          <h2 className="text-lg font-semibold text-gray-900 mb-1">Upload Salary Slip</h2>
          <p className="text-sm text-gray-500 mb-6">Upload your latest salary slip for verification</p>

          <label
            htmlFor="salary-slip"
            className={`block border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
              salarySlip
                ? 'border-emerald-300 bg-emerald-50/50'
                : 'border-gray-300 hover:border-primary-400 hover:bg-primary-50/30'
            }`}
          >
            {salarySlip ? (
              <FileCheck size={36} className="mx-auto text-emerald-500 mb-3" />
            ) : (
              <Upload size={36} className="mx-auto text-gray-400 mb-3" />
            )}
            <p className="text-sm font-medium text-gray-700 mb-1">
              {salarySlip ? salarySlip.name : 'Click to upload or drag & drop'}
            </p>
            <p className="text-xs text-gray-400">
              {salarySlip
                ? `${(salarySlip.size / 1024).toFixed(1)} KB — Click to change`
                : 'PDF, JPG, or PNG — max 5 MB'}
            </p>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileChange} className="hidden" id="salary-slip" />
          </label>

          <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
            <button onClick={() => setStep(0)} className="btn-ghost">
              <ArrowLeft size={16} /> Back
            </button>
            <button onClick={() => setStep(2)} disabled={!salarySlip} className="btn-primary">
              Next <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Loan Config */}
      {step === 2 && (
        <div className="card p-6 sm:p-8 animate-slide-up">
          <h2 className="text-lg font-semibold text-gray-900 mb-1">Loan Configuration</h2>
          <p className="text-sm text-gray-500 mb-8">Adjust the sliders to configure your loan</p>

          <div className="space-y-8">
            {/* Loan Amount Slider */}
            <div>
              <div className="flex justify-between items-baseline mb-3">
                <label className="text-sm font-medium text-gray-700">Loan Amount</label>
                <span className="text-lg font-bold text-primary-600 tabular-nums">
                  &#8377;{loanAmount.toLocaleString()}
                </span>
              </div>
              <input
                type="range" min={50000} max={500000} step={10000} value={loanAmount}
                onChange={(e) => setLoanAmount(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                aria-label="Loan amount slider"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1.5">
                <span>&#8377;50,000</span>
                <span>&#8377;5,00,000</span>
              </div>
            </div>

            {/* Tenure Slider */}
            <div>
              <div className="flex justify-between items-baseline mb-3">
                <label className="text-sm font-medium text-gray-700">Tenure</label>
                <span className="text-lg font-bold text-primary-600 tabular-nums">{tenure} days</span>
              </div>
              <input
                type="range" min={30} max={365} step={1} value={tenure}
                onChange={(e) => setTenure(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                aria-label="Tenure slider"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1.5">
                <span>30 days</span>
                <span>365 days</span>
              </div>
            </div>

            {/* Calculation Summary */}
            {calculation && (
              <div className="bg-gradient-to-br from-primary-50 to-primary-100/50 rounded-2xl p-6 border border-primary-200/60">
                <h3 className="text-sm font-semibold text-primary-800 mb-4 uppercase tracking-wider">Loan Summary</h3>
                <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                  <div>
                    <p className="text-xs text-primary-600/70 font-medium">Principal</p>
                    <p className="text-lg font-bold text-primary-900 tabular-nums">&#8377;{calculation.principal.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-primary-600/70 font-medium">Interest Rate</p>
                    <p className="text-lg font-bold text-primary-900">{calculation.interestRate}% p.a.</p>
                  </div>
                  <div>
                    <p className="text-xs text-primary-600/70 font-medium">Total Interest (SI)</p>
                    <p className="text-lg font-bold text-primary-900 tabular-nums">&#8377;{calculation.totalInterest.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-primary-600/70 font-medium">Total Repayment</p>
                    <p className="text-lg font-bold text-emerald-700 tabular-nums">&#8377;{calculation.totalRepayment.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
            <button onClick={() => setStep(1)} className="btn-ghost">
              <ArrowLeft size={16} /> Back
            </button>
            <button onClick={handleApply} disabled={loading} className="btn-primary bg-emerald-600 hover:bg-emerald-700 focus-visible:outline-emerald-600 px-8">
              {loading ? <><Loader2 size={16} className="animate-spin" /> Submitting...</> : <>Submit Application <CheckCircle size={16} /></>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
