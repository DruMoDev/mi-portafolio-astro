import { describe, expect, it, vi } from "vitest";
import { createRateLimiter } from "../rate-limit";
import { LISTA_ESPERA_CONSENT_TEXT, LISTA_ESPERA_CONSENT_VERSION } from "./consent";
import { handleListaEspera, type ListaEsperaStore } from "./lista-espera";

type Alta = Parameters<ListaEsperaStore["apuntar"]>[0];

function almacenFalso() {
  const altas = new Map<string, Alta>();
  const store: ListaEsperaStore = {
    apuntar(a) {
      if (!altas.has(a.email)) altas.set(a.email, a);
      return Promise.resolve();
    },
  };
  return { store, altas };
}

const body = { email: "ana@gmail.com", consent: true };

const request = (data: unknown, ip = "1.1.1.1") =>
  new Request("https://drumorera.com/api/lista-espera", {
    method: "POST",
    headers: { "content-type": "application/json", "cf-connecting-ip": ip },
    body: typeof data === "string" ? data : JSON.stringify(data),
  });

const deps = (over: Partial<Parameters<typeof handleListaEspera>[1]> = {}) => ({
  store: almacenFalso().store,
  limiter: createRateLimiter(10, 10 * 60_000),
  now: () => 1_000_000,
  dev: false,
  ...over,
});

describe("handleListaEspera", () => {
  it("guarda el email normalizado con el consentimiento, la utm y la fecha", async () => {
    const { store, altas } = almacenFalso();
    const utm = { source: "tiktok", medium: "video", campaign: "dforge" };
    const res = await handleListaEspera(
      request({ ...body, email: "  Ana@Gmail.com ", utm }),
      deps({ store })
    );
    expect(res.status).toBe(200);
    expect([...altas.values()]).toEqual([
      {
        email: "ana@gmail.com",
        consentVersion: LISTA_ESPERA_CONSENT_VERSION,
        consentText: LISTA_ESPERA_CONSENT_TEXT,
        utmSource: "tiktok",
        utmMedium: "video",
        utmCampaign: "dforge",
        now: 1_000_000,
      },
    ]);
  });

  it("un email repetido recibe la misma respuesta que uno nuevo", async () => {
    const d = deps();
    for (let i = 0; i < 2; i++) {
      const res = await handleListaEspera(request(body), d);
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true });
    }
  });

  it("sin consentimiento → 400", async () => {
    const res = await handleListaEspera(request({ ...body, consent: "true" }), deps());
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, error: "consent" });
  });

  it("email inválido, enorme o con caracteres de control → 400", async () => {
    const { store, altas } = almacenFalso();
    for (const email of ["ana", 3, `${"a".repeat(80_000)}@x.com`, "a\u001b[31m@x.com"]) {
      const res = await handleListaEspera(request({ ...body, email }), deps({ store }));
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ ok: false, error: "email" });
    }
    expect(altas.size).toBe(0);
  });

  it("JSON inválido o null → 400", async () => {
    for (const data of ["{no", "null"]) {
      const res = await handleListaEspera(request(data), deps());
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ ok: false, error: "invalid" });
    }
  });

  it("utm ausente o basura se guarda como null", async () => {
    for (const utm of [undefined, "x", { source: 3, medium: "a\nb", campaign: "x".repeat(500) }]) {
      const { store, altas } = almacenFalso();
      await handleListaEspera(request({ ...body, utm }), deps({ store }));
      expect(altas.get(body.email)).toMatchObject({
        utmSource: null,
        utmMedium: null,
        utmCampaign: null,
      });
    }
  });

  it("campo trampa → 200 sin guardar", async () => {
    const { store, altas } = almacenFalso();
    const res = await handleListaEspera(
      request({ ...body, website: "http://spam" }),
      deps({ store })
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(altas.size).toBe(0);
  });

  it("límite por IP → 429 al 11.º, y otra IP pasa", async () => {
    const d = deps();
    for (let i = 0; i < 10; i++) {
      expect((await handleListaEspera(request(body), d)).status).toBe(200);
    }
    expect((await handleListaEspera(request(body), d)).status).toBe(429);
    expect((await handleListaEspera(request(body, "2.2.2.2"), d)).status).toBe(200);
  });

  it("sin store: 503 fuera de dev y 200 en dev", async () => {
    const log = vi.spyOn(console, "info").mockImplementation(() => {});
    const fuera = await handleListaEspera(request(body), deps({ store: undefined }));
    expect(fuera.status).toBe(503);
    const dev = await handleListaEspera(request(body), deps({ store: undefined, dev: true }));
    expect(dev.status).toBe(200);
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });

  it("si la base falla → 502", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const store: ListaEsperaStore = { apuntar: () => Promise.reject(new Error("D1 caída")) };
    expect((await handleListaEspera(request(body), deps({ store }))).status).toBe(502);
    err.mockRestore();
  });
});
