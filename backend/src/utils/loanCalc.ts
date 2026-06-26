interface LoanCalculation {
  principal: number;
  tenure: number;
  interestRate: number;
  totalInterest: number;
  totalRepayment: number;
}

export const calculateLoan = (principal: number | string, tenure: number | string, interestRate: number = 12): LoanCalculation => {
  // Coerce to numbers — FormData values arrive as strings
  const p = Number(principal);
  const t = Number(tenure);

  // Simple Interest: SI = (P × R × T) / (365 × 100) where T = tenure in days
  const totalInterest = (p * interestRate * t) / (365 * 100);
  const totalRepayment = p + totalInterest;

  return {
    principal: p,
    tenure: t,
    interestRate,
    totalInterest: Math.round(totalInterest * 100) / 100,
    totalRepayment: Math.round(totalRepayment * 100) / 100,
  };
};
