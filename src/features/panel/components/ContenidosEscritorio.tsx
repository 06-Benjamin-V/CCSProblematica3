import { useMemo, useRef, useState } from 'preact/hooks';
import type { ContenidoPanel, EstadoContenido, TipoContenido } from '@/data/panel/modelos';
import { fechaEdicion } from '@/lib/fechas';
import { rutas } from '@/lib/rutas';
import { srcFoto, tipos } from '../etiquetas';
import type { AccionesContenido } from './PaginaContenidos';
import { Encabezado } from './Encabezado';
import { Estado } from './Estado';
import { Filtros } from './Filtros';
import { Icono } from './Icono';
import { MasAcciones } from './MasAcciones';
import { Selector, type Opcion } from './Selector';
import { Ventana } from './Ventana';
import { VistaRapida } from './VistaRapida';
import s from './ContenidosEscritorio.module.css';

const POR_PAGINA = 6;

type Orden = 'recientes' | 'antiguos' | 'titulo';

const opcionesEstado: readonly Opcion<EstadoContenido | 'todos'>[] = [
  { valor: 'todos', etiqueta: 'Todos', resumen: 'todos' },
  { valor: 'publicado', etiqueta: 'Publicados', resumen: 'publicados' },
  { valor: 'borrador', etiqueta: 'Borradores', resumen: 'borradores' },
  { valor: 'revision', etiqueta: 'En revisión', resumen: 'en revisión' },
  { valor: 'retirado', etiqueta: 'Retirados', resumen: 'retirados' },
];

const opcionesOrden: readonly Opcion<Orden>[] = [
  { valor: 'recientes', etiqueta: 'Más recientes', resumen: 'recientes' },
  { valor: 'antiguos', etiqueta: 'Más antiguos', resumen: 'antiguos' },
  { valor: 'titulo', etiqueta: 'Título (A–Z)', resumen: 'título' },
];

const ordenar: Record<Orden, (a: ContenidoPanel, b: ContenidoPanel) => number> = {
  recientes: (a, b) => b.actualizado.localeCompare(a.actualizado),
  antiguos: (a, b) => a.actualizado.localeCompare(b.actualizado),
  titulo: (a, b) => a.titulo.localeCompare(b.titulo, 'es'),
};

const normalizar = (texto: string) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

interface Confirmacion {
  readonly accion: 'retirar' | 'eliminar';
  readonly contenido: ContenidoPanel;
}

function Miniatura({ contenido }: { contenido: ContenidoPanel }) {
  return contenido.foto
    ? <img class={s.miniatura} src={srcFoto(contenido.foto)} alt="" width={52} height={52} />
    : <span class={s.miniatura}><Icono nombre="documento" medida={22} /></span>;
}

export function ContenidosEscritorio({ contenidos, acciones }: { contenidos: readonly ContenidoPanel[]; acciones: AccionesContenido }) {
  const [texto, escribir] = useState('');
  const [busqueda, buscar] = useState('');
  const [estado, filtrarEstado] = useState<EstadoContenido | 'todos'>('todos');
  const [autor, filtrarAutor] = useState('todos');
  const [orden, cambiarOrden] = useState<Orden>('recientes');
  const [tipo, filtrarTipo] = useState<TipoContenido | 'todo'>('todo');
  const [pagina, irA] = useState(1);
  const [confirmacion, confirmar] = useState<Confirmacion | null>(null);
  const [vista, verRapido] = useState<ContenidoPanel | null>(null);
  const tabla = useRef<HTMLDivElement>(null);

  const conFiltro = <T,>(cambiar: (valor: T) => void) => (valor: T) => { cambiar(valor); irA(1); };

  const opcionesAutor = useMemo<readonly Opcion<string>[]>(() => [
    { valor: 'todos', etiqueta: 'Todos', resumen: 'todos' },
    ...[...new Set(contenidos.map(contenido => contenido.autor))].sort().map(nombre => ({ valor: nombre, etiqueta: nombre })),
  ], [contenidos]);

  const opcionesTipo: readonly Opcion<TipoContenido | 'todo'>[] = [
    { valor: 'todo', etiqueta: `Todo · ${contenidos.length}` },
    ...(Object.keys(tipos) as TipoContenido[]).map(clave => ({
      valor: clave,
      etiqueta: `${tipos[clave].plural} · ${contenidos.filter(contenido => contenido.tipo === clave).length}`,
    })),
  ];

  const filtrados = contenidos
    .filter(contenido =>
      (tipo === 'todo' || contenido.tipo === tipo)
      && (estado === 'todos' || contenido.estado === estado)
      && (autor === 'todos' || contenido.autor === autor)
      && normalizar(contenido.titulo).includes(normalizar(busqueda)))
    .sort(ordenar[orden]);
  const paginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const actual = Math.min(pagina, paginas);
  const visibles = filtrados.slice((actual - 1) * POR_PAGINA, actual * POR_PAGINA);
  const hayFiltros = Boolean(busqueda) || estado !== 'todos' || autor !== 'todos' || tipo !== 'todo';

  const quitarFiltros = () => {
    escribir(''); buscar(''); filtrarEstado('todos'); filtrarAutor('todos'); filtrarTipo('todo'); irA(1);
  };

  const ejecutar = async () => {
    if (!confirmacion) return;
    const { accion, contenido } = confirmacion;
    confirmar(null);
    await (accion === 'retirar' ? acciones.retirar(contenido) : acciones.eliminar(contenido));
    if (accion === 'eliminar') tabla.current?.focus();
  };

  const cambiarPagina = (numero: number) => {
    irA(numero);
    tabla.current?.scrollIntoView({ block: 'start' });
    tabla.current?.focus({ preventScroll: true });
  };

  return (
    <div class={s.contenidos}>
      <Encabezado titulo="Contenidos" texto="Publicaciones, álbumes, poemas y fichas de tu escuela en un solo lugar." />

      <form
        class={s.barra}
        role="search"
        onSubmit={evento => { evento.preventDefault(); buscar(texto.trim()); irA(1); }}
      >
        <div class={s.buscador}>
          <Icono nombre="buscar" medida={22} />
          <label class={s.oculto} for="contenidos-busqueda">Buscar contenidos por título</label>
          <input
            id="contenidos-busqueda"
            type="search"
            autocomplete="off"
            placeholder="Buscar por título"
            value={texto}
            onInput={evento => {
              const valor = evento.currentTarget.value;
              escribir(valor);
              if (!valor) { buscar(''); irA(1); }
            }}
          />
          <button type="submit" class="boton boton--primary">Buscar</button>
        </div>
        <div class={s.selectores}>
          <Selector id="contenidos-estado" etiqueta="Estado" opciones={opcionesEstado} valor={estado} alCambiar={conFiltro(filtrarEstado)} />
          <Selector id="contenidos-autor" etiqueta="Autor" opciones={opcionesAutor} valor={autor} alCambiar={conFiltro(filtrarAutor)} />
          <Selector id="contenidos-orden" etiqueta="Orden" opciones={opcionesOrden} valor={orden} alCambiar={conFiltro(cambiarOrden)} />
        </div>
      </form>

      <Filtros etiqueta="Tipo de contenido" opciones={opcionesTipo} valor={tipo} alCambiar={conFiltro(filtrarTipo)} />

      <div ref={tabla} class={s.tarjeta} tabIndex={-1} aria-label="Lista de contenidos">
        {visibles.length > 0
          ? (
            <table class={s.tabla}>
              <thead>
                <tr>
                  <th scope="col">Contenido</th>
                  <th scope="col" class={s.tipo}>Tipo</th>
                  <th scope="col" class={s.estado}>Estado</th>
                  <th scope="col" class={s.fecha}>Actualizado</th>
                  <th scope="col" class={s.acciones}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {visibles.map(contenido => {
                  const editar = rutas.panel.editar(contenido.tipo, contenido.id);
                  const datos = (
                    <>
                      <Miniatura contenido={contenido} />
                      <span class={s.texto}>
                        <strong>{contenido.titulo}</strong>
                        <span>{contenido.detalle}</span>
                      </span>
                    </>
                  );
                  return (
                    <tr key={contenido.id}>
                      <td>
                        {contenido.tipo === 'album'
                          ? <button type="button" class={s.contenido} aria-haspopup="dialog" onClick={() => verRapido(contenido)}>{datos}</button>
                          : <a class={s.contenido} href={editar}>{datos}</a>}
                      </td>
                      <td class={s.tipo}>{tipos[contenido.tipo].corto}</td>
                      <td class={s.estado}><Estado estado={contenido.estado} /></td>
                      <td class={s.fecha}><time dateTime={contenido.actualizado}>{fechaEdicion(contenido.actualizado)}</time></td>
                      <td class={s.acciones}>
                        <div>
                          <a class="boton boton--ghost" href={editar} aria-label={`Editar: ${contenido.titulo}`}>Editar</a>
                          <MasAcciones
                            contenido={contenido}
                            alDuplicar={() => acciones.duplicar(contenido)}
                            alRetirar={() => confirmar({ accion: 'retirar', contenido })}
                            alEliminar={() => confirmar({ accion: 'eliminar', contenido })}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )
          : (
            <div class={s.vacio}>
              {hayFiltros
                ? <><p>No encontramos contenidos con esos filtros.</p><button type="button" class="boton boton--secondary" onClick={quitarFiltros}>Quitar filtros</button></>
                : <p>Todavía no hay contenidos. Usa «Crear contenido» para empezar.</p>}
            </div>
          )}
      </div>

      {filtrados.length > 0 && (
        <div class={s.pie}>
          <p>Mostrando {visibles.length} de {filtrados.length}</p>
          {paginas > 1 && (
            <nav class={s.paginacion} aria-label="Páginas de contenidos">
              <button type="button" class="boton boton--secondary" disabled={actual === 1} onClick={() => cambiarPagina(actual - 1)}>Anterior</button>
              <button type="button" class="boton boton--secondary" disabled={actual === paginas} onClick={() => cambiarPagina(actual + 1)}>
                Siguiente <Icono nombre="flecha" />
              </button>
            </nav>
          )}
        </div>
      )}

      {confirmacion && (
        <Ventana titulo={confirmacion.accion === 'retirar' ? 'Retirar del sitio' : 'Eliminar contenido'} compacta alCerrar={() => confirmar(null)}>
          <p class="ventana__texto">
            {confirmacion.accion === 'retirar'
              ? 'Dejará de verse en el sitio público y quedará en «Retirados», donde podrás volver a publicarlo o eliminarlo.'
              : 'Se eliminará de forma permanente. Esta acción no se puede deshacer.'}
          </p>
          <div class="ventana__acciones">
            <button type="button" class="boton boton--danger" onClick={ejecutar}>
              {confirmacion.accion === 'retirar' ? 'Retirar' : 'Eliminar'}
            </button>
          </div>
        </Ventana>
      )}
      {vista && <VistaRapida contenido={vista} alCerrar={() => verRapido(null)} />}
    </div>
  );
}
