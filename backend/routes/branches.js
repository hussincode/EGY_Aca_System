import express from 'express';
import { body } from 'express-validator';
import {
  createBranch,
  getBranches,
  getBranchById,
  updateBranch,
  deleteBranch,
} from '../controllers/branchController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(authorizeRoles('admin', 'manager'), getBranches)
  .post(
    authorizeRoles('admin'),
    [body('name').notEmpty().withMessage('Branch name is required')],
    validateRequest,
    createBranch
  );

router
  .route('/:id')
  .get(authorizeRoles('admin', 'manager'), getBranchById)
  .put(authorizeRoles('admin'), updateBranch)
  .delete(authorizeRoles('admin'), deleteBranch);

export default router;
