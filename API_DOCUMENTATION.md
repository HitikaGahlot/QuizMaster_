# API Documentation

Complete API reference for the AI Quiz Platform backend.

## Base URL

```
http://localhost:5000/api
```

All endpoints require authentication unless specified otherwise. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Authentication Endpoints

### POST `/auth/signup`

Create a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response (201):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "user"
  }
}
```

**Error Responses:**
- `400`: User already exists or missing fields
- `500`: Server error

---

### POST `/auth/login`

Authenticate and receive JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "user"
  }
}
```

**Error Responses:**
- `400`: Missing email or password
- `401`: Invalid credentials
- `500`: Server error

---

### GET `/auth/me`

Get current authenticated user information.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "id": "65a1b2c3d4e5f6g7h8i9j0k1",
  "email": "user@example.com",
  "name": "John Doe",
  "role": "user"
}
```

**Error Responses:**
- `401`: Invalid or missing token
- `404`: User not found

---

## File Upload Endpoints

### POST `/upload`

Upload a study file (PDF or text file).

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Form Data:**
- `file` (required): PDF or text file (max 10MB)

**Response (200):**
```json
{
  "id": "65a1b2c3d4e5f6g7h8i9j0k1",
  "filename": "study-material.pdf",
  "size": 1024000,
  "extractedTextLength": 5000
}
```

**Error Responses:**
- `400`: No file uploaded or invalid file type
- `401`: Not authenticated
- `500`: File processing error

---

### POST `/upload/generate-quiz/:fileId`

Generate a quiz from an uploaded file using AI. Returns streaming Server-Sent Events (SSE).

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "difficulty": "medium",
  "numQuestions": 10,
  "title": "My Quiz Title"
}
```

**Parameters:**
- `difficulty` (optional): `"easy" | "medium" | "hard"` (default: `"medium"`)
- `numQuestions` (optional): Number between 5-50 (default: `10`)
- `title` (optional): Quiz title (default: uses filename)

**Response:** Server-Sent Events stream

**Event Format:**
```
data: {"type": "chunk", "content": "..."}

data: {"type": "complete", "quiz": {...}}

data: {"type": "error", "message": "..."}
```

**Complete Event Quiz Object:**
```json
{
  "type": "complete",
  "quiz": {
    "id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "title": "My Quiz Title",
    "questions": [...],
    "difficulty": "medium"
  }
}
```

**Error Responses:**
- `400`: No text extracted from file
- `403`: Access denied (not file owner or admin)
- `404`: File not found
- `500`: Generation error

---

## Quiz Endpoints

### GET `/quiz`

Get all available quizzes.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
[
  {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "title": "Quiz Title",
    "description": "Quiz description",
    "questions": [
      {
        "question": "What is...?",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "difficulty": "medium"
      }
    ],
    "difficulty": "medium",
    "timeLimit": 600,
    "createdBy": {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
      "name": "John Doe",
      "email": "user@example.com"
    },
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
]
```

**Note:** Correct answers are not included in this response.

---

### GET `/quiz/:id`

Get a specific quiz by ID (without correct answers).

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
  "title": "Quiz Title",
  "description": "Quiz description",
  "questions": [
    {
      "question": "What is...?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "difficulty": "medium"
    }
  ],
  "difficulty": "medium",
  "timeLimit": 600,
  "createdBy": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "name": "John Doe",
    "email": "user@example.com"
  }
}
```

**Error Responses:**
- `404`: Quiz not found

---

### GET `/quiz/:id/with-answers`

Get quiz with correct answers (creator or admin only).

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
  "title": "Quiz Title",
  "questions": [
    {
      "question": "What is...?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Explanation text",
      "difficulty": "medium"
    }
  ],
  ...
}
```

**Error Responses:**
- `403`: Access denied
- `404`: Quiz not found

---

### POST `/quiz/:id/start`

Start a new quiz attempt.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Response (200):**
```json
{
  "attemptId": "65a1b2c3d4e5f6g7h8i9j0k1",
  "quiz": {
    "id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "title": "Quiz Title",
    "description": "Quiz description",
    "questions": [
      {
        "question": "What is...?",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "difficulty": "medium"
      }
    ],
    "timeLimit": 600
  }
}
```

**Error Responses:**
- `404`: Quiz not found

---

### POST `/quiz/:id/answer`

Submit an answer for a question.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "attemptId": "65a1b2c3d4e5f6g7h8i9j0k1",
  "questionIndex": 0,
  "selectedAnswer": 2,
  "timeSpent": 30
}
```

**Parameters:**
- `attemptId` (required): The attempt ID from starting the quiz
- `questionIndex` (required): Zero-based index of the question
- `selectedAnswer` (required): Zero-based index of selected option (0-3)
- `timeSpent` (required): Time spent on question in seconds

**Response (200):**
```json
{
  "isCorrect": true,
  "correctAnswer": 2,
  "explanation": "Explanation of the correct answer",
  "score": 5,
  "totalQuestions": 10
}
```

**Error Responses:**
- `400`: Invalid question index or quiz already completed
- `403`: Access denied (not attempt owner)
- `404`: Attempt or quiz not found

---

### POST `/quiz/:id/complete`

Complete a quiz attempt and get final results.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "attemptId": "65a1b2c3d4e5f6g7h8i9j0k1"
}
```

**Response (200):**
```json
{
  "attemptId": "65a1b2c3d4e5f6g7h8i9j0k1",
  "score": 8,
  "totalQuestions": 10,
  "percentage": 80,
  "timeSpent": 450,
  "answers": [
    {
      "questionIndex": 0,
      "question": "What is...?",
      "selectedAnswer": 2,
      "correctAnswer": 2,
      "isCorrect": true,
      "explanation": "Explanation text"
    }
  ]
}
```

**Error Responses:**
- `400`: Quiz already completed
- `403`: Access denied
- `404`: Attempt not found

---

### GET `/quiz/attempts/history`

Get user's quiz attempt history.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
[
  {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "quiz": {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
      "title": "Quiz Title",
      "difficulty": "medium"
    },
    "score": 8,
    "totalQuestions": 10,
    "timeSpent": 450,
    "completed": true,
    "startedAt": "2024-01-15T10:30:00.000Z",
    "completedAt": "2024-01-15T10:37:30.000Z"
  }
]
```

---

## Admin Endpoints

All admin endpoints require admin role.

### GET `/admin/quizzes`

Get all quizzes (admin view with full details).

**Headers:**
```
Authorization: Bearer <admin-token>
```

**Response (200):**
```json
[
  {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "title": "Quiz Title",
    "questions": [...],
    "createdBy": {...},
    "sourceFile": {
      "_id": "...",
      "originalName": "file.pdf"
    }
  }
]
```

---

### GET `/admin/files`

Get all uploaded files.

**Response (200):**
```json
[
  {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "filename": "file.pdf",
    "originalName": "study-material.pdf",
    "mimeType": "application/pdf",
    "size": 1024000,
    "uploadedBy": {
      "_id": "...",
      "name": "John Doe",
      "email": "user@example.com"
    },
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
]
```

---

### GET `/admin/users`

Get all users.

**Response (200):**
```json
[
  {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "user",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
]
```

**Note:** Passwords are never included in responses.

---

### GET `/admin/stats`

Get platform statistics.

**Response (200):**
```json
{
  "totalUsers": 150,
  "totalQuizzes": 45,
  "totalFiles": 60,
  "totalAttempts": 320
}
```

---

### POST `/admin/quizzes/:id/regenerate`

Regenerate a quiz with new settings.

**Headers:**
```
Authorization: Bearer <admin-token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "difficulty": "hard",
  "numQuestions": 15
}
```

**Response (200):**
```json
{
  "id": "65a1b2c3d4e5f6g7h8i9j0k1",
  "title": "Quiz Title",
  "questions": [...],
  "difficulty": "hard"
}
```

**Error Responses:**
- `400`: Source file text not available
- `404`: Quiz not found

---

## Health Check

### GET `/health`

Check if the API is running.

**Response (200):**
```json
{
  "status": "ok",
  "message": "AI Quiz Platform API is running"
}
```

---

## Error Response Format

All error responses follow this format:

```json
{
  "error": "Error message description"
}
```

## Status Codes

- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `500`: Internal Server Error

---

## Rate Limiting

Currently, no rate limiting is implemented. Consider adding rate limiting for production use.

## CORS

CORS is configured to allow requests from the frontend URL specified in `FRONTEND_URL` environment variable (default: `http://localhost:3000`).

