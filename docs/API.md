# API Documentation

## Authentication Endpoints

### Register
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "User Name",
  "email": "user@example.com",
  "password": "password123"
}
```

### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### Logout
```
POST /api/auth/logout
Authorization: Bearer <token>
```

## User Endpoints

### Get User Profile
```
GET /api/users/me
Authorization: Bearer <token>
```

### Update User Profile
```
PUT /api/users/me
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "New Name",
  "phone": "0123456789",
  "address": "Address"
}
```

## Field Endpoints

### Get All Fields
```
GET /api/fields
```

### Get Field By ID
```
GET /api/fields/:id
```

### Create Field (Field Owner Only)
```
POST /api/fields
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Field Name",
  "description": "Description",
  "pricePerHour": 500000,
  "location": {
    "address": "Address",
    "city": "City",
    "district": "District"
  }
}
```

### Update Field
```
PUT /api/fields/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "New Name",
  "pricePerHour": 600000
}
```

### Delete Field
```
DELETE /api/fields/:id
Authorization: Bearer <token>
```

## Booking Endpoints

### Get All Bookings
```
GET /api/bookings
Authorization: Bearer <token>
```

### Get Booking By ID
```
GET /api/bookings/:id
Authorization: Bearer <token>
```

### Create Booking
```
POST /api/bookings
Authorization: Bearer <token>
Content-Type: application/json

{
  "fieldId": "field_id",
  "startTime": "2024-05-27T10:00:00Z",
  "endTime": "2024-05-27T12:00:00Z",
  "notes": "Notes"
}
```

### Update Booking
```
PUT /api/bookings/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "startTime": "2024-05-27T11:00:00Z",
  "endTime": "2024-05-27T13:00:00Z"
}
```

### Cancel Booking
```
DELETE /api/bookings/:id
Authorization: Bearer <token>
```

### Get Field Availability
```
GET /api/bookings/field/:fieldId/availability?date=2024-05-27
```

## Payment Endpoints

### Get All Payments
```
GET /api/payments
Authorization: Bearer <token>
```

### Create Payment
```
POST /api/payments
Authorization: Bearer <token>
Content-Type: application/json

{
  "bookingId": "booking_id",
  "amount": 1000000,
  "paymentMethod": "credit-card"
}
```

### Confirm Payment
```
POST /api/payments/:id/confirm
Authorization: Bearer <token>
```

## Response Format

All responses follow this format:

Success (2xx):
```json
{
  "data": { ... },
  "message": "Success message"
}
```

Error (4xx, 5xx):
```json
{
  "error": {
    "message": "Error message",
    "status": 400
  }
}
```

## Status Codes

- 200: OK
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Internal Server Error
