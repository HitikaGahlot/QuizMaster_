# AI Quiz Platform - MERN Stack Application

A full-stack intelligent learning platform that converts uploaded study materials (PDF, text files) into interactive AI-generated quizzes with real-time streaming, timed sessions, and comprehensive progress tracking.

## 🚀 Features

- **AI-Powered Quiz Generation**: Upload PDF or text files and generate quizzes using OpenAI GPT-4
- **Real-Time Streaming**: Watch quiz questions generate in real-time with Server-Sent Events (SSE)
- **Timed Quiz Sessions**: Take quizzes with countdown timers and time limits
- **Difficulty Levels**: Choose from Easy, Medium, or Hard difficulty
- **Progress Tracking**: Real-time scoring and detailed attempt history
- **User Authentication**: Secure JWT-based authentication system
- **Admin Dashboard**: Manage quizzes, view statistics, and regenerate quizzes
- **Modern UI**: Beautiful, responsive interface built with React, TypeScript, and Tailwind CSS

## 📋 Prerequisites

- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas)
- OpenAI API Key
- npm or yarn

## 🛠️ Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd trying
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ai-quiz-platform
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
OPENAI_API_KEY=your-openai-api-key-here
MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

Create a `.env` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

## 🚀 Running the Application

### Start MongoDB

Make sure MongoDB is running on your system:

```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas connection string in .env
```

### Start Backend Server

```bash
cd backend
npm run dev
```

The backend server will run on `http://localhost:5000`

### Start Frontend Development Server

```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:3000`

## 📁 Project Structure

```
trying/
├── backend/
│   ├── src/
│   │   ├── models/          # MongoDB models (User, Quiz, Attempt, File)
│   │   ├── routes/          # Express routes (auth, quiz, upload, admin)
│   │   ├── middleware/      # Authentication & error handling
│   │   ├── utils/           # Text extraction & quiz generation
│   │   └── server.ts        # Express server entry point
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable React components
│   │   ├── pages/           # Page components (Login, Home, Quiz, etc.)
│   │   ├── context/         # React context (AuthContext)
│   │   ├── utils/           # API client & utilities
│   │   ├── types/           # TypeScript type definitions
│   │   └── App.tsx          # Main app component
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## 🔌 API Documentation

### Authentication Endpoints

#### POST `/api/auth/signup`
Create a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "token": "jwt-token",
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "user"
  }
}
```

#### POST `/api/auth/login`
Login with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### GET `/api/auth/me`
Get current authenticated user (requires JWT token).

### File Upload Endpoints

#### POST `/api/upload`
Upload a study file (PDF or text).

**Headers:**
```
Authorization: Bearer <jwt-token>
Content-Type: multipart/form-data
```

**Form Data:**
- `file`: PDF or text file

**Response:**
```json
{
  "id": "file-id",
  "filename": "document.pdf",
  "size": 1024000,
  "extractedTextLength": 5000
}
```

#### POST `/api/upload/generate-quiz/:fileId`
Generate quiz from uploaded file (streaming via SSE).

**Request Body:**
```json
{
  "difficulty": "medium",
  "numQuestions": 10,
  "title": "My Quiz"
}
```

**Response:** Server-Sent Events stream

### Quiz Endpoints

#### GET `/api/quiz`
Get all available quizzes (requires authentication).

#### GET `/api/quiz/:id`
Get quiz by ID (without correct answers).

#### GET `/api/quiz/:id/with-answers`
Get quiz with correct answers (creator/admin only).

#### POST `/api/quiz/:id/start`
Start a quiz attempt.

**Response:**
```json
{
  "attemptId": "attempt-id",
  "quiz": {
    "id": "quiz-id",
    "title": "Quiz Title",
    "questions": [...],
    "timeLimit": 600
  }
}
```

#### POST `/api/quiz/:id/answer`
Submit an answer for a question.

**Request Body:**
```json
{
  "attemptId": "attempt-id",
  "questionIndex": 0,
  "selectedAnswer": 2,
  "timeSpent": 30
}
```

#### POST `/api/quiz/:id/complete`
Complete a quiz attempt.

**Request Body:**
```json
{
  "attemptId": "attempt-id"
}
```

#### GET `/api/quiz/attempts/history`
Get user's quiz attempt history.

### Admin Endpoints

All admin endpoints require admin role.

#### GET `/api/admin/quizzes`
Get all quizzes (admin view).

#### GET `/api/admin/files`
Get all uploaded files.

#### GET `/api/admin/users`
Get all users.

#### GET `/api/admin/stats`
Get platform statistics.

#### POST `/api/admin/quizzes/:id/regenerate`
Regenerate a quiz.

**Request Body:**
```json
{
  "difficulty": "medium",
  "numQuestions": 10
}
```

## 🎯 Usage Guide

### Creating Your First Quiz

1. **Sign Up/Login**: Create an account or login
2. **Upload File**: Go to "Create Quiz" and upload a PDF or text file
3. **Configure**: Set quiz title, difficulty, and number of questions
4. **Generate**: Click "Generate Quiz with AI" and watch it stream in real-time
5. **Take Quiz**: Start the quiz and answer questions within the time limit
6. **Review**: See your score and detailed explanations after completion

### Admin Features

1. **View All Quizzes**: See all quizzes created by all users
2. **Regenerate Quizzes**: Regenerate any quiz with different settings
3. **View Statistics**: See platform-wide statistics
4. **Manage Files**: View all uploaded files

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Protected routes (frontend and backend)
- Role-based access control (admin/user)
- File type validation
- File size limits

## 🧪 Testing

### Backend Testing

```bash
cd backend
npm test  # If tests are added
```

### Frontend Testing

```bash
cd frontend
npm test  # If tests are added
```

## 🐛 Troubleshooting

### MongoDB Connection Issues

- Ensure MongoDB is running locally or use MongoDB Atlas
- Check `MONGODB_URI` in backend `.env` file
- Verify network connectivity

### OpenAI API Errors

- Verify `OPENAI_API_KEY` is set correctly
- Check API key has sufficient credits
- Ensure API key has access to GPT-4 models

### File Upload Issues

- Check file size (default max: 10MB)
- Verify file type (PDF or text files only)
- Ensure `uploads` directory exists and is writable

### CORS Issues

- Verify `FRONTEND_URL` in backend `.env` matches frontend URL
- Check CORS configuration in `server.ts`

## 📝 Environment Variables

### Backend (.env)

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ai-quiz-platform
JWT_SECRET=your-super-secret-jwt-key
OPENAI_API_KEY=sk-...
MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:5000/api
```

## 🚀 Production Deployment

### Backend

1. Build TypeScript:
```bash
cd backend
npm run build
```

2. Set `NODE_ENV=production` in `.env`
3. Use process manager (PM2) or containerize with Docker
4. Set up MongoDB Atlas or production MongoDB instance
5. Configure proper CORS origins

### Frontend

1. Build for production:
```bash
cd frontend
npm run build
```

2. Serve `dist` folder with nginx or similar
3. Configure API URL for production backend

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🙏 Acknowledgments

- OpenAI for GPT-4 API
- React, Express, MongoDB communities
- Tailwind CSS for styling

## 📧 Support

For issues and questions, please open an issue on GitHub.

---

**Built with ❤️ using MERN Stack**

