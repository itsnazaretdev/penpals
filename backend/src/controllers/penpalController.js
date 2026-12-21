import { Penpal } from '../models/Penpal.js';
import { Letter } from '../models/Letter.js';
import { getStatus, withStatus, LETTER_STATUS } from '../services/letterStatusService.js';
import { geocode } from '../services/geocodingService.js';

// Controlador: lee la petición, llama al modelo y al servicio, y responde. Sin SQL.

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) ? id : null;
}

export async function getPenpals(req, res, next) {
  try {
    const [penpals, lastLetters] = await Promise.all([
      Penpal.findAllByUser(req.userId),
      Letter.findLastPerPenpal(req.userId)
    ]);
    res.json(withStatus(penpals, lastLetters));
  } catch (err) {
    next(err);
  }
}

export async function getPenpalById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: 'El id tiene que ser un número' });
    }

    const penpal = await Penpal.findById(id, req.userId);
    if (!penpal) {
      return res.status(404).json({ error: 'Penpal no encontrado' });
    }

    const letters = await Letter.findByPenpal(id, req.userId);
    res.json({ ...penpal, status: getStatus(letters[0]), letters });
  } catch (err) {
    next(err);
  }
}

export async function createPenpal(req, res, next) {
  try {
    const data = req.penpalData;  // viene limpio de validatePenpal
    let place = null;
    let warning;

    try {
      place = await geocode(data.city, data.country);
    } catch (err) {
      // Si Nominatim falla, guardamos igual: las coordenadas se pueden añadir luego
      console.error('Geolocalización fallida:', err.message);
      warning = 'No se pudo localizar la ciudad ahora mismo; el penpal se ha guardado sin ubicación en el mapa';
    }

    if (!place && !warning) {
      return res.status(422).json({
        error: `No encuentro "${[data.city, data.country].filter(Boolean).join(', ')}". Revisa cómo está escrito.`
      });
    }

    const penpal = await Penpal.create(req.userId, {
      ...data,
      country: place?.country ?? data.country,
      country_code: place?.countryCode ?? null,
      lat: place?.lat ?? null,
      lng: place?.lng ?? null
    });

    res.status(201).json({
      ...penpal,
      status: LETTER_STATUS.NO_LETTERS,
      last_letter: null,
      ...(warning && { warning })
    });
  } catch (err) {
    next(err);
  }
}