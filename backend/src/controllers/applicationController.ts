import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import LoanApplication from '../models/LoanApplication';
import { runBRE } from '../utils/bre';
import { calculateLoan } from '../utils/loanCalc';

export const checkEligibility = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { fullName, pan, dob, monthlySalary, employmentMode } = req.body;

    if (!fullName || !pan || !dob || !monthlySalary || !employmentMode) {
      res.status(400).json({ message: 'All personal detail fields are required' });
      return;
    }

    const breResult = runBRE({ fullName, pan, dob, monthlySalary, employmentMode });

    res.json({
      eligible: breResult.passed,
      errors: breResult.errors,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error during eligibility check' });
  }
};

export const calculateLoanDetails = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { loanAmount, tenure } = req.body;

    if (!loanAmount || !tenure) {
      res.status(400).json({ message: 'Loan amount and tenure are required' });
      return;
    }

    const calculation = calculateLoan(loanAmount, tenure);
    res.json(calculation);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error during loan calculation' });
  }
};

export const createApplication = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const { personalDetails, loanAmount, tenure } = req.body;

    if (!personalDetails || !loanAmount || !tenure) {
      res.status(400).json({ message: 'Personal details, loan amount, and tenure are required' });
      return;
    }

    // Run BRE on server side
    const breResult = runBRE(personalDetails);
    if (!breResult.passed) {
      res.status(400).json({
        message: 'Eligibility check failed',
        errors: breResult.errors,
      });
      return;
    }

    // Check if file was uploaded
    if (!req.file) {
      res.status(400).json({ message: 'Salary slip is required' });
      return;
    }

    // Calculate loan
    const calculation = calculateLoan(loanAmount, tenure);

    const application = await LoanApplication.create({
      userId: req.user._id,
      personalDetails,
      breStatus: 'passed',
      breErrors: [],
      salarySlipPath: req.file.path,
      loanAmount: calculation.principal,
      tenure: calculation.tenure,
      interestRate: calculation.interestRate,
      totalInterest: calculation.totalInterest,
      totalRepayment: calculation.totalRepayment,
      status: 'APPLIED',
    });

    res.status(201).json(application);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error during application creation' });
  }
};

export const getMyApplications = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const applications = await LoanApplication.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(applications);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const getApplicationById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const application = await LoanApplication.findById(req.params.id).populate('userId', 'name email');

    if (!application) {
      res.status(404).json({ message: 'Application not found' });
      return;
    }

    res.json(application);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};
