import { Letter } from '../models/Letter.js';
import { Penpal } from '../models/Penpal.js';

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) ? id : null;
}

// POST /api/penpals/:id/letters
export async function createLetter(req, res, next) {
  try {
    const penpalId = parseId(req.params.id);
    if (penpalId === null) {
      return res.status(400).json({ error: 'El id tiene que ser un número' });
    }

    // Antes de guardar, comprobamos que el penpal existe y es tuyo
    const penpal = await Penpal.findById(penpalId, req.userId);
    if (!penpal) {
      return res.status(404).json({ error: 'Penpal no encontrado' });
    }

    const id = await Letter.create(penpalId, req.letterData);
    const letter = await Letter.findById(id, req.userId);  // así vuelve con transit_days
    res.status(201).json(letter);
  } catch (err) {
    next(err);
  }
}

// PATCH /api/letters/:id
export async function updateLetter(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: 'El id tiene que ser un número' });
    }

    const letter = await Letter.findById(id, req.userId);
    if (!letter) {
      return res.status(404).json({ error: 'Carta no encontrada' });
    }

    const changes = req.letterChanges;

    // Esta comprobación necesita la carta guardada, por eso va aquí y no en el middleware
    if (changes.received_at && letter.sent_at && changes.received_at < letter.sent_at) {
      return res.status(400).json({
        errors: [`Una carta no puede llegar antes de enviarse (se envió el ${letter.sent_at})`]
      });
    }

    await Letter.update(id, changes);
    res.json(await Letter.findById(id, req.userId));
  } catch (err) {
    next(err);
  }
}