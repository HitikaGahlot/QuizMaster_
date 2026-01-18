# Project Structure

Complete overview of the AI Quiz Platform codebase structure.

## Directory Tree

```
trying/
├── backend/                    # Node.js/Express backend
│   ├── src/
│   │   ├── models/            # MongoDB Mongoose models
│   │   │   ├── User.ts        # User model with authentication
│   │   │   ├── Quiz.ts        # Quiz model with questions
│   │   │   ├── Attempt.ts     # Quiz attempt tracking
│   │   │   └── File.ts        # Uploaded file metadata
│   │   ├── routes/            # Express route handlers
│   │   │   ├── auth.ts        # Authentication routes (signup, login)
│   │   │   ├── quiz.ts        # Quiz CRUD and attempt routes
│   │   │   ├── upload.ts      # File upload and quiz generation
│   │   │   └── admin.ts       # Admin-only routes
│   │   ├── middleware/        # Express middleware
│   │   │   ├── auth.ts        # JWT authentication middleware
│   │   │   └── errorHandler.ts # Global error handler
│   │   ├── utils/             # Utility functions
│   │   │   ├── textExtractor.ts # PDF/text extraction
│   │   │   └── quizGenerator.ts # OpenAI integration & streaming
│   │   └── server.ts          # Express app entry point
│   ├── uploads/               # Uploaded files (gitignored)
│   ├── dist/                  # Compiled TypeScript (gitignored)
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env                   # Environment variables (gitignored)
│   └── .env.example           # Example environment file
│
├── frontend/                   # React/TypeScript frontend
│   ├── src/
│   │   ├── components/        # Reusable React components
│   │   │   ├── Layout.tsx     # Main layout with navigation
│   │   │   └── ProtectedRoute.tsx # Route protection wrapper
│   │   ├── pages/             # Page components
│   │   │   ├── Login.tsx      # Login page
│   │   │   ├── Signup.tsx     # Signup page
│   │   │   ├── Home.tsx       # Quiz listing page
│   │   │   ├── Upload.tsx     # File upload & quiz generation
│   │   │   ├── Quiz.tsx       # Quiz taking interface
│   │   │   └── Admin.tsx      # Admin dashboard
│   │   ├── context/           # React Context providers
│   │   │   └── AuthContext.tsx # Authentication context
│   │   ├── utils/             # Utility functions
│   │   │   ├── api.ts         # Axios API client
│   │   │   └── auth.ts        # Auth service functions
│   │   ├── types/             # TypeScript type definitions
│   │   │   └── index.ts       # Shared types/interfaces
│   │   ├── App.tsx            # Main app component with routing
│   │   ├── main.tsx           # React entry point
│   │   └── index.css          # Global styles & Tailwind
│   ├── public/                # Static assets
│   ├── dist/                  # Build output (gitignored)
│   ├── index.html             # HTML template
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts         # Vite configuration
│   ├── tailwind.config.js     # Tailwind CSS config
│   ├── postcss.config.js      # PostCSS config
│   ├── .env                   # Environment variables (gitignored)
│   └── .env.example           # Example environment file
│
├── README.md                   # Main documentation
├── QUICK_START.md             # Quick setup guide
├── API_DOCUMENTATION.md       # Complete API reference
└── PROJECT_STRUCTURE.md       # This file
```

## Backend Architecture

### Models (`backend/src/models/`)

**User.ts**
- User authentication and profile
- Password hashing with bcrypt
- Role-based access (user/admin)

**Quiz.ts**
- Quiz structure with questions
- Difficulty levels and time limits
- References to creator and source file

**Attempt.ts**
- Tracks user quiz attempts
- Stores answers and scoring
- Time tracking per question

**File.ts**
- Uploaded file metadata
- Extracted text storage
- File ownership tracking

### Routes (`backend/src/routes/`)

**auth.ts**
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User authentication
- `GET /api/auth/me` - Get current user

**quiz.ts**
- `GET /api/quiz` - List all quizzes
- `GET /api/quiz/:id` - Get quiz (no answers)
- `GET /api/quiz/:id/with-answers` - Get quiz with answers
- `POST /api/quiz/:id/start` - Start quiz attempt
- `POST /api/quiz/:id/answer` - Submit answer
- `POST /api/quiz/:id/complete` - Complete quiz
- `GET /api/quiz/attempts/history` - User attempt history

**upload.ts**
- `POST /api/upload` - Upload file
- `POST /api/upload/generate-quiz/:fileId` - Generate quiz (SSE stream)

**admin.ts**
- `GET /api/admin/quizzes` - All quizzes
- `GET /api/admin/files` - All files
- `GET /api/admin/users` - All users
- `GET /api/admin/stats` - Platform statistics
- `POST /api/admin/quizzes/:id/regenerate` - Regenerate quiz

### Middleware (`backend/src/middleware/`)

**auth.ts**
- `authenticate` - JWT token verification
- `requireAdmin` - Admin role check
- Extends Express Request with user info

**errorHandler.ts**
- Global error handling
- Development vs production error messages

### Utils (`backend/src/utils/`)

**textExtractor.ts**
- PDF parsing with `pdf-parse`
- Text file reading
- Error handling for unsupported formats

**quizGenerator.ts**
- OpenAI API integration
- `generateQuiz()` - Non-streaming generation
- `generateQuizStream()` - Streaming generation
- JSON parsing and validation

## Frontend Architecture

### Components (`frontend/src/components/`)

**Layout.tsx**
- Main application layout
- Navigation bar
- User menu and logout

**ProtectedRoute.tsx**
- Route protection wrapper
- Admin route protection
- Loading states

### Pages (`frontend/src/pages/`)

**Login.tsx**
- User login form
- Redirect handling

**Signup.tsx**
- User registration form
- Validation

**Home.tsx**
- Quiz listing
- Difficulty badges
- Navigation to quiz details

**Upload.tsx**
- File upload interface
- Quiz configuration
- Real-time streaming display
- Quiz generation progress

**Quiz.tsx**
- Quiz taking interface
- Timer countdown
- Progress tracking
- Answer submission
- Results display

**Admin.tsx**
- Admin dashboard
- Statistics display
- Quiz management
- Regeneration controls

### Context (`frontend/src/context/`)

**AuthContext.tsx**
- Global authentication state
- Login/logout functions
- User information
- Token management

### Utils (`frontend/src/utils/`)

**api.ts**
- Axios instance configuration
- Request/response interceptors
- Token injection
- Error handling

**auth.ts**
- Authentication service functions
- Token storage
- User data management

### Types (`frontend/src/types/`)

**index.ts**
- TypeScript interfaces
- Shared type definitions
- API response types

## Data Flow

### Quiz Generation Flow

1. User uploads file → `POST /api/upload`
2. Backend extracts text → `textExtractor.ts`
3. User configures quiz → Frontend form
4. User clicks generate → `POST /api/upload/generate-quiz/:fileId`
5. Backend streams to OpenAI → `generateQuizStream()`
6. Backend streams to frontend → Server-Sent Events
7. Frontend displays progress → Real-time updates
8. Backend saves quiz → MongoDB
9. Frontend redirects → Quiz page

### Quiz Taking Flow

1. User selects quiz → `GET /api/quiz/:id`
2. User starts quiz → `POST /api/quiz/:id/start`
3. User answers questions → `POST /api/quiz/:id/answer`
4. Backend validates → Updates attempt
5. User completes → `POST /api/quiz/:id/complete`
6. Results displayed → Score and explanations

## Key Technologies

### Backend
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **MongoDB + Mongoose** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File uploads
- **pdf-parse** - PDF extraction
- **OpenAI API** - AI quiz generation

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **React Router** - Routing
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **React Hot Toast** - Notifications

## Environment Variables

### Backend
- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - JWT signing secret
- `OPENAI_API_KEY` - OpenAI API key
- `MAX_FILE_SIZE` - Max upload size in bytes
- `UPLOAD_DIR` - Upload directory path
- `FRONTEND_URL` - CORS origin

### Frontend
- `VITE_API_URL` - Backend API URL

## File Naming Conventions

- **Components**: PascalCase (e.g., `Layout.tsx`)
- **Utilities**: camelCase (e.g., `api.ts`)
- **Types**: camelCase (e.g., `index.ts`)
- **Routes**: camelCase (e.g., `auth.ts`)
- **Models**: PascalCase (e.g., `User.ts`)

## Database Collections

- **users** - User accounts
- **quizzes** - Generated quizzes
- **attempts** - Quiz attempts
- **files** - Uploaded files

## Security Considerations

- Passwords hashed with bcrypt (12 rounds)
- JWT tokens expire after 7 days
- File type validation
- File size limits
- CORS configuration
- Protected routes (frontend & backend)
- Role-based access control

## Future Enhancements

Potential areas for expansion:

- [ ] Email verification
- [ ] Password reset
- [ ] Quiz sharing
- [ ] Quiz categories/tags
- [ ] Advanced analytics
- [ ] Export quiz results
- [ ] Multiple choice types
- [ ] Quiz templates
- [ ] Social features
- [ ] Mobile app

