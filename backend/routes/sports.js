import express from 'express';
import { body } from 'express-validator';
import {
  createSport,
  getSports,
  getSportById,
  updateSport,
  deleteSport,
} from '../controllers/sportController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(authorizeRoles('admin', 'manager', 'coach'), getSports)
  .post(
    authorizeRoles('admin'),
    [body('name').notEmpty().withMessage('Sport name is required')],
    validateRequest,
    createSport
  );

router
  .route('/:id')
  .get(authorizeRoles('admin', 'manager', 'coach'), getSportById)
  .put(authorizeRoles('admin'), updateSport)
  .delete(authorizeRoles('admin'), deleteSport);

export default router;
