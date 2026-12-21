import { clean, isValidDate, checkMaxLength } from '../utils/validation.js';

// Comprueba y limpia los datos de un penpal antes de que lleguen al controlador.
// Si algo falla, responde 400 con la lista de errores y no sigue.

const MAX_LENGTH = { name: 80, city: 80, country: 80, met_on: 80, interests: 300, notes: 1000 };

export function validatePenpal(req, res, next) {
  const body = req.body ?? {};
  const errors = [];

  const data = {
    name: clean(body.name),
    city: clean(body.city),
    country: clean(body.country),
    met_on: clean(body.met_on),
    interests: clean(body.interests),
    notes: clean(body.notes),
    started_at: clean(body.started_at)
  };

  if (!data.name) errors.push('El nombre es obligatorio');
  if (!data.country) errors.push('El país es obligatorio');
  checkMaxLength(data, MAX_LENGTH, errors);

  if (data.started_at && !isValidDate(data.started_at)) {
    errors.push('La fecha de inicio no es válida (usa el formato AAAA-MM-DD)');
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  req.penpalData = data;  // el controlador usa esto, ya limpio
  next();
}