import type { APIRoute } from "astro";
import { handleListaEspera } from "../../lib/leads/lista-espera";
import { createD1ListaEsperaStore } from "../../lib/leads/d1-store";
import { createRateLimiter } from "../../lib/rate-limit";

export const prerender = false;

// 10 altas por IP cada 10 minutos (por instancia del Worker).
const limiter = createRateLimiter(10, 10 * 60_000);

export const POST: APIRoute = ({ request, locals }) => {
  const db = locals.runtime.env.LEADS;
  return handleListaEspera(request, {
    store: db ? createD1ListaEsperaStore(db) : undefined,
    limiter,
    now: Date.now,
    dev: import.meta.env.DEV,
  });
};
