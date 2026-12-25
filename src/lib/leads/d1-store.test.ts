// El SQL real de d1-store contra un SQLite en memoria con el esquema de migrations/: es el único
// SQL que toca la base de producción y los tests del handler usan un almacén falso.
import { readFileSync } from "node:fs";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import type { D1Database } from "@cloudflare/workers-types";
import { beforeEach, describe, expect, it } from "vitest";
import { createD1LeadStore, createD1ListaEsperaStore } from "./d1-store";

/** Lo justo de la API de D1 que usa el almacén (prepare, bind, run y batch) sobre node:sqlite. */
function d1Falsa(db: DatabaseSync): D1Database {
  const sentencia = (sql: string, params: SQLInputValue[] = []) => ({
    bind: (...valores: SQLInputValue[]) => sentencia(sql, valores),
    ejecutar() {
      const st = db.prepare(sql);
      if (/^\s*select/i.test(sql)) return { results: st.all(...params), meta: { changes: 0 } };
      return { results: [], meta: { changes: Number(st.run(...params).changes) } };
    },
    run() {
      return Promise.resolve(this.ejecutar());
    },
  });
  const falsa = {
    prepare: (sql: string) => sentencia(sql),
    batch: (lote: ReturnType<typeof sentencia>[]) => Promise.resolve(lote.map((s) => s.ejecutar())),
  };
  return falsa as unknown as D1Database;
}

const lead = {
  email: "ana@gmail.com",
  guide: "claude-watch",
  consentVersion: "v1",
  consentText: "Texto aceptado",
  utmSource: "tiktok",
  utmMedium: null,
  utmCampaign: "video-1",
  now: 1000,
};

describe("createD1LeadStore", () => {
  let db: DatabaseSync;
  let store: ReturnType<typeof createD1LeadStore>;
  const filas = (sql: string) => db.prepare(sql).all();

  beforeEach(() => {
    db = new DatabaseSync(":memory:");
    db.exec(readFileSync(new URL("../../../migrations/0001_leads.sql", import.meta.url), "utf8"));
    store = createD1LeadStore(d1Falsa(db));
  });

  it("el alta guarda el lead con su consentimiento y origen, y su primera visita", async () => {
    const id = await store.upsertLead(lead);
    expect(filas("SELECT * FROM leads")).toEqual([
      {
        id,
        email: "ana@gmail.com",
        created_at: 1000,
        consent_version: "v1",
        consent_text: "Texto aceptado",
        first_guide: "claude-watch",
        utm_source: "tiktok",
        utm_medium: null,
        utm_campaign: "video-1",
      },
    ]);
    expect(filas("SELECT * FROM visitas")).toEqual([
      { lead_id: id, guide: "claude-watch", first_at: 1000, last_at: 1000, count: 1 },
    ]);
  });

  it("el mismo email no duplica: devuelve el mismo id y suma la visita", async () => {
    const id = await store.upsertLead(lead);
    const otra = await store.upsertLead({ ...lead, guide: "system-prompts", now: 2000 });
    const repetida = await store.upsertLead({ ...lead, now: 3000 });
    expect([otra, repetida]).toEqual([id, id]);
    expect(filas("SELECT count(*) AS n FROM leads")).toEqual([{ n: 1 }]);
    expect(filas("SELECT guide, first_at, last_at, count FROM visitas ORDER BY guide")).toEqual([
      { guide: "claude-watch", first_at: 1000, last_at: 3000, count: 2 },
      { guide: "system-prompts", first_at: 2000, last_at: 2000, count: 1 },
    ]);
  });

  it("recordVisit suma a un lead que existe y no inserta nada para un id desconocido", async () => {
    const id = await store.upsertLead(lead);
    expect(await store.recordVisit(id, "claude-watch", 5000)).toBe(true);
    expect(await store.recordVisit("no-existe", "claude-watch", 6000)).toBe(false);
    expect(filas("SELECT lead_id, last_at, count FROM visitas")).toEqual([
      { lead_id: id, last_at: 5000, count: 2 },
    ]);
  });
});

describe("createD1ListaEsperaStore", () => {
  let db: DatabaseSync;
  let store: ReturnType<typeof createD1ListaEsperaStore>;
  const filas = (sql: string) => db.prepare(sql).all();
  const alta = {
    email: "ana@gmail.com",
    consentVersion: "v1",
    consentText: "Texto aceptado",
    utmSource: "tiktok",
    utmMedium: null,
    utmCampaign: "video-1",
    now: 1000,
  };
  const filaDeAlta = {
    email: "ana@gmail.com",
    created_at: 1000,
    consent_version: "v1",
    consent_text: "Texto aceptado",
    utm_source: "tiktok",
    utm_medium: null,
    utm_campaign: "video-1",
  };

  beforeEach(() => {
    db = new DatabaseSync(":memory:");
    for (const fichero of ["0001_leads.sql", "0002_lista_espera.sql"]) {
      db.exec(readFileSync(new URL(`../../../migrations/${fichero}`, import.meta.url), "utf8"));
    }
    store = createD1ListaEsperaStore(d1Falsa(db));
  });

  it("el alta guarda la fila entera", async () => {
    await store.apuntar(alta);
    expect(filas("SELECT * FROM lista_espera")).toEqual([filaDeAlta]);
  });

  it("el mismo email no duplica y conserva la primera alta", async () => {
    await store.apuntar(alta);
    await store.apuntar({
      ...alta,
      consentVersion: "v2",
      consentText: "Otro texto",
      utmSource: "youtube",
      utmCampaign: null,
      now: 2000,
    });
    expect(filas("SELECT * FROM lista_espera")).toEqual([filaDeAlta]);
  });

  it("apuntarse no crea nada en leads", async () => {
    await store.apuntar(alta);
    expect(filas("SELECT count(*) AS n FROM leads")).toEqual([{ n: 0 }]);
  });
});
