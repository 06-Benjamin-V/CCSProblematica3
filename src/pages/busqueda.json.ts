import type { APIRoute } from 'astro';
import { listarAlbumes, listarEscuelas, listarEspecies, listarPoemas, listarPublicaciones, listarTerritorios } from '@/data/publico/consultas';
import type { ResultadoBusqueda } from '@/lib/busqueda';
import { fechaCorta } from '@/lib/fechas';
import { rutas } from '@/lib/rutas';

/** Índice de la búsqueda global: el navegador lo pide al abrir el buscador. */
export const GET: APIRoute = async () => {
  const [publicaciones, poemas, albumes, territorios, escuelas] = await Promise.all([
    listarPublicaciones(), listarPoemas(), listarAlbumes(), listarTerritorios(), listarEscuelas(),
  ]);
  const especies = await Promise.all(territorios.map(async territorio => ({ territorio, lista: await listarEspecies(territorio.id) })));

  const indice: ResultadoBusqueda[] = [
    ...publicaciones.map(item => ({
      grupo: 'Publicaciones' as const,
      icono: 'documento' as const,
      titulo: item.titulo,
      meta: `${item.categoria} · ${fechaCorta(item.fecha, { anio: true })}`,
      escuelaId: item.escuelaId,
      href: rutas.publicacion(item.id),
      texto: [item.texto, item.bajada, item.autoria].filter(Boolean).join(' '),
    })),
    ...poemas.map(item => ({
      grupo: 'Poemas' as const,
      icono: 'libro' as const,
      titulo: item.titulo,
      meta: [item.autoria, item.curso].filter(Boolean).join(' · '),
      escuelaId: item.escuelaId,
      href: rutas.poema(item.id),
      texto: item.texto,
    })),
    ...territorios.map(item => ({
      grupo: 'Territorio y galería' as const,
      icono: 'ubicacion' as const,
      titulo: item.titulo,
      meta: `Territorio · ${item.ubicacion}`,
      escuelaId: item.escuelaId,
      href: rutas.territorio(item.id),
      texto: item.bajada,
    })),
    ...especies.flatMap(({ territorio, lista }) => lista.map(item => ({
      grupo: 'Territorio y galería' as const,
      icono: 'hoja' as const,
      titulo: item.nombreComun,
      meta: `Ficha de ${item.grupo}`,
      escuelaId: territorio.escuelaId,
      href: rutas.especie(territorio.id, item.id),
      texto: `${item.nombreCientifico} ${item.clase} ${item.resumen}`,
    }))),
    ...albumes.map(item => ({
      grupo: 'Territorio y galería' as const,
      icono: 'imagen' as const,
      titulo: item.titulo,
      meta: `Álbum · ${item.fotos.length} ${item.fotos.length === 1 ? 'fotografía' : 'fotografías'}`,
      escuelaId: item.escuelaId,
      href: rutas.album(item.id),
      texto: item.texto,
    })),
    ...escuelas.map(item => ({
      grupo: 'Escuelas' as const,
      icono: 'ubicacion' as const,
      titulo: item.titulo,
      meta: item.lugar,
      escuelaId: item.id,
      href: rutas.escuela(item.id),
      texto: item.texto,
    })),
  ];
  return new Response(JSON.stringify(indice), { headers: { 'Content-Type': 'application/json' } });
};
