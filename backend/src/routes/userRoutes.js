import { Router } from 'express';
import { getMe } from '../controllers/userController.js';

const router = Router();

router.get('/', getMe);  // GET /api/me

export default router;