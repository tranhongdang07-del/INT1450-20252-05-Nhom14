const mongoose = require('mongoose');

const fieldSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Vui lòng nhập tên sân'],
      trim: true,
      minlength: [3, 'Tên sân phải có ít nhất 3 ký tự'],
    },
    description: {
      type: String,
      required: [true, 'Vui lòng nhập mô tả'],
      minlength: [10, 'Mô tả phải có ít nhất 10 ký tự'],
    },
    location: {
      address: {
        type: String,
        required: [true, 'Vui lòng nhập địa chỉ'],
      },
      city: {
        type: String,
        required: true,
      },
      district: String,
      latitude: Number,
      longitude: Number,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    capacity: {
      type: Number,
      required: [true, 'Vui lòng nhập sức chứa'],
      min: [1, 'Sức chứa phải lớn hơn 0'],
    },
    pricePerHour: {
      type: Number,
      required: [true, 'Vui lòng nhập giá'],
      min: [0, 'Giá không được âm'],
    },
    images: [String],
    amenities: [String],
    workingHours: {
      openTime: {
        type: String,
        default: '06:00',
      },
      closeTime: {
        type: String,
        default: '22:00',
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    reviews: [
      {
        userId: mongoose.Schema.Types.ObjectId,
        userName: String,
        comment: String,
        rating: {
          type: Number,
          min: 1,
          max: 5,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Field', fieldSchema);
