interface Seccion {
  titulo: string;
  texto: string;
}

interface Dforge {
  /** Lo único que hay que tocar para poner el vídeo: su URL https en un sitio que admita
   * rangos, como R2. En `public/` no se reproduce en iPhone. Vacío pinta el hueco. */
  video: string;
  incluye: { nombre: string; texto: string }[];
  pronto: Seccion;
  sesion: Seccion;
}

export const dforge: Dforge = {
  video: "",
  incluye: [
    { nombre: "Cortos", texto: "De una toma a cámara a un vertical con subtítulos." },
    { nombre: "Largos", texto: "Tu cara y tu pantalla, montadas en un horizontal." },
    { nombre: "Clips", texto: "Verticales sacados del largo ya montado." },
    { nombre: "Tu estilo", texto: "Al empezar defines cómo quieres que queden tus vídeos." },
    {
      nombre: "Tu propio agente",
      texto: "Lo maneja el agente de IA que ya tengas en tu ordenador.",
    },
    { nombre: "Mac y Linux", texto: "Es una app que descargas y usas en tu ordenador." },
  ],
  pronto: {
    titulo: "Próximamente: redes e ideas",
    texto:
      "La primera versión es solo el editor. Lo siguiente en lo que quiero trabajar es publicar en redes y sacar ideas para tus vídeos.",
  },
  sesion: {
    titulo: "Sesión de puesta en marcha conmigo",
    texto: "Extra de pago, precio al lanzar. Lo dejamos funcionando juntos en tu ordenador.",
  },
};
