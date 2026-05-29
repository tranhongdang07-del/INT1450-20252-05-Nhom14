# Backend Setup Guide - Hướng dẫn Cài đặt Backend

## 📋 Yêu cầu trước triển khai

- Node.js 18+
- npm hoặc yarn
- MongoDB 5.0+
- Git
- Text Editor (VS Code, Sublime, etc.)

## 🚀 Bước 1: Cài đặt ban đầu

### 1.1 Clone repository
```bash
cd football-field-booking
```

### 1.2 Cài đặt dependencies cho backend
```bash
cd backend
npm install
```

## 🔧 Bước 2: Cấu hình môi trường

### 2.1 Tạo file .env
```bash
cp .env.example .env
```

### 2.2 Chỉnh sửa file .env
```env
# Server
BACKEND_PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/football-field-booking

# JWT Secret (thay đổi trong production)
JWT_SECRET=your_super_secret_key_change_this_in_production_12345

# Email (tùy chọn)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password

# Payment Gateway (tùy chọn)
STRIPE_PUBLIC_KEY=your_stripe_key
STRIPE_SECRET_KEY=your_stripe_secret
```

## 📦 Bước 3: Thiết lập Database

### 3.1 Cài đặt MongoDB (nếu chưa có)

**Trên Windows:**
```bash
# Tải từ https://www.mongodb.com/try/download/community
# Cài đặt theo hướng dẫn
```

**Trên macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Trên Linux (Ubuntu):**
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
```

### 3.2 Xác minh kết nối MongoDB
```bash
# Kết nối đến MongoDB
mongosh
```

## ▶️ Bước 4: Chạy server

### 4.1 Mode Development (với hot reload)
```bash
npm run dev
```

### 4.2 Mode Production
```bash
npm start
```

**Output mong muốn:**
```
✅ MongoDB connected: localhost
🚀 Server is running on port 5000
📍 API URL: http://localhost:5000/api
🏥 Health check: http://localhost:5000/api/health
```

## 🧪 Bước 5: Test API

### 5.1 Health Check
```bash
curl http://localhost:5000/api/health
```

**Response:**
```json
{
  "success": true,
  "message": "API is running",
  "timestamp": "2024-06-01T10:30:45.123Z"
}
```

### 5.2 Test Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "phone": "0123456789"
  }'
```

### 5.3 Test Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

## 📁 Cấu trúc Thư mục Giải thích

```
backend/
├── src/
│   ├── config/
│   │   └── db.js                 # Kết nối MongoDB
│   │
│   ├── controllers/
│   │   ├── authController.js     # Đăng ký, đăng nhập
│   │   ├── userController.js     # Quản lý người dùng
│   │   ├── fieldController.js    # Quản lý sân bóng
│   │   ├── bookingController.js  # Quản lý đặt lịch
│   │   └── paymentController.js  # Quản lý thanh toán
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js     # Xác thực JWT token
│   │   └── adminMiddleware.js    # Kiểm tra quyền admin
│   │
│   ├── models/
│   │   ├── User.js               # Schema người dùng
│   │   ├── Field.js              # Schema sân bóng
│   │   ├── Booking.js            # Schema đặt lịch
│   │   └── Payment.js            # Schema thanh toán
│   │
│   ├── routes/
│   │   ├── authRoutes.js         # Route xác thực
│   │   ├── userRoutes.js         # Route người dùng
│   │   ├── fieldRoutes.js        # Route sân bóng
│   │   ├── bookingRoutes.js      # Route đặt lịch
│   │   └── paymentRoutes.js      # Route thanh toán
│   │
│   ├── services/
│   │   └── bookingService.js     # Business logic
│   │
│   ├── utils/
│   │   └── helpers.js            # Hàm helper chung
│   │
│   ├── app.js                    # Express app configuration
│   └── server.js                 # Entry point
│
├── docs/
│   ├── API_DETAILED.md           # API reference chi tiết
│   └── setup.md
│
├── .env                          # Environment variables (local)
├── .env.example                  # Template env
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## 🔑 Các chức năng chính đã được cài đặt

### ✅ Authentication
- Đăng ký người dùng
- Đăng nhập
- JWT token generation
- Token verification

### ✅ User Management
- Lấy thông tin cá nhân
- Cập nhật thông tin
- Quản lý danh sách người dùng (admin)
- Vô hiệu hóa tài khoản (admin)

### ✅ Field Management
- Liệt kê sân bóng
- Tạo sân bóng (field_owner)
- Cập nhật thông tin sân
- Xóa sân bóng
- Thêm bình luận/đánh giá
- Lọc theo thành phố, giá, đánh giá

### ✅ Booking System
- Tạo đặt lịch
- Cập nhật đặt lịch
- Hủy đặt lịch
- Kiểm tra tính sẵn có
- Tính toán giá tự động

### ✅ Payment Management
- Tạo đơn thanh toán
- Xác nhận thanh toán
- Hủy thanh toán
- Hoàn tiền (refund)
- Thống kê thanh toán (admin)

## 🔐 Security Features

✅ **Password Security**
- Hash bằng bcryptjs
- Salt rounds: 10
- Không lưu password trong response

✅ **Authentication**
- JWT tokens
- Token expiration: 7 ngày
- Token verification on protected routes

✅ **Authorization**
- Role-based access control (RBAC)
- 3 roles: user, field_owner, admin
- Permission checking on sensitive operations

✅ **Data Validation**
- Input validation trên tất cả endpoints
- Type checking
- Required field checking
- Email format validation
- Password strength validation

✅ **CORS Protection**
- Configured CORS middleware
- Only frontend origin allowed

## 🐛 Troubleshooting

### MongoDB không kết nối
```bash
# Kiểm tra MongoDB service
sudo systemctl status mongodb

# Khởi động MongoDB
sudo systemctl start mongodb
```

### Port 5000 đang sử dụng
```bash
# Thay đổi port trong .env
BACKEND_PORT=5001

# Hoặc kill process
lsof -ti:5000 | xargs kill -9
```

### Module không tìm thấy
```bash
# Xóa node_modules và cài lại
rm -rf node_modules package-lock.json
npm install
```

### CORS Error
```
Kiểm tra frontend URL trong CORS config
Mặc định: http://localhost:3000
```

## 📊 Performance Tips

1. **Database Indexing**
   - Indexes đã được thêm cho email, userId, fieldId

2. **Caching** (Optional)
   - Thêm Redis để cache queries

3. **Rate Limiting**
   - Thêm express-rate-limit middleware

4. **Pagination**
   - Tất cả list endpoints đã có pagination

## 🚀 Deployment

### Heroku
```bash
# Create Procfile
echo "web: npm start" > Procfile

# Deploy
git push heroku main
```

### Railway
```bash
# Connect GitHub repo
# Select Node.js
# Deploy automatically
```

### DigitalOcean
```bash
# SSH into droplet
# Clone repo
# npm install
# npm start (với PM2)
```

## 📝 Next Steps

1. ✅ Backend setup complete
2. ⏳ Frontend configuration
3. ⏳ Database seeding
4. ⏳ Testing
5. ⏳ Deployment

## 🤝 Contributing

1. Tạo feature branch
2. Commit changes
3. Push to remote
4. Create pull request

## 📞 Support

Liên hệ: support@footballfieldbooking.com

---

**Setup Guide v1.0**
**Last Updated: May 27, 2024**
