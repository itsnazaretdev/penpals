import { clean, today, isValidDate, checkMaxLength } from '../utils/validation.js';

const MAX_LENGTH = { summary: 2000, notes: 1000 };
const DIRECTIONS = ['sent', 'received'];

function checkDate(field, value, label, errors) {
  if (value === null) return;
  if (!isValidDate(value)) {
    errors.push(`La fecha de ${label} no es válida (usa el formato AAAA-MM-DD)`);
  } else if (value > today()) {
    errors.push(`La fecha de ${label} no puede ser futura`);
  }
}

// POST /api/penpals/:id/letters
export function validateLetter(req, res, next) {
  const body = req.body ?? {};
  const errors = [];

  const data = {
    direction: clean(body.direction),
    sent_at: clean(body.sent_at),
    received_at: clean(body.received_at),
    summary: clean(body.summary),
    notes: clean(body.notes)
  };

  if (!DIRECTIONS.includes(data.direction)) {
    errors.push('"direction" tiene que ser "sent" (la envías tú) o "received" (te llega a ti)');
  }

  // Si no pones fecha, se entiende que es hoy:
  // al enviar, la de envío; al recibir, la de llegada
  if (data.direction === 'sent' && !data.sent_at) data.sent_at = today();
  if (data.direction === 'received' && !data.received_at) data.received_at = today();

  checkDate('sent_at', data.sent_at, 'envío', errors);
  checkDate('received_at', data.received_at, 'llegada', errors);
  checkMaxLength(data, MAX_LENGTH, errors);

  if (data.sent_at && data.received_at && data.received_at < data.sent_at) {
    errors.push('Una carta no puede llegar antes de enviarse');
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  req.letterData = data;
  next();
}

// PATCH /api/letters/:id — solo se cambian los campos que vengan en el body
export function validateLetterUpdate(req, res, next) {
  const body = req.body ?? {};
  const errors = [];
  const changes = {};

  // received_at: una fecha para marcarla como llegada, o null para deshacerlo
  if ('received_at' in body) changes.received_at = clean(body.received_at);
  if ('summary' in body) changes.summary = clean(body.summary);
  if ('notes' in body) changes.notes = clean(body.notes);

  if (Object.keys(changes).length === 0) {
    errors.push('No hay nada que cambiar: envía received_at, summary o notes');
  }

  if ('received_at' in changes) checkDate('received_at', changes.received_at, 'llegada', errors);
  checkMaxLength(changes, MAX_LENGTH, errors);

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  req.letterChanges = changes;
  next();
}