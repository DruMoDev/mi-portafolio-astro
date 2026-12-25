// Alta en la lista de espera desde el navegador.
import { readUtm } from "../guias/muro";

type FetchFn = (url: string, init: RequestInit) => Promise<Response>;

/** `true` solo si el servidor confirma: al revés que en el muro, aquí nunca se da por apuntado a
 * quien no se guardó. */
export async function apuntarse(
  email: string,
  fetchFn: FetchFn,
  session: Pick<Storage, "getItem"> | null,
  opciones: { website?: string; timeoutMs?: number } = {}
): Promise<boolean> {
  try {
    const res = await fetchFn("/api/lista-espera", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: email.trim(),
        consent: true,
        utm: readUtm(session),
        website: opciones.website ?? "",
      }),
      signal: AbortSignal.timeout(opciones.timeoutMs ?? 8000),
    });
    if (!res.ok) throw new Error(`la API respondió ${String(res.status)}`);
    return true;
  } catch (error) {
    console.warn("[lista-espera] no se pudo apuntar el email", error);
    return false;
  }
}
