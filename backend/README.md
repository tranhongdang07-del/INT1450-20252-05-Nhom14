# Football Field Booking Backend API

## 📝 Mô tả

Đây là backend API cho hệ thống quản lý đặt lịch thuê sân bóng đá. Xây dựng bằng Node.js, Express.js và MongoDB.

## 🚀 Các tính năng chính

✅ **Xác thực người dùng**
- Đăng ký, đăng nhập, đăng xuất
- JWT Token authentication
- Role-based authorization (user, field_owner, admin)

✅ **Quản lý người dùng**
- Lấy thông tin cá nhân
- Cập nhật thông tin
- Quản lý tài khoản (admin)

✅ **Quản lý sân bóng**
- Liệt kê tất cả sân bóng
- Tạo, cập nhật, xóa sân bóng
- Thêm bình luận và đánh giá
- Lọc theo giá, thành phố, đánh giá

✅ **Hệ thống đặt lịch**
- Tạo đơn đặt lịch
- Cập nhật, hủy đặt lịch
- Kiểm tra tính sẵn có của sân
- Tính toán giá tự động

✅ **Quản lý thanh toán**
- Tạo và quản lý thanh toán
- Hỗ trợ nhiều phương thức thanh toán
- Hoàn tiền tự động

## 🛠️ Công nghệ sử dụng

- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.x
- **Database**: MongoDB 5.0+
- **Authentication**: JWT
- **Password Hashing**: bcryptjs
- **Validation**: Joi
- **CORS**: Express CORS

## 📦 Cài đặt

### 1. Cài đặt dependencies
```bash
npm install
```

### 2. Cấu hình environment
Tạo file `.env` với nội dung:
```env
BACKEND_PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/football-field-booking
JWT_SECRET=your_super_secret_jwt_key
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
```

### 3. Khởi động server
```bash
# Development (với hot reload)
npm run dev

# Production
npm start
```

Server sẽ chạy tại: `http://localhost:5000`

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Đăng ký tài khoản
- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/logout` - Đăng xuất

### Users
- `GET /api/users/profile` - Lấy thông tin cá nhân
- `PUT /api/users/profile` - Cập nhật thông tin
- `GET /api/users` - Danh sách người dùng (admin)
- `DELETE /api/users/:id` - Xóa người dùng (admin)
- `PUT /api/users/:id/deactivate` - Vô hiệu hóa người dùng (admin)

### Fields (Sân bóng)
- `GET /api/fields` - Danh sách sân bóng (có lọc)
- `GET /api/fields/:id` - Chi tiết sân bóng
- `POST /api/fields` - Tạo sân bóng (field_owner)
- `PUT /api/fields/:id` - Cập nhật sân bóng
- `DELETE /api/fields/:id` - Xóa sân bóng
- `POST /api/fields/:id/reviews` - Thêm bình luận

### Bookings (Đặt lịch)
- `GET /api/bookings` - Danh sách đặt lịch
- `GET /api/bookings/:id` - Chi tiết đặt lịch
- `POST /api/bookings` - Tạo đặt lịch
- `PUT /api/bookings/:id` - Cập nhật đặt lịch
- `DELETE /api/bookings/:id` - Hủy đặt lịch
- `GET /api/bookings/field/:fieldId/availability` - Kiểm tra sẵn có

### Payments
- `GET /api/payments` - Danh sách thanh toán
- `GET /api/payments/:id` - Chi tiết thanh toán
- `POST /api/payments` - Tạo thanh toán
- `POST /api/payments/:id/confirm` - Xác nhận thanh toán

## 🔐 Authentication

Tất cả API endpoints (trừ các endpoint public) đều yêu cầu token JWT trong header:

```
Authorization: Bearer <token>
```

## 📂 Cấu trúc thư mục

```
backend/
├── src/
│   ├── config/
│   │   └── db.js              # Kết nối MongoDB
│   ├── controllers/
│   │   ├── authController.js   # Xác thực
│   │   ├── userController.js   # Người dùng
│   │   ├── fieldController.js  # Sân bóng
│   │   └── bookingController.js # Đặt lịch
│   ├── middleware/
│   │   ├── authMiddleware.js    # Xác thực JWT
│   │   └── adminMiddleware.js   # Kiểm tra quyền
│   ├── models/
│   │   ├── User.js             # Schema người dùng
│   │   ├── Field.js            # Schema sân bóng
│   │   ├── Booking.js          # Schema đặt lịch
│   │   └── Payment.js          # Schema thanh toán
│   ├── routes/
│   │   ├── authRoutes.js       # Routes xác thực
│   │   ├── userRoutes.js       # Routes người dùng
│   │   ├── fieldRoutes.js      # Routes sân bóng
│   │   └── bookingRoutes.js    # Routes đặt lịch
│   ├── services/
│   │   └── bookingService.js   # Business logic
│   ├── utils/
│   │   └── helpers.js          # Hàm helper
│   ├── app.js                  # Express app config
│   └── server.js               # Entry point
├── .env                        # Environment variables
├── .env.example                # Environment template
├── package.json
└── README.md
```

## 🔍 Ví dụ API Calls

### 1. Đăng ký
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "phone": "0123456789"
  }'
```

### 2. Đăng nhập
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 3. Lấy danh sách sân bóng
```bash
curl http://localhost:5000/api/fields?page=1&limit=10&city=HaNoi
```

### 4. Tạo đặt lịch
```bash
curl -X POST http://localhost:5000/api/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "fieldId": "field123",
    "startTime": "2024-06-01T10:00:00Z",
    "endTime": "2024-06-01T12:00:00Z",
    "notes": "Need extra balls"
  }'
```

## 🧪 Kiểm tra API

Sử dụng Postman hoặc Insomnia:
1. Import collection từ `docs/postman-collection.json`
2. Cấu hình environment variables
3. Chạy các requests

## 🚨 Error Handling

Tất cả API responses đều tuân theo cấu trúc:

**Success (2xx):**
```json
{
  "success": true,
  "message": "Success message",
  "data": {...}
}
```

**Error (4xx, 5xx):**
```json
{
  "success": false,
  "message": "Error message",
  "error": "..."
}
```

## 🔐 Security Best Practices

✅ Password hashing với bcryptjs
✅ JWT token authentication
✅ Input validation
✅ CORS configuration
✅ Rate limiting (có thể thêm)
✅ SQL injection protection (MongoDB)

## 📊 Database Schema

### User
- name (String) - Tên người dùng
- email (String) - Email (unique)
- password (String) - Mật khẩu (hashed)
- phone (String) - Số điện thoại
- address (String) - Địa chỉ
- role (String) - Vai trò (user, field_owner, admin)
- isActive (Boolean) - Trạng thái hoạt động

### Field
- name (String) - Tên sân
- description (String) - Mô tả
- owner (ObjectId) - ID chủ sân
- location (Object) - Địa chỉ chi tiết
- capacity (Number) - Sức chứa
- pricePerHour (Number) - Giá mỗi giờ
- amenities (Array) - Tiện nghi
- rating (Number) - Đánh giá

### Booking
- field (ObjectId) - ID sân bóng
- user (ObjectId) - ID người dùng
- startTime (Date) - Thời gian bắt đầu
- endTime (Date) - Thời gian kết thúc
- duration (Number) - Thời lượng (giờ)
- totalPrice (Number) - Tổng giá
- status (String) - Trạng thái (pending, confirmed, completed, cancelled)
- paymentStatus (String) - Trạng thái thanh toán

### Payment
- booking (ObjectId) - ID đặt lịch
- user (ObjectId) - ID người dùng
- amount (Number) - Số tiền
- paymentMethod (String) - Phương thức thanh toán
- status (String) - Trạng thái (pending, success, failed, refunded)

## 🤝 Contribution

1. Fork repository
2. Tạo feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📝 License

MIT License - xem file LICENSE để chi tiết

## 📞 Support

Liên hệ: support@footballfieldbooking.com

---

**Created with ❤️ by Your Team**
