import express from 'express';
import { body } from 'express-validator';
import {
  createSubscription,
  getSubscriptions,
  getSubscriptionById,
  updateSubscription,
  deleteSubscription,
} from '../controllers/subscriptionController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(authorizeRoles('admin', 'manager', 'accountant'), getSubscriptions)
  .post(
    authorizeRoles('admin', 'manager'),
    [
      body('player').notEmpty().withMessage('Player is required'),
      body('branch').notEmpty().withMessage('Branch is required'),
      body('sport').notEmpty().withMessage('Sport is required'),
      body('endDate').isISO8601().withMessage('End date is required'),
      body('sessions').isInt({ min: 0 }).withMessage('Sessions must be an integer >= 0'),
      body('price').isNumeric().withMessage('Price is required'),
    ],
    validateRequest,
    createSubscription
  );

router
  .route('/:id')
  .get(authorizeRoles('admin', 'manager', 'accountant'), getSubscriptionById)
  .put(authorizeRoles('admin', 'manager'), updateSubscription)
  .delete(authorizeRoles('admin', 'manager'), deleteSubscription);

export default router;
