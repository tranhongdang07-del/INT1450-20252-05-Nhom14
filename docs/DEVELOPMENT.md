# Hướng dẫn Phát triển

## Cài đặt môi trường

### Yêu cầu
- Node.js 18+
- npm hoặc yarn
- MongoDB (Local hoặc Atlas)
- Git

### Bước 1: Clone Repository
```bash
git clone <repository-url>
cd football-field-booking
```

### Bước 2: Cài đặt Dependencies
```bash
npm run install:all
```

### Bước 3: Cấu hình môi trường

#### Backend
```bash
cd backend
cp .env.example .env
```

Chỉnh sửa `.env`:
```
BACKEND_PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/football-field-booking
JWT_SECRET=your_secret_key
```

#### Frontend
```bash
cd ../frontend
# Tạo .env.local nếu cần
```

### Bước 4: Khởi động ứng dụng

#### Cách 1: Chạy cùng lúc
```bash
cd ..
npm start
```

#### Cách 2: Chạy riêng lẻ

Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

## Cấu trúc dự án

```
football-field-booking/
├── backend/
│   ├── src/
│   │   ├── config/       # Configuration files
│   │   ├── controllers/  # Request handlers
│   │   ├── models/       # MongoDB schemas
│   │   ├── routes/       # API routes
│   │   ├── middleware/   # Express middleware
│   │   ├── utils/        # Utility functions
│   │   └── server.js     # Main server file
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API services
│   │   ├── hooks/        # Custom hooks
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── docs/                 # Documentation
├── .gitignore
├── .env.example
├── package.json
└── README.md
```

## Quy tắc Coding

### JavaScript/Node.js
- Sử dụng ES6+
- Const/let thay cho var
- Arrow functions
- Template literals

### React
- Functional components
- Hooks (useState, useEffect, useContext)
- Props validation
- Component composition

### Database (MongoDB)
- Sử dụng Mongoose schemas
- Validate data trước khi save
- Index các fields thường xuyên query

## Git Workflow

1. Tạo feature branch
   ```bash
   git checkout -b feature/feature-name
   ```

2. Commit changes
   ```bash
   git commit -m "feat: add feature description"
   ```

3. Push to remote
   ```bash
   git push origin feature/feature-name
   ```

4. Tạo Pull Request

## Testing

```bash
# Backend (Nếu có test setup)
cd backend
npm test

# Frontend (Nếu có test setup)
cd ../frontend
npm test
```

## Debugging

### Backend
- Sử dụng console.log hoặc debug module
- Kiểm tra MongoDB logs
- Kiểm tra API responses với Postman/Insomnia

### Frontend
- Sử dụng React DevTools
- Kiểm tra browser console
- Sử dụng Network tab để debug API calls

## Deployment

### Backend
```bash
# Build
npm run build

# Deploy to Heroku, AWS, DigitalOcean, etc.
```

### Frontend
```bash
# Build
npm run build

# Deploy to Vercel, Netlify, GitHub Pages, etc.
```

## Tài liệu tham khảo
- [Express.js](https://expressjs.com/)
- [MongoDB](https://docs.mongodb.com/)
- [React](https://react.dev/)
- [Vite](https://vitejs.dev/)
