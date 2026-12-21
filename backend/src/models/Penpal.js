import { query } from '../config/db.js';

// Modelo: solo SQL. Nada de req, res ni lógica de la app.
// Los $1, $2... son parámetros: pg los escapa, así evitamos inyección SQL.

const COLUMNS = `
  id, name, city, country, country_code,
  lat::float AS lat, lng::float AS lng,
  met_on, interests, notes, started_at
`;

export const Penpal = {
  async findAllByUser(userId) {
    const { rows } = await query(
      `SELECT ${COLUMNS}
         FROM penpals
        WHERE user_id = $1
        ORDER BY name`,
      [userId]
    );
    return rows;
  },

  async findById(id, userId) {
    const { rows } = await query(
      `SELECT ${COLUMNS}
         FROM penpals
        WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );
    return rows[0] ?? null;
  },

  async create(userId, penpal) {
    const { rows } = await query(
      `INSERT INTO penpals
         (user_id, name, city, country, country_code, lat, lng, met_on, interests, notes, started_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING ${COLUMNS}`,
      [
        userId,
        penpal.name,
        penpal.city,
        penpal.country,
        penpal.country_code,
        penpal.lat,
        penpal.lng,
        penpal.met_on,
        penpal.interests,
        penpal.notes,
        penpal.started_at
      ]
    );
    return rows[0];
  }
};