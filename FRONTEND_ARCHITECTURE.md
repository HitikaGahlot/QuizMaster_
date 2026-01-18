# Frontend Architecture - AI Quiz Platform

## Detailed Technical Documentation

---

## 1. Component Architecture

### 1.1 File/Folder Structure

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Layout.tsx       # Main app layout with navigation
│   │   └── ProtectedRoute.tsx # Route protection wrapper
│   │
│   ├── pages/               # Page-level components
│   │   ├── Login.tsx        # User authentication (login)
│   │   ├── Signup.tsx       # User registration
│   │   ├── Home.tsx         # Quiz listing page
│   │   ├── Upload.tsx       # File upload & quiz generation
│   │   ├── Quiz.tsx         # Quiz taking interface
│   │   └── Admin.tsx        # Admin dashboard
│   │
│   ├── context/             # React Context providers
│   │   └── AuthContext.tsx  # Global authentication state
│   │
│   ├── utils/               # Utility functions & services
│   │   ├── api.ts           # Axios instance & interceptors
│   │   └── auth.ts          # Authentication service functions
│   │
│   ├── types/               # TypeScript type definitions
│   │   └── index.ts         # Shared interfaces & types
│   │
│   ├── App.tsx              # Main app component (routing setup)
│   ├── main.tsx             # React entry point
│   └── index.css            # Global styles & Tailwind imports
│
├── public/                  # Static assets
├── index.html               # HTML template
├── vite.config.ts           # Vite configuration
├── tailwind.config.js       # Tailwind CSS configuration
└── tsconfig.json            # TypeScript configuration
```

#### Purpose of Each Directory:

- **`components/`**: Contains reusable, composable UI components used across multiple pages
- **`pages/`**: Contains page-level components that represent entire routes/views
- **`context/`**: React Context API for global state management (authentication state)
- **`utils/`**: Helper functions, API clients, and service layer abstractions
- **`types/`**: Centralized TypeScript definitions for type safety across the app

---

### 1.2 Purpose of Major Components

#### **App.tsx** - Application Root & Routing

```typescript
// Main responsibilities:
1. Sets up React Router for client-side routing
2. Wraps app with AuthProvider for global auth state
3. Defines all routes and their protection levels
4. Handles route-based navigation guards
```

**Key Features:**
- Uses `BrowserRouter` for HTML5 history-based routing
- Implements route protection via `<ProtectedRoute>` wrapper
- Conditionally renders auth pages (Login/Signup) based on auth state
- Provides loading states during authentication check

#### **Layout.tsx** - Navigation & Shell

```typescript
// Responsibilities:
1. Provides consistent navigation bar across authenticated pages
2. Displays user information and logout functionality
3. Handles navigation menu items (role-based visibility)
4. Wraps page content with consistent styling
```

**Structure:**
- Fixed navigation bar at top
- Conditional menu items based on user role (admin menu)
- User profile display with logout action
- Responsive mobile navigation

#### **ProtectedRoute.tsx** - Route Guard Component

```typescript
// Responsibilities:
1. Checks authentication status before rendering route
2. Enforces admin-only routes when required
3. Redirects unauthenticated users to login
4. Shows loading spinner during auth check
```

**Protection Logic:**
- Reads user from `AuthContext`
- Checks `loading` state to prevent flash of content
- Redirects to `/login` if not authenticated
- Checks `requireAdmin` prop for admin-only routes
- Redirects to home if non-admin tries to access admin routes

#### **AuthContext.tsx** - Global Authentication State

```typescript
// Responsibilities:
1. Maintains global user state across the app
2. Provides authentication methods (login, signup, logout)
3. Handles token persistence in localStorage
4. Validates tokens on app initialization
```

**State Management Pattern:**
- Uses React Context API for global state
- Stores user object: `{ id, email, name, role }`
- Maintains `loading` state during initial auth check
- Persists token in localStorage for session continuity

**Methods Provided:**
- `login(email, password)`: Authenticates user, stores token, updates state
- `signup(email, password, name)`: Creates account, auto-login
- `logout()`: Clears token, resets user state
- `loading`: Boolean indicating auth check in progress

---

### 1.3 Page Components

#### **Home.tsx** - Quiz Listing Page

**Responsibilities:**
- Fetches and displays all available quizzes
- Provides filter/sort capabilities (UI ready, not implemented)
- Shows quiz metadata (difficulty, question count, time limit)
- Navigates to quiz detail/taking page

**State Management:**
```typescript
const [quizzes, setQuizzes] = useState<Quiz[]>([]);  // Quiz list
const [loading, setLoading] = useState(true);        // Loading state
```

**Data Flow:**
1. Component mounts → `useEffect` triggers
2. Calls `api.get('/quiz')` → Backend returns quiz list
3. Updates `quizzes` state → Re-renders with quiz cards
4. User clicks quiz → Navigates to `/quiz/:id`

#### **Upload.tsx** - File Upload & Quiz Generation

**Responsibilities:**
- Handles file upload (PDF/text files)
- Displays upload progress
- Configures quiz settings (difficulty, question count, title)
- Handles streaming AI response display
- Manages quiz generation state

**Multi-Step Flow:**

**Step 1: File Selection**
```typescript
// File input handling
const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  setFile(e.target.files?.[0] || null);
};
```

**Step 2: File Upload**
```typescript
// Uploads file via FormData
const formData = new FormData();
formData.append('file', file);
const response = await api.post('/upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
// Stores file metadata in state
setUploadedFile(response.data);
```

**Step 3: Quiz Configuration**
- User selects difficulty (easy/medium/hard)
- User sets number of questions (5-50)
- User enters quiz title

**Step 4: AI Generation (Streaming)**
- Sends POST request to `/upload/generate-quiz/:fileId`
- Receives Server-Sent Events (SSE) stream
- Displays chunks in real-time
- Parses complete response on stream end

#### **Quiz.tsx** - Quiz Taking Interface

**Complex State Management:**
```typescript
// Quiz data
const [quiz, setQuiz] = useState<Quiz | null>(null);
const [attemptId, setAttemptId] = useState<string | null>(null);

// Progress tracking
const [currentQuestion, setCurrentQuestion] = useState(0);
const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
const [answers, setAnswers] = useState<Answer[]>([]);

// Timer & scoring
const [timeRemaining, setTimeRemaining] = useState(600);
const [score, setScore] = useState(0);
const [started, setStarted] = useState(false);
const [completed, setCompleted] = useState(false);
const [questionStartTime, setQuestionStartTime] = useState(Date.now());
```

**Three-Part Component Flow:**

**Part 1: Pre-Quiz View**
- Displays quiz metadata
- Shows quiz info (title, description, difficulty, time limit)
- "Start Quiz" button → Calls `handleStart()`

**Part 2: Quiz Taking View**
- One question at a time
- Radio button options (A, B, C, D)
- Timer countdown (decrements every second)
- Progress bar (questions completed / total)
- "Next Question" / "Finish Quiz" button

**Part 3: Results View**
- Score display (percentage and raw score)
- List of all questions with:
  - User's answer
  - Correct answer indicator
  - Explanation for each question

---

### 1.4 State Management Patterns

#### **Local State (useState)**

Used for:
- Component-specific UI state (loading, errors)
- Form inputs (controlled components)
- Current selection/active items
- Modal/dropdown open states

**Example:**
```typescript
const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
// Tracks user's selected answer option (0-3)
```

#### **Global State (Context API)**

Used for:
- Authentication state (user, token)
- User preferences (theme, language) - future
- App-wide notifications - via toast library

**Implementation:**
```typescript
// AuthContext provides:
const { user, login, logout, loading } = useAuth();

// Used throughout app:
if (!user) return <Navigate to="/login" />;
if (user.role === 'admin') return <AdminMenu />;
```

#### **Server State (React Query Pattern - Not Used)**

Currently using:
- `useState` + `useEffect` for data fetching
- Manual loading/error state management
- No caching, refetching, or optimistic updates

**Future Improvement:** Could use React Query or SWR for better server state management.

---

### 1.5 Custom Hooks

#### **useAuth Hook**

```typescript
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
```

**Usage:**
```typescript
const { user, login, logout, loading } = useAuth();
```

**Benefits:**
- Type-safe access to auth context
- Throws clear error if used outside provider
- Simplifies auth access throughout app

**Note:** The app doesn't extensively use custom hooks yet. This is a common pattern that could be extended (e.g., `useQuiz`, `useTimer`, `useStream`).

---

### 1.6 Page Flows

#### **Authentication Flow**

```
1. User lands on protected route
   ↓
2. ProtectedRoute checks AuthContext
   ↓
3. If not authenticated → Redirect to /login
   ↓
4. User enters credentials → Calls authService.login()
   ↓
5. Backend validates → Returns JWT token + user data
   ↓
6. Token stored in localStorage
   ↓
7. AuthContext updated with user data
   ↓
8. Redirect to originally requested route
```

#### **Quiz Creation Flow**

```
1. User navigates to /upload
   ↓
2. User selects file (PDF/text)
   ↓
3. File uploaded via FormData
   ↓
4. Backend extracts text → Returns file metadata
   ↓
5. User configures quiz settings:
   - Title
   - Difficulty (easy/medium/hard)
   - Number of questions
   ↓
6. User clicks "Generate Quiz"
   ↓
7. POST request to /upload/generate-quiz/:fileId
   ↓
8. Backend streams AI response
   ↓
9. Frontend displays streaming text
   ↓
10. Stream completes → Quiz saved to DB
   ↓
11. Redirect to /quiz/:id
```

#### **Quiz Taking Flow**

```
1. User views quiz list (Home page)
   ↓
2. Clicks on a quiz
   ↓
3. Navigates to /quiz/:id
   ↓
4. Sees quiz preview (Pre-Quiz View)
   ↓
5. Clicks "Start Quiz"
   ↓
6. POST /quiz/:id/start → Creates Attempt record
   ↓
7. Timer starts (Quiz Taking View)
   ↓
8. For each question:
   - User selects answer
   - Clicks "Next Question"
   - POST /quiz/:id/answer → Validates answer
   - Score updated in real-time
   ↓
9. Final question → Click "Finish Quiz"
   ↓
10. POST /quiz/:id/complete → Finalizes attempt
   ↓
11. Results View displayed with:
    - Score percentage
    - Correct/incorrect indicators
    - Explanations
```

---

### 1.7 How Routing Works

#### **React Router Setup**

```typescript
<Router>
  <AuthProvider>
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      
      {/* Protected Routes */}
      <Route path="/" element={
        <ProtectedRoute>
          <Layout><Home /></Layout>
        </ProtectedRoute>
      } />
      
      {/* Admin Routes */}
      <Route path="/admin" element={
        <ProtectedRoute requireAdmin>
          <Layout><Admin /></Layout>
        </ProtectedRoute>
      } />
    </Routes>
  </AuthProvider>
</Router>
```

#### **Route Protection Strategy**

**Layer 1: Component-Level Guard**
```typescript
// ProtectedRoute.tsx
if (!user) return <Navigate to="/login" replace />;
if (requireAdmin && user.role !== 'admin') return <Navigate to="/" />;
```

**Layer 2: API-Level Guard**
- All API requests include JWT token in `Authorization` header
- Backend middleware validates token on each request
- 401 responses trigger automatic logout

**Layer 3: Initial Load Check**
```typescript
// AuthContext initializes on app load
useEffect(() => {
  const token = localStorage.getItem('token');
  if (token) {
    // Validates token by calling /auth/me
    // If invalid, clears token
  }
}, []);
```

#### **Navigation Guards**

- **Prevent authenticated users from accessing auth pages:**
```typescript
<Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
```

- **Protect admin routes:**
```typescript
<ProtectedRoute requireAdmin>
  {/* Only admins can access */}
</ProtectedRoute>
```

---

### 1.8 How Quiz UI is Built

#### **Component Hierarchy**

```
Quiz.tsx
├── Pre-Quiz View (if !started)
│   ├── Title & Description
│   ├── Metadata Cards (questions, time, difficulty)
│   └── Start Button
│
├── Quiz Taking View (if started && !completed)
│   ├── Timer Display (top)
│   ├── Progress Bar
│   ├── Question Card
│   │   ├── Question Text
│   │   └── Answer Options (radio buttons)
│   └── Submit/Next Button
│
└── Results View (if completed)
    ├── Score Display
    ├── Percentage
    └── Question Results List
        └── Answer Result Card (per question)
```

#### **Question Rendering Logic**

```typescript
// Maps through question options
{question.options.map((option, index) => (
  <button
    key={index}
    onClick={() => setSelectedAnswer(index)}
    className={selectedAnswer === index 
      ? 'border-primary-600 bg-primary-50' 
      : 'border-gray-200'
    }
  >
    <span>{String.fromCharCode(65 + index)}.</span>
    {option}
  </button>
))}
```

**Features:**
- Visual feedback on selection (border color change)
- Alphabetical labeling (A, B, C, D)
- Keyboard accessible (button elements)
- Clear visual hierarchy

#### **Progress Tracking**

```typescript
const progress = ((currentQuestion + 1) / quiz.questions.length) * 100;

<div className="w-full bg-gray-200 rounded-full h-2">
  <div
    className="bg-primary-600 h-2 rounded-full transition-all duration-300"
    style={{ width: `${progress}%` }}
  />
</div>
```

- Smooth animated progress bar
- Updates with each question
- Visual indicator of quiz completion

---

### 1.9 Real-Time Scoring and Timer Logic

#### **Timer Implementation**

**Setup:**
```typescript
const [timeRemaining, setTimeRemaining] = useState(600); // 10 minutes default

useEffect(() => {
  if (started && !completed && timeRemaining > 0) {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleComplete(); // Auto-submit when time runs out
          return 0;
        }
        return prev - 1;
      });
    }, 1000); // Updates every second

    return () => clearInterval(timer); // Cleanup on unmount
  }
}, [started, completed, timeRemaining]);
```

**Time Display:**
```typescript
const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};
```

**Features:**
- Countdown from quiz time limit
- Auto-completion when time reaches 0
- Cleanup prevents memory leaks
- Updates every second for accuracy

#### **Real-Time Scoring**

**On Answer Submit:**
```typescript
const handleSubmitAnswer = async () => {
  // Calculate time spent on question
  const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);
  
  // Submit to backend
  const response = await api.post(`/quiz/${id}/answer`, {
    attemptId,
    questionIndex: currentQuestion,
    selectedAnswer,
    timeSpent,
  });
  
  // Update score immediately (from backend response)
  setScore(response.data.score);
  
  // Store answer locally
  const newAnswer: Answer = {
    questionIndex: currentQuestion,
    selectedAnswer,
    isCorrect: response.data.isCorrect,
    timeSpent,
  };
  setAnswers([...answers, newAnswer]);
  
  // Move to next question
  setCurrentQuestion(currentQuestion + 1);
};
```

**Backend Response:**
```json
{
  "isCorrect": true,
  "correctAnswer": 2,
  "explanation": "...",
  "score": 5,  // Total correct so far
  "totalQuestions": 10
}
```

**Features:**
- Immediate feedback on answer submission
- Score updates before moving to next question
- Backend validates correctness (security)
- Stores answer history for results view

#### **Question Time Tracking**

```typescript
// Start timer when question loads
setQuestionStartTime(Date.now());

// Calculate on submit
const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);

// Tracks per-question time for analytics
```

---

### 1.10 How Streaming AI Responses are Displayed

#### **Server-Sent Events (SSE) Implementation**

**Frontend Stream Handling:**

```typescript
const handleGenerateQuiz = async () => {
  setGenerating(true);
  setStreamContent(''); // Clear previous content
  
  // POST request initiates stream
  const response = await fetch(
    `${API_URL}/upload/generate-quiz/${uploadedFile.id}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        difficulty,
        numQuestions,
        title,
      }),
    }
  );
  
  // Get ReadableStream from response
  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  let fullContent = '';
  
  // Read stream chunk by chunk
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    
    // Decode binary chunk to text
    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split('\n');
    
    // Process each line (SSE format)
    for (const line of lines) {
      if (line.trim() && line.startsWith('data: ')) {
        const jsonStr = line.slice(6).trim(); // Remove 'data: ' prefix
        const data = JSON.parse(jsonStr);
        
        // Handle different message types
        if (data.type === 'start') {
          console.log('Quiz generation started');
        } else if (data.type === 'chunk') {
          fullContent += data.content;
          setStreamContent(fullContent); // Update UI with accumulated content
        } else if (data.type === 'complete') {
          toast.success('Quiz generated successfully!');
          navigate(`/quiz/${data.quiz.id}`);
        } else if (data.type === 'error') {
          toast.error(data.message);
          setGenerating(false);
        }
      }
    }
  }
};
```

#### **Stream Message Types**

**Backend sends:**
```typescript
// 1. Start message
res.write(`data: ${JSON.stringify({ type: 'start', message: '...' })}\n\n`);

// 2. Content chunks (as they arrive from OpenAI)
res.write(`data: ${JSON.stringify({ type: 'chunk', content: chunk })}\n\n`);

// 3. Complete message (with final quiz data)
res.write(`data: ${JSON.stringify({ 
  type: 'complete', 
  quiz: { id, title, questions, ... }
})}\n\n`);

// 4. Error message (if something fails)
res.write(`data: ${JSON.stringify({ type: 'error', message: '...' })}\n\n`);
```

#### **UI Display Strategy**

```typescript
// Streaming Output Display
{generating && streamContent && (
  <div className="border-t pt-6">
    <h3 className="text-sm font-medium text-gray-700 mb-2">Generating...</h3>
    <div className="bg-gray-50 rounded-md p-4 max-h-64 overflow-y-auto">
      <pre className="text-xs text-gray-600 whitespace-pre-wrap">
        {streamContent}
      </pre>
    </div>
  </div>
)}
```

**Features:**
- Real-time content accumulation
- Scrollable container for long content
- Monospace font for JSON display
- Loading indicator while streaming
- Auto-redirect on completion

#### **Error Handling**

```typescript
try {
  // Stream processing
} catch (error: any) {
  console.error('Error during quiz generation:', error);
  toast.error(error.message || 'Failed to generate quiz');
  setGenerating(false);
}
```

- Catches stream errors
- Shows user-friendly error messages
- Resets UI state on error
- Logs detailed errors for debugging

---

## 1.2 UI/UX Engineering

### 1.2.1 Tailwind Design Patterns

#### **Utility-First Approach**

The app uses Tailwind's utility classes extensively:

```typescript
// Example: Button with hover states
<button className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 disabled:opacity-50">
  Submit
</button>
```

**Benefits:**
- Consistent spacing (px-4, py-2)
- Standardized colors (primary-600)
- Responsive utilities (md:, lg:)
- State variants (hover:, disabled:)

#### **Custom Color Palette**

```javascript
// tailwind.config.js
theme: {
  extend: {
    colors: {
      primary: {
        50: '#f0f9ff',
        100: '#e0f2fe',
        // ... scales to 900
        600: '#0284c7',  // Main brand color
        700: '#0369a1',
      },
    },
  },
}
```

**Usage:**
- Primary actions: `bg-primary-600`
- Hover states: `hover:bg-primary-700`
- Text colors: `text-primary-600`
- Borders: `border-primary-600`

#### **Component-Scoped Styles**

- No global CSS classes (except base styles)
- Inline Tailwind classes
- Consistent spacing scale (2, 4, 6, 8, etc.)
- Standard border radius (rounded-md, rounded-lg)

### 1.2.2 Reusable Components

#### **Layout Component**

**Provides:**
- Consistent navigation bar
- User menu with logout
- Responsive mobile menu (structure ready)
- Page content wrapper

**Reusable Pattern:**
```typescript
<Layout>
  {/* Any page content */}
</Layout>
```

#### **ProtectedRoute Component**

**Reusable for:**
- Any route requiring authentication
- Admin-only routes (via `requireAdmin` prop)
- Loading states during auth check

**Usage:**
```typescript
<ProtectedRoute>
  <AdminPage />
</ProtectedRoute>

<ProtectedRoute requireAdmin>
  <AdminOnlyContent />
</ProtectedRoute>
```

#### **Common UI Patterns**

**Card Pattern:**
```typescript
<div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
  {/* Card content */}
</div>
```

**Button Pattern:**
```typescript
<button className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50">
  Action
</button>
```

**Input Pattern:**
```typescript
<input
  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
/>
```

### 1.2.3 Loading States

#### **Spinner Component**

```typescript
<div className="flex justify-center items-center h-64">
  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
</div>
```

**Used in:**
- Initial page loads
- Data fetching
- Authentication checks

#### **Skeleton Loading (Future Enhancement)**

Not currently implemented, but could be added for better perceived performance.

#### **Button Loading States**

```typescript
<button disabled={loading}>
  {loading ? 'Uploading...' : 'Upload File'}
</button>
```

- Disables button during action
- Shows loading text
- Prevents duplicate submissions

### 1.2.4 Error States

#### **Toast Notifications**

Using `react-hot-toast` library:

```typescript
import toast from 'react-hot-toast';

// Success
toast.success('Quiz generated successfully!');

// Error
toast.error('Failed to generate quiz');

// Info
toast('Processing...');
```

**Benefits:**
- Non-intrusive
- Auto-dismisses
- Stack multiple notifications
- Accessible

#### **Inline Error Display**

```typescript
{error && (
  <div className="bg-red-50 border border-red-200 rounded-md p-4">
    <p className="text-sm text-red-800">{error}</p>
  </div>
)}
```

**Used for:**
- Form validation errors
- API error messages
- User feedback

#### **404/Error Handling**

- Backend errors → Toast notification
- Network errors → Toast notification
- Invalid routes → Navigate to home
- Unauthorized → Redirect to login

### 1.2.5 Responsive Design Decisions

#### **Breakpoint Strategy**

Using Tailwind defaults:
- `sm:` - 640px (mobile landscape)
- `md:` - 768px (tablet)
- `lg:` - 1024px (desktop)
- `xl:` - 1280px (large desktop)

#### **Responsive Grid**

```typescript
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {/* Quiz cards */}
</div>
```

- 1 column on mobile
- 2 columns on tablet
- 3 columns on desktop

#### **Responsive Navigation**

- Hamburger menu on mobile (structure ready)
- Full menu on desktop
- Collapsible sidebar for admin (future)

#### **Mobile-First Approach**

- Base styles target mobile
- Progressive enhancement for larger screens
- Touch-friendly button sizes (min 44px)
- Adequate spacing for touch targets

### 1.2.6 Accessibility

#### **Semantic HTML**

```typescript
// Proper heading hierarchy
<h1>Page Title</h1>
<h2>Section Title</h2>

// Button elements (not divs)
<button onClick={handleClick}>Action</button>

// Form labels
<label htmlFor="email">Email</label>
<input id="email" type="email" />
```

#### **Keyboard Navigation**

- All interactive elements are keyboard accessible
- Focus states visible (focus:ring-2)
- Tab order logical
- Escape closes modals (if implemented)

#### **ARIA Attributes (Future Enhancement)**

Could be improved with:
- `aria-label` for icon-only buttons
- `aria-live` for dynamic content updates
- `role` attributes for custom components
- `aria-describedby` for form errors

#### **Color Contrast**

- Text meets WCAG AA standards
- Primary buttons have sufficient contrast
- Error states use color + text (not just color)

#### **Screen Reader Support**

- Alt text for images (when added)
- Form labels properly associated
- Loading states communicated
- Error messages accessible

---

## 1.3 Communication With Backend

### 1.3.1 Axios Setup

#### **Base Configuration**

```typescript
// utils/api.ts
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});
```

**Features:**
- Centralized base URL
- Environment variable support
- Default JSON content type
- Shared configuration

#### **Request Interceptor**

```typescript
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

**Purpose:**
- Automatically adds JWT token to all requests
- Reads from localStorage
- Uses Bearer token format
- Applies to every API call

#### **Response Interceptor**

```typescript
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

**Purpose:**
- Handles authentication errors globally
- Auto-logout on 401 responses
- Clears stored credentials
- Redirects to login page

**Benefits:**
- No need to check 401 in every component
- Consistent error handling
- Automatic session management

### 1.3.2 Fetching Quiz Questions

#### **GET Request Pattern**

```typescript
// Home.tsx - Fetch all quizzes
const fetchQuizzes = async () => {
  try {
    const response = await api.get('/quiz');
    setQuizzes(response.data);
  } catch (error: any) {
    toast.error('Failed to load quizzes');
  } finally {
    setLoading(false);
  }
};
```

**Flow:**
1. `api.get('/quiz')` → Axios sends GET request
2. Request includes Authorization header (via interceptor)
3. Backend validates token → Returns quiz list
4. Response data → Updates component state
5. Error handling → Shows toast notification

#### **GET Single Quiz**

```typescript
// Quiz.tsx - Fetch specific quiz
const fetchQuiz = async () => {
  try {
    const response = await api.get(`/quiz/${id}`);
    setQuiz(response.data);
    setTimeRemaining(response.data.timeLimit);
  } catch (error: any) {
    toast.error('Failed to load quiz');
    navigate('/'); // Redirect on error
  }
};
```

**Note:** Backend excludes correct answers in response for security.

#### **Response Structure**

```typescript
// Quiz list response
[
  {
    _id: "quiz-id",
    title: "Quiz Title",
    questions: [
      {
        question: "What is...?",
        options: ["A", "B", "C", "D"],
        // correctAnswer excluded for security
      }
    ],
    difficulty: "medium",
    timeLimit: 600,
    createdBy: { name: "User", email: "user@example.com" }
  }
]
```

### 1.3.3 Handling File Uploads

#### **FormData Creation**

```typescript
const handleUpload = async () => {
  if (!file) {
    toast.error('Please select a file');
    return;
  }

  setUploading(true);
  
  // Create FormData object
  const formData = new FormData();
  formData.append('file', file); // File from input[type="file"]
  
  try {
    // POST with multipart/form-data
    const response = await api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data', // Important!
      },
    });
    
    // Store file metadata
    setUploadedFile(response.data);
    toast.success('File uploaded successfully!');
  } catch (error: any) {
    toast.error(error.response?.data?.error || 'Upload failed');
  } finally {
    setUploading(false);
  }
};
```

#### **File Input Handling**

```typescript
const [file, setFile] = useState<File | null>(null);
const fileInputRef = useRef<HTMLInputElement>(null);

// Trigger file input
const handleFileSelect = () => {
  fileInputRef.current?.click();
};

// Handle file selection
const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  if (e.target.files && e.target.files[0]) {
    setFile(e.target.files[0]);
  }
};

// JSX
<input
  ref={fileInputRef}
  type="file"
  accept=".pdf,.txt,.md"
  onChange={handleFileChange}
  className="hidden"
/>
```

#### **Backend Processing**

1. Multer middleware receives file
2. Saves to `uploads/` directory
3. Extracts text (PDF or text file)
4. Stores file metadata in MongoDB
5. Returns file ID and metadata

**Response:**
```json
{
  "id": "file-id",
  "filename": "document.pdf",
  "size": 1024000,
  "extractedTextLength": 5000
}
```

### 1.3.4 Handling Streaming Responses Using ReadableStream

#### **Fetch API for Streaming**

**Why Fetch instead of Axios?**
- Axios doesn't natively support streaming
- Fetch API provides `ReadableStream` interface
- Better control over stream processing
- Native browser API

#### **Complete Streaming Implementation**

```typescript
const handleGenerateQuiz = async () => {
  setGenerating(true);
  setStreamContent('');
  
  const token = localStorage.getItem('token');
  
  // Use fetch() for streaming support
  const response = await fetch(
    `${API_URL}/upload/generate-quiz/${uploadedFile.id}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`, // Manual token addition
      },
      body: JSON.stringify({
        difficulty,
        numQuestions,
        title,
      }),
    }
  );
  
  if (!response.ok) {
    throw new Error('Failed to start quiz generation');
  }
  
  // Get ReadableStream from response body
  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  let fullContent = '';
  
  if (!reader) {
    throw new Error('No response body');
  }
  
  // Stream processing loop
  while (true) {
    // Read chunk (binary data)
    const { done, value } = await reader.read();
    if (done) break; // Stream ended
    
    // Decode binary to text
    const chunk = decoder.decode(value, { stream: true });
    
    // Split by newlines (SSE format)
    const lines = chunk.split('\n');
    
    // Process each line
    for (const line of lines) {
      if (line.trim() && line.startsWith('data: ')) {
        try {
          // Parse SSE message
          const jsonStr = line.slice(6).trim(); // Remove 'data: ' prefix
          if (!jsonStr) continue;
          
          const data = JSON.parse(jsonStr);
          
          // Handle message types
          if (data.type === 'start') {
            console.log('Quiz generation started');
          } else if (data.type === 'chunk') {
            // Accumulate content
            fullContent += data.content;
            setStreamContent(fullContent); // Update UI
          } else if (data.type === 'complete') {
            // Stream complete - redirect to quiz
            toast.success('Quiz generated successfully!');
            navigate(`/quiz/${data.quiz.id}`);
            setGenerating(false);
            return;
          } else if (data.type === 'error') {
            // Error occurred
            toast.error(data.message || 'Generation failed');
            setGenerating(false);
            return;
          }
        } catch (error) {
          console.error('Error parsing SSE data:', error);
          // Continue processing other lines
        }
      }
    }
  }
  
  // Stream ended without complete/error message
  toast.error('Stream ended unexpectedly');
  setGenerating(false);
};
```

#### **Server-Sent Events (SSE) Format**

Backend sends messages in SSE format:
```
data: {"type":"start","message":"Starting..."}\n\n
data: {"type":"chunk","content":"partial"}\n\n
data: {"type":"chunk","content":" content"}\n\n
data: {"type":"complete","quiz":{...}}\n\n
```

**Format Rules:**
- Each message starts with `data: `
- Followed by JSON string
- Ends with `\n\n` (double newline)
- Multiple messages can be in one chunk

#### **Stream Processing Challenges**

**1. Chunk Boundaries**
- A chunk might contain partial JSON
- Need to accumulate content
- Process complete lines only

**2. Binary to Text Conversion**
```typescript
const decoder = new TextDecoder();
const chunk = decoder.decode(value, { stream: true });
// stream: true handles multi-byte characters across chunks
```

**3. Error Recovery**
- Try-catch around JSON parsing
- Continue processing other lines
- Log errors for debugging

### 1.3.5 Authentication Token Storage

#### **localStorage Strategy**

```typescript
// utils/auth.ts
export const authService = {
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    const { token, user } = response.data;
    
    // Store in localStorage
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    
    return { token, user };
  },
  
  getToken: (): string | null => {
    return localStorage.getItem('token');
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};
```

#### **Token Retrieval**

**Automatic in Axios interceptor:**
```typescript
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

**Manual for fetch() requests:**
```typescript
const token = localStorage.getItem('token');
headers: {
  'Authorization': `Bearer ${token}`,
}
```

#### **Token Validation on App Load**

```typescript
// AuthContext.tsx
useEffect(() => {
  const initAuth = async () => {
    const token = authService.getToken();
    if (token) {
      try {
        // Validate token with backend
        const response = await api.get('/auth/me');
        setUser(response.data);
      } catch (error) {
        // Token invalid - clear it
        authService.logout();
      }
    }
    setLoading(false);
  };
  initAuth();
}, []);
```

**Purpose:**
- Validates stored token on app startup
- Refreshes user data if token valid
- Clears invalid/expired tokens
- Prevents unauthorized access

#### **Security Considerations**

**localStorage vs sessionStorage:**
- Using `localStorage` (persists across tabs/sessions)
- Could use `sessionStorage` for session-only persistence

**Token Expiration:**
- Backend sets JWT expiration (7 days)
- Frontend doesn't check expiration
- Backend validates on each request
- 401 response triggers logout

**Future Improvements:**
- Token refresh mechanism
- HttpOnly cookies (more secure)
- Secure storage for sensitive data

### 1.3.6 Protecting Routes

#### **Component-Level Protection**

```typescript
// components/ProtectedRoute.tsx
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requireAdmin = false 
}) => {
  const { user, loading } = useAuth();

  // Show loading spinner during auth check
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  // Redirect if not authenticated
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Check admin requirement
  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  // Render protected content
  return <>{children}</>;
};
```

#### **Route Configuration**

```typescript
// App.tsx
<Route
  path="/admin"
  element={
    <ProtectedRoute requireAdmin>
      <Layout>
        <Admin />
      </Layout>
    </ProtectedRoute>
  }
/>
```

**Protection Levels:**

1. **Public Routes** (no protection):
   - `/login`
   - `/signup`

2. **Authenticated Routes** (requires login):
   - `/` (Home)
   - `/upload`
   - `/quiz/:id`

3. **Admin Routes** (requires admin role):
   - `/admin`

#### **API-Level Protection**

All protected API endpoints:
1. Check for `Authorization` header
2. Validate JWT token
3. Load user from database
4. Check permissions (if needed)
5. Return 401 if unauthorized

**Backend Middleware:**
```typescript
// middleware/auth.ts
export const authenticate = async (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  const decoded = jwt.verify(token, JWT_SECRET);
  const user = await User.findById(decoded.id);
  
  if (!user) {
    return res.status(401).json({ error: 'User not found' });
  }
  
  req.user = user;
  next();
};
```

#### **Automatic Redirect on 401**

```typescript
// utils/api.ts - Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

**Flow:**
1. API request with expired/invalid token
2. Backend returns 401
3. Interceptor catches error
4. Clears stored credentials
5. Redirects to login
6. User must re-authenticate

---

## Summary

### Architecture Strengths

1. **Clear Separation of Concerns**
   - Components handle UI
   - Context manages global state
   - Utils handle API communication
   - Types ensure type safety

2. **Reusable Patterns**
   - ProtectedRoute for route guards
   - Layout for consistent shell
   - API interceptors for common logic

3. **Type Safety**
   - TypeScript throughout
   - Shared type definitions
   - Interface contracts

4. **User Experience**
   - Real-time feedback (streaming, scoring)
   - Loading states
   - Error handling
   - Toast notifications

### Areas for Improvement

1. **State Management**
   - Consider React Query for server state
   - Add caching for quiz data
   - Optimistic updates for better UX

2. **Custom Hooks**
   - `useQuiz()` for quiz data fetching
   - `useTimer()` for countdown logic
   - `useStream()` for streaming data

3. **Accessibility**
   - Add more ARIA attributes
   - Keyboard navigation improvements
   - Screen reader testing

4. **Performance**
   - Code splitting for routes
   - Lazy loading of components
   - Image optimization
   - Memoization of expensive computations

5. **Testing**
   - Unit tests for utilities
   - Component tests
   - Integration tests for flows
   - E2E tests for critical paths

