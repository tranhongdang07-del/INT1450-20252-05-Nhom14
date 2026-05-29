const Payment = require('../models/Payment');
const Booking = require('../models/Booking');

// Get all payments
const getAllPayments = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, userId } = req.query;
    const skip = (page - 1) * limit;

    let query = {};

    // User can only see their own payments (unless admin)
    if (req.userRole !== 'admin') {
      query.user = req.userId;
    } else if (userId) {
      query.user = userId;
    }

    if (status) query.status = status;

    const payments = await Payment.find(query)
      .populate('booking', 'startTime endTime totalPrice')
      .populate('user', 'name email')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Payment.countDocuments(query);

    res.json({
      success: true,
      payments,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy danh sách thanh toán',
      error: error.message,
    });
  }
};

// Get payment by ID
const getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('booking')
      .populate('user', '-password');

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Thanh toán không tồn tại',
      });
    }

    // Check ownership
    if (payment.user._id.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xem thanh toán này',
      });
    }

    res.json({
      success: true,
      payment,
    });
  } catch (error) {
    console.error('Get payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy thông tin thanh toán',
      error: error.message,
    });
  }
};

// Create payment
const createPayment = async (req, res) => {
  try {
    const { bookingId, amount, paymentMethod } = req.body;

    // Validation
    if (!bookingId || !amount || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ thông tin',
      });
    }

    // Get booking
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Đặt lịch không tồn tại',
      });
    }

    // Check if payment already exists
    const existingPayment = await Payment.findOne({ booking: bookingId });
    if (existingPayment && existingPayment.status === 'success') {
      return res.status(400).json({
        success: false,
        message: 'Đặt lịch này đã được thanh toán',
      });
    }

    // Validate amount (allow small floating-point variance)
    if (Math.abs(Number(amount) - Number(booking.totalPrice)) > 1) {
      return res.status(400).json({
        success: false,
        message: 'Số tiền không khớp với giá đặt lịch',
      });
    }

    // Create payment
    const payment = await Payment.create({
      booking: bookingId,
      user: req.userId,
      amount,
      paymentMethod,
      status: 'pending',
    });

    res.status(201).json({
      success: true,
      message: 'Tạo đơn thanh toán thành công',
      payment: await payment.populate('booking'),
    });
  } catch (error) {
    console.error('Create payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi tạo thanh toán',
      error: error.message,
    });
  }
};

// Confirm payment
const confirmPayment = async (req, res) => {
  try {
    const { transactionId } = req.body;
    let payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Thanh toán không tồn tại',
      });
    }

    // Check ownership
    if (payment.user.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xác nhận thanh toán này',
      });
    }

    if (payment.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Thanh toán này không ở trạng thái pending',
      });
    }

    // Update payment status
    payment.status = 'success';
    payment.transactionId = transactionId || `TXN_${Date.now()}`;
    await payment.save();

    // Update booking status
    const booking = await Booking.findByIdAndUpdate(
      payment.booking,
      { paymentStatus: 'completed', status: 'confirmed' },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Xác nhận thanh toán thành công',
      payment: await payment.populate('booking'),
    });
  } catch (error) {
    console.error('Confirm payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi xác nhận thanh toán',
      error: error.message,
    });
  }
};

// Cancel payment
const cancelPayment = async (req, res) => {
  try {
    const { reason } = req.body;
    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Thanh toán không tồn tại',
      });
    }

    // Check ownership
    if (payment.user.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền hủy thanh toán này',
      });
    }

    if (payment.status === 'success') {
      return res.status(400).json({
        success: false,
        message: 'Không thể hủy thanh toán đã hoàn thành',
      });
    }

    payment.status = 'failed';
    payment.failureReason = reason || 'Hủy bởi người dùng';
    await payment.save();

    res.json({
      success: true,
      message: 'Hủy thanh toán thành công',
      payment,
    });
  } catch (error) {
    console.error('Cancel payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi hủy thanh toán',
      error: error.message,
    });
  }
};

// Refund payment
const refundPayment = async (req, res) => {
  try {
    const { reason } = req.body;
    let payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Thanh toán không tồn tại',
      });
    }

    if (payment.status !== 'success') {
      return res.status(400).json({
        success: false,
        message: 'Chỉ có thể hoàn tiền cho thanh toán đã thành công',
      });
    }

    // Update payment
    payment.status = 'refunded';
    payment.refundAmount = payment.amount;
    payment.refundedAt = new Date();
    await payment.save();

    // Update booking
    await Booking.findByIdAndUpdate(
      payment.booking,
      { paymentStatus: 'refunded', status: 'cancelled' }
    );

    res.json({
      success: true,
      message: 'Hoàn tiền thành công',
      payment,
    });
  } catch (error) {
    console.error('Refund payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi hoàn tiền',
      error: error.message,
    });
  }
};

// Get payment statistics (admin)
const getPaymentStatistics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let query = {};
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const stats = await Payment.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          total: { $sum: '$amount' },
        },
      },
    ]);

    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'success', ...query } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const successStat = stats.find(s => s._id === 'success');
    const refundedStat = stats.find(s => s._id === 'refunded');

    res.json({
      success: true,
      totalRevenue: totalRevenue[0]?.total || 0,
      successCount: successStat?.count || 0,
      refundedCount: refundedStat?.count || 0,
      statistics: {
        byStatus: stats,
        totalRevenue: totalRevenue[0]?.total || 0,
      },
    });
  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi lấy thống kê',
      error: error.message,
    });
  }
};

module.exports = {
  getAllPayments,
  getPaymentById,
  createPayment,
  confirmPayment,
  cancelPayment,
  refundPayment,
  getPaymentStatistics,
};
