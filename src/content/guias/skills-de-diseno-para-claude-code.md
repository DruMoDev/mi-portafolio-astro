---
title: "3 skills de diseño para Claude Code: Emil Kowalski, Taste Skill e Impeccable"
description: "Instala con un prompt las 3 skills de diseño para Claude Code que uso: animaciones de Emil Kowalski, Taste Skill e Impeccable con su comando polish."
lede: "Si haces webs con IA y te salen todas iguales, estas tres skills le enseñan diseño a Claude Code. Copias un prompt, el agente las instala él solo y las tienes en todos tus proyectos."
tema: "Claude Code"
publishedAt: 2026-12-06
updatedAt: 2026-12-06
service: webs
keyword: "DISEÑO"
gateAfter: 1
videos: []
---

Estas son las tres skills de diseño que te enseño en el vídeo: las de **Emil Kowalski** para animaciones, **Taste Skill** para que la web no tenga cara de "hecha con IA" e **Impeccable**, la que más uso yo. No vas a tocar la terminal: le pegas un prompt a Claude Code y él hace todo.

Las instalo **globales**, no en cada proyecto: así las tengo siempre a mano, abra la carpeta que abra. Y puedes tener las tres a la vez, porque no se pisan: cada una se llama distinto y hace lo suyo.

## Instala las tres de golpe

Abre Claude Code en cualquier carpeta y pega esto:

```prompt title="Instalar las tres skills (globales)"
Instálame estas tres skills de diseño de forma global (para todos mis proyectos, no solo para esta carpeta) con el CLI de skills (npx skills). Haz tú todo; no me pidas que ejecute nada.

1. Las skills de Emil Kowalski, todas las del repo: https://github.com/emilkowalski/skills
   npx skills add emilkowalski/skills -g -a claude-code --skill '*' -y
2. Taste Skill: https://github.com/Leonxlnx/taste-skill
   npx skills add https://github.com/Leonxlnx/taste-skill --skill design-taste-frontend -g -a claude-code -y
3. Impeccable: https://github.com/pbakaus/impeccable
   npx skills add pbakaus/impeccable --skill impeccable -g -a claude-code -y

Antes de instalar, lee el README de cada repo. Si algún comando ha cambiado, usa el que diga el README actual y avísame. Si no puedes leerlos, dímelo y te los pego.
El CLI de skills necesita Node.js 22.20 o superior: si no lo tengo, dímelo antes de seguir.

Cuando acabes, dime en pocas líneas qué skills han quedado instaladas y dónde.
```

Cuando termine, cierra Claude Code y abre una sesión nueva para que cargue las skills. Para comprobarlo, escribe `/` y busca `impeccable`, `animate` o `design-taste-frontend`.

Si prefieres el sistema de plugins de Claude Code (`/plugin`), las tres también se pueden instalar así; te lo explico en [cómo instalar skills en Claude Code](/guias/como-instalar-skills-en-claude-code/).

## Animaciones al estilo Apple con las skills de Emil Kowalski

Emil Kowalski es ingeniero de diseño (ha trabajado en Vercel y Linear y es el autor de Sonner). Su repo trae unas veinte skills, casi todas de movimiento: `animate` construye una animación eligiendo bien la curva, la duración y las propiedades; `apple-design` aplica los principios de Apple de diseño y movimiento fluido, adaptados a la web; `review-animations` revisa las que ya tienes con sus reglas; `emil-design-eng` es la principal, con su criterio de pulido de interfaz.

No hace falta que las nombres: Claude las carga solo cuando le pides algo que encaja. Pero si quieres ir a tiro hecho:

```prompt title="Animar con criterio"
Usa las skills apple-design y animate para darle movimiento a <la parte de tu web, por ejemplo el menú móvil o las tarjetas de precios>. Que se sienta fluido y físico, como en una app de Apple, y que respete a quien tiene activado reducir movimiento. Antes de tocar nada, dime qué vas a animar, qué no y por qué.
```

```prompt title="Revisar las animaciones que ya tienes"
Usa la skill review-animations para revisar las animaciones de <página o componente>. Dame la lista de lo que falla ordenada por importancia y arréglalo después de que te diga que sí.
```

Si no sabes cuál de sus skills toca, pídeselo a `ask-emil`: le describes lo que quieres y te dice cuál usar.

## Que tu web deje de parecer hecha con IA: Taste Skill

Taste Skill (su skill se llama `design-taste-frontend`) se define como "la skill anti-slop": le enseña a la IA a hacer webs profesionales en vez de la landing genérica de siempre. Trabaja con un solo sistema de diseño, una sección por pantalla, fotos e iconos reales, y antes de darte la página la revisa en un navegador real con un comprobador que la corrige (hasta tres rondas) mientras quede un fallo que se pueda arreglar.

Para eso necesita **Node 22 o superior** y **Chrome, Edge o Chromium** instalados. No usa claves de API.

```prompt title="Rediseñar con Taste Skill"
Usa la skill design-taste-frontend para rediseñar <tu página o tu web>. Es de <a qué se dedica el negocio, por ejemplo una cafetería o una app de facturación>. Mantén el stack que ya tiene el proyecto y, cuando acabes, pásale su comprobador en el navegador y enséñame lo que ha encontrado.
```

Funciona igual para una web desde cero: descríbele el negocio y deja que elija la paleta, la tipografía y el diseño de la portada.

## Impeccable y mi comando favorito: polish

Impeccable es la que uso para todo lo que diseño. Es una sola skill con 24 comandos: unos cambian el rumbo (`bolder`, `quieter`, `colorize`, `typeset` para la tipografía, `layout` para el espaciado y el ritmo, `animate`), otros revisan (`critique` puntúa la usabilidad y `audit` mira accesibilidad, rendimiento y responsive) y otros rematan. Va a la caza justo de lo que delata a la IA: Inter en todo, degradados de morado a azul y tarjetas dentro de tarjetas.

Se usan como `/impeccable <comando> <qué>`. La primera vez en cada proyecto, empieza por `init`: lee tu código, te pregunta solo lo que no puede deducir y lo guarda en `PRODUCT.md`, que el resto de comandos leen.

```prompt title="Arrancar Impeccable en un proyecto"
/impeccable init
```

Y mi favorito, `polish`: la pasada final antes de publicar. Lo lanzo cuando la web ya funciona y Claude la repasa entera y la deja fina.

```prompt title="Pulir antes de publicar"
/impeccable polish <la página o sección, por ejemplo la portada>
```

Cuanto más concreto el objetivo, mejor sale: una sección revisada a fondo gana a una página entera vista por encima. Si lo usas mucho, `/impeccable pin polish` te deja un atajo `/polish` propio.

Si quieres una revisión antes de cambiar nada, `/impeccable critique <qué>` te da la nota y lo que arreglar primero.

## Por qué las tres a la vez y globales

- **No se pisan.** Cada skill tiene su nombre: las de Emil (`animate`, `apple-design`...), `design-taste-frontend` e `impeccable`. El `animate` de Impeccable no choca con el de Emil porque es un comando dentro de Impeccable (`/impeccable animate`), no una skill aparte.
- **Globales** (`-g`) quiere decir que se instalan en tu carpeta de usuario y no en el proyecto, así que están en todos tus proyectos. Sin `-g`, el CLI las instala solo en la carpeta en la que estás.
- Impeccable tiene además su propio instalador (`npx impeccable install`), que configura un hook que revisa cada archivo de interfaz que edita el agente. Yo me quedo con la instalación global por `npx skills`, que es la misma para las tres; si quieres el hook, pídele a Claude que lo instale con el de Impeccable.

## Fuentes

Todo consultado el 6-dic-2026.

- Emil Kowalski, [repo emilkowalski/skills](https://github.com/emilkowalski/skills): instalación con `npx skills@latest add emilkowalski/skills` y lista de skills (`animate`, `apple-design`, `review-animations`, `emil-design-eng`, `ask-emil`...). Ficha de cada skill en [aiforui.dev/skills](https://aiforui.dev/skills).
- Leon, [repo Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) (licencia MIT, versión 2.5.1) y [tasteskill.dev](https://www.tasteskill.dev/): comando `npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"`, requisitos (Node 22+ y Chrome, Edge o Chromium) y comprobador en navegador.
- Paul Bakaus, [repo pbakaus/impeccable](https://github.com/pbakaus/impeccable) y [documentación de Impeccable](https://impeccable.style/docs): 24 comandos, `/impeccable init`, `/impeccable polish`, `pin`, instalación con `npx skills add pbakaus/impeccable` o con `npx impeccable install`.
- Vercel Labs, [CLI de skills](https://github.com/vercel-labs/skills) y su [referencia de comandos](https://github.com/vercel-labs/skills/blob/main/docs/commands.md): opciones `-g`, `-a`, `--skill` y `-y`, y requisito de Node.js 22.20 o superior. Directorio en [skills.sh](https://skills.sh).
