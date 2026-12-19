import { useState } from 'preact/hooks';
import { listarVideos } from '@/data/panel/consultas';
import type { EstadoContenido, VideoPanel, VisibilidadVideo } from '@/data/panel/modelos';
import { reloj } from '@/lib/duracion';
import { rutas } from '@/lib/rutas';
import { usePanel } from '../contexto';
import { srcFoto, visibilidades } from '../etiquetas';
import { useDatos } from '../ganchos';
import { MensajePagina } from './MensajePagina';
import { Encabezado } from './Encabezado';
import { nombreEstado } from './Estado';
import { Icono } from './Icono';
import { Marco } from './Marco';
import { Selector, type Opcion } from './Selector';
import { VistaVideo } from './VistaRapida';
import s from './PaginaVideos.module.css';

type Orden = 'recientes' | 'antiguos';

const opcionesVisibilidad: readonly Opcion<VisibilidadVideo | 'todas'>[] = [
  { valor: 'todas', etiqueta: 'Todas', resumen: 'todas' },
  ...(Object.keys(visibilidades) as VisibilidadVideo[]).map(valor => ({ valor, etiqueta: visibilidades[valor] })),
];

const opcionesEstado: readonly Opcion<EstadoContenido | 'todos'>[] = [
  { valor: 'todos', etiqueta: 'Todos', resumen: 'todos' },
  ...(['publicado', 'borrador', 'revision'] as const).map(valor => ({ valor, etiqueta: nombreEstado(valor) })),
];

const opcionesOrden: readonly Opcion<Orden>[] = [
  { valor: 'recientes', etiqueta: 'Más recientes', resumen: 'recientes' },
  { valor: 'antiguos', etiqueta: 'Más antiguos', resumen: 'antiguos' },
];

const normalizar = (texto: string) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export function PaginaVideos() {
  return <Marco seccion="videos" titulo="Canal de YouTube"><Videos /></Marco>;
}

function Videos() {
  const { cuenta, escritorio } = usePanel();
  const { datos, error } = useDatos(() => listarVideos(cuenta.escuelaId), [cuenta]);
  const [texto, escribir] = useState('');
  const [busqueda, buscar] = useState('');
  const [visibilidad, filtrarVisibilidad] = useState<VisibilidadVideo | 'todas'>('todas');
  const [estado, filtrarEstado] = useState<EstadoContenido | 'todos'>('todos');
  const [orden, cambiarOrden] = useState<Orden>('recientes');
  const [abierto, abrir] = useState<VideoPanel | null>(null);

  if (!escritorio) {
    return (
      <MensajePagina
        titulo="Para gestionar videos, usa un computador"
        texto="El canal de YouTube se administra desde una pantalla más grande. Tus videos te esperan en el panel del computador."
        volver={{ href: rutas.panel.resumen, etiqueta: 'Volver al resumen' }}
      />
    );
  }
  if (error) return <p role="alert">No pudimos cargar los videos. Vuelve a intentarlo en un momento.</p>;
  if (!datos) return null;

  const visibles = datos
    .filter(video =>
      (visibilidad === 'todas' || video.visibilidad === visibilidad)
      && (estado === 'todos' || video.estado === estado)
      && normalizar(`${video.titulo} ${video.publicacion?.titulo ?? ''}`).includes(normalizar(busqueda)))
    .toSorted((a, b) => (orden === 'recientes' ? b.subido.localeCompare(a.subido) : a.subido.localeCompare(b.subido)));
  const hayFiltros = Boolean(busqueda) || visibilidad !== 'todas' || estado !== 'todos';
  const quitarFiltros = () => { escribir(''); buscar(''); filtrarVisibilidad('todas'); filtrarEstado('todos'); };

  return (
    <div class={s.videos}>
      <Encabezado titulo="Canal de YouTube" />

      <form class={s.barra} role="search" onSubmit={evento => { evento.preventDefault(); buscar(texto.trim()); }}>
        <div class={s.buscador}>
          <Icono nombre="buscar" medida={22} />
          <label class={s.oculto} for="videos-busqueda">Buscar videos</label>
          <input
            id="videos-busqueda"
            type="search"
            autocomplete="off"
            placeholder="Buscar videos"
            value={texto}
            onInput={evento => {
              const valor = evento.currentTarget.value;
              escribir(valor);
              if (!valor) buscar('');
            }}
          />
          <button type="submit" class="boton boton--primary">Buscar</button>
        </div>
        <Selector id="videos-visibilidad" etiqueta="Visibilidad" opciones={opcionesVisibilidad} valor={visibilidad} alCambiar={filtrarVisibilidad} />
        <Selector id="videos-estado" etiqueta="Estado" opciones={opcionesEstado} valor={estado} alCambiar={filtrarEstado} />
        <Selector id="videos-orden" etiqueta="Orden" opciones={opcionesOrden} valor={orden} alCambiar={cambiarOrden} />
      </form>

      {visibles.length > 0 && (
        <ul class={s.lista} aria-label="Videos del canal">
          {visibles.map(video => (
            <li key={video.id} class={s.fila}>
              <img class={s.miniatura} src={srcFoto(video.portada)} alt="" width={150} height={84} />
              <div class={s.datos}>
                <h2>{video.titulo}</h2>
                <p>{reloj(video.duracionSegundos)} · {visibilidades[video.visibilidad]}</p>
              </div>
              <button type="button" class="boton boton--secondary" aria-haspopup="dialog" aria-label={`Ver video «${video.titulo}»`} onClick={() => abrir(video)}>
                <Icono nombre="reproducir" medida={20} />Ver video
              </button>
            </li>
          ))}
        </ul>
      )}
      {visibles.length === 0 && (
        <div class={s.vacio}>
          {hayFiltros
            ? (
              <>
                <p>No encontramos videos con esos filtros.</p>
                <button type="button" class="boton boton--secondary" onClick={quitarFiltros}>Quitar filtros</button>
              </>
            )
            : <p>Todavía no hay videos. Los que subas en una publicación aparecerán aquí.</p>}
        </div>
      )}

      {abierto && <VistaVideo video={abierto} alCerrar={() => abrir(null)} />}
    </div>
  );
}
