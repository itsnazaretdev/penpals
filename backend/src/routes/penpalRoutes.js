import { Router } from 'express';
import { getPenpals, getPenpalById, createPenpal } from '../controllers/penpalController.js';
import { createLetter } from '../controllers/letterController.js';
import { validatePenpal } from '../middlewares/validatePenpal.js';
import { validateLetter } from '../middlewares/validateLetter.js';

// Rutas: solo dicen qué URL va a qué controlador (y qué middlewares pasa antes)
const router = Router();

router.get('/', getPenpals);                                  // GET  /api/penpals
router.get('/:id', getPenpalById);                            // GET  /api/penpals/3
router.post('/', validatePenpal, createPenpal);               // POST /api/penpals
router.post('/:id/letters', validateLetter, createLetter);    // POST /api/penpals/3/letters

export default router;