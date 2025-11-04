import express from 'express';
import {
  createRide,
  getUserRides,
  getAvailableRides,
  acceptRide,
  updateRideStatus,
  getDriverRides
} from '../controllers/rideController.js';
import { authenticate, authorizeRole } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticate, authorizeRole('user'), createRide);
router.get('/my-rides', authenticate, getUserRides);
router.get('/available', authenticate, authorizeRole('driver'), getAvailableRides);
router.get('/driver-rides', authenticate, authorizeRole('driver'), getDriverRides);
router.put('/:rideId/accept', authenticate, authorizeRole('driver'), acceptRide);
router.put('/:rideId/status', authenticate, updateRideStatus);

export default router;
