// Guarda en src/data/social.json la última analítica de tiktok-editor (API de analítica del Publisher).
// Es el respaldo de la web: lo que se ve si /api/social no responde.
//
//   npm run social:sync
//
// Credenciales: ANALYTICS_BASE_URL y ANALYTICS_TOKEN, o si no están, el token de solo lectura
// (rol agente) de los secretos locales de tiktok-editor (TIKTOK_EDITOR_DIR, por defecto
// ~/Documents/tiktok/tiktok-editor).
import { readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { fetchAnalytics, fromAnalytics } from "../src/lib/social-sync.ts";

const OUT = new URL("../src/data/social.json", import.meta.url);
const MIN_VIDEOS = 5;

async function credentials() {
  if (process.env.ANALYTICS_BASE_URL && process.env.ANALYTICS_TOKEN) {
    return { base: process.env.ANALYTICS_BASE_URL, token: process.env.ANALYTICS_TOKEN };
  }
  const dir = process.env.TIKTOK_EDITOR_DIR ?? join(homedir(), "Documents/tiktok/tiktok-editor");
  const { base_url, tokens } = JSON.parse(
    await readFile(join(dir, "secrets/cloudflare/dforge.json"), "utf8")
  );
  return { base: base_url, token: tokens.agente };
}

const previous = JSON.parse(await readFile(OUT, "utf8"));
const { base, token } = await credentials();
const data = fromAnalytics(await fetchAnalytics(base, token), {
  tiktok: 0,
  instagram: 0,
  youtube: 0,
  facebook: 0,
  ...previous.followers,
});

if (data.videos.length < MIN_VIDEOS) {
  console.error(`Solo hay ${data.videos.length} vídeos: no sobrescribo social.json.`);
  process.exit(1);
}
await writeFile(OUT, JSON.stringify(data, null, 2) + "\n");
console.info(
  `social.json actualizado (${data.updatedAt}): ${data.videos.length} vídeos, ` +
    `${data.views} visualizaciones, seguidores ${JSON.stringify(data.followers)}`
);
