// Contenidos locales para la portada y las fichas de demostración.
export interface Contenido {
  id: string;
  titulo: string;
  etiqueta: string;
  texto: string;
  foto?: string;
}
export const portada = '/media/inicio/Portada.webp';
export const presentacion = 'Dos comunidades escolares, una junto al humedal de Vegas de Chivilcán y otra frente al Lago Budi, comparten lo que aprenden, crean y cuidan.';
export const escuelas: Contenido[] = [
  { id: 'monte-verde', titulo: 'Escuela Reducción Monte Verde', etiqueta: 'Monte Verde · Temuco', texto: '14 publicaciones · 62 fotografías · 9 poemas', foto: '/media/inicio/EscuelaMonteVerde.webp' },
  { id: 'ruca-raqui', titulo: 'Escuela Ruca Raqui', etiqueta: 'Ruca Raqui · Lago Budi', texto: '11 publicaciones · 48 fotografías · 12 poemas', foto: '/media/inicio/EscuelaRucaRaqui.webp' },
];
export const publicaciones: Contenido[] = [
  { id: 'humedal', titulo: 'Aprender a escuchar el humedal', etiqueta: 'Monte Verde · Experiencias · 8 nov', texto: 'Una salida pedagógica para observar, conversar y reconocer la vida que nos rodea: aves, juncos y el agua que guarda memoria.', foto: '/media/inicio/Imagen.webp' },
  { id: 'memorias', titulo: 'Voces y memorias del Lago Budi', etiqueta: 'Ruca Raqui · Cultura · 6 nov', texto: 'La comunidad comparte sus recuerdos junto al lago.', foto: '/media/inicio/Miniatura.webp' },
  { id: 'ruka', titulo: 'Una visita para aprender junto a la ruka', etiqueta: 'Monte Verde · Cultura · 3 nov', texto: 'Una jornada para escuchar y aprender en comunidad.', foto: '/media/inicio/Miniatura1.webp' },
  { id: 'cisnes', titulo: 'Lo que aprendimos contando cisnes', etiqueta: 'Ruca Raqui · Biodiversidad · 29 oct', texto: 'Observamos las aves que habitan el borde del agua.', foto: portada },
];
export const poemas: Contenido[] = [
  { id: 'agua', titulo: 'Agua que guarda memoria', etiqueta: 'Monte Verde', texto: 'Agua que guarda memoria,\ncorre entre juncos y piedras,\nlleva la voz de mi escuela\nhasta la orilla del día.' },
  { id: 'aves', titulo: 'Donde viven las aves', etiqueta: 'Ruca Raqui', texto: 'En el borde del lago\nse escuchan voces,\naves que cuentan\nnuestros nombres.' },
  { id: 'semilla', titulo: 'La abuela y la semilla', etiqueta: 'Monte Verde', texto: 'Mi abuela guarda una semilla\nen la palma de su mano.\nMañana será verde\nlo que hoy sembramos.' },
  { id: 'isla', titulo: 'Camino a Isla Huapi', etiqueta: 'Ruca Raqui', texto: 'El camino se abre al agua.\nDesde la orilla miramos\nel cielo que cruza el lago.' },
];
export const albumes: Contenido[] = [
  { id: 'lago', titulo: 'Cruzar el lago', etiqueta: 'Ruca Raqui · 8 fotografías', texto: 'Miradas desde la orilla del Lago Budi.', foto: publicaciones[1].foto },
  { id: 'visita', titulo: 'Visita a la ruka', etiqueta: 'Monte Verde · 6 fotografías', texto: 'Una visita de nuestra comunidad escolar.', foto: publicaciones[2].foto },
  { id: 'manana', titulo: 'Una mañana junto al agua', etiqueta: 'Monte Verde · 12 fotografías', texto: 'Recuerdos de la salida al humedal.', foto: publicaciones[0].foto },
];
export const contenidos = [...escuelas, ...publicaciones, ...poemas, ...albumes];
