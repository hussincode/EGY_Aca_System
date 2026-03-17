import express from 'express';
import { body } from 'express-validator';
import {
  createFinance,
  getFinanceRecords,
  getFinanceSummary,
} from '../controllers/financeController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(authorizeRoles('admin', 'accountant'), getFinanceRecords)
  .post(
    authorizeRoles('admin', 'accountant'),
    [
      body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
      body('category').notEmpty().withMessage('Category is required'),
      body('amount').isNumeric().withMessage('Amount is required'),
    ],
    validateRequest,
    createFinance
  );

router.get('/summary', authorizeRoles('admin', 'accountant'), getFinanceSummary);

export default router;
