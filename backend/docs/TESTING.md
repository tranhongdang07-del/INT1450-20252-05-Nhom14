# API Testing Guide - Hướng dẫn Kiểm tra API

## 🧪 Cách kiểm tra Backend API

Có 3 cách để kiểm tra API:
1. **Postman** - GUI tool dễ sử dụng
2. **cURL** - Command line
3. **VS Code REST Client** - Extension

## 1️⃣ Sử dụng Postman

### Bước 1: Cài đặt Postman
- Tải từ: https://www.postman.com/downloads/
- Cài đặt và mở ứng dụng

### Bước 2: Tạo Collection
1. Click `+ New` > `Collection`
2. Đặt tên: "Football Field Booking"
3. Click `Create`

### Bước 3: Thêm Requests

#### Request 1: Health Check
```
Method: GET
URL: http://localhost:5000/api/health
```

#### Request 2: Register
```
Method: POST
URL: http://localhost:5000/api/auth/register
Headers: Content-Type: application/json
Body (JSON):
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "0123456789"
}
```

#### Request 3: Login
```
Method: POST
URL: http://localhost:5000/api/auth/login
Headers: Content-Type: application/json
Body (JSON):
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:** Sẽ nhận được token
```json
{
  "success": true,
  "token": "eyJhbGc..."
}
```

#### Request 4: Get Profile (Authenticated)
```
Method: GET
URL: http://localhost:5000/api/users/profile
Headers: 
  - Authorization: Bearer <token_từ_login>
  - Content-Type: application/json
```

#### Request 5: List Fields
```
Method: GET
URL: http://localhost:5000/api/fields?page=1&limit=10
```

#### Request 6: Create Field
```
Method: POST
URL: http://localhost:5000/api/fields
Headers:
  - Authorization: Bearer <token>
  - Content-Type: application/json
Body (JSON):
{
  "name": "Sân bóng ABC",
  "description": "Sân bóng 5 người chất lượng cao",
  "capacity": 22,
  "pricePerHour": 300000,
  "location": {
    "address": "123 Main Street",
    "city": "HaNoi",
    "district": "Dong Da"
  },
  "amenities": ["WiFi", "Parking"],
  "workingHours": {
    "openTime": "06:00",
    "closeTime": "22:00"
  }
}
```

#### Request 7: Create Booking
```
Method: POST
URL: http://localhost:5000/api/bookings
Headers:
  - Authorization: Bearer <token>
  - Content-Type: application/json
Body (JSON):
{
  "fieldId": "<field_id_từ_create_field>",
  "startTime": "2024-06-15T10:00:00Z",
  "endTime": "2024-06-15T12:00:00Z",
  "notes": "Cần cầu lông thêm"
}
```

#### Request 8: Create Payment
```
Method: POST
URL: http://localhost:5000/api/payments
Headers:
  - Authorization: Bearer <token>
  - Content-Type: application/json
Body (JSON):
{
  "bookingId": "<booking_id>",
  "amount": 600000,
  "paymentMethod": "credit_card"
}
```

#### Request 9: Confirm Payment
```
Method: POST
URL: http://localhost:5000/api/payments/<payment_id>/confirm
Headers:
  - Authorization: Bearer <token>
  - Content-Type: application/json
Body (JSON):
{
  "transactionId": "TXN_123456789"
}
```

## 2️⃣ Sử dụng cURL

### Test Health Check
```bash
curl http://localhost:5000/api/health
```

### Test Register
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

### Test Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Lưu token từ response:**
```bash
TOKEN="eyJhbGc..."
```

### Test Get Profile
```bash
curl http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer $TOKEN"
```

### Test List Fields
```bash
curl http://localhost:5000/api/fields
```

### Test Create Field
```bash
curl -X POST http://localhost:5000/api/fields \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Sân bóng ABC",
    "description": "Sân bóng 5 người chất lượng cao",
    "capacity": 22,
    "pricePerHour": 300000,
    "location": {
      "address": "123 Main Street",
      "city": "HaNoi",
      "district": "Dong Da"
    },
    "amenities": ["WiFi", "Parking"]
  }'
```

### Test Create Booking
```bash
curl -X POST http://localhost:5000/api/bookings \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "fieldId": "FIELD_ID",
    "startTime": "2024-06-15T10:00:00Z",
    "endTime": "2024-06-15T12:00:00Z",
    "notes": "Test booking"
  }'
```

## 3️⃣ Sử dụng VS Code REST Client

### Bước 1: Cài đặt Extension
1. Mở VS Code
2. Vào Extensions (Ctrl + Shift + X)
3. Tìm "REST Client"
4. Cài đặt (của Huachao Mao)

### Bước 2: Tạo File Test
Tạo file `test.http`:

```http
### Variables
@baseUrl = http://localhost:5000/api
@token = 

### Health Check
GET {{baseUrl}}/health

### Register
POST {{baseUrl}}/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "0123456789"
}

### Login
POST {{baseUrl}}/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

### Get Profile
GET {{baseUrl}}/users/profile
Authorization: Bearer {{@token}}

### List Fields
GET {{baseUrl}}/fields

### Get Field By ID
GET {{baseUrl}}/fields/FIELD_ID

### Create Field
POST {{baseUrl}}/fields
Authorization: Bearer {{@token}}
Content-Type: application/json

{
  "name": "Sân bóng XYZ",
  "description": "Sân bóng 5 người chất lượng cao",
  "capacity": 22,
  "pricePerHour": 300000,
  "location": {
    "address": "123 Main Street",
    "city": "HaNoi",
    "district": "Dong Da"
  },
  "amenities": ["WiFi", "Parking"]
}

### Create Booking
POST {{baseUrl}}/bookings
Authorization: Bearer {{@token}}
Content-Type: application/json

{
  "fieldId": "FIELD_ID",
  "startTime": "2024-06-15T10:00:00Z",
  "endTime": "2024-06-15T12:00:00Z",
  "notes": "Test booking"
}

### Get Bookings
GET {{baseUrl}}/bookings
Authorization: Bearer {{@token}}

### Check Availability
GET {{baseUrl}}/bookings/availability/FIELD_ID?date=2024-06-15

### Create Payment
POST {{baseUrl}}/payments
Authorization: Bearer {{@token}}
Content-Type: application/json

{
  "bookingId": "BOOKING_ID",
  "amount": 600000,
  "paymentMethod": "credit_card"
}

### Confirm Payment
POST {{baseUrl}}/payments/PAYMENT_ID/confirm
Authorization: Bearer {{@token}}
Content-Type: application/json

{
  "transactionId": "TXN_123456789"
}

### List Payments
GET {{baseUrl}}/payments
Authorization: Bearer {{@token}}
```

### Cách sử dụng:
1. Mở file `test.http`
2. Click "Send Request" trên mỗi request
3. Xem response ở panel bên phải

## 📊 Test Flow Recommendation

Thứ tự kiểm tra tối ưu:

```
1. ✅ Health Check
   ↓
2. ✅ Register (Tạo tài khoản)
   ↓
3. ✅ Login (Lấy token)
   ↓
4. ✅ Get Profile (Xác minh auth)
   ↓
5. ✅ Create Field (Tạo sân)
   ↓
6. ✅ List Fields (Lấy danh sách)
   ↓
7. ✅ Check Availability (Kiểm tra sẵn có)
   ↓
8. ✅ Create Booking (Tạo đặt lịch)
   ↓
9. ✅ Create Payment (Tạo thanh toán)
   ↓
10. ✅ Confirm Payment (Xác nhận)
```

## 🔍 Response Examples

### Success Response (200/201)
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    ...
  }
}
```

### Error Response (400/401/403/404/500)
```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error"
}
```

## 🚫 Common Issues & Solutions

### Issue 1: Cannot Connect to Server
```
Error: connect ECONNREFUSED 127.0.0.1:5000
Solution: Kiểm tra server đang chạy (npm run dev)
```

### Issue 2: Invalid Token
```
Error: Token không hợp lệ
Solution: Lấy token mới từ login, kiểm tra format (Bearer <token>)
```

### Issue 3: Field Not Found
```
Error: Sân bóng không tồn tại
Solution: Kiểm tra fieldId, đảm bảo field đã được tạo
```

### Issue 4: Time Conflict
```
Error: Thời gian này đã được đặt
Solution: Kiểm tra availability trước khi tạo booking
```

### Issue 5: CORS Error
```
Error: Access-Control-Allow-Origin
Solution: Kiểm tra CORS config trong app.js
```

## 📝 Notes

- Token hết hạn sau 7 ngày
- Tất cả timestamps ở dạng ISO 8601
- Giá tiền tính bằng VND
- DateTime phải ở định dạng ISO (2024-06-15T10:00:00Z)

## 🎯 Success Criteria

✅ Health check trả về 200
✅ Register trả về 201 + token
✅ Login trả về 200 + token
✅ Authenticated requests trả về 200
✅ Create operations trả về 201
✅ List operations trả về 200 + array
✅ Error responses trả về code thích hợp

## 💡 Tips

1. Lưu token vào Postman environment để tái sử dụng
2. Tạo test folder để tổ chức requests
3. Sử dụng pre-request scripts để tự động generate data
4. Lưu test results cho documentation
5. Kiểm tra status code trước response body

---

**Testing Guide v1.0**
**Last Updated: May 27, 2024**
