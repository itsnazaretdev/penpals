// Funciones pequeñas que comparten los middlewares de validación

// Quita espacios y convierte el texto vacío en null
export function clean(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}

// Fecha de hoy en formato AAAA-MM-DD, en la zona horaria del servidor
export function today() {
  return new Date().toLocaleDateString('sv-SE');
}

// ¿Es una fecha real con formato AAAA-MM-DD? (rechaza cosas como 2026-02-31)
export function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

// Comprueba longitudes máximas y añade los errores a la lista
export function checkMaxLength(data, limits, errors) {
  for (const [field, max] of Object.entries(limits)) {
    if (data[field] && data[field].length > max) {
      errors.push(`"${field}" no puede tener más de ${max} caracteres`);
    }
  }
}