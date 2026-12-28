import type { BloqueArticulo } from '@/data/publico/modelos';

export const enlaceValido = (href: string) => /^(https?:\/\/|mailto:)/i.test(href.trim());

const entidades: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' };
const decodificar = (texto: string) => texto.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, nombre: string) => entidades[nombre]!);
const escapar = (texto: string) => texto.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const cerrar = (nombre: string) => (nombre.startsWith('-') ? '' : `</${nombre}>`);

const equivalentes: Record<string, string> = { p: 'p', div: 'p', strong: 'strong', b: 'strong', a: 'a', ul: 'ul', ol: 'ul', li: 'li' };

export function limpiarHtmlGuardado(html: string): string {
  const abiertas: string[] = [];
  let salida = '';
  for (const parte of html.split(/(<[^>]*>)/)) {
    const etiqueta = /^<(\/?)([a-z0-9]+)([^>]*)>$/i.exec(parte);
    if (!etiqueta) {
      salida += escapar(decodificar(parte));
      continue;
    }
    const [, cierre, nombreOriginal, atributos] = etiqueta;
    const nombre = nombreOriginal!.toLowerCase();
    if (nombre === 'br') {
      if (!cierre) salida += '<br>';
      continue;
    }
    const permitida = equivalentes[nombre];
    if (!permitida) continue;
    if (cierre) {
      const posicion = abiertas.findLastIndex(abierta => abierta === permitida || abierta === `-${permitida}`);
      if (posicion === -1) continue;
      while (abiertas.length > posicion) salida += cerrar(abiertas.pop()!);
      continue;
    }
    if (permitida === 'a') {
      const href = decodificar(/href\s*=\s*("([^"]*)"|'([^']*)')/i.exec(atributos!)?.slice(2).find(valor => valor !== undefined) ?? '').trim();
      if (!enlaceValido(href)) {
        abiertas.push('-a');
        continue;
      }
      salida += `<a href="${escapar(href)}">`;
    } else {
      salida += `<${permitida}>`;
    }
    abiertas.push(permitida);
  }
  while (abiertas.length) salida += cerrar(abiertas.pop()!);
  return salida;
}

export const textoDeHtml = (html: string) =>
  decodificar(html.replace(/<br>|<\/(p|li)>/gi, ' ').replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();

/** Texto de un poema: un verso por línea y una línea en blanco entre estrofas. */
export const versosDeHtml = (html: string) =>
  decodificar(html.replace(/<br><\/(p|li)>|<br>|<\/(p|li)>/gi, '\n').replace(/<[^>]*>/g, ''))
    .split('\n').map(verso => verso.trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim();

export const textoDeBloque = (bloque: BloqueArticulo): string[] =>
  'texto' in bloque ? [bloque.texto] : bloque.tipo === 'texto' ? [textoDeHtml(bloque.html)] : [];
