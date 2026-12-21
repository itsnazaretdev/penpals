import countries from 'i18n-iso-countries';

// Geolocaliza una ciudad con Nominatim (OpenStreetMap), gratis y sin clave.
// Normas de uso: máximo 1 petición por segundo y un User-Agent que identifique la app.
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const USER_AGENT = 'penpal-app/0.1 (proyecto personal)';

/**
 * Devuelve { lat, lng, country, countryCode } o null si no encuentra el sitio.
 * countryCode es el código ISO numérico que usa world-atlas ("392" = Japón).
 */
export async function geocode(city, country) {
  const params = new URLSearchParams({
    country,
    format: 'jsonv2',
    addressdetails: '1',
    limit: '1',
    'accept-language': 'es'  // así el país vuelve escrito en español
  });
  if (city) params.set('city', city);

  const response = await fetch(`${NOMINATIM_URL}?${params}`, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(8000)
  });

  if (!response.ok) {
    throw new Error(`Nominatim respondió ${response.status}`);
  }

  const [place] = await response.json();
  if (!place) return null;

  const alpha2 = place.address?.country_code?.toUpperCase();

  return {
    lat: Number(place.lat),
    lng: Number(place.lon),
    country: place.address?.country ?? country,
    countryCode: alpha2 ? countries.alpha2ToNumeric(alpha2) ?? null : null
  };
}