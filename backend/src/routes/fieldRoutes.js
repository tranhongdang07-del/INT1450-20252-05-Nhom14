const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { fieldOwnerMiddleware } = require('../middleware/adminMiddleware');
const {
  getAllFields,
  getFieldById,
  createField,
  updateField,
  deleteField,
  addReview,
} = require('../controllers/fieldController');

// Public routes
router.get('/', getAllFields);
router.get('/:id', getFieldById);

// Protected routes (field owner)
router.post('/', authMiddleware, fieldOwnerMiddleware, createField);
router.put('/:id', authMiddleware, updateField);
router.delete('/:id', authMiddleware, deleteField);

// Review routes
router.post('/:id/reviews', authMiddleware, addReview);

module.exports = router;
