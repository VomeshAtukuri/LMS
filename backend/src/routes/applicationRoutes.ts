import { Router } from 'express';
import {
  checkEligibility,
  calculateLoanDetails,
  createApplication,
  getMyApplications,
  getApplicationById,
} from '../controllers/applicationController';
import { protect } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { upload } from '../config/multer';

const router = Router();

router.post('/check-eligibility', protect, checkEligibility as any);
router.post('/calculate', protect, calculateLoanDetails as any);
router.post(
  '/apply',
  protect,
  authorize('borrower'),
  upload.single('salarySlip'),
  createApplication as any
);
router.get('/my-applications', protect, authorize('borrower'), getMyApplications as any);
router.get('/:id', protect, getApplicationById as any);

export default router;
