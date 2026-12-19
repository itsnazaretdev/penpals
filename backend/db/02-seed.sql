-- Datos de prueba para desarrollo
-- Las fechas son relativas a hoy, así los estados siempre tienen sentido

INSERT INTO users (name, email, password_hash, city, country, country_code, lat, lng)
VALUES ('Naza', 'naza@ejemplo.com', 'pendiente-de-login', 'Madrid', 'España', '724', 40.416800, -3.703800);

INSERT INTO penpals (user_id, name, city, country, country_code, lat, lng, met_on, interests, started_at) VALUES
  (1, 'Aiko',   'Kioto',        'Japón',         '392', 35.011600, 135.768100, 'Instagram', 'té, washi tape, gatos',       CURRENT_DATE - 200),
  (1, 'Sofía',  'Buenos Aires', 'Argentina',     '032', -34.603700, -58.381600, 'IPF',       'libros, tango, fotografía',   CURRENT_DATE - 120),
  (1, 'Emma',   'Helsinki',     'Finlandia',     '246', 60.169900, 24.938400,  'TikTok',    'ganchillo, música indie',     CURRENT_DATE - 90),
  (1, 'Ji-woo', 'Seúl',         'Corea del Sur', '410', 37.566500, 126.978000, 'Instagram', 'k-dramas, pegatinas, cafés',  CURRENT_DATE - 60),
  (1, 'Chloé',  'Montreal',     'Canadá',        '124', 45.501900, -73.567400, 'IPF',       'senderismo, pintura',         CURRENT_DATE - 150);

INSERT INTO letters (penpal_id, direction, sent_at, received_at, summary) VALUES
  -- Aiko: ya llevamos varias; la última es mía y aún no ha llegado → en camino
  (1, 'sent',     CURRENT_DATE - 60, CURRENT_DATE - 46, 'Le conté mi primer año de DAW y le mandé pegatinas de Madrid'),
  (1, 'received', CURRENT_DATE - 30, CURRENT_DATE - 16, 'Me habló del festival de otoño y me mandó un sobre de té'),
  (1, 'sent',     CURRENT_DATE - 10, NULL,              'Le pregunté por las hojas de arce y le hablé de mi app de cartas'),

  -- Sofía: la última es mía y no ha llegado → en camino
  (2, 'sent',     CURRENT_DATE - 14, NULL,              'Primera carta: presentaciones y una postal de la Alhambra'),

  -- Emma: la última es suya → me toca contestar
  (3, 'sent',     CURRENT_DATE - 40, CURRENT_DATE - 33, 'Le pregunté cómo es el invierno allí'),
  (3, 'received', CURRENT_DATE - 15, CURRENT_DATE - 6,  'Me contó lo de la noche polar y me mandó un patrón de ganchillo'),

  -- Ji-woo: mía, en camino
  (4, 'sent',     CURRENT_DATE - 8,  NULL,              'Le mandé washi tape y le hablé de mi viaje'),

  -- Chloé: le escribí y llegó → esperando su respuesta
  (5, 'sent',     CURRENT_DATE - 25, CURRENT_DATE - 16, 'Le hablé de senderismo por Sierra Nevada');