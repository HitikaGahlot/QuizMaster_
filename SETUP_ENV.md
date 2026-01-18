# How to Get Environment Variables

## 1. JWT_SECRET

The `JWT_SECRET` is a random string used to sign and verify JWT tokens. You can generate it in several ways:

### Option A: Using Node.js (Recommended)
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Option B: Using OpenSSL (if installed)
```bash
openssl rand -base64 32
```

### Option C: Using PowerShell (Windows)
```powershell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | % {[char]$_})
```

### Option D: Online Generator
Visit: https://randomkeygen.com/ and use a "CodeIgniter Encryption Keys" or any random 32+ character string.

### Option E: Simple Random String
Just use any long random string, for example:
```
my-super-secret-jwt-key-change-this-in-production-12345
```

**Important**: Use a long, random, and secure string. Never commit this to version control!

---

## 2. OPENAI_API_KEY

The `OPENAI_API_KEY` is your API key from OpenAI to use GPT-4 for quiz generation.

### Steps to Get OpenAI API Key:

1. **Create an OpenAI Account** (if you don't have one):
   - Go to https://platform.openai.com/
   - Click "Sign up" and create an account
   - Verify your email

2. **Add Payment Method**:
   - OpenAI requires a payment method (they charge per API call)
   - Go to: https://platform.openai.com/account/billing
   - Add a credit card or payment method
   - They usually give you $5-10 free credit to start

3. **Create an API Key**:
   - Go to: https://platform.openai.com/api-keys
   - Click "Create new secret key"
   - Give it a name (e.g., "Quiz Platform")
   - Copy the key immediately (you won't see it again!)
   - The key will look like: `sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

4. **Add to .env file**:
   ```env
   OPENAI_API_KEY=sk-proj-your-actual-key-here
   ```

### Important Notes:
- ⚠️ **Never share your API key publicly**
- ⚠️ **Never commit it to Git** (it's in .gitignore)
- 💰 **You'll be charged per API call** (very affordable, ~$0.01-0.10 per quiz)
- 🔒 **Keep it secure** - treat it like a password

### Alternative: Use a Test Key (Development Only)
For testing without OpenAI, you can temporarily use:
```env
OPENAI_API_KEY=test-key-for-development
```
But quiz generation won't work until you add a real key.

---

## Complete .env File Example

Once you have both values, your `backend/.env` should look like:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ai-quiz-platform
JWT_SECRET=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads
FRONTEND_URL=http://localhost:3000
```

---

## Quick Setup Commands

### Generate JWT_SECRET (Windows PowerShell):
```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Or if Node.js crypto doesn't work:
```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```

### Check if .env exists:
```powershell
Test-Path backend\.env
```

### Create .env from example:
```powershell
Copy-Item backend\.env.example backend\.env
```

Then edit `backend\.env` and add your actual values.

---

## Troubleshooting

### "Invalid API Key" Error:
- Make sure your OpenAI API key starts with `sk-`
- Check you copied the entire key (they're long!)
- Verify you have credits in your OpenAI account

### "JWT Secret Missing" Error:
- Make sure JWT_SECRET is set in .env
- Restart the backend server after adding it
- Check for typos in the .env file

### MongoDB Connection:
- For local: `mongodb://localhost:27017/ai-quiz-platform`
- For Atlas: `mongodb+srv://username:password@cluster.mongodb.net/ai-quiz-platform`

