import { albumes, escuelas, especies, poemas, publicaciones, territorios } from './mock';
import type { Contenido, EscuelaId, TerritorioId } from './modelos';

const contenidos: readonly Contenido[] = [...escuelas, ...publicaciones, ...poemas, ...albumes];

export function listarContenidos(): readonly Contenido[] {
  return contenidos;
}

export function listarEscuelas() {
  return escuelas;
}

export function listarPublicaciones(escuelaId?: EscuelaId) {
  return escuelaId ? publicaciones.filter(item => item.escuelaId === escuelaId) : publicaciones;
}

export function listarPoemas() {
  return poemas;
}

export function listarAlbumes() {
  return albumes;
}

export function obtenerTerritorio(escuelaId: EscuelaId) {
  return territorios.find(item => item.escuelaId === escuelaId);
}

export function listarEspecies(territorioId: TerritorioId) {
  return especies.filter(item => item.territorioId === territorioId);
}
