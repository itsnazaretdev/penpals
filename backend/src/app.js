import express from 'express';
import cors from 'cors';
import { pool } from './config/db.js';
import { currentUser } from './middlewares/currentUser.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';
import penpalRoutes from './routes/penpalRoutes.js';
import letterRoutes from './routes/letterRoutes.js';
import userRoutes from './routes/userRoutes.js';

// app.js monta la aplicación; server.js solo la arranca.
// Separarlos facilita hacer tests más adelante.
const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL }));  // deja que Astro llame a la API
app.use(express.json());
app.use(currentUser);

// Para comprobar que el servidor y la base de datos responden
app.get('/api/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'conectada' });
  } catch (err) {
    next(err);
  }
});

app.use('/api/penpals', penpalRoutes);
app.use('/api/letters', letterRoutes);
app.use('/api/me', userRoutes);

// Siempre al final: primero el 404 y luego los errores
app.use(notFound);
app.use(errorHandler);

export default app;