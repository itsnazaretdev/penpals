import { query } from '../config/db.js';

// Orden cronológico de una carta: la fecha de envío (o de llegada si no hay envío)
const LETTER_DATE = 'COALESCE(l.sent_at, l.received_at)';

const COLUMNS = `
  l.id, l.penpal_id, l.direction, l.sent_at, l.received_at,
  l.received_at - l.sent_at AS transit_days,
  l.summary, l.notes
`;

// Campos que se pueden cambiar con update()
const UPDATABLE = ['received_at', 'summary', 'notes'];

export const Letter = {
  // Todas las cartas de un penpal, de la más reciente a la más antigua.
  // El JOIN con penpals comprueba que el penpal es del usuario.
  async findByPenpal(penpalId, userId) {
    const { rows } = await query(
      `SELECT ${COLUMNS}
         FROM letters l
         JOIN penpals p ON p.id = l.penpal_id
        WHERE l.penpal_id = $1 AND p.user_id = $2
        ORDER BY ${LETTER_DATE} DESC, l.id DESC`,
      [penpalId, userId]
    );
    return rows;
  },

  // La última carta de cada penpal del usuario (sirve para calcular el estado)
  async findLastPerPenpal(userId) {
    const { rows } = await query(
      `SELECT DISTINCT ON (l.penpal_id) ${COLUMNS}
         FROM letters l
         JOIN penpals p ON p.id = l.penpal_id
        WHERE p.user_id = $1
        ORDER BY l.penpal_id, ${LETTER_DATE} DESC, l.id DESC`,
      [userId]
    );
    return rows;
  },

  async findById(id, userId) {
    const { rows } = await query(
      `SELECT ${COLUMNS}
         FROM letters l
         JOIN penpals p ON p.id = l.penpal_id
        WHERE l.id = $1 AND p.user_id = $2`,
      [id, userId]
    );
    return rows[0] ?? null;
  },

  async create(penpalId, letter) {
    const { rows } = await query(
      `INSERT INTO letters (penpal_id, direction, sent_at, received_at, summary, notes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [penpalId, letter.direction, letter.sent_at, letter.received_at, letter.summary, letter.notes]
    );
    return rows[0].id;
  },

  // Actualiza solo los campos que vengan en "changes".
  // Los nombres de columna salen de UPDATABLE (nunca del usuario), los valores van como $n.
  async update(id, changes) {
    const fields = UPDATABLE.filter(field => field in changes);
    if (fields.length === 0) return;

    const sets = fields.map((field, i) => `${field} = $${i + 2}`).join(', ');
    const values = fields.map(field => changes[field]);

    await query(`UPDATE letters SET ${sets} WHERE id = $1`, [id, ...values]);
  }
};