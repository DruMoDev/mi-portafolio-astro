-- Lista de espera de DForge, en la misma D1 (dru-web-leads). Tabla aparte de `leads` porque el
-- consentimiento es otro. Fechas en milisegundos desde epoch; email normalizado (trim + minúsculas).
CREATE TABLE lista_espera (
  email TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL,
  consent_version TEXT NOT NULL,
  consent_text TEXT NOT NULL,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT
);
