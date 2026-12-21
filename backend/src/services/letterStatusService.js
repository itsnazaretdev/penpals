// Servicio: lógica de la app que no pertenece a una tabla concreta.
// El estado no se guarda en la base de datos: se calcula siempre a partir
// de la última carta, así nunca se queda desactualizado.

export const LETTER_STATUS = {
  NO_LETTERS: 'no_letters',       // todavía no os habéis escrito
  IN_TRANSIT: 'in_transit',       // la última es tuya y aún no ha llegado
  WAITING_REPLY: 'waiting_reply', // la última es tuya y ya llegó: le toca a ella
  REPLY_DUE: 'reply_due'          // la última es suya: te toca contestar
};

export function getStatus(lastLetter) {
  if (!lastLetter) return LETTER_STATUS.NO_LETTERS;
  if (lastLetter.direction === 'received') return LETTER_STATUS.REPLY_DUE;
  if (!lastLetter.received_at) return LETTER_STATUS.IN_TRANSIT;
  return LETTER_STATUS.WAITING_REPLY;
}

// Añade a cada penpal su estado y su última carta
export function withStatus(penpals, lastLetters) {
  const lastByPenpal = new Map(lastLetters.map(letter => [letter.penpal_id, letter]));

  return penpals.map(penpal => {
    const lastLetter = lastByPenpal.get(penpal.id) ?? null;
    return { ...penpal, status: getStatus(lastLetter), last_letter: lastLetter };
  });
}