import express from 'express';
import { getDashboardSummary, getDashboardChart } from '../controllers/dashboardController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/summary', authorizeRoles('admin', 'manager'), getDashboardSummary);
router.get('/chart', authorizeRoles('admin', 'manager'), getDashboardChart);

export default router;
