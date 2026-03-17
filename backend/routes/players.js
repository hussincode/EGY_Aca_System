import express from 'express';
import { body } from 'express-validator';
import {
  addPlayer,
  getPlayers,
  getPlayerById,
  updatePlayer,
  deletePlayer,
  getPlayerAttendanceStats,
} from '../controllers/playerController.js';

import { protect, authorizeRoles } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(authorizeRoles('admin', 'manager', 'coach'), getPlayers)
  .post(
    authorizeRoles('admin', 'manager'),
    [
      body('name').notEmpty().withMessage('Player name is required'),
      body('sport').notEmpty().withMessage('Sport is required'),
    ],
    validateRequest,
    addPlayer
  );

router
  .route('/:id')
  .get(authorizeRoles('admin', 'manager', 'coach'), getPlayerById)
  .put(authorizeRoles('admin', 'manager'), updatePlayer)
  .delete(authorizeRoles('admin', 'manager'), deletePlayer);

router.route('/:id/attendance-stats')
  .get(authorizeRoles('admin', 'manager', 'coach'), getPlayerAttendanceStats);


export default router;
