/** Safari e iOS piden el vídeo por rangos y los estáticos del Worker no los admiten: por eso
 * solo vale una URL https de fuera, que además hay que permitir en la CSP. */
export function mediaSrc(video: string | undefined): string {
  if (!video) return "";
  const url = URL.canParse(video) ? new URL(video) : undefined;
  if (url?.protocol !== "https:") {
    throw new Error(
      `\`video\` tiene que ser una URL https de un sitio que admita rangos, porque un fichero de \`public/\` no se reproduce en iPhone: ${video}`
    );
  }
  return `media-src 'self' ${url.origin}`;
}
