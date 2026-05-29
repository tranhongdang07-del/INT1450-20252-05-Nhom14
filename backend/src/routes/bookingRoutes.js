const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  getAllBookings,
  getBookingById,
  createBooking,
  updateBooking,
  cancelBooking,
  getFieldAvailability,
} = require('../controllers/bookingController');

// Public route for availability
router.get('/availability/:fieldId', getFieldAvailability);
router.get('/field/:fieldId/availability', getFieldAvailability);

// Protected routes
router.get('/', authMiddleware, getAllBookings);
router.get('/:id', authMiddleware, getBookingById);
router.post('/', authMiddleware, createBooking);
router.put('/:id', authMiddleware, updateBooking);
router.delete('/:id', authMiddleware, cancelBooking);

module.exports = router;
