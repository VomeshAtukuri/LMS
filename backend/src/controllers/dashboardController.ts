import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import User from '../models/User';
import LoanApplication from '../models/LoanApplication';
import Payment from '../models/Payment';

// Sales: Users who registered but haven't applied yet (leads)
export const getSalesLeads = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Get all borrower user IDs who have at least one application
    const applicantIds = await LoanApplication.distinct('userId');

    // Find borrowers who are NOT in the applicant list (leads)
    const leads = await User.find({
      role: 'borrower',
      _id: { $nin: applicantIds },
    }).select('-password').sort({ createdAt: -1 });

    // Also get borrowers who have applied (for overview)
    const applicants = await User.find({
      role: 'borrower',
      _id: { $in: applicantIds },
    }).select('-password').sort({ createdAt: -1 });

    res.json({ leads, applicants });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

// Sanction: Loans with status APPLIED
export const getSanctionQueue = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const applications = await LoanApplication.find({ status: 'APPLIED' })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    const sanctioned = await LoanApplication.find({ status: 'SANCTIONED' })
      .populate('userId', 'name email')
      .sort({ updatedAt: -1 });

    const rejected = await LoanApplication.find({ status: 'REJECTED' })
      .populate('userId', 'name email')
      .sort({ updatedAt: -1 });

    res.json({ pending: applications, sanctioned, rejected });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

// Sanction action: approve or reject
export const sanctionAction = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { action, rejectionReason } = req.body;

    const application = await LoanApplication.findById(id);
    if (!application) {
      res.status(404).json({ message: 'Application not found' });
      return;
    }

    if (application.status !== 'APPLIED') {
      res.status(400).json({ message: 'Only APPLIED loans can be sanctioned or rejected' });
      return;
    }

    if (action === 'approve') {
      application.status = 'SANCTIONED';
    } else if (action === 'reject') {
      if (!rejectionReason) {
        res.status(400).json({ message: 'Rejection reason is required' });
        return;
      }
      application.status = 'REJECTED';
      application.rejectionReason = rejectionReason;
    } else {
      res.status(400).json({ message: 'Invalid action. Must be "approve" or "reject"' });
      return;
    }

    await application.save();
    res.json(application);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

// Disbursement: Sanctioned loans
export const getDisbursementQueue = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const sanctioned = await LoanApplication.find({ status: 'SANCTIONED' })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    const disbursed = await LoanApplication.find({ status: 'DISBURSED' })
      .populate('userId', 'name email')
      .sort({ updatedAt: -1 });

    res.json({ pending: sanctioned, disbursed });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

// Disbursement action: mark as disbursed
export const disburseAction = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const application = await LoanApplication.findById(id);
    if (!application) {
      res.status(404).json({ message: 'Application not found' });
      return;
    }

    if (application.status !== 'SANCTIONED') {
      res.status(400).json({ message: 'Only SANCTIONED loans can be disbursed' });
      return;
    }

    application.status = 'DISBURSED';
    await application.save();
    res.json(application);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

// Collection: Disbursed loans
export const getCollectionQueue = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const disbursed = await LoanApplication.find({ status: 'DISBURSED' })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    const closed = await LoanApplication.find({ status: 'CLOSED' })
      .populate('userId', 'name email')
      .sort({ updatedAt: -1 });

    // Get payments for each loan
    const loansWithPayments = await Promise.all(
      disbursed.map(async (loan) => {
        const payments = await Payment.find({ loanId: loan._id }).sort({ date: -1 });
        return {
          ...loan.toObject(),
          payments,
          outstandingBalance: loan.totalRepayment - loan.totalPaid,
        };
      })
    );

    const closedWithPayments = await Promise.all(
      closed.map(async (loan) => {
        const payments = await Payment.find({ loanId: loan._id }).sort({ date: -1 });
        return { ...loan.toObject(), payments, outstandingBalance: 0 };
      })
    );

    res.json({ active: loansWithPayments, closed: closedWithPayments });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

// Collection action: record payment
export const recordPayment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { utrNumber, amount, date } = req.body;

    if (!utrNumber || !amount || !date) {
      res.status(400).json({ message: 'UTR number, amount, and date are required' });
      return;
    }

    const application = await LoanApplication.findById(id);
    if (!application) {
      res.status(404).json({ message: 'Loan not found' });
      return;
    }

    if (application.status !== 'DISBURSED') {
      res.status(400).json({ message: 'Payments can only be recorded for DISBURSED loans' });
      return;
    }

    // Check UTR uniqueness
    const existingPayment = await Payment.findOne({ utrNumber });
    if (existingPayment) {
      res.status(400).json({ message: 'UTR number already exists. Each payment must have a unique UTR.' });
      return;
    }

    // Validate payment amount
    const outstandingBalance = application.totalRepayment - application.totalPaid;
    if (amount <= 0) {
      res.status(400).json({ message: 'Payment amount must be greater than 0' });
      return;
    }
    if (amount > outstandingBalance) {
      res.status(400).json({
        message: `Payment amount (₹${amount}) exceeds outstanding balance (₹${outstandingBalance.toFixed(2)})`,
      });
      return;
    }

    // Create payment
    const payment = await Payment.create({
      loanId: application._id,
      utrNumber,
      amount,
      date: new Date(date),
    });

    // Update total paid
    application.totalPaid += amount;

    // Auto-close if fully paid
    if (Math.abs(application.totalPaid - application.totalRepayment) < 0.01) {
      application.status = 'CLOSED';
    }

    await application.save();

    res.status(201).json({
      payment,
      loan: {
        _id: application._id,
        totalRepayment: application.totalRepayment,
        totalPaid: application.totalPaid,
        outstandingBalance: application.totalRepayment - application.totalPaid,
        status: application.status,
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

// Get loan payments
export const getLoanPayments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const payments = await Payment.find({ loanId: id }).sort({ date: -1 });
    res.json(payments);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};
