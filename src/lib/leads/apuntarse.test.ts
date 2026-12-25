import { afterEach, describe, expect, it, vi } from "vitest";
import { apuntarse } from "./apuntarse";

const utm = { source: "tiktok", medium: null, campaign: "dforge" };
const sesion = { getItem: () => JSON.stringify(utm) };
const responde = (status: number) => () => Promise.resolve(new Response(null, { status }));

describe("apuntarse", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("manda el email recortado con la utm de la sesión y devuelve true", async () => {
    const fetchFn = vi.fn<Parameters<typeof apuntarse>[1]>(responde(200));
    expect(await apuntarse("  ana@gmail.com ", fetchFn, sesion)).toBe(true);
    const [url, init] = fetchFn.mock.calls[0] ?? [];
    expect(url).toBe("/api/lista-espera");
    expect(JSON.parse(init?.body as string)).toEqual({
      email: "ana@gmail.com",
      consent: true,
      utm,
      website: "",
    });
  });

  it("sin sessionStorage también funciona", async () => {
    expect(await apuntarse("ana@gmail.com", responde(200), null)).toBe(true);
  });

  it("respuesta no ok o red caída → false", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    for (const status of [429, 502]) {
      expect(await apuntarse("ana@gmail.com", responde(status), null)).toBe(false);
    }
    const caida = () => Promise.reject(new TypeError("Failed to fetch"));
    expect(await apuntarse("ana@gmail.com", caida, null)).toBe(false);
  });

  it("si la API no responde a tiempo → false", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const colgada = (...[, init]: Parameters<Parameters<typeof apuntarse>[1]>) =>
      new Promise<Response>((_, rechazar) => {
        init.signal?.addEventListener("abort", () => {
          rechazar(new Error("abortada"));
        });
      });
    expect(await apuntarse("ana@gmail.com", colgada, null, { timeoutMs: 10 })).toBe(false);
  });
});
