import { describe, expect, it } from "vitest";
import { createRateLimiter } from "./rate-limit";

describe("createRateLimiter", () => {
  it("deja pasar hasta el límite por clave y corta el siguiente", () => {
    const limiter = createRateLimiter(2, 1000);
    expect(limiter("a", 0)).toBe(true);
    expect(limiter("a", 1)).toBe(true);
    expect(limiter("a", 2)).toBe(false);
    expect(limiter("b", 2)).toBe(true);
  });

  it("la ventana se desliza: al caducar un intento vuelve a dejar pasar", () => {
    const limiter = createRateLimiter(2, 1000);
    limiter("a", 0);
    limiter("a", 500);
    expect(limiter("a", 999)).toBe(false);
    expect(limiter("a", 1000)).toBe(true);
    expect(limiter("a", 1001)).toBe(false);
  });

  it("un intento rechazado no alarga el bloqueo", () => {
    const limiter = createRateLimiter(1, 1000);
    limiter("a", 0);
    expect(limiter("a", 900)).toBe(false);
    expect(limiter("a", 1000)).toBe(true);
  });

  it("no guarda más de 5000 claves: olvida la más antigua", () => {
    const limiter = createRateLimiter(1, 1000);
    for (let i = 0; i <= 5000; i++) limiter(`ip-${String(i)}`, 0);
    // La primera clave se olvidó; la segunda sigue contada.
    expect(limiter("ip-0", 1)).toBe(true);
    expect(limiter("ip-2", 1)).toBe(false);
  });
});
