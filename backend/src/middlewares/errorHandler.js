// Ruta que no existe
export function notFound(req, res) {
  res.status(404).json({ error: `No existe ${req.method} ${req.originalUrl}` });
}

// Cualquier error que llegue con next(err) acaba aquí.
// Express lo reconoce como manejador de errores porque tiene 4 parámetros.
export function errorHandler(err, req, res, next) {
  console.error(err);
  res.status(err.status ?? 500).json({ error: 'Algo ha ido mal en el servidor' });
}