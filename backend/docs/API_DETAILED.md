# API Reference - Football Field Booking System

## Base URL
```
http://localhost:5000/api
```

## Authentication
Tất cả endpoints (trừ public) cần header:
```
Authorization: Bearer <token>
```

---

## 🔐 Authentication Endpoints

### 1. Register (Đăng ký)
**POST** `/auth/register`

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "0123456789",
  "role": "user"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Đăng ký thành công",
  "token": "eyJhbGc...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

---

### 2. Login (Đăng nhập)
**POST** `/auth/login`

**Request:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Đăng nhập thành công",
  "token": "eyJhbGc...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

---

### 3. Logout (Đăng xuất)
**POST** `/auth/logout`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Đăng xuất thành công"
}
```

---

## 👤 User Endpoints

### 1. Get Profile (Lấy thông tin cá nhân)
**GET** `/users/profile`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "0123456789",
    "address": "123 Main St",
    "role": "user",
    "isActive": true
  }
}
```

---

### 2. Update Profile (Cập nhật thông tin)
**PUT** `/users/profile`

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "name": "Jane Doe",
  "phone": "0987654321",
  "address": "456 Oak Ave",
  "avatar": "https://example.com/avatar.jpg"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Cập nhật thông tin thành công",
  "user": { ... }
}
```

---

### 3. Get All Users (Admin Only)
**GET** `/users?page=1&limit=10&role=user`

**Headers:** `Authorization: Bearer <admin_token>`

**Query Parameters:**
- `page` (default: 1) - Số trang
- `limit` (default: 10) - Số record mỗi trang
- `role` (optional) - Lọc theo role: user, field_owner, admin

**Response (200):**
```json
{
  "success": true,
  "users": [ ... ],
  "pagination": {
    "total": 50,
    "page": 1,
    "pages": 5
  }
}
```

---

### 4. Delete User (Admin Only)
**DELETE** `/users/:id`

**Headers:** `Authorization: Bearer <admin_token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Xóa người dùng thành công"
}
```

---

### 5. Deactivate User (Admin Only)
**PUT** `/users/:id/deactivate`

**Headers:** `Authorization: Bearer <admin_token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Vô hiệu hóa người dùng thành công",
  "user": { ... }
}
```

---

## ⚽ Field Endpoints

### 1. Get All Fields (Public)
**GET** `/fields?page=1&limit=10&city=HaNoi&minPrice=100000&maxPrice=500000&rating=4`

**Query Parameters:**
- `page` (default: 1) - Số trang
- `limit` (default: 10) - Số record mỗi trang
- `city` (optional) - Lọc theo thành phố
- `minPrice` (optional) - Giá tối thiểu
- `maxPrice` (optional) - Giá tối đa
- `rating` (optional) - Đánh giá tối thiểu

**Response (200):**
```json
{
  "success": true,
  "fields": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Sân bóng ABC",
      "description": "Sân bóng 5 người...",
      "pricePerHour": 300000,
      "owner": {
        "_id": "...",
        "name": "Owner Name"
      },
      "rating": 4.5,
      "totalReviews": 10
    }
  ],
  "pagination": { ... }
}
```

---

### 2. Get Field By ID (Public)
**GET** `/fields/:id`

**Response (200):**
```json
{
  "success": true,
  "field": { ... }
}
```

---

### 3. Create Field (Field Owner Only)
**POST** `/fields`

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "name": "Sân bóng XYZ",
  "description": "Sân bóng 5 người chất lượng cao tại trung tâm thành phố",
  "capacity": 22,
  "pricePerHour": 300000,
  "location": {
    "address": "123 Main Street",
    "city": "HaNoi",
    "district": "Dong Da",
    "latitude": 21.0285,
    "longitude": 105.8542
  },
  "amenities": ["WiFi", "Parking", "Restaurant"],
  "workingHours": {
    "openTime": "06:00",
    "closeTime": "22:00"
  }
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Tạo sân bóng thành công",
  "field": { ... }
}
```

---

### 4. Update Field
**PUT** `/fields/:id`

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "name": "Sân bóng XYZ - Updated",
  "pricePerHour": 350000
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Cập nhật sân bóng thành công",
  "field": { ... }
}
```

---

### 5. Delete Field
**DELETE** `/fields/:id`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Xóa sân bóng thành công"
}
```

---

### 6. Add Review
**POST** `/fields/:id/reviews`

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "comment": "Sân đẹp, dịch vụ tốt, nhân viên thân thiện",
  "rating": 5
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Thêm bình luận thành công",
  "field": { ... }
}
```

---

## 📅 Booking Endpoints

### 1. Get All Bookings
**GET** `/bookings?page=1&limit=10&status=confirmed&fieldId=...`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `page` (default: 1)
- `limit` (default: 10)
- `status` (optional) - pending, confirmed, completed, cancelled
- `fieldId` (optional)
- `userId` (optional, admin only)

**Response (200):**
```json
{
  "success": true,
  "bookings": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "field": {
        "_id": "...",
        "name": "Sân bóng ABC"
      },
      "user": {
        "_id": "...",
        "name": "John Doe"
      },
      "startTime": "2024-06-01T10:00:00Z",
      "endTime": "2024-06-01T12:00:00Z",
      "duration": 2,
      "totalPrice": 600000,
      "status": "confirmed",
      "paymentStatus": "completed"
    }
  ],
  "pagination": { ... }
}
```

---

### 2. Get Booking By ID
**GET** `/bookings/:id`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "booking": { ... }
}
```

---

### 3. Create Booking
**POST** `/bookings`

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "fieldId": "507f1f77bcf86cd799439011",
  "startTime": "2024-06-01T10:00:00Z",
  "endTime": "2024-06-01T12:00:00Z",
  "notes": "Cần cầu lông thêm"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Tạo đặt lịch thành công",
  "booking": { ... }
}
```

---

### 4. Update Booking
**PUT** `/bookings/:id`

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "startTime": "2024-06-01T11:00:00Z",
  "endTime": "2024-06-01T13:00:00Z",
  "notes": "Cập nhật ghi chú"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Cập nhật đặt lịch thành công",
  "booking": { ... }
}
```

---

### 5. Cancel Booking
**DELETE** `/bookings/:id`

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "reason": "Lý do hủy đặt lịch"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Hủy đặt lịch thành công",
  "booking": { ... }
}
```

---

### 6. Get Field Availability
**GET** `/bookings/availability/:fieldId?date=2024-06-01`

**Query Parameters:**
- `date` - Ngày cần kiểm tra (format: YYYY-MM-DD)

**Response (200):**
```json
{
  "success": true,
  "availability": {
    "date": "2024-06-01",
    "bookedSlots": [
      {
        "start": "2024-06-01T10:00:00Z",
        "end": "2024-06-01T12:00:00Z"
      }
    ],
    "workingHours": {
      "openTime": "06:00",
      "closeTime": "22:00"
    }
  }
}
```

---

## 💳 Payment Endpoints

### 1. Get All Payments
**GET** `/payments?page=1&limit=10&status=success`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `page` (default: 1)
- `limit` (default: 10)
- `status` (optional) - pending, success, failed, refunded
- `userId` (optional, admin only)

**Response (200):**
```json
{
  "success": true,
  "payments": [ ... ],
  "pagination": { ... }
}
```

---

### 2. Get Payment By ID
**GET** `/payments/:id`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "payment": { ... }
}
```

---

### 3. Create Payment
**POST** `/payments`

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "bookingId": "507f1f77bcf86cd799439011",
  "amount": 600000,
  "paymentMethod": "credit_card"
}
```

**Payment Methods:**
- `credit_card` - Thẻ tín dụng
- `bank_transfer` - Chuyển khoản ngân hàng
- `e_wallet` - Ví điện tử
- `cash` - Tiền mặt

**Response (201):**
```json
{
  "success": true,
  "message": "Tạo đơn thanh toán thành công",
  "payment": { ... }
}
```

---

### 4. Confirm Payment
**POST** `/payments/:id/confirm`

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "transactionId": "TXN_123456789"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Xác nhận thanh toán thành công",
  "payment": { ... }
}
```

---

### 5. Cancel Payment
**POST** `/payments/:id/cancel`

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "reason": "Lý do hủy"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Hủy thanh toán thành công",
  "payment": { ... }
}
```

---

### 6. Refund Payment (Admin Only)
**POST** `/payments/:id/refund`

**Headers:** `Authorization: Bearer <admin_token>`

**Request:**
```json
{
  "reason": "Lý do hoàn tiền"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Hoàn tiền thành công",
  "payment": { ... }
}
```

---

### 7. Get Payment Statistics (Admin Only)
**GET** `/payments/statistics/report?startDate=2024-06-01&endDate=2024-06-30`

**Headers:** `Authorization: Bearer <admin_token>`

**Response (200):**
```json
{
  "success": true,
  "statistics": {
    "byStatus": [
      {
        "_id": "success",
        "count": 45,
        "total": 13500000
      }
    ],
    "totalRevenue": 13500000
  }
}
```

---

## ❌ Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Vui lòng nhập đầy đủ thông tin"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Vui lòng đăng nhập để tiếp tục"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Bạn không có quyền truy cập"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Tài nguyên không tồn tại"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Lỗi máy chủ"
}
```

---

## 📌 Status Codes

| Code | Description |
|------|-------------|
| 200 | OK - Thành công |
| 201 | Created - Tạo mới thành công |
| 400 | Bad Request - Dữ liệu không hợp lệ |
| 401 | Unauthorized - Chưa đăng nhập |
| 403 | Forbidden - Không có quyền |
| 404 | Not Found - Không tìm thấy |
| 500 | Server Error - Lỗi máy chủ |

---

## 🔄 Response Format

Tất cả responses tuân theo format:

```json
{
  "success": true|false,
  "message": "Thông báo",
  "data": { ... },
  "error": "Mô tả lỗi (nếu có)"
}
```

---

## 📚 Rate Limiting

Hiện tại không có rate limiting. Nên thêm vào cho production.

---

## 🔒 Security

- Tất cả passwords được hash bằng bcryptjs
- JWT tokens hết hạn sau 7 ngày
- CORS được cấu hình để chỉ cho phép requests từ frontend
- Input validation trên tất cả endpoints

---

**API Documentation v1.0**
**Last Updated: May 27, 2024**
