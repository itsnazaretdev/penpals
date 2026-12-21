import { query } from '../config/db.js';

export const User = {
  // Nunca devolvemos password_hash: no sale de la base de datos
  async findById(id) {
    const { rows } = await query(
      `SELECT id, name, city, country, country_code,
              lat::float AS lat, lng::float AS lng
         FROM users
        WHERE id = $1`,
      [id]
    );
    return rows[0] ?? null;
  }
};