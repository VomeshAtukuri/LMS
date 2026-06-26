import { EmploymentMode } from '../models/LoanApplication';

interface BREInput {
  fullName: string;
  pan: string;
  dob: string;
  monthlySalary: number;
  employmentMode: EmploymentMode;
}

interface BREResult {
  passed: boolean;
  errors: string[];
}

const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

const calculateAge = (dob: string): number => {
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

export const runBRE = (input: BREInput): BREResult => {
  const errors: string[] = [];

  // Rule 1: Age must be between 23 and 50
  const age = calculateAge(input.dob);
  if (age < 23 || age > 50) {
    errors.push(`Age must be between 23 and 50 years. Current age: ${age}`);
  }

  // Rule 2: Monthly salary must be at least ₹25,000
  if (input.monthlySalary < 25000) {
    errors.push(`Monthly salary must be at least ₹25,000. Current salary: ₹${input.monthlySalary.toLocaleString()}`);
  }

  // Rule 3: PAN must match valid format (ABCDE1234F)
  if (!PAN_REGEX.test(input.pan)) {
    errors.push('PAN number is invalid. Expected format: ABCDE1234F (5 letters, 4 digits, 1 letter)');
  }

  // Rule 4: Employment mode must not be Unemployed
  if (input.employmentMode === 'unemployed') {
    errors.push('Applicant must be employed (Salaried or Self-Employed). Unemployed applicants are not eligible.');
  }

  return {
    passed: errors.length === 0,
    errors,
  };
};
