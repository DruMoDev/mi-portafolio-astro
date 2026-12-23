import type { APIRoute } from "astro";
import { getSocial, publicSocial } from "../../lib/social";
import { fetchAnalytics, fromAnalytics } from "../../lib/social-sync";

export const prerender = false;

// La analítica de tiktok-editor se mide unas pocas veces al día: con una hora de caché sobra.
const FRESH_S = 60 * 60;
const KEY_FRESH = "https://drumorera.com/__social/fresh";
// Último resultado bueno, por si el Publisher no responde. Si tampoco está, lo guardado en el build.
const KEY_LAST = "https://drumorera.com/__social/last";

// Tras un fallo del Publisher no se le vuelve a llamar en cinco minutos: sin esto, con el token
// caducado o el Publisher caído cada visita repetía la llamada.
const KEY_FAIL = "https://drumorera.com/__social/fail";
const FAIL_S = 5 * 60;

const json = (body: unknown, source: string) =>
  new Response(JSON.stringify(body), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=300",
      "x-social-source": source,
    },
  });

export const GET: APIRoute = async ({ locals }) => {
  const env = locals.runtime.env;
  const cache = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  const baked = getSocial();

  const hit = await cache?.match(KEY_FRESH);
  if (hit) return json(await hit.json(), "cache");

  const token = env.ANALYTICS_TOKEN;
  // En Cloudflare, un Worker no puede llamar a otro por su URL workers.dev: va por el binding.
  const base = env.PUBLISHER ? "https://publisher" : env.ANALYTICS_BASE_URL;
  if (token && base && !(await cache?.match(KEY_FAIL))) {
    try {
      const fetcher = env.PUBLISHER ? env.PUBLISHER.fetch.bind(env.PUBLISHER) : fetch;
      const data = publicSocial(
        fromAnalytics(await fetchAnalytics(base, token, fetcher), baked.followers)
      );
      if (data) {
        const body = JSON.stringify(data);
        const store = (key: string, ttl: number) =>
          cache?.put(
            key,
            new Response(body, { headers: { "cache-control": `max-age=${String(ttl)}` } })
          );
        await Promise.all([store(KEY_FRESH, FRESH_S), store(KEY_LAST, 60 * 60 * 24 * 365)]);
        return json(data, "publisher");
      }
    } catch (err) {
      console.warn("[social] El Publisher no respondió:", err);
    }
    await cache?.put(
      KEY_FAIL,
      new Response("1", { headers: { "cache-control": `max-age=${String(FAIL_S)}` } })
    );
  }

  const last = await cache?.match(KEY_LAST);
  if (last) return json(await last.json(), "last");
  return json(publicSocial(baked), "build");
};
