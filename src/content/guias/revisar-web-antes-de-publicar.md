---
title: "20 cosas que pedirle a la IA antes de publicar tu web"
description: "El prompt para que ChatGPT, Claude, Codex o Lovable revisen tu web hecha con IA antes de publicarla: SEO, formularios, cookies, móvil y 16 cosas más."
lede: "La IA te hace la web, pero no añade estas 20 cosas si no se las pides. Copia el prompt, pégalo en tu agente y te dice qué cumple tu web, qué no y cómo arreglarlo."
tema: "Webs"
publishedAt: 2026-12-01
updatedAt: 2026-12-01
service: webs
keyword: "WEB"
gateAfter: 1
videos: []
---

Las herramientas de IA te montan una web bonita en minutos, pero casi nunca añaden por su cuenta lo que necesita una web de verdad: que funcione en el móvil, que Google la entienda, que se vea bien al compartirla y que cumpla con las cookies. Este prompt le pide a tu IA que lo revise todo punto por punto, sin tocar nada hasta que tú digas.

Vale con el agente con el que hiciste la web: **Claude Code**, **Codex**, **Lovable**, **Cursor** o **ChatGPT** con el proyecto abierto. No necesitas saber programar.

## Pídele la revisión

Abre tu proyecto en el agente y pega esto. Cambia la primera línea por la herramienta con la que hiciste la web (si no lo sabes, déjala así).

```prompt title="Revisa mi web antes de publicarla"
Mi web está hecha con <la herramienta o el framework: Lovable, Astro, Next.js...>. Si lo dejo así, averígualo tú mirando el proyecto.

Revísala antes de publicarla, en modo solo lectura: no cambies nada todavía. Para cada punto de la lista responde "Cumple", "No cumple", "No aplica" o "No puedo comprobarlo", y di el archivo (y la línea, si puedes) donde lo has visto. Si algo no se puede ver en el código (HTTPS, enlaces a otras webs, contraste real, formularios que envían de verdad), di "No puedo comprobarlo" y explícame qué prueba hago yo o con qué herramienta. No supongas ni inventes.

1. Página 404 personalizada, con un enlace para volver al inicio.
2. Diseño responsive: se ve bien en móvil, tablet y ordenador.
3. Ningún enlace roto.
4. Formularios con validación, mensaje de éxito y mensaje si falla el envío.
5. Estados de carga en lo que tarda (botones, envíos, datos que se cargan).
6. Mensajes de error claros, que digan qué ha pasado y qué hacer.
7. HTML semántico (header, nav, main, footer y un solo h1 por página).
8. Un título distinto en cada página.
9. Una meta description distinta en cada página.
10. sitemap.xml.
11. robots.txt, sin bloquear nada que deba salir en Google, y con el enlace al sitemap.
12. Texto alternativo en las imágenes.
13. Etiquetas Open Graph (título, descripción e imagen) para que se vea bien al compartirla.
14. Favicon.
15. HTTPS.
16. Analytics para saber cuánta gente entra.
17. Si la analítica u otra herramienta guarda cookies, banner de cookies y que no se carguen hasta que yo acepte.
18. Imágenes comprimidas y en WebP (o AVIF).
19. Accesibilidad: contraste suficiente, que se pueda usar con el teclado y etiquetas en los campos.
20. Nada de JavaScript ni de librerías que no se usen.

Termina con una tabla: punto, veredicto, dónde lo has mirado y, si no cumple, en una línea qué cambiarías. Luego espera a que yo te diga qué arreglar.
```

Te devuelve una tabla. Lo normal es que una web recién hecha con IA falle en varios puntos: no pasa nada, para eso está.

## Arregla lo que falta

Cuando tengas la tabla, pídele que lo arregle de uno en uno, para poder ver cada cambio:

```prompt title="Arregla lo que falta"
Arregla los puntos que no cumple, de uno en uno y en orden. Después de cada uno, explícame en una frase qué has cambiado y cómo lo compruebo. Si algo necesita una cuenta o un servicio de fuera (Google Analytics, un dominio, un proveedor de correo), para y dime exactamente qué tengo que hacer yo.
```

Lo que el agente no puede comprobar desde el código lo miras tú en dos minutos:

- **HTTPS y la vista previa:** cuando la web esté publicada, abre la dirección y mira el candado del navegador. Pega el enlace en un chat de WhatsApp para ver la vista previa (eso es el Open Graph).
- **Móvil y accesibilidad:** ábrela en tu móvil y pásale [PageSpeed Insights](https://pagespeed.web.dev/), que te da la nota de rendimiento, accesibilidad y SEO.
- **Formularios:** envía uno de prueba de verdad y comprueba que te llega.

## Por qué cada punto

- **Para Google (8 a 11):** cada página necesita un título y una descripción propios. El sitemap le dice a Google qué páginas tienes y el robots.txt qué puede rastrear (bloquear una página ahí no la quita de Google).
- **Para compartir (13):** WhatsApp, X o LinkedIn leen las etiquetas Open Graph para pintar la vista previa con título e imagen. Sin ellas sale un enlace pelado.
- **Cookies (16 y 17):** en España y en Europa, la mayoría de herramientas de analítica que usan cookies (Google Analytics, por ejemplo) necesitan tu consentimiento antes de cargarse. La AEPD admite una excepción para ciertas cookies que solo miden la audiencia, con condiciones: si no lo tienes claro, pide el banner.
- **Velocidad (18 y 20):** las imágenes en WebP pesan bastante menos que en JPG o PNG con la misma calidad, y el JavaScript que no se usa solo hace que la web tarde más en cargar.

## Fuentes

- Títulos, meta descriptions, sitemap y robots.txt (consultado el 1-dic-2026): [Google Search Central](https://developers.google.com/search/docs/fundamentals/get-started?hl=es).
- Open Graph: [ogp.me](https://ogp.me/).
- Cookies, consentimiento y la excepción para medir la audiencia (consultado el 1-dic-2026): [AEPD, guía sobre el uso de las cookies](https://www.aepd.es/guias/guia-cookies.pdf).
- WebP frente a JPG y PNG: [Google, WebP](https://developers.google.com/speed/webp).
- Nota de rendimiento, accesibilidad y SEO: [PageSpeed Insights](https://pagespeed.web.dev/).
