# Quick Start Guide

Get the AI Quiz Platform up and running in minutes!

## Prerequisites Check

Before starting, ensure you have:

- ✅ Node.js v18+ installed (`node --version`)
- ✅ MongoDB running locally or MongoDB Atlas account
- ✅ OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

## Step-by-Step Setup

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Configure Backend Environment

Create `backend/.env` file:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ai-quiz-platform
JWT_SECRET=change-this-to-a-random-secret-key
OPENAI_API_KEY=sk-your-openai-api-key-here
MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads
FRONTEND_URL=http://localhost:3000
```

**Important:** 
- Replace `JWT_SECRET` with a random string (use `openssl rand -base64 32`)
- Replace `OPENAI_API_KEY` with your actual OpenAI API key
- If using MongoDB Atlas, replace `MONGODB_URI` with your connection string

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 4. Configure Frontend Environment

Create `frontend/.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

### 5. Start MongoDB

**Option A: Local MongoDB**
```bash
# On macOS/Linux
mongod

# On Windows
# Start MongoDB service from Services or run:
net start MongoDB
```

**Option B: MongoDB Atlas**
- No local setup needed, just use your connection string in `.env`

### 6. Start Backend Server

```bash
cd backend
npm run dev
```

You should see:
```
✅ Connected to MongoDB
🚀 Server running on port 5000
```

### 7. Start Frontend Development Server

Open a new terminal:

```bash
cd frontend
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
```

### 8. Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## First Steps

1. **Create an Account**
   - Click "Sign up" or navigate to `/signup`
   - Enter your name, email, and password
   - You'll be automatically logged in

2. **Create Your First Quiz**
   - Click "Create Quiz" in the navigation
   - Upload a PDF or text file (sample files provided below)
   - Configure quiz settings:
     - Title: "My First Quiz"
     - Difficulty: Medium
     - Number of Questions: 10
   - Click "Generate Quiz with AI"
   - Watch the quiz generate in real-time!

3. **Take a Quiz**
   - Browse available quizzes on the home page
   - Click on any quiz to start
   - Answer questions within the time limit
   - Review your results and explanations

## Creating an Admin User

To create an admin user, you can either:

**Option 1: Using MongoDB Shell**
```javascript
use ai-quiz-platform
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

**Option 2: Modify Backend Code**
Temporarily modify `backend/src/routes/auth.ts` signup route to set role to 'admin' for testing.

## Sample Test Files

Create these test files to try the platform:

**sample.txt:**
```
Machine Learning Basics

Machine learning is a subset of artificial intelligence that enables computers to learn and make decisions from data without being explicitly programmed. There are three main types of machine learning:

1. Supervised Learning: Uses labeled training data to learn a mapping from inputs to outputs. Examples include classification and regression.

2. Unsupervised Learning: Finds patterns in data without labeled examples. Common techniques include clustering and dimensionality reduction.

3. Reinforcement Learning: An agent learns to make decisions by interacting with an environment and receiving rewards or penalties.

Neural networks are computational models inspired by biological neural networks. They consist of layers of interconnected nodes (neurons) that process information. Deep learning uses neural networks with multiple hidden layers to learn complex patterns in data.
```

**sample.pdf:**
- Create a PDF with any educational content
- Or use any existing PDF document

## Troubleshooting

### Backend won't start
- ✅ Check MongoDB is running
- ✅ Verify `.env` file exists and has correct values
- ✅ Check port 5000 is not in use
- ✅ Run `npm install` again

### Frontend won't start
- ✅ Check port 3000 is not in use
- ✅ Verify `.env` file exists
- ✅ Run `npm install` again

### MongoDB connection error
- ✅ Verify MongoDB is running: `mongosh` or `mongo`
- ✅ Check `MONGODB_URI` in `.env` is correct
- ✅ For Atlas: Check IP whitelist and connection string

### OpenAI API errors
- ✅ Verify API key is correct in `.env`
- ✅ Check you have API credits
- ✅ Ensure API key has access to GPT-4 models

### File upload fails
- ✅ Check file size (max 10MB)
- ✅ Verify file type (PDF or text only)
- ✅ Ensure `backend/uploads` directory exists

### CORS errors
- ✅ Verify `FRONTEND_URL` in backend `.env` matches frontend URL
- ✅ Check browser console for specific CORS errors

## Next Steps

- 📖 Read the full [README.md](README.md) for detailed documentation
- 📚 Check [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for API reference
- 🎨 Customize the UI in `frontend/src`
- ⚙️ Configure production settings

## Production Deployment

For production deployment:

1. **Backend:**
   ```bash
   cd backend
   npm run build
   NODE_ENV=production npm start
   ```

2. **Frontend:**
   ```bash
   cd frontend
   npm run build
   # Serve dist/ folder with nginx or similar
   ```

3. **Environment:**
   - Use MongoDB Atlas or production MongoDB
   - Set secure `JWT_SECRET`
   - Configure proper CORS origins
   - Use environment variables for all secrets

## Need Help?

- Check the main [README.md](README.md)
- Review [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
- Check console logs for error messages
- Verify all environment variables are set correctly

Happy quizzing! 🎓

