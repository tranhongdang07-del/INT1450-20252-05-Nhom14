const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: [true, 'Vui lòng nhập số tiền'],
      min: [0, 'Số tiền không được âm'],
    },
    paymentMethod: {
      type: String,
      enum: {
        values: ['credit_card', 'bank_transfer', 'e_wallet', 'cash'],
        message: 'Phương thức thanh toán không hợp lệ',
      },
      required: true,
    },
    transactionId: String,
    status: {
      type: String,
      enum: {
        values: ['pending', 'success', 'failed', 'refunded'],
        message: 'Trạng thái thanh toán không hợp lệ',
      },
      default: 'pending',
    },
    description: String,
    failureReason: String,
    refundAmount: {
      type: Number,
      default: 0,
    },
    refundedAt: Date,
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', paymentSchema);
