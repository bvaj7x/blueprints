import { Router } from 'express';
import { body } from 'express-validator';
import { generatePrompt } from '../controllers/generateController';

export const generateRouter = Router();

const validateQuery = [
  body('query')
    .isString()
    .withMessage('Query must be a string')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Query must be between 1 and 1000 characters'),
];

generateRouter.post('/', validateQuery, generatePrompt);