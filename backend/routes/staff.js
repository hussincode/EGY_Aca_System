import express from 'express';
import { body } from 'express-validator';
import {
  createStaff,
  getStaff,
  getStaffById,
  updateStaff,
  deleteStaff,
} from '../controllers/staffController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(authorizeRoles('admin', 'manager'), getStaff)
  .post(
    authorizeRoles('admin', 'manager'),
    [
      body('firstName').notEmpty().withMessage('First name is required'),
      body('lastName').notEmpty().withMessage('Last name is required'),
      body('branch').notEmpty().withMessage('Branch is required'),
    ],
    validateRequest,
    createStaff
  );

router
  .route('/:id')
  .get(authorizeRoles('admin', 'manager'), getStaffById)
  .put(authorizeRoles('admin', 'manager'), updateStaff)
  .delete(authorizeRoles('admin', 'manager'), deleteStaff);

export default router;
