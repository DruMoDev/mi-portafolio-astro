// Lo que comparten los handlers de las altas: leer la petición y responder.
const LIMITE_UTM = 200;
// Caracteres de control: fuera de la base, que luego se pinta en la terminal con `npm run leads`.
const CONTROL = /\p{Cc}/u;

export const json = (status: number, data: unknown) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });

export async function leerCuerpo(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Un valor de UTM limpio, o null si falta, está vacío, es larguísimo o trae caracteres de control. */
export function utmValor(raw: unknown, key: string): string | null {
  if (!raw || typeof raw !== "object") return null;
  const v = (raw as Record<string, unknown>)[key];
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t && t.length <= LIMITE_UTM && !CONTROL.test(t) ? t : null;
}
