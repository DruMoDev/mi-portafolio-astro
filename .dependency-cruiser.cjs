// Base del kit (kit-reglas): sin ciclos de imports. Los que ya hubiera van a .dependency-cruiser-known-violations.json,
// que solo baja (kit-reglas.sh trinquete). No entra en los .astro.
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: "no-circular",
      severity: "error",
      comment: "Un ciclo de imports nuevo: rómpelo (un módulo común en src/lib, inversión de dependencias).",
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.json" },
    // Los imports con condiciones (`imports`/`exports` de package.json): sin esto quedan sin resolver.
    enhancedResolveOptions: { exportsFields: ["exports"], conditionNames: ["import", "node", "default"] },
    // Un ciclo congelado que ya no existe tiene que salir de la lista: si no, podría volver sin que nada falle.
    baseline: { staleEntriesSeverity: "error" },
  },
};
