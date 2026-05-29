const Booking = require('../models/Booking');
const Field = require('../models/Field');
const Payment = require('../models/Payment');
const { checkAvailability, calculateDuration, calculateTotalPrice } = require('../services/bookingService');

// Get all bookings (with filters)
const getAllBookings = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, userId, fieldId } = req.query;
    const skip = (page - 1) * limit;

    let query = {};

    // Field owners can see bookings for their fields. Admins can see all bookings.
    if (req.userRole === 'admin') {
      if (userId) {
        query.user = userId;
      }
    } else if (req.userRole === 'field_owner') {
      const ownerFields = await Field.find({ owner: req.userId }).select('_id');
      query.field = { $in: ownerFields.map((field) => field._id) };
      if (userId) {
        query.user = userId;
      }
    } else {
      query.user = req.userId;
    }

    if (status) query.status = status;
    if (fieldId) query.field = fieldId;

    const bookings = await Booking.find(query)
      .populate('field', 'name location pricePerHour')
      .populate('user', 'name email phone')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Booking.countDocuments(query);

    res.json({
      success: true,
      bookings,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy danh sách đặt lịch',
      error: error.message,
    });
  }
};

// Get booking by ID
const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('field', 'name location owner')
      .populate('user', '-password');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Đặt lịch không tồn tại',
      });
    }

    // Check ownership
    const isFieldOwner = req.userRole === 'field_owner' && booking.field?.owner?.toString() === req.userId;
    if (booking.user._id.toString() !== req.userId && req.userRole !== 'admin' && !isFieldOwner) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xem đặt lịch này',
      });
    }

    res.json({
      success: true,
      booking,
    });
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy thông tin đặt lịch',
      error: error.message,
    });
  }
};

// Create booking
const createBooking = async (req, res) => {
  try {
    const { fieldId, startTime, endTime, notes } = req.body;

    // Validation
    if (!fieldId || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ thông tin',
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (end <= start) {
      return res.status(400).json({
        success: false,
        message: 'Thời gian kết thúc phải sau thời gian bắt đầu',
      });
    }

    // Get field
    const field = await Field.findById(fieldId);
    if (!field) {
      return res.status(404).json({
        success: false,
        message: 'Sân bóng không tồn tại',
      });
    }

    // Check availability
    const isAvailable = await checkAvailability(fieldId, start, end);
    if (!isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Thời gian này đã được đặt',
      });
    }

    // Calculate duration and price
    const duration = calculateDuration(start, end);
    const totalPrice = calculateTotalPrice(duration, field.pricePerHour);

    // Create booking
    const booking = await Booking.create({
      field: fieldId,
      user: req.userId,
      startTime: start,
      endTime: end,
      duration,
      totalPrice,
      notes,
    });

    res.status(201).json({
      success: true,
      message: 'Tạo đặt lịch thành công',
      booking: await booking.populate('field user'),
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi tạo đặt lịch',
      error: error.message,
    });
  }
};

// Update booking
const updateBooking = async (req, res) => {
  try {
    let booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Đặt lịch không tồn tại',
      });
    }

    const field = await Field.findById(booking.field);
    const isFieldOwner = field?.owner?.toString() === req.userId;
    if (booking.user.toString() !== req.userId && req.userRole !== 'admin' && !isFieldOwner) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền cập nhật đặt lịch này',
      });
    }

    // Cannot update completed or cancelled bookings
    if (['completed', 'cancelled'].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: 'Không thể cập nhật đặt lịch này',
      });
    }

    const { startTime, endTime, notes } = req.body;

    if (startTime && endTime) {
      const start = new Date(startTime);
      const end = new Date(endTime);

      if (end <= start) {
        return res.status(400).json({
          success: false,
          message: 'Thời gian kết thúc phải sau thời gian bắt đầu',
        });
      }

      // Check availability
      const isAvailable = await checkAvailability(
        booking.field.toString(),
        start,
        end,
        booking._id.toString()
      );
      if (!isAvailable) {
        return res.status(400).json({
          success: false,
          message: 'Thời gian này đã được đặt',
        });
      }

      booking.startTime = start;
      booking.endTime = end;
      booking.duration = calculateDuration(start, end);

      const field = await Field.findById(booking.field);
      booking.totalPrice = calculateTotalPrice(booking.duration, field.pricePerHour);
    }

    if (notes !== undefined) {
      booking.notes = notes;
    }

    booking = await booking.save();

    res.json({
      success: true,
      message: 'Cập nhật đặt lịch thành công',
      booking: await booking.populate('field user'),
    });
  } catch (error) {
    console.error('Update booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi cập nhật đặt lịch',
      error: error.message,
    });
  }
};

// Cancel booking
const cancelBooking = async (req, res) => {
  try {
    const { reason } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Đặt lịch không tồn tại',
      });
    }

    const field = await Field.findById(booking.field);
    const isFieldOwner = field?.owner?.toString() === req.userId;
    if (booking.user.toString() !== req.userId && req.userRole !== 'admin' && !isFieldOwner) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền hủy đặt lịch này',
      });
    }

    // Cannot cancel completed bookings
    if (booking.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Không thể hủy đặt lịch đã hoàn thành',
      });
    }

    booking.status = 'cancelled';
    booking.cancellationReason = reason;
    booking.cancelledAt = new Date();

    // If payment was completed, handle refund
    if (booking.paymentStatus === 'completed') {
      const payment = await Payment.findOne({ booking: booking._id });
      if (payment) {
        payment.status = 'refunded';
        payment.refundAmount = payment.amount;
        payment.refundedAt = new Date();
        await payment.save();
      }
      booking.paymentStatus = 'refunded';
    }

    await booking.save();

    res.json({
      success: true,
      message: 'Hủy đặt lịch thành công',
      booking,
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi hủy đặt lịch',
      error: error.message,
    });
  }
};

// Get field availability
const getFieldAvailability = async (req, res) => {
  try {
    const { fieldId } = req.params;
    const { date } = req.query;

    if (!fieldId || !date) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp fieldId và date',
      });
    }

    const field = await Field.findById(fieldId);
    if (!field) {
      return res.status(404).json({
        success: false,
        message: 'Sân bóng không tồn tại',
      });
    }

    // Get all bookings for the day
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const bookings = await Booking.find({
      field: fieldId,
      status: { $in: ['pending', 'confirmed'] },
      startTime: { $gte: startOfDay, $lt: endOfDay },
    }).select('startTime endTime');

    const availability = {
      date,
      bookedSlots: bookings.map(b => ({
        start: b.startTime,
        end: b.endTime,
      })),
      workingHours: field.workingHours,
    };

    res.json({
      success: true,
      availability,
    });
  } catch (error) {
    console.error('Get availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy thông tin sẵn có',
      error: error.message,
    });
  }
};

module.exports = {
  getAllBookings,
  getBookingById,
  createBooking,
  updateBooking,
  cancelBooking,
  getFieldAvailability,
};
