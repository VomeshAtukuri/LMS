import { Router } from 'express';
import {
  getSalesLeads,
  getSanctionQueue,
  sanctionAction,
  getDisbursementQueue,
  disburseAction,
  getCollectionQueue,
  recordPayment,
  getLoanPayments,
} from '../controllers/dashboardController';
import { protect } from '../middleware/auth';
import { authorize } from '../middleware/rbac';

const router = Router();

// Sales module
router.get('/sales', protect, authorize('sales', 'admin'), getSalesLeads as any);

// Sanction module
router.get('/sanction', protect, authorize('sanction', 'admin'), getSanctionQueue as any);
router.patch('/sanction/:id', protect, authorize('sanction', 'admin'), sanctionAction as any);

// Disbursement module
router.get('/disbursement', protect, authorize('disbursement', 'admin'), getDisbursementQueue as any);
router.patch('/disbursement/:id', protect, authorize('disbursement', 'admin'), disburseAction as any);

// Collection module
router.get('/collection', protect, authorize('collection', 'admin'), getCollectionQueue as any);
router.post('/collection/:id/payment', protect, authorize('collection', 'admin'), recordPayment as any);
router.get('/collection/:id/payments', protect, authorize('collection', 'admin'), getLoanPayments as any);

export default router;
