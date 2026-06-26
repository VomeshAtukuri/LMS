import mongoose, { Document, Schema } from 'mongoose';

export type LoanStatus = 'APPLIED' | 'SANCTIONED' | 'REJECTED' | 'DISBURSED' | 'CLOSED';
export type EmploymentMode = 'salaried' | 'self-employed' | 'unemployed';

export interface IPersonalDetails {
  fullName: string;
  pan: string;
  dob: string;
  monthlySalary: number;
  employmentMode: EmploymentMode;
}

export interface ILoanApplication extends Document {
  userId: mongoose.Types.ObjectId;
  personalDetails: IPersonalDetails;
  breStatus: 'passed' | 'failed';
  breErrors: string[];
  salarySlipPath: string;
  loanAmount: number;
  tenure: number;
  interestRate: number;
  totalInterest: number;
  totalRepayment: number;
  status: LoanStatus;
  rejectionReason?: string;
  totalPaid: number;
  createdAt: Date;
  updatedAt: Date;
}

const loanApplicationSchema = new Schema<ILoanApplication>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    personalDetails: {
      fullName: { type: String, required: true },
      pan: { type: String, required: true },
      dob: { type: String, required: true },
      monthlySalary: { type: Number, required: true },
      employmentMode: {
        type: String,
        enum: ['salaried', 'self-employed', 'unemployed'],
        required: true,
      },
    },
    breStatus: {
      type: String,
      enum: ['passed', 'failed'],
      required: true,
    },
    breErrors: [{ type: String }],
    salarySlipPath: {
      type: String,
      required: true,
    },
    loanAmount: {
      type: Number,
      required: true,
      min: 50000,
      max: 500000,
    },
    tenure: {
      type: Number,
      required: true,
      min: 30,
      max: 365,
    },
    interestRate: {
      type: Number,
      default: 12,
    },
    totalInterest: {
      type: Number,
      required: true,
    },
    totalRepayment: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['APPLIED', 'SANCTIONED', 'REJECTED', 'DISBURSED', 'CLOSED'],
      default: 'APPLIED',
    },
    rejectionReason: {
      type: String,
    },
    totalPaid: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model<ILoanApplication>('LoanApplication', loanApplicationSchema);
