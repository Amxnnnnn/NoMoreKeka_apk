# NoMoreKeka - HRMS Leave Management System

A modern, full-stack HRMS (Human Resource Management System) focused on leave management for **Signity Solutions Pvt Ltd**.

## 🚀 Features

### Authentication Module
- ✅ User registration with email verification (OTP)
- ✅ Secure login with JWT authentication
- ✅ Password hashing with bcrypt
- ✅ Token-based session management
- ✅ Secure storage for sensitive data

### Leave Management Module
- ✅ View leave balances by type
- ✅ Apply for leave with date selection
- ✅ Leave history tracking
- ✅ Leave status monitoring (Pending, Approved, Rejected)
- ✅ Automatic leave balance calculation
- ✅ Overlapping leave detection
- ✅ Multiple leave types support

### UI/UX
- ✅ Modern, clean interface with smooth animations
- ✅ Responsive design for all screen sizes
- ✅ Light theme with professional color scheme
- ✅ Intuitive navigation with hamburger menu
- ✅ Pull-to-refresh functionality
- ✅ Loading states and error handling

## 📁 Project Structure

```
NoMoreKeka/
├── auth_basics/          # Flutter frontend application
│   ├── lib/
│   │   ├── auth/        # Authentication module
│   │   ├── leave/       # Leave management module
│   │   ├── core/        # Core services and utilities
│   │   └── ui/          # UI screens and widgets
│   └── test/            # Flutter tests
│
├── backend/             # Node.js/Express backend API
│   ├── src/
│   │   ├── controllers/ # API controllers
│   │   ├── middleware/  # Express middleware
│   │   ├── services/    # Business logic
│   │   ├── utils/       # Utility functions
│   │   └── config/      # Configuration files
│   └── prisma/          # Database schema and migrations
│
└── docs/                # Documentation files
```

## 🛠️ Tech Stack

### Frontend (Flutter)
- **Framework**: Flutter 3.10.8
- **State Management**: Provider
- **HTTP Client**: Dio
- **Secure Storage**: flutter_secure_storage
- **Date Formatting**: intl

### Backend (Node.js)
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcrypt
- **Validation**: express-validator
- **Security**: helmet, cors

## 📋 Prerequisites

- **Flutter SDK**: 3.10.8 or higher
- **Node.js**: 16.x or higher
- **PostgreSQL**: 14.x or higher
- **Git**: For version control

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Amxnnnnn/NoMoreKeka_apk.git
cd NoMoreKeka_apk
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your database credentials
# DATABASE_URL="postgresql://username:password@localhost:5432/NoMoreKeka?schema=public"

# Run database migrations
npx prisma migrate dev

# Seed the database
npm run seed

# Start the development server
npm run dev
```

The backend will run on `http://localhost:3000`

### 3. Flutter Frontend Setup

```bash
cd auth_basics

# Install dependencies
flutter pub get

# Run the app
flutter run
```

Select your target device (Chrome, Edge, Windows, Android, iOS)

## 🔐 Environment Variables

### Backend (.env)

```env
DATABASE_URL="postgresql://username:password@localhost:5432/NoMoreKeka?schema=public"
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="7d"
PORT=3000
NODE_ENV="development"
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=5
OTP_EXPIRY_MINUTES=10
```

## 📱 Running on Different Platforms

### Web (Chrome/Edge)
```bash
flutter run -d chrome
# or
flutter run -d edge
```

### Windows Desktop
```bash
flutter run -d windows
```

### Android
```bash
flutter run -d android
```

### iOS (macOS only)
```bash
flutter run -d ios
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Flutter Tests
```bash
cd auth_basics
flutter test
```

## 📚 API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/verify-otp` - Verify OTP
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Leave Management Endpoints

- `GET /api/leave/balance` - Get leave balances
- `POST /api/leave/apply` - Apply for leave
- `GET /api/leave/history` - Get leave history
- `GET /api/leave/status` - Get leave status summary

For detailed API documentation, see [backend/test-endpoints.md](backend/test-endpoints.md)

## 🏢 Company Information

**Signity Solutions Pvt Ltd**

### Departments
- Engineering
- HR
- Sales
- Marketing
- Operations

### Leave Types
- Casual Leave (12 days)
- Sick Leave (10 days)
- Earned Leave (15 days)
- Maternity Leave (180 days)
- Paternity Leave (15 days)

## 🔧 Development Workflow

### Branch Strategy

- `main` - Production-ready code
- `develop` - Development branch
- `feature/*` - Feature branches
- `bugfix/*` - Bug fix branches

### Commit Convention

```
feat: Add new feature
fix: Fix bug
docs: Update documentation
style: Format code
refactor: Refactor code
test: Add tests
chore: Update dependencies
```

## 📖 Documentation

- [Quick Start Guide](QUICK_START_UI.md)
- [Deployment Guide](DEPLOYMENT_GUIDE.md)
- [Testing Guide](LEAVE_MANAGEMENT_TESTING_GUIDE.md)
- [Production Checklist](PRODUCTION_CHECKLIST.md)
- [Device Testing Guide](DEVICE_TESTING_GUIDE.md)

## 🐛 Known Issues

- Windows desktop requires Visual Studio toolchain
- Web builds require more disk space than native builds
- Rate limiting is disabled for development (enable in production)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'feat: Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is proprietary software for Signity Solutions Pvt Ltd.

## 👥 Authors

- **Aman** - Initial work

## 🙏 Acknowledgments

- Flutter team for the amazing framework
- Prisma team for the excellent ORM
- Express.js community

## 📞 Support

For support, email support@signitysolutions.com or create an issue in the repository.

---

**Made with ❤️ for Signity Solutions Pvt Ltd**
