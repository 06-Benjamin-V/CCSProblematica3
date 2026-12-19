const escapar = (texto: string) => texto.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const escaparAtributo = (texto: string) => escapar(texto).replaceAll('"', '&quot;');

export const enlaceValido = (href: string) => /^(https?:\/\/|mailto:)/i.test(href.trim());

function limpiarNodo(nodo: Node): string {
  if (nodo.nodeType === Node.TEXT_NODE) return escapar(nodo.textContent ?? '');
  if (!(nodo instanceof Element)) return '';
  const interior = [...nodo.childNodes].map(limpiarNodo).join('');
  switch (nodo.tagName) {
    case 'BR': return '<br>';
    case 'B':
    case 'STRONG': return interior && `<strong>${interior}</strong>`;
    case 'A': {
      const href = nodo.getAttribute('href') ?? '';
      return enlaceValido(href) ? `<a href="${escaparAtributo(href.trim())}">${interior}</a>` : interior;
    }
    case 'UL':
    case 'OL': return interior && `<ul>${interior}</ul>`;
    case 'LI': return `<li>${interior}</li>`;
    case 'P':
    case 'DIV': return `<p>${interior}</p>`;
    default: return interior;
  }
}

/** Deja solo párrafos, saltos, negrita, enlaces y listas. */
export function limpiarHtml(html: string) {
  const cuerpo = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html').body;
  return [...cuerpo.childNodes].map(limpiarNodo).join('').replace(/^(<br>)+$/, '');
}

export function textoPlano(html: string) {
  return new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html').body.textContent?.trim() ?? '';
}
