const Field = require('../models/Field');
const { validateFieldInput } = require('../utils/helpers');

// Get all fields
const getAllFields = async (req, res) => {
  try {
    const { page = 1, limit = 10, city, minPrice, maxPrice, rating, search } = req.query;
    const skip = (page - 1) * limit;

    let query = { isActive: true };

    if (city) query['location.city'] = city;
    if (minPrice || maxPrice) {
      query.pricePerHour = {};
      if (minPrice) query.pricePerHour.$gte = parseInt(minPrice);
      if (maxPrice) query.pricePerHour.$lte = parseInt(maxPrice);
    }
    if (rating) query.rating = { $gte: parseFloat(rating) };
    if (search) {
      const regex = new RegExp(search, 'i');
      query.$or = [
        { name: regex },
        { description: regex },
        { 'location.city': regex },
      ];
    }

    const fields = await Field.find(query)
      .populate('owner', 'name phone')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Field.countDocuments(query);

    res.json({
      success: true,
      fields,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get all fields error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy danh sách sân bóng',
      error: error.message,
    });
  }
};

// Get field by ID
const getFieldById = async (req, res) => {
  try {
    const field = await Field.findById(req.params.id)
      .populate('owner', 'name email phone');

    if (!field) {
      return res.status(404).json({
        success: false,
        message: 'Sân bóng không tồn tại',
      });
    }

    res.json({
      success: true,
      field,
    });
  } catch (error) {
    console.error('Get field error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy thông tin sân bóng',
      error: error.message,
    });
  }
};

// Create field (field owner only)
const createField = async (req, res) => {
  try {
    const { name, description, location, capacity, pricePerHour, amenities, workingHours } = req.body;

    // Validation
    const validation = validateFieldInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.error,
      });
    }

    const field = await Field.create({
      name,
      description,
      location,
      capacity,
      pricePerHour,
      amenities: amenities || [],
      workingHours: workingHours || { openTime: '06:00', closeTime: '22:00' },
      owner: req.userId,
    });

    res.status(201).json({
      success: true,
      message: 'Tạo sân bóng thành công',
      field,
    });
  } catch (error) {
    console.error('Create field error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi tạo sân bóng',
      error: error.message,
    });
  }
};

// Update field
const updateField = async (req, res) => {
  try {
    let field = await Field.findById(req.params.id);

    if (!field) {
      return res.status(404).json({
        success: false,
        message: 'Sân bóng không tồn tại',
      });
    }

    // Check ownership
    if (field.owner.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền cập nhật sân này',
      });
    }

    field = await Field.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Cập nhật sân bóng thành công',
      field,
    });
  } catch (error) {
    console.error('Update field error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi cập nhật sân bóng',
      error: error.message,
    });
  }
};

// Delete field
const deleteField = async (req, res) => {
  try {
    const field = await Field.findById(req.params.id);

    if (!field) {
      return res.status(404).json({
        success: false,
        message: 'Sân bóng không tồn tại',
      });
    }

    // Check ownership
    if (field.owner.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xóa sân này',
      });
    }

    await Field.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Xóa sân bóng thành công',
    });
  } catch (error) {
    console.error('Delete field error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi xóa sân bóng',
      error: error.message,
    });
  }
};

// Add review
const addReview = async (req, res) => {
  try {
    const { comment, rating } = req.body;

    if (!comment || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập bình luận và đánh giá',
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Đánh giá phải từ 1 đến 5 sao',
      });
    }

    const field = await Field.findById(req.params.id);

    if (!field) {
      return res.status(404).json({
        success: false,
        message: 'Sân bóng không tồn tại',
      });
    }

    // Add review
    const newReview = {
      userId: req.userId,
      userName: req.userName,
      comment,
      rating,
    };

    field.reviews.push(newReview);

    // Update rating
    const totalRating = field.reviews.reduce((sum, r) => sum + r.rating, 0);
    field.rating = totalRating / field.reviews.length;
    field.totalReviews = field.reviews.length;

    await field.save();

    res.json({
      success: true,
      message: 'Thêm bình luận thành công',
      field,
    });
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi thêm bình luận',
      error: error.message,
    });
  }
};

module.exports = {
  getAllFields,
  getFieldById,
  createField,
  updateField,
  deleteField,
  addReview,
};
