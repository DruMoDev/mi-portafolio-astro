// PostHog (región UE) a través del propio dominio: los bloqueadores no cortan drumorera.com/relay
// y el navegador no habla con terceros. Lógica pura con `fetch` inyectado; el endpoint solo conecta.
const API_HOST = "eu.i.posthog.com";
const ASSETS_HOST = "eu-assets.i.posthog.com";

export async function handleRelay(request: Request, fetcher: typeof fetch): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/relay/, "") || "/";
  const host = path.startsWith("/static/") ? ASSETS_HOST : API_HOST;

  const headers = new Headers(request.headers);
  // Nada de credenciales del visitante hacia PostHog: la analítica no las necesita.
  headers.delete("cookie");
  headers.delete("authorization");
  headers.delete("host");
  // Para que PostHog sepa el país del visitante y no el del servidor.
  const ip = request.headers.get("cf-connecting-ip");
  if (ip) headers.set("x-forwarded-for", ip);

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  let res: Response;
  try {
    res = await fetcher(`https://${host}${path}${url.search}`, {
      method: request.method,
      headers,
      ...(hasBody ? { body: request.body } : {}),
      redirect: "manual",
    });
  } catch (error) {
    console.warn("[relay] PostHog no respondió:", error);
    return new Response(null, { status: 502 });
  }
  const out = new Headers(res.headers);
  out.delete("set-cookie");
  return new Response(res.body, { status: res.status, headers: out });
}
