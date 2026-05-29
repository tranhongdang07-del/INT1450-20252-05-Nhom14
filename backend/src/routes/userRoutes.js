const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { adminMiddleware } = require('../middleware/adminMiddleware');
const {
  getUserProfile,
  updateUserProfile,
  getAllUsers,
  deleteUser,
  deactivateUser,
} = require('../controllers/userController');

// Protected routes
router.get('/profile', authMiddleware, getUserProfile);
router.get('/me', authMiddleware, getUserProfile);
router.put('/profile', authMiddleware, updateUserProfile);
router.put('/me', authMiddleware, updateUserProfile);

// Admin routes
router.get('/', authMiddleware, adminMiddleware, getAllUsers);
router.delete('/:id', authMiddleware, adminMiddleware, deleteUser);
router.put('/:id/deactivate', authMiddleware, adminMiddleware, deactivateUser);

module.exports = router;
