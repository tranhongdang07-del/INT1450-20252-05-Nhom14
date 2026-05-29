const mongoose = require('mongoose');
const User = require('../models/User');
const Field = require('../models/Field');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Field.deleteMany({});
    await Booking.deleteMany({});
    await Payment.deleteMany({});
    
    console.log('🧹 Existing data cleared.');

    // 1. Create Users
    // Mongoose pre-save hook will hash passwords automatically
    const adminUser = new User({
      name: 'Hệ thống Admin',
      email: 'admin@booking.com',
      password: 'admin123',
      phone: '0901234567',
      address: '123 Đường Láng, Hà Nội',
      role: 'admin'
    });

    const ownerUser = new User({
      name: 'Chủ Sân Huy Hoàng',
      email: 'owner@booking.com',
      password: 'owner123',
      phone: '0902345678',
      address: '456 Lê Lợi, TP. Hồ Chí Minh',
      role: 'field_owner'
    });

    const standardUser = new User({
      name: 'Nguyễn Văn Nam',
      email: 'user@booking.com',
      password: 'user123',
      phone: '0903456789',
      address: '789 Nguyễn Hữu Thọ, Đà Nẵng',
      role: 'user'
    });

    await adminUser.save();
    await ownerUser.save();
    await standardUser.save();

    console.log('👤 Mock users created successfully!');
    console.log('   - Admin: admin@booking.com / admin123');
    console.log('   - Owner: owner@booking.com / owner123');
    console.log('   - User: user@booking.com / user123');

    // 2. Create Fields
    const field1 = new Field({
      name: 'Sân bóng Cỏ Nhân Tạo Mỹ Đình',
      description: 'Sân bóng đá cỏ nhân tạo 7 người chất lượng cao, hệ thống chiếu sáng chuẩn FIFA, có chỗ gửi xe rộng rãi, phục vụ nước uống miễn phí.',
      location: {
        address: 'Lê Đức Thọ, Mỹ Đình 1',
        city: 'HaNoi',
        district: 'Nam Tu Liem',
        latitude: 21.0205,
        longitude: 105.7739
      },
      owner: ownerUser._id,
      capacity: 14,
      pricePerHour: 350000,
      images: [
        'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=60',
        'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?w=800&auto=format&fit=crop&q=60'
      ],
      amenities: ['WiFi', 'Parking', 'Showers', 'Drinks', 'Canteen'],
      workingHours: {
        openTime: '06:00',
        closeTime: '22:00'
      },
      rating: 4.8,
      totalReviews: 2,
      reviews: [
        {
          userId: standardUser._id,
          userName: standardUser.name,
          comment: 'Sân rất đẹp, mặt cỏ êm, ánh sáng tốt vào ban đêm!',
          rating: 5
        },
        {
          userId: adminUser._id,
          userName: adminUser.name,
          comment: 'Chất lượng phục vụ tốt, giá cả hợp lý.',
          rating: 4
        }
      ]
    });

    const field2 = new Field({
      name: 'Sân bóng Tao Đàn Quận 1',
      description: 'Sân cỏ tự nhiên chuẩn đẹp ngay trung tâm Quận 1, không khí thoáng mát, thích hợp đá giao lưu cuối tuần.',
      location: {
        address: '1 Huyền Trân Công Chúa, Bến Thành',
        city: 'HoChiMinh',
        district: 'District 1',
        latitude: 10.7766,
        longitude: 106.6917
      },
      owner: ownerUser._id,
      capacity: 22,
      pricePerHour: 500000,
      images: [
        'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800&auto=format&fit=crop&q=60'
      ],
      amenities: ['Parking', 'Drinks', 'Locker Room'],
      workingHours: {
        openTime: '05:00',
        closeTime: '23:00'
      },
      rating: 4.5,
      totalReviews: 1,
      reviews: [
        {
          userId: standardUser._id,
          userName: standardUser.name,
          comment: 'Sân trung tâm nên đi lại tiện lợi, chất lượng cỏ khá tốt.',
          rating: 4.5
        }
      ]
    });

    const field3 = new Field({
      name: 'Sân bóng Hòa Xuân Đà Nẵng',
      description: 'Sân cỏ nhân tạo chất lượng tốt, giá rẻ dành cho học sinh, sinh viên học tập và tập luyện thể dục thể thao.',
      location: {
        address: 'Trần Nam Trung, Hòa Xuân',
        city: 'DaNang',
        district: 'Cam Le',
        latitude: 16.0022,
        longitude: 108.2195
      },
      owner: ownerUser._id,
      capacity: 10,
      pricePerHour: 200000,
      images: [
        'https://images.unsplash.com/photo-1431324155629-1a6edd1d141d?w=800&auto=format&fit=crop&q=60'
      ],
      amenities: ['WiFi', 'Parking', 'Drinks'],
      workingHours: {
        openTime: '06:00',
        closeTime: '22:00'
      },
      rating: 4.2,
      totalReviews: 1,
      reviews: [
        {
          userId: standardUser._id,
          userName: standardUser.name,
          comment: 'Giá rẻ, sân mát mẻ, anh chủ vui tính.',
          rating: 4
        }
      ]
    });

    await field1.save();
    await field2.save();
    await field3.save();

    console.log('⚽ Mock fields created successfully!');

    // 3. Create Bookings and Payments
    // Booking 1: Confirmed and Paid (field 1)
    const booking1 = new Booking({
      field: field1._id,
      user: standardUser._id,
      startTime: new Date(Date.now() + 24 * 60 * 60 * 1000 + 10 * 60 * 60 * 1000), // tomorrow at 10:00
      endTime: new Date(Date.now() + 24 * 60 * 60 * 1000 + 12 * 60 * 60 * 1000),   // tomorrow at 12:00
      duration: 2,
      totalPrice: field1.pricePerHour * 2,
      status: 'confirmed',
      paymentStatus: 'completed',
      notes: 'Đặt trước nước đá nhé.'
    });
    await booking1.save();

    const payment1 = new Payment({
      booking: booking1._id,
      user: standardUser._id,
      amount: booking1.totalPrice,
      paymentMethod: 'bank_transfer',
      transactionId: 'TXN_MYDINH_12345',
      status: 'success',
      description: 'Thanh toán tiền đặt sân Mỹ Đình ngày mai'
    });
    await payment1.save();

    // Booking 2: Pending Payment (field 2)
    const booking2 = new Booking({
      field: field2._id,
      user: standardUser._id,
      startTime: new Date(Date.now() + 48 * 60 * 60 * 1000 + 18 * 60 * 60 * 1000), // day after tomorrow at 18:00
      endTime: new Date(Date.now() + 48 * 60 * 60 * 1000 + 19.5 * 60 * 60 * 1000), // day after tomorrow at 19:30
      duration: 1.5,
      totalPrice: field2.pricePerHour * 1.5,
      status: 'pending',
      paymentStatus: 'pending',
      notes: 'Xin bóng tốt của sân.'
    });
    await booking2.save();

    const payment2 = new Payment({
      booking: booking2._id,
      user: standardUser._id,
      amount: booking2.totalPrice,
      paymentMethod: 'e_wallet',
      status: 'pending',
      description: 'Thanh toán ví Momo sân Tao Đàn'
    });
    await payment2.save();

    console.log('📅 Mock bookings and payments created successfully!');
    console.log('🎉 Seeding successfully completed!');
  } catch (error) {
    console.error(`❌ Seeding failed: ${error.message}`);
    throw error;
  }
};

// If run directly from terminal
if (require.main === module) {
  require('dotenv').config();
  const connectDB = require('../config/db');
  
  const runStandalone = async () => {
    // Avoid double seeding when connectDB runs seeding automatically
    // temporarily disable auto seeding by setting NODE_ENV to production
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    
    await connectDB();
    
    console.log('🌱 Starting manual seeding execution...');
    await seedData();
    
    mongoose.connection.close();
    process.env.NODE_ENV = originalEnv;
    process.exit(0);
  };
  
  runStandalone();
}

module.exports = { seedData };
