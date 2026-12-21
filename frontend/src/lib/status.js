// Cómo se ve cada estado en la app: texto en español y color.
// Las claves coinciden con las que devuelve la API.

export const STATUS = {
  home:          { label: 'Aquí escribo yo',          color: '#f4b6c9' },
  in_transit:    { label: 'En camino',                color: '#c9b6ee' },
  waiting_reply: { label: 'Esperando respuesta',      color: '#a9dcc0' },
  reply_due:     { label: 'Te toca contestar',        color: '#f9bf96' },
  no_letters:    { label: 'Aún no os habéis escrito', color: '#e6dbe2' }
};

// "2026-12-21" → "21 de diciembre"
export function formatDate(isoDate) {
  if (!isoDate) return '';
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long'
  });
}

// Una frase corta sobre la última carta, para la postal del mapa
export function lastLetterNote(penpal) {
  const letter = penpal.last_letter;
  if (!letter) return 'Todavía no hay cartas';

  switch (penpal.status) {
    case 'in_transit':
      return `La enviaste el ${formatDate(letter.sent_at)}`;
    case 'waiting_reply':
      return `Llegó el ${formatDate(letter.received_at)}` +
        (letter.transit_days != null ? ` · ${letter.transit_days} días` : '');
    case 'reply_due':
      return `Te llegó el ${formatDate(letter.received_at)}`;
    default:
      return '';
  }
}