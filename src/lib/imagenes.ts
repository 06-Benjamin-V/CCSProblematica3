/** Reduce una foto a WebP de hasta `ancho` píxeles antes de subirla. */
export async function comprimirImagen(archivo: File, ancho = 1600, calidad = 0.8): Promise<Blob> {
  const mapa = await createImageBitmap(archivo);
  const escala = Math.min(1, ancho / mapa.width);
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(mapa.width * escala);
  lienzo.height = Math.round(mapa.height * escala);
  lienzo.getContext('2d')!.drawImage(mapa, 0, 0, lienzo.width, lienzo.height);
  mapa.close();
  return new Promise((resolver, rechazar) =>
    lienzo.toBlob(blob => (blob ? resolver(blob) : rechazar(new Error('No se pudo comprimir la imagen'))), 'image/webp', calidad));
}

export const aDataUrl = (blob: Blob) => new Promise<string>((resolver, rechazar) => {
  const lector = new FileReader();
  lector.onload = () => resolver(lector.result as string);
  lector.onerror = () => rechazar(lector.error);
  lector.readAsDataURL(blob);
});

/** Duración en segundos de un archivo de audio o video. */
export const duracionDe = (src: string, tipo: 'audio' | 'video') => new Promise<number>(resolver => {
  const medio = document.createElement(tipo);
  medio.preload = 'metadata';
  medio.onloadedmetadata = () => resolver(Number.isFinite(medio.duration) ? Math.round(medio.duration) : 0);
  medio.onerror = () => resolver(0);
  medio.src = src;
});
