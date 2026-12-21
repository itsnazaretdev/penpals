import pg from 'pg';

const { Pool, types } = pg;

// Por defecto pg convierte las columnas DATE en objetos Date de JavaScript a medianoche
// de tu zona horaria, y al pasarlas a JSON salen con un día menos ("2026-12-20T23:00:00Z").
// Con esto las dejamos como texto tal cual: "2026-12-21".
const DATE_OID = 1082;
types.setTypeParser(DATE_OID, value => value);

// Un "pool" reutiliza conexiones en vez de abrir una nueva en cada consulta
export const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

// Atajo para que los modelos solo tengan que llamar a query(sql, params)
export const query = (text, params) => pool.query(text, params);