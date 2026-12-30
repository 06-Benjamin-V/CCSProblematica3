import type { Publicado } from './lecturas';
import { albumes, comentarios, escuelas, especies, poemas, publicaciones, territorios } from './mock';

const porFecha = (a: { fecha: string }, b: { fecha: string }) => b.fecha.localeCompare(a.fecha);

export const publicado: Publicado = {
  escuelas,
  especies,
  publicaciones: publicaciones.toSorted(porFecha),
  poemas: poemas.toSorted(porFecha),
  albumes: albumes.toSorted(porFecha),
};
export { territorios };
export const comentariosPublicos = comentarios.toSorted((a, b) => a.fecha.localeCompare(b.fecha));
