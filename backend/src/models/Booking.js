const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    field: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Field',
      required: [true, 'Vui lòng chọn sân'],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    startTime: {
      type: Date,
      required: [true, 'Vui lòng chọn thời gian bắt đầu'],
    },
    endTime: {
      type: Date,
      required: [true, 'Vui lòng chọn thời gian kết thúc'],
    },
    duration: {
      type: Number,
      required: true,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: [0, 'Giá không được âm'],
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'confirmed', 'completed', 'cancelled'],
        message: 'Trạng thái không hợp lệ',
      },
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: {
        values: ['pending', 'completed', 'failed', 'refunded'],
        message: 'Trạng thái thanh toán không hợp lệ',
      },
      default: 'pending',
    },
    notes: String,
    cancellationReason: String,
    cancelledAt: Date,
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Validate that endTime is after startTime
bookingSchema.pre('save', function (next) {
  if (this.endTime <= this.startTime) {
    next(new Error('Thời gian kết thúc phải sau thời gian bắt đầu'));
  } else {
    next();
  }
});

module.exports = mongoose.model('Booking', bookingSchema);
