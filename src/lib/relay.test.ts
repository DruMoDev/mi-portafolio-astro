import { describe, expect, it, vi } from "vitest";
import { handleRelay } from "./relay";

/** Un `fetch` falso que apunta qué se le pide y responde lo que se le diga. */
function posthogFalso(respuesta: Response = new Response("ok")) {
  const llamadas: { url: string; init: RequestInit }[] = [];
  const fetcher = ((url: string, init: RequestInit = {}) => {
    llamadas.push({ url, init });
    return Promise.resolve(respuesta);
  }) as typeof fetch;
  return { fetcher, llamadas };
}

const peticion = (path: string, init: RequestInit = {}) =>
  new Request(`https://drumorera.com${path}`, init);

describe("handleRelay", () => {
  it("manda la API a PostHog UE y los estáticos al host de assets, con su query", async () => {
    const { fetcher, llamadas } = posthogFalso();
    await handleRelay(peticion("/relay/e/?ip=0&v=1", { method: "POST", body: "{}" }), fetcher);
    await handleRelay(peticion("/relay/static/array.js"), fetcher);
    expect(llamadas.map((l) => l.url)).toEqual([
      "https://eu.i.posthog.com/e/?ip=0&v=1",
      "https://eu-assets.i.posthog.com/static/array.js",
    ]);
    expect(llamadas[0]?.init.method).toBe("POST");
    expect(llamadas[0]?.init.body).toBeDefined();
    expect(llamadas[1]?.init.body).toBeUndefined();
  });

  it("el destino siempre es PostHog, pida lo que pida la ruta", async () => {
    const { fetcher, llamadas } = posthogFalso();
    await handleRelay(peticion("/relay//evil.com/x"), fetcher);
    await handleRelay(peticion("/relay/static/../api/x"), fetcher);
    expect(llamadas.map((l) => new URL(l.url).hostname)).toEqual([
      "eu.i.posthog.com",
      "eu.i.posthog.com",
    ]);
  });

  it("no reenvía cookies ni credenciales y pasa la IP del visitante", async () => {
    const { fetcher, llamadas } = posthogFalso();
    const headers = {
      cookie: "sesion=1",
      authorization: "Bearer phx_x",
      "cf-connecting-ip": "203.0.113.7",
      "user-agent": "Navegador",
    };
    await handleRelay(peticion("/relay/flags/", { headers }), fetcher);
    const enviadas = new Headers(llamadas[0]?.init.headers);
    expect(enviadas.get("cookie")).toBeNull();
    expect(enviadas.get("authorization")).toBeNull();
    expect(enviadas.get("x-forwarded-for")).toBe("203.0.113.7");
    expect(enviadas.get("user-agent")).toBe("Navegador");
  });

  it("devuelve la respuesta de PostHog sin sus cookies", async () => {
    const respuesta = new Response("cuerpo", {
      status: 201,
      headers: { "set-cookie": "ph=1", "content-type": "text/plain" },
    });
    const res = await handleRelay(peticion("/relay/e/"), posthogFalso(respuesta).fetcher);
    expect(res.status).toBe(201);
    expect(res.headers.get("set-cookie")).toBeNull();
    expect(res.headers.get("content-type")).toBe("text/plain");
    expect(await res.text()).toBe("cuerpo");
  });

  it("si PostHog no responde → 502, sin excepción", async () => {
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const caido = (() => Promise.reject(new Error("boom"))) as typeof fetch;
    expect((await handleRelay(peticion("/relay/e/"), caido)).status).toBe(502);
    aviso.mockRestore();
  });
});
