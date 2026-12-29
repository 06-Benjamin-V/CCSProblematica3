import { useRef, useState } from 'preact/hooks';
import { guardarPerfil, obtenerPerfil, publicarPerfil, subirImagen } from '@/data/panel/consultas';
import type { PerfilEscuela } from '@/data/panel/modelos';
import type { Escuela, Publicacion } from '@/data/publico/modelos';
import { fechaCorta } from '@/lib/fechas';
import { rutas } from '@/lib/rutas';
import { usePanel } from '../contexto';
import { srcFoto } from '../etiquetas';
import { useDatos } from '../ganchos';
import { AvisoBreve, avisoDeError, type Aviso as AvisoPanel } from './AvisoBreve';
import { Credito } from './editor/Credito';
import { MensajePagina } from './MensajePagina';
import { Icono } from './Icono';
import { Marco } from './Marco';
import { Selector, type Opcion } from './Selector';
import { Ventana } from './Ventana';
import '@/styles/campos.css';
import s from './PaginaPerfil.module.css';

type Orden = 'recientes' | 'antiguas';
type Dialogo = 'portada' | 'datos' | 'descripcion' | 'publicar' | 'enviado';

const POR_PAGINA = 4;

const opcionesOrden: readonly Opcion<Orden>[] = [
  { valor: 'recientes', etiqueta: 'Más recientes' },
  { valor: 'antiguas', etiqueta: 'Más antiguas' },
];

const borradorGuardado: AvisoPanel = { titulo: 'Borrador guardado', detalle: 'Publica los cambios para que se vean en la página pública.' };

export function PaginaPerfil() {
  return <Marco seccion="perfil" titulo="Perfil de la escuela" pantallaCompleta><Perfil /></Marco>;
}

function Perfil() {
  const { cuenta, escritorio } = usePanel();
  const { datos, error, cambiar } = useDatos(() => obtenerPerfil(cuenta.escuelaId), [cuenta]);
  const [dialogo, abrir] = useState<Dialogo | null>(null);
  const [aviso, avisar] = useState<AvisoPanel | null>(null);
  const [orden, ordenar] = useState<Orden>('recientes');

  if (!escritorio) {
    return (
      <MensajePagina
        titulo="Para editar el perfil, usa un computador"
        texto="El perfil de la escuela necesita una pantalla más grande. Tus cambios guardados te esperan en el panel del computador."
        volver={{ href: rutas.panel.resumen, etiqueta: 'Volver al resumen' }}
      />
    );
  }
  if (error) return <p role="alert">No pudimos cargar el perfil. Vuelve a intentarlo en un momento.</p>;
  if (!datos) return null;

  const { perfil, escuelas, publicaciones } = datos;
  const escuela = escuelas.find(item => item.id === cuenta.escuelaId)!;
  const otra = escuelas.find(item => item.id !== cuenta.escuelaId);
  const cerrar = () => abrir(null);

  const guardarBorrador = async (cambios: Partial<PerfilEscuela>) => {
    const nuevo = { ...perfil, ...cambios };
    try {
      await guardarPerfil(cuenta, nuevo);
    } catch {
      cerrar();
      avisar(avisoDeError);
      return;
    }
    cambiar({ ...datos, perfil: nuevo, sinPublicar: true });
    cerrar();
    avisar(borradorGuardado);
  };

  const publicar = async () => {
    try {
      await publicarPerfil(cuenta, perfil);
    } catch {
      cerrar();
      avisar(avisoDeError);
      return;
    }
    cambiar({ ...datos, perfil, sinPublicar: false });
    abrir('enviado');
  };

  return (
    <div class={s.perfil}>
      <header class={s.barra}>
        <a class={`boton boton--ghost ${s.volver}`} href={rutas.panel.resumen}>
          <span class={s.atras}><Icono nombre="flecha" /></span>Volver al panel
        </a>
        <h1>Perfil de la escuela</h1>
        <a class="boton boton--secondary" href={rutas.escuela(escuela.id)}>Ver página pública</a>
        <button type="button" class="boton boton--primary" aria-haspopup="dialog" onClick={() => abrir('publicar')}>Publicar cambios</button>
      </header>

      <Portada escuela={escuela} perfil={perfil} alAbrir={abrir} />
      <div class={s.pestanas}>
        <Pestanas escuela={escuela} />
        <Selector id="perfil-orden" etiqueta="Ordenar" opciones={opcionesOrden} valor={orden} alCambiar={ordenar} />
      </div>

      <div class={s.cuerpo}>
        <Publicaciones key={orden} escuela={escuela} publicaciones={publicaciones} orden={orden} />
        <aside class={s.lateral} aria-label={`Información de ${escuela.nombreCorto}`}>
          <button type="button" class={`boton boton--secondary ${s.editarFicha}`} aria-haspopup="dialog" onClick={() => abrir('descripcion')}>
            <Icono nombre="editar" medida={18} />Editar descripción y contacto
          </button>
          <section class={s.ficha} aria-labelledby="sobre-titulo">
            <h2 id="sobre-titulo">Sobre la escuela</h2>
            <p>{perfil.presentacion}</p>
            <dl>
              <div><dt>Ubicación</dt><dd>{perfil.ubicacion}</dd></div>
              <div><dt>Correo institucional</dt><dd>{perfil.correo || 'Sin definir'}</dd></div>
              <div><dt>Encargados que publican</dt><dd>{escuela.encargados} {escuela.encargados === 1 ? 'persona' : 'personas'}</dd></div>
            </dl>
          </section>
          {otra && (
            <section class={s.otra} aria-labelledby="otra-titulo">
              <img src={srcFoto(otra.foto)} alt="" width={360} height={200} />
              <div class={s.otraTexto} data-sobre-foto>
                <p>También en Trafkintu Kimün</p>
                <h2 id="otra-titulo">{otra.titulo}</h2>
                <a class="boton boton--light" href={rutas.escuela(otra.id)}>
                  Visitar {otra.nombreCorto} <Icono nombre="flecha" medida={18} />
                </a>
              </div>
            </section>
          )}
        </aside>
      </div>

      {dialogo === 'portada' && <CambiarPortada perfil={perfil} alCerrar={cerrar} alGuardar={guardarBorrador} />}
      {dialogo === 'datos' && <EditarDatos perfil={perfil} alCerrar={cerrar} alGuardar={guardarBorrador} />}
      {dialogo === 'descripcion' && <EditarDescripcion perfil={perfil} alCerrar={cerrar} alGuardar={guardarBorrador} />}
      {dialogo === 'publicar' && (
        <Ventana titulo="Publicar perfil" compacta alCerrar={cerrar}>
          <p class="ventana__texto">La página pública se actualizará al terminar el despliegue.</p>
          <div class="ventana__acciones">
            <button type="button" class="boton boton--primary" onClick={publicar}>Confirmar publicación</button>
          </div>
        </Ventana>
      )}
      {dialogo === 'enviado' && (
        <Ventana titulo="Cambios enviados" compacta alCerrar={cerrar}>
          <p class="ventana__texto">La actualización del perfil está en curso.</p>
          <div class="ventana__acciones">
            <button type="button" class="boton boton--primary" onClick={cerrar}>Volver al perfil</button>
          </div>
        </Ventana>
      )}
      <AvisoBreve aviso={aviso} alTerminar={() => avisar(null)} />
    </div>
  );
}

function Portada({ escuela, perfil, alAbrir }: { escuela: Escuela; perfil: PerfilEscuela; alAbrir: (dialogo: Dialogo) => void }) {
  return (
    <section class={s.portada} aria-labelledby="escuela-titulo">
      <img class={s.fondo} src={srcFoto(perfil.portada)} alt="" />
      <div class={s.velo} data-velo aria-hidden="true" />
      <div class={s.editar}>
        <button type="button" class="boton boton--secondary" aria-haspopup="dialog" onClick={() => alAbrir('portada')}>
          <Icono nombre="imagen" medida={18} />Cambiar portada
        </button>
        <button type="button" class="boton boton--secondary" aria-haspopup="dialog" onClick={() => alAbrir('datos')}>
          <Icono nombre="editar" medida={18} />Editar datos
        </button>
      </div>
      <div class={s.identidad}>
        <div class={s.identidadTexto} data-sobre-foto="bloque">
          <nav class={s.migas} aria-label="Ruta de navegación">
            <ol>
              <li><a href={rutas.inicio}>Inicio</a></li>
              <li><a href={rutas.escuelas}>Escuelas</a></li>
              <li><span aria-current="page">{escuela.nombreCorto}</span></li>
            </ol>
          </nav>
          <div class={s.nombre}>
            <img class={s.emblema} src={srcFoto(perfil.emblema)} alt="" width={88} height={88} />
            <h2 id="escuela-titulo">{perfil.titulo}</h2>
          </div>
          <p class={s.lugar}><Icono nombre="ubicacion" />{perfil.comuna} · {perfil.territorio}</p>
        </div>
        <a class="boton boton--primary boton--l" href={rutas.territorio(escuela.territorioId)}>
          Explorar el territorio <Icono nombre="flecha" medida={18} />
        </a>
      </div>
    </section>
  );
}

function Pestanas({ escuela }: { escuela: Escuela }) {
  const pestanas = [
    { etiqueta: 'Publicaciones', href: '#publicaciones', cantidad: escuela.totales.publicaciones, actual: true },
    { etiqueta: 'Fotografías', href: rutas.galeriaDe(escuela.id), cantidad: escuela.totales.fotografias },
    { etiqueta: 'Poemas', href: rutas.poemas, cantidad: escuela.totales.poemas },
    { etiqueta: 'Territorio', href: rutas.territorio(escuela.territorioId) },
    { etiqueta: 'Sobre la escuela', href: '#sobre-titulo' },
  ];
  return (
    <nav class={s.secciones} aria-label={`Secciones de ${escuela.nombreCorto}`}>
      <ul>
        {pestanas.map(pestana => (
          <li key={pestana.etiqueta}>
            <a href={pestana.href} aria-current={pestana.actual ? 'page' : undefined}>
              {pestana.etiqueta}
              {pestana.cantidad !== undefined && <span class={s.cantidad}>{pestana.cantidad}</span>}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Publicaciones({ escuela, publicaciones, orden }: { escuela: Escuela; publicaciones: readonly Publicacion[]; orden: Orden }) {
  const [pagina, irA] = useState(1);
  const seccion = useRef<HTMLElement>(null);

  const lista = publicaciones
    .filter(publicacion => publicacion.escuelaId === escuela.id)
    .toSorted((a, b) => (orden === 'recientes' ? b.fecha.localeCompare(a.fecha) : a.fecha.localeCompare(b.fecha)));
  const total = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
  const visibles = lista.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const cambiarPagina = (nueva: number) => {
    irA(nueva);
    seccion.current?.scrollIntoView({ block: 'start' });
  };

  return (
    <section ref={seccion} id="publicaciones" class={s.publicaciones} aria-labelledby="publicaciones-titulo">
      <div class={s.publicacionesBarra}>
        <h2 id="publicaciones-titulo" class={s.oculto}>Publicaciones de {escuela.nombreCorto}</h2>
        <a class="boton boton--ghost" href={rutas.panel.contenidos}><Icono nombre="documento" medida={18} />Gestionar publicaciones</a>
      </div>
      {lista.length === 0
        ? <p class={s.sinPublicaciones}>Esta escuela todavía no tiene publicaciones.</p>
        : <ul class={s.grilla}>{visibles.map(publicacion => <li key={publicacion.id}><Tarjeta publicacion={publicacion} escuela={escuela.nombreCorto} /></li>)}</ul>}
      {total > 1 && (
        <nav class={s.paginacion} aria-label="Páginas de publicaciones">
          <button type="button" class="boton boton--secondary boton--icono" aria-label="Página anterior" disabled={pagina === 1} onClick={() => cambiarPagina(pagina - 1)}>
            <span class={s.atras}><Icono nombre="siguiente" /></span>
          </button>
          <ol>
            {Array.from({ length: total }, (_, indice) => indice + 1).map(numero => (
              <li key={numero}>
                <button type="button" class={s.pagina} aria-label={`Página ${numero}`} aria-current={numero === pagina ? 'page' : undefined} onClick={() => cambiarPagina(numero)}>
                  {numero}
                </button>
              </li>
            ))}
          </ol>
          <button type="button" class="boton boton--secondary boton--icono" aria-label="Página siguiente" disabled={pagina === total} onClick={() => cambiarPagina(pagina + 1)}>
            <Icono nombre="siguiente" />
          </button>
        </nav>
      )}
    </section>
  );
}

function Tarjeta({ publicacion, escuela }: { publicacion: Publicacion; escuela: string }) {
  return (
    <article class={s.tarjeta}>
      <div class={s.media}>
        <img src={srcFoto(publicacion.foto)} alt="" width={420} height={280} />
        {publicacion.narracion && <span class={s.insignia} data-sobre-foto><Icono nombre="audio" medida={16} />Con audio</span>}
      </div>
      <div class={s.meta}>
        <span class={s.escuela} data-escuela={publicacion.escuelaId}>{escuela}</span>
        <span>{publicacion.categoria} · <time dateTime={publicacion.fecha}>{fechaCorta(publicacion.fecha, { anio: true })}</time></span>
      </div>
      <h3><a href={rutas.publicacion(publicacion.id)}>{publicacion.titulo}</a></h3>
      <p class={s.resumen}>{publicacion.texto}</p>
    </article>
  );
}

interface PropsEdicion {
  perfil: PerfilEscuela;
  alCerrar: () => void;
  alGuardar: (cambios: Partial<PerfilEscuela>) => Promise<void>;
}

function SubirImagen({ etiqueta, icono, alSubir }: { etiqueta: string; icono: 'imagen' | 'subir'; alSubir: (src: string) => void }) {
  const { cuenta } = usePanel();
  const [subiendo, cambiarSubiendo] = useState(false);
  const [fallo, cambiarFallo] = useState(false);
  const subir = async (archivo: File | undefined) => {
    if (!archivo) return;
    cambiarSubiendo(true);
    cambiarFallo(false);
    try {
      alSubir(await subirImagen(cuenta, archivo));
    } catch {
      cambiarFallo(true);
    } finally {
      cambiarSubiendo(false);
    }
  };
  return (
    <>
    <label class={`boton boton--secondary ${s.subir}`} data-subiendo={subiendo}>
      {icono === 'subir' ? <span class={s.arriba}><Icono nombre="flecha" medida={18} /></span> : <Icono nombre="imagen" medida={18} />}
      {subiendo ? 'Subiendo…' : etiqueta}
      <input
        class={s.oculto}
        type="file"
        accept="image/*"
        disabled={subiendo}
        onChange={evento => { subir(evento.currentTarget.files?.[0]); evento.currentTarget.value = ''; }}
      />
    </label>
    {fallo && <p class="campo__error" role="alert">No pudimos subir la imagen. Prueba con una JPG o PNG.</p>}
    </>
  );
}

type Errores<T extends string> = Partial<Record<T, string>>;

function Campo({ id, etiqueta, valor, error, modo, placeholder = '', alCambiar }: {
  id: string;
  etiqueta: string;
  valor: string;
  error?: string;
  modo?: 'email' | 'url';
  placeholder?: string;
  alCambiar: (valor: string) => void;
}) {
  return (
    <div class="campo">
      <label for={id}>{etiqueta}</label>
      <input
        id={id}
        inputMode={modo}
        value={valor}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onInput={evento => alCambiar(evento.currentTarget.value)}
      />
      {error && <p id={`${id}-error`} class="campo__error">{error}</p>}
    </div>
  );
}

function enviar<T extends string>(evento: SubmitEvent, errores: Errores<T>, guardar: () => void) {
  evento.preventDefault();
  if (Object.keys(errores).length === 0) {
    guardar();
    return;
  }
  const formulario = evento.currentTarget as HTMLFormElement;
  requestAnimationFrame(() => formulario.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
}

function CambiarPortada({ perfil, alCerrar, alGuardar }: PropsEdicion) {
  const [portada, cambiarPortada] = useState(perfil.portada);
  const [credito, cambiarCredito] = useState(perfil.creditoPortada);
  const [revisar, marcarRevision] = useState(false);
  const errores: Errores<'alt'> = !portada.alt.trim() ? { alt: 'Describe la imagen para quienes no pueden verla.' } : {};

  return (
    <Ventana titulo="Cambiar portada" alCerrar={alCerrar}>
      <form
        class={s.formulario}
        noValidate
        onSubmit={evento => { marcarRevision(true); enviar(evento, errores, () => alGuardar({ portada, creditoPortada: credito })); }}
      >
        <img class={s.vistaPortada} src={srcFoto(portada)} alt="" width={560} height={220} />
        <SubirImagen etiqueta="Seleccionar imagen" icono="subir" alSubir={src => cambiarPortada({ src, alt: '' })} />
        <Campo
          id="portada-alt"
          etiqueta="Texto alternativo"
          valor={portada.alt}
          error={revisar ? errores.alt : undefined}
          alCambiar={alt => cambiarPortada({ ...portada, alt })}
        />
        <Credito credito={credito} alCambiar={cambiarCredito} />
        <div class="ventana__acciones">
          <button type="submit" class="boton boton--primary">Guardar borrador</button>
        </div>
      </form>
    </Ventana>
  );
}

function EditarDatos({ perfil, alCerrar, alGuardar }: PropsEdicion) {
  const [datos, cambiar] = useState({ titulo: perfil.titulo, comuna: perfil.comuna, territorio: perfil.territorio, enlace: perfil.enlace });
  const [emblema, cambiarEmblema] = useState(perfil.emblema);
  const [revisar, marcarRevision] = useState(false);
  const errores: Errores<keyof typeof datos> = {};
  if (!datos.titulo.trim()) errores.titulo = 'Escribe el nombre de la escuela.';
  if (!datos.comuna.trim()) errores.comuna = 'Escribe la comuna.';
  if (!datos.territorio.trim()) errores.territorio = 'Escribe el territorio.';
  if (datos.enlace.trim() && !/^https?:\/\/\S+\.\S+/.test(datos.enlace.trim())) errores.enlace = 'Escribe una dirección que empiece con https://';
  const mostrar = revisar ? errores : {};
  const campo = (clave: keyof typeof datos) => (valor: string) => cambiar({ ...datos, [clave]: valor });

  return (
    <Ventana titulo="Editar datos de la escuela" alCerrar={alCerrar}>
      <form
        class={s.formulario}
        noValidate
        onSubmit={evento => {
          marcarRevision(true);
          enviar(evento, errores, () => alGuardar({
            titulo: datos.titulo.trim(),
            comuna: datos.comuna.trim(),
            territorio: datos.territorio.trim(),
            enlace: datos.enlace.trim(),
            emblema,
          }));
        }}
      >
        <div class={s.cambiarEmblema}>
          <img src={srcFoto(emblema)} alt="" width={56} height={56} />
          <SubirImagen etiqueta="Cambiar emblema" icono="imagen" alSubir={src => cambiarEmblema({ src, alt: emblema.alt })} />
        </div>
        <Campo id="datos-titulo" etiqueta="Nombre de la escuela" valor={datos.titulo} error={mostrar.titulo} alCambiar={campo('titulo')} />
        <Campo id="datos-comuna" etiqueta="Comuna" valor={datos.comuna} error={mostrar.comuna} alCambiar={campo('comuna')} />
        <Campo id="datos-territorio" etiqueta="Territorio" valor={datos.territorio} error={mostrar.territorio} alCambiar={campo('territorio')} />
        <Campo id="datos-enlace" etiqueta="Enlace institucional" modo="url" placeholder="https://…" valor={datos.enlace} error={mostrar.enlace} alCambiar={campo('enlace')} />
        <div class="ventana__acciones">
          <button type="submit" class="boton boton--primary">Guardar borrador</button>
        </div>
      </form>
    </Ventana>
  );
}

function EditarDescripcion({ perfil, alCerrar, alGuardar }: PropsEdicion) {
  const [datos, cambiar] = useState({ presentacion: perfil.presentacion, ubicacion: perfil.ubicacion, correo: perfil.correo });
  const [revisar, marcarRevision] = useState(false);
  const errores: Errores<keyof typeof datos> = {};
  if (!datos.presentacion.trim()) errores.presentacion = 'Escribe una descripción breve de la escuela.';
  if (!datos.ubicacion.trim()) errores.ubicacion = 'Escribe la ubicación.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo.trim())) errores.correo = 'Escribe un correo como nombre@escuela.cl';
  const mostrar = revisar ? errores : {};

  return (
    <Ventana titulo="Editar descripción y contacto" alCerrar={alCerrar}>
      <form
        class={s.formulario}
        noValidate
        onSubmit={evento => {
          marcarRevision(true);
          enviar(evento, errores, () => alGuardar({
            presentacion: datos.presentacion.trim(),
            ubicacion: datos.ubicacion.trim(),
            correo: datos.correo.trim(),
          }));
        }}
      >
        <div class="campo">
          <label for="descripcion-presentacion">Descripción</label>
          <textarea
            id="descripcion-presentacion"
            value={datos.presentacion}
            aria-invalid={Boolean(mostrar.presentacion)}
            aria-describedby={mostrar.presentacion ? 'descripcion-presentacion-error' : undefined}
            onInput={evento => cambiar({ ...datos, presentacion: evento.currentTarget.value })}
          />
          {mostrar.presentacion && <p id="descripcion-presentacion-error" class="campo__error">{mostrar.presentacion}</p>}
        </div>
        <Campo id="descripcion-ubicacion" etiqueta="Ubicación" valor={datos.ubicacion} error={mostrar.ubicacion} alCambiar={ubicacion => cambiar({ ...datos, ubicacion })} />
        <Campo id="descripcion-correo" etiqueta="Correo de contacto" modo="email" valor={datos.correo} error={mostrar.correo} alCambiar={correo => cambiar({ ...datos, correo })} />
        <div class="ventana__acciones">
          <button type="submit" class="boton boton--primary">Guardar borrador</button>
        </div>
      </form>
    </Ventana>
  );
}
