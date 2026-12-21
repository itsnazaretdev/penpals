import { Router } from 'express';
import { updateLetter } from '../controllers/letterController.js';
import { validateLetterUpdate } from '../middlewares/validateLetter.js';

const router = Router();

router.patch('/:id', validateLetterUpdate, updateLetter);  // PATCH /api/letters/7

export default router;