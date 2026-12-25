// Alta en la lista de espera de DForge. Lógica pura con el almacén inyectado, como `handler.ts`.
import { isEmail } from "../contact-validation";
import type { RateLimiter } from "../rate-limit";
import { LISTA_ESPERA_CONSENT_TEXT, LISTA_ESPERA_CONSENT_VERSION } from "./consent";
import { json, leerCuerpo, utmValor } from "./peticion";

export interface ListaEsperaStore {
  apuntar(a: {
    email: string;
    consentVersion: string;
    consentText: string;
    utmSource: string | null;
    utmMedium: string | null;
    utmCampaign: string | null;
    now: number;
  }): Promise<void>;
}

export interface ListaEsperaDeps {
  /** Sin almacén (desarrollo sin D1) el alta se simula. */
  store?: ListaEsperaStore | undefined;
  limiter: RateLimiter;
  now: () => number;
  dev: boolean;
}

export async function handleListaEspera(
  request: Request,
  deps: ListaEsperaDeps
): Promise<Response> {
  const body = await leerCuerpo(request);
  if (!body) return json(400, { ok: false, error: "invalid" });

  if (body.consent !== true) return json(400, { ok: false, error: "consent" });
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!isEmail(email)) return json(400, { ok: false, error: "email" });

  // Campo trampa: respondemos como si todo fuera bien.
  if (typeof body.website === "string" && body.website.trim()) return json(200, { ok: true });

  const ip = request.headers.get("cf-connecting-ip") ?? "local";
  const now = deps.now();
  if (!deps.limiter(ip, now)) return json(429, { ok: false, error: "rate-limited" });

  if (!deps.store) {
    if (deps.dev) {
      console.info(`[lista-espera] alta simulada en desarrollo: ${email}`);
      return json(200, { ok: true });
    }
    return json(503, { ok: false, error: "unavailable" });
  }

  try {
    await deps.store.apuntar({
      email,
      consentVersion: LISTA_ESPERA_CONSENT_VERSION,
      consentText: LISTA_ESPERA_CONSENT_TEXT,
      utmSource: utmValor(body.utm, "source"),
      utmMedium: utmValor(body.utm, "medium"),
      utmCampaign: utmValor(body.utm, "campaign"),
      now,
    });
    return json(200, { ok: true });
  } catch (error) {
    console.error("[lista-espera] no se pudo guardar el alta", error);
    return json(502, { ok: false, error: "store-failed" });
  }
}
