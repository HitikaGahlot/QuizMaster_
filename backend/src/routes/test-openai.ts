import express, { Request, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { getOpenAIClient } from '../utils/quizGenerator';

const router = express.Router();

// Test OpenAI connection (admin only)
router.get('/test', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required' });
      return;
    }

    const apiKey = process.env.OPENAI_API_KEY?.trim();
    
    res.json({
      hasApiKey: !!apiKey,
      keyLength: apiKey?.length || 0,
      keyPrefix: apiKey?.substring(0, 10) || 'N/A',
      message: apiKey ? 'API key is set. Testing connection...' : 'API key is missing'
    });

    // Try a simple API call
    if (apiKey) {
      try {
        const client = new (await import('openai')).default({ apiKey });
        const response = await client.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: 'Say "test" and nothing else.' }],
          max_tokens: 10
        });
        
        res.json({
          ...res.json,
          testSuccess: true,
          response: response.choices[0]?.message?.content || 'No response'
        });
      } catch (error: any) {
        res.status(500).json({
          error: 'OpenAI API test failed',
          message: error.message,
          code: error.code,
          status: error.status
        });
      }
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

