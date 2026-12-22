import { services as allServices, type Service, type WhoId } from "../data/services";

export function matchingServices(
  picked: Iterable<WhoId>,
  list: Service[] = allServices
): Service[] {
  const set = new Set(picked);
  return list.filter((s) => s.who.some((w) => set.has(w)));
}

export function serviceIndexFromHash(hash: string, list: Service[] = allServices): number {
  const id = hash.replace(/^#/, "");
  return id ? list.findIndex((s) => s.id === id) : -1;
}

export function summaryText(matches: Service[]): string {
  const names = matches.map((s) => s.inline);
  const last = names.pop() ?? "";
  const joined = names.length > 0 ? `${names.join(", ")} y ${last}` : last;
  const noun = matches.length === 1 ? "servicio" : "servicios";
  return `Te encajan ${String(matches.length)} ${noun}: ${joined}.`;
}
