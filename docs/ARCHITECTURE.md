# Architecture Documentation

## Hệ thống Quản lý Đặt lịch Thuê Sân Bóng Đá

### Kiến trúc tổng quan

```
┌─────────────────────────────────────────────────────┐
│              Client Layer (Frontend)                │
│  React + Vite + React Router + Axios               │
└─────────────────┬───────────────────────────────────┘
                  │ HTTP/REST API
┌─────────────────▼───────────────────────────────────┐
│              API Gateway / Server                    │
│  Express.js (Node.js)                              │
│  ├─ Routes                                          │
│  ├─ Controllers                                     │
│  └─ Middleware (Auth, Validation, Error Handler)  │
└─────────────────┬───────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────┐
│           Business Logic Layer                      │
│  ├─ User Management                                │
│  ├─ Field Management                               │
│  ├─ Booking Management                             │
│  └─ Payment Processing                             │
└─────────────────┬───────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────┐
│           Data Access Layer                         │
│  ├─ Models (Mongoose)                              │
│  ├─ Schemas                                        │
│  └─ Database Queries                               │
└─────────────────┬───────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────┐
│              Database Layer                         │
│  MongoDB (NoSQL Database)                          │
│  Collections:                                       │
│  ├─ users                                          │
│  ├─ fields                                         │
│  ├─ bookings                                       │
│  └─ payments                                       │
└─────────────────────────────────────────────────────┘
```

## Module Structure

### Backend Architecture

```
Backend/
├── server.js (Entry point)
├── config/
│   └── database.js (MongoDB connection)
├── models/ (Data models)
│   ├── User.js
│   ├── Field.js
│   ├── Booking.js
│   └── Payment.js
├── controllers/ (Business logic)
│   ├── authController.js
│   ├── userController.js
│   ├── fieldController.js
│   ├── bookingController.js
│   └── paymentController.js
├── routes/ (API endpoints)
│   ├── auth.routes.js
│   ├── user.routes.js
│   ├── field.routes.js
│   ├── booking.routes.js
│   └── payment.routes.js
├── middleware/ (Custom middleware)
│   ├── auth.js (JWT verification)
│   ├── validation.js (Input validation)
│   └── errorHandler.js
└── utils/ (Helper functions)
    ├── errorResponse.js
    ├── tokenUtils.js
    └── validationUtils.js
```

### Frontend Architecture

```
Frontend/
├── main.jsx (Entry point)
├── App.jsx (Root component)
├── pages/ (Page components)
│   ├── HomePage.jsx
│   ├── LoginPage.jsx
│   ├── RegisterPage.jsx
│   ├── FieldListPage.jsx
│   ├── BookingPage.jsx
│   └── DashboardPage.jsx
├── components/ (Reusable components)
│   ├── Header.jsx
│   └── Footer.jsx
├── services/ (API calls)
│   └── api.js (Axios instance & services)
├── hooks/ (Custom hooks)
│   └── (useAuth, useBooking, etc.)
└── styles/
    ├── index.css
    ├── App.css
    ├── Header.css
    └── Footer.css
```

## Data Models

### User
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  phone: String,
  address: String,
  role: String (enum: user, admin, field-owner),
  avatar: String,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Field
```javascript
{
  _id: ObjectId,
  name: String,
  description: String,
  location: {
    address: String,
    city: String,
    district: String,
    latitude: Number,
    longitude: Number
  },
  owner: ObjectId (ref: User),
  capacity: Number,
  pricePerHour: Number,
  images: [String],
  amenities: [String],
  workingHours: {
    openTime: String,
    closeTime: String
  },
  isActive: Boolean,
  rating: Number,
  reviews: [{...}],
  createdAt: Date,
  updatedAt: Date
}
```

### Booking
```javascript
{
  _id: ObjectId,
  field: ObjectId (ref: Field),
  user: ObjectId (ref: User),
  startTime: Date,
  endTime: Date,
  duration: Number,
  totalPrice: Number,
  status: String (enum: pending, confirmed, completed, cancelled),
  paymentStatus: String (enum: pending, completed, failed),
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Payment
```javascript
{
  _id: ObjectId,
  booking: ObjectId (ref: Booking),
  user: ObjectId (ref: User),
  amount: Number,
  paymentMethod: String (enum: credit-card, bank-transfer, e-wallet, cash),
  transactionId: String,
  status: String (enum: pending, success, failed),
  description: String,
  createdAt: Date,
  updatedAt: Date
}
```

## API Flow

### Booking Workflow

```
1. User Views Fields
   GET /api/fields

2. User Selects Field & Checks Availability
   GET /api/bookings/field/:fieldId/availability

3. User Creates Booking
   POST /api/bookings
   {
     fieldId, startTime, endTime, notes
   }

4. User Makes Payment
   POST /api/payments
   {
     bookingId, amount, paymentMethod
   }

5. Confirm Payment
   POST /api/payments/:id/confirm

6. Booking Status Updates
   PUT /api/bookings/:id
   { status: 'confirmed' }
```

## Authentication Flow

```
1. User Registers
   POST /api/auth/register

2. User Logs In
   POST /api/auth/login
   Response: { token, user }

3. Store Token (localStorage)

4. Add Token to API Headers
   Authorization: Bearer <token>

5. On API Response
   - 401: Redirect to login
   - Token stored in localStorage for future requests
```

## Technology Stack Summary

- **Frontend**: React 18, Vite, React Router, Axios
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Styling**: CSS Modules / Tailwind CSS
- **HTTP Client**: Axios
- **State Management**: Context API / Redux (optional)

## Security Considerations

1. **Authentication**
   - JWT tokens for API authentication
   - Token expiration
   - Refresh token mechanism (optional)

2. **Data Validation**
   - Input validation on both client & server
   - Joi for schema validation

3. **Authorization**
   - Role-based access control (RBAC)
   - User can only modify their own data
   - Field owners can only manage their fields

4. **Password Security**
   - Hash passwords with bcryptjs
   - Never store plain text passwords

5. **CORS**
   - Configure CORS properly
   - Only allow trusted origins

## Deployment Considerations

1. **Environment Variables**
   - Keep sensitive data in .env files
   - Never commit .env to version control

2. **Database**
   - Use MongoDB Atlas or managed service
   - Regular backups
   - Connection pooling

3. **Frontend Deployment**
   - Build optimization
   - Deploy to CDN (Vercel, Netlify)

4. **Backend Deployment**
   - Use managed hosting (Heroku, Railway, Render)
   - Docker containerization (optional)
   - Environment-specific configs

## Performance Optimization

1. **Frontend**
   - Code splitting
   - Lazy loading routes
   - Image optimization

2. **Backend**
   - Database indexing
   - Query optimization
   - Caching (Redis)
   - Rate limiting

3. **General**
   - Compression (gzip)
   - CDN for static assets
   - Load balancing
