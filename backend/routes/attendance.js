import express from 'express';
import { body } from 'express-validator';
import {
  recordAttendance,
  getAttendanceRecords,
} from '../controllers/attendanceController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(authorizeRoles('admin', 'coach'), getAttendanceRecords)
  .post(
    authorizeRoles('admin', 'coach'),
    [
      body('playerId').notEmpty().withMessage('Player is required'),
      body('subscriptionId').notEmpty().withMessage('Subscription is required'),
    ],
    validateRequest,
    recordAttendance
  );

export default router;
