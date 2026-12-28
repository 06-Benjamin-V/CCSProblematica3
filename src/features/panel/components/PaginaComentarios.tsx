import { useMemo, useRef, useState } from 'preact/hooks';
import { aprobarComentario, listarComentarios, pedirEdicion, responderComentario, retirarComentario } from '@/data/panel/consultas';
import type { ComentarioPanel } from '@/data/panel/modelos';
import type { EscuelaId } from '@/data/publico/modelos';
import { autoria as unirAutoria } from '@/lib/autoria';
import { editadoHace } from '@/lib/fechas';
import { rutas } from '@/lib/rutas';
import { usePanel } from '../contexto';
import { escuelas } from '../etiquetas';
import { useDatos } from '../ganchos';
import { AvisoBreve, avisoDeError, type Aviso } from './AvisoBreve';
import { Encabezado } from './Encabezado';
import { Filtros } from './Filtros';
import { Icono } from './Icono';
import { Marco } from './Marco';
import { Selector, type Opcion } from './Selector';
import { Ventana } from './Ventana';
import '@/styles/campos.css';
import s from './PaginaComentarios.module.css';

type Vista = ComentarioPanel['estado'];
type Orden = 'recientes' | 'antiguos';
type Accion = 'responder' | 'retirar' | 'pedir';

const opcionesEscuela: readonly Opcion<EscuelaId | 'ambas'>[] = [
  { valor: 'ambas', etiqueta: 'Ambas', resumen: 'ambas' },
  ...(Object.keys(escuelas) as EscuelaId[]).map(id => ({ valor: id, etiqueta: escuelas[id].nombre })),
];

const opcionesOrden: readonly Opcion<Orden>[] = [
  { valor: 'recientes', etiqueta: 'Más recientes', resumen: 'recientes' },
  { valor: 'antiguos', etiqueta: 'Más antiguos', resumen: 'antiguos' },
];

const normalizar = (texto: string) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const autoria = (comentario: ComentarioPanel) => unirAutoria(comentario.autor, comentario.cargo, `Escuela ${escuelas[comentario.escuelaId].nombre}`);

export function PaginaComentarios() {
  return <Marco seccion="comentarios" titulo="Comentarios"><Comentarios /></Marco>;
}

function Comentarios() {
  const { cuenta, escritorio, actualizarPendientes } = usePanel();
  const { datos, error, cambiar } = useDatos(() => listarComentarios(cuenta.escuelaId), [cuenta]);
  const [texto, escribir] = useState('');
  const [busqueda, buscar] = useState('');
  const [escuela, filtrarEscuela] = useState<EscuelaId | 'ambas'>('ambas');
  const [publicacion, filtrarPublicacion] = useState('todas');
  const [orden, cambiarOrden] = useState<Orden>('recientes');
  const [vista, cambiarVista] = useState<Vista>('publicado');
  const [accion, elegirAccion] = useState<{ tipo: Accion; comentario: ComentarioPanel } | null>(null);
  const [aviso, avisar] = useState<Aviso | null>(null);
  const lista = useRef<HTMLDivElement>(null);

  const comentarios = datos ?? [];
  const pendientes = comentarios.filter(comentario => comentario.estado === 'pendiente').length;

  const opcionesPublicacion = useMemo<readonly Opcion<string>[]>(() => [
    { valor: 'todas', etiqueta: 'Todas', resumen: 'todas' },
    ...[...new Map(comentarios.map(comentario => [comentario.publicacionId, comentario.publicacion]))]
      .map(([valor, etiqueta]) => ({ valor, etiqueta })),
  ], [comentarios]);

  const opcionesVista: readonly Opcion<Vista>[] = [
    { valor: 'publicado', etiqueta: 'Publicados' },
    { valor: 'pendiente', etiqueta: pendientes > 0 ? `Por revisar · ${pendientes}` : 'Por revisar' },
  ];

  const visibles = comentarios
    .filter(comentario =>
      comentario.estado === vista
      && (escuela === 'ambas' || comentario.escuelaId === escuela)
      && (publicacion === 'todas' || comentario.publicacionId === publicacion)
      && normalizar(`${comentario.texto} ${comentario.publicacion} ${autoria(comentario)}`).includes(normalizar(busqueda)))
    .sort((a, b) => (orden === 'recientes' ? b.fecha.localeCompare(a.fecha) : a.fecha.localeCompare(b.fecha)));
  const hayFiltros = Boolean(busqueda) || escuela !== 'ambas' || publicacion !== 'todas';

  const quitarFiltros = () => { escribir(''); buscar(''); filtrarEscuela('ambas'); filtrarPublicacion('todas'); };

  const ejecutar = async (cambio: () => Promise<Aviso | void>, mensaje: Aviso, quitaTarjeta = false) => {
    elegirAccion(null);
    try {
      const otro = await cambio();
      const nuevos = await listarComentarios(cuenta.escuelaId);
      cambiar(() => nuevos);
      await actualizarPendientes();
      avisar(otro ?? mensaje);
    } catch {
      avisar(avisoDeError);
      return;
    }
    if (quitaTarjeta) lista.current?.focus();
  };

  const aprobar = (comentario: ComentarioPanel) => ejecutar(
    () => aprobarComentario(cuenta, comentario.id),
    { titulo: 'Comentario aprobado', detalle: `Se verá en «${comentario.publicacion}» en unos minutos.` },
    true,
  );

  if (error) return <p role="alert">No pudimos cargar los comentarios. Vuelve a intentarlo en un momento.</p>;
  if (!datos) return null;

  return (
    <div class={s.comentarios}>
      {escritorio ? <Encabezado titulo="Comentarios" /> : <h1 class={s.oculto}>Comentarios</h1>}

      <form class={s.barra} role="search" onSubmit={evento => { evento.preventDefault(); buscar(texto.trim()); }}>
        <div class={s.buscador}>
          <Icono nombre="buscar" medida={22} />
          <label class={s.oculto} for="comentarios-busqueda">Buscar comentarios</label>
          <input
            id="comentarios-busqueda"
            type="search"
            autocomplete="off"
            placeholder="Buscar comentarios"
            value={texto}
            onInput={evento => {
              const valor = evento.currentTarget.value;
              escribir(valor);
              if (!valor) buscar('');
            }}
          />
          <button type="submit" class="boton boton--primary">Buscar</button>
        </div>
        <div class={s.selectores}>
          <Selector id="comentarios-escuela" etiqueta="Escuela" opciones={opcionesEscuela} valor={escuela} alCambiar={filtrarEscuela} />
          <Selector id="comentarios-publicacion" etiqueta="Publicación" opciones={opcionesPublicacion} valor={publicacion} alCambiar={filtrarPublicacion} />
          <Selector id="comentarios-orden" etiqueta="Orden" opciones={opcionesOrden} valor={orden} alCambiar={cambiarOrden} />
        </div>
      </form>

      <Filtros etiqueta="Estado de los comentarios" opciones={opcionesVista} valor={vista} alCambiar={cambiarVista} />

      <div ref={lista} class={s.lista} tabIndex={-1} aria-label={vista === 'publicado' ? 'Comentarios publicados' : 'Comentarios por revisar'}>
        {visibles.length > 0 && visibles.map(comentario => (
          <Tarjeta
            key={comentario.id}
            comentario={comentario}
            propio={comentario.escuelaId === cuenta.escuelaId}
            alAprobar={() => aprobar(comentario)}
            alElegir={tipo => elegirAccion({ tipo, comentario })}
          />
        ))}
        {visibles.length === 0 && hayFiltros && (
          <div class={s.vacio}>
            <p>No encontramos comentarios con esos filtros.</p>
            <button type="button" class="boton boton--secondary" onClick={quitarFiltros}>Quitar filtros</button>
          </div>
        )}
        {visibles.length === 0 && !hayFiltros && (vista === 'pendiente'
          ? (
            <div class={`${s.aviso} ${s.avisoListo}`} role="status">
              <Icono nombre="listo" medida={24} />
              <div>
                <strong>No hay comentarios por revisar</strong>
                <p>Los comentarios que pasan el filtro se publican automáticamente.</p>
              </div>
            </div>
          )
          : <div class={s.vacio}><p>Todavía no hay comentarios en las publicaciones de tu escuela.</p></div>)}
      </div>

      {accion?.tipo === 'retirar' && (
        <Ventana titulo={accion.comentario.estado === 'pendiente' ? 'Retirar comentario pendiente' : 'Retirar comentario'} compacta alCerrar={() => elegirAccion(null)}>
          <p class="ventana__texto">
            {accion.comentario.estado === 'pendiente' ? 'El comentario no se publicará.' : 'El comentario dejará de verse en la publicación.'}
          </p>
          <div class="ventana__acciones">
            <button
              type="button"
              class="boton boton--danger"
              onClick={() => ejecutar(
                () => retirarComentario(cuenta, accion.comentario.id),
                {
                  titulo: 'Comentario retirado',
                  detalle: accion.comentario.estado === 'pendiente' ? 'No se publicará.' : `Se quitará de «${accion.comentario.publicacion}» en unos minutos.`,
                },
                true,
              )}
            >
              Retirar
            </button>
          </div>
        </Ventana>
      )}
      {accion?.tipo === 'pedir' && (
        <Ventana titulo="Pedir edición" compacta alCerrar={() => elegirAccion(null)}>
          <p class="ventana__texto">El comentario seguirá pendiente hasta que se edite.</p>
          <div class="ventana__acciones">
            <button
              type="button"
              class="boton boton--primary"
              onClick={() => ejecutar(
                () => pedirEdicion(cuenta, accion.comentario.id),
                { titulo: 'Solicitud enviada', detalle: `Le pedimos a ${escuelas[accion.comentario.escuelaId].nombre} que edite su comentario.` },
              )}
            >
              Enviar solicitud
            </button>
          </div>
        </Ventana>
      )}
      {accion?.tipo === 'responder' && (
        <Responder
          comentario={accion.comentario}
          alCerrar={() => elegirAccion(null)}
          alPublicar={respuesta => ejecutar(
            async () => (await responderComentario(cuenta, accion.comentario, respuesta) === 'pendiente'
              ? { titulo: 'Respuesta por revisar', detalle: 'El filtro de lenguaje la retuvo. Se verá cuando la escuela que publicó la apruebe.' }
              : undefined),
            { titulo: 'Respuesta publicada', detalle: `Se verá en «${accion.comentario.publicacion}» en unos minutos, con el nombre de tu escuela.` },
          )}
        />
      )}
      <AvisoBreve aviso={aviso} alTerminar={() => avisar(null)} />
    </div>
  );
}

interface PropsTarjeta {
  comentario: ComentarioPanel;
  propio: boolean;
  alAprobar: () => void;
  alElegir: (accion: Accion) => void;
}

function Tarjeta({ comentario, propio, alAprobar, alElegir }: PropsTarjeta) {
  const pendiente = comentario.estado === 'pendiente';
  return (
    <article class={s.tarjeta} aria-label={`Comentario de ${autoria(comentario)}`}>
      <header class={s.cabecera}>
        <span class={s.avatar} data-propio={propio} aria-hidden="true">{escuelas[comentario.escuelaId].iniciales}</span>
        <div class={s.autor}>
          <strong>{autoria(comentario)}</strong>
          <span>
            {comentario.respondeA ? 'Respuesta en' : 'En'} «{comentario.publicacion}» · <time dateTime={comentario.fecha}>{editadoHace(comentario.fecha)}</time>
          </span>
        </div>
        {pendiente && (
          <span class={s.marca}><Icono nombre="alerta" medida={16} />{comentario.edicionPedida ? 'Edición pedida' : 'Pendiente'}</span>
        )}
      </header>
      <p class={s.texto}>{comentario.texto}</p>
      {pendiente && (
        <div class={s.aviso}>
          <Icono nombre="alerta" medida={24} />
          <div>
            <strong>Marcado por el filtro de lenguaje</strong>
            <p>{comentario.edicionPedida ? 'Pediste una edición. Seguirá pendiente hasta que se edite.' : 'La expresión marcada requiere revisión.'}</p>
          </div>
        </div>
      )}
      <div class={s.acciones}>
        {pendiente
          ? (
            <>
              <button type="button" class="boton boton--primary" onClick={alAprobar}>Aprobar en contexto</button>
              {!comentario.edicionPedida && (
                <button type="button" class="boton boton--secondary" aria-haspopup="dialog" onClick={() => alElegir('pedir')}>Pedir edición</button>
              )}
            </>
          )
          : (
            <>
              {!propio && <button type="button" class="boton boton--primary" aria-haspopup="dialog" onClick={() => alElegir('responder')}>Responder</button>}
              <a class="boton boton--secondary" href={`${rutas.publicacion(comentario.publicacionId)}#conversacion-titulo`}>Ver en la publicación</a>
            </>
          )}
        <button type="button" class="boton boton--ghost" aria-haspopup="dialog" onClick={() => alElegir('retirar')}>Retirar comentario</button>
      </div>
    </article>
  );
}

interface PropsResponder {
  comentario: ComentarioPanel;
  alCerrar: () => void;
  alPublicar: (respuesta: string) => void;
}

function Responder({ comentario, alCerrar, alPublicar }: PropsResponder) {
  const [respuesta, escribir] = useState('');
  const [error, marcarError] = useState(false);
  return (
    <Ventana titulo="Responder comentario" compacta alCerrar={alCerrar}>
      <p class="ventana__texto">Tu respuesta se publicará con tu nombre y el de tu escuela.</p>
      <form
        class={s.formulario}
        noValidate
        onSubmit={evento => {
          evento.preventDefault();
          if (!respuesta.trim()) { marcarError(true); evento.currentTarget.querySelector('textarea')?.focus(); return; }
          alPublicar(respuesta.trim());
        }}
      >
        <div class="campo">
          <label for="respuesta">Respuesta</label>
          <textarea
            id="respuesta"
            value={respuesta}
            maxLength={400}
            placeholder="Escribe tu respuesta…"
            aria-describedby="respuesta-contexto respuesta-error"
            aria-invalid={error}
            onInput={evento => { escribir(evento.currentTarget.value); if (error) marcarError(false); }}
          />
          <p id="respuesta-contexto" class={s.oculto}>Respondes a {autoria(comentario)}: {comentario.texto}</p>
          {error && <p id="respuesta-error" class="campo__error">Escribe una respuesta para publicarla.</p>}
        </div>
        <div class="ventana__acciones">
          <button type="submit" class="boton boton--primary">Publicar respuesta</button>
        </div>
      </form>
    </Ventana>
  );
}
