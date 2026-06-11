import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { callAiService } from '../services/aiService';

export async function generatePrompt(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
      });
      return;
    }

    const { query } = req.body;

    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      res.status(400).json({
        success: false,
        error: 'Query is required and must be a non-empty string',
      });
      return;
    }

    // Call the AI service
    const result = await callAiService(query.trim());

    if (!result.success) {
      res.status(502).json({
        success: false,
        error: result.error || 'Failed to generate prompt',
      });
      return;
    }

    res.json({
      success: true,
      query: query.trim(),
      prompt: result.prompt,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}