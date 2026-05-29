const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { adminMiddleware } = require('../middleware/adminMiddleware');
const {
  getAllPayments,
  getPaymentById,
  createPayment,
  confirmPayment,
  cancelPayment,
  refundPayment,
  getPaymentStatistics,
} = require('../controllers/paymentController');

// Protected routes
router.get('/', authMiddleware, getAllPayments);
router.get('/statistics/report', authMiddleware, adminMiddleware, getPaymentStatistics);
router.get('/:id', authMiddleware, getPaymentById);
router.post('/', authMiddleware, createPayment);
router.post('/:id/confirm', authMiddleware, confirmPayment);
router.post('/:id/cancel', authMiddleware, cancelPayment);
router.post('/:id/refund', authMiddleware, adminMiddleware, refundPayment);

// Admin routes

module.exports = router;
