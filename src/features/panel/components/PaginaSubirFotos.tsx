import { useEffect, useRef, useState } from 'preact/hooks';
import { enviarFotos, listarAlbumes, subirImagen } from '@/data/panel/consultas';
import type { ContenidoPanel, CreditoImagen, ImagenEditor } from '@/data/panel/modelos';
import { rutas } from '@/lib/rutas';
import { usePanel } from '../contexto';
import { useDatos } from '../ganchos';
import { Credito } from './editor/Credito';
import { Encabezado } from './Encabezado';
import { Icono } from './Icono';
import { Marco } from './Marco';
import { MensajePagina } from './MensajePagina';
import { Selector } from './Selector';
import s from './PaginaSubirFotos.module.css';

const MAXIMO = 12;

const fotos = (cantidad: number) => `${cantidad} ${cantidad === 1 ? 'foto' : 'fotos'}`;

export function PaginaSubirFotos() {
  return <Marco seccion="fotos" titulo="Subir fotos"><SubirFotos /></Marco>;
}

function SubirFotos() {
  const { cuenta } = usePanel();
  const { datos, error } = useDatos(() => listarAlbumes(cuenta), [cuenta]);
  const [enviadas, confirmar] = useState<{ cantidad: number; album: ContenidoPanel } | null>(null);

  if (error) return <p role="alert">No pudimos cargar los álbumes. Vuelve a intentarlo en un momento.</p>;
  if (!datos) return null;
  if (!datos.length) {
    return (
      <MensajePagina
        titulo="Todavía no hay álbumes"
        texto="Crea el primer álbum desde un computador. Después podrás sumarle fotos desde aquí."
        volver={{ href: rutas.panel.resumen, etiqueta: 'Volver al resumen' }}
      />
    );
  }
  if (enviadas) return <FotosEnviadas {...enviadas} alSubirMas={() => confirmar(null)} />;
  return <Formulario albumes={datos} alEnviar={(cantidad, album) => confirmar({ cantidad, album })} />;
}

function Formulario({ albumes, alEnviar }: { albumes: readonly ContenidoPanel[]; alEnviar: (cantidad: number, album: ContenidoPanel) => void }) {
  const { cuenta } = usePanel();
  const [albumId, elegirAlbum] = useState(albumes[0]!.id);
  const [imagenes, cambiarImagenes] = useState<readonly ImagenEditor[]>([]);
  const [credito, cambiarCredito] = useState<CreditoImagen>();
  const [ocupado, ocupar] = useState<'subiendo' | 'enviando' | null>(null);
  const [revisar, marcarRevision] = useState(false);
  const [problema, avisar] = useState('');
  const album = albumes.find(opcion => opcion.id === albumId)!;
  const enBorrador = album.estado === 'borrador';
  const formulario = useRef<HTMLFormElement>(null);
  const selector = useRef<HTMLInputElement>(null);

  const agregar = async (archivos: readonly File[]) => {
    if (!archivos.length) return;
    const admitidos = archivos.slice(0, MAXIMO - imagenes.length);
    let fallidas = 0;
    ocupar('subiendo');
    avisar('');
    // De a una, para no agotar la memoria del teléfono.
    for (const archivo of admitidos) {
      try {
        const src = await subirImagen(cuenta, archivo);
        cambiarImagenes(actuales => [...actuales, { id: crypto.randomUUID(), src, alt: '' }]);
      } catch {
        fallidas += 1;
      }
    }
    const sobrantes = archivos.length - admitidos.length;
    avisar([
      sobrantes > 0 && `Puedes enviar ${MAXIMO} fotos como máximo: ${fotos(sobrantes)} no se ${sobrantes === 1 ? 'agregó' : 'agregaron'}.`,
      fallidas > 0 && `No pudimos abrir ${fotos(fallidas)}. Prueba con una imagen JPG o PNG.`,
    ].filter(Boolean).join(' '));
    ocupar(null);
  };

  const quitar = (id: string) => {
    cambiarImagenes(imagenes.filter(imagen => imagen.id !== id));
    avisar('');
    requestAnimationFrame(() => selector.current?.focus());
  };

  const enviar = async () => {
    if (ocupado) return;
    if (!imagenes.length) {
      avisar('Agrega al menos una foto.');
      selector.current?.focus();
      return;
    }
    if (imagenes.some(imagen => !imagen.alt.trim())) {
      marcarRevision(true);
      requestAnimationFrame(() => formulario.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    ocupar('enviando');
    avisar('');
    try {
      await enviarFotos(cuenta, { albumId, fotos: imagenes, credito });
      alEnviar(imagenes.length, album);
    } catch {
      avisar(`No pudimos ${enBorrador ? 'agregar' : 'publicar'} las fotos. Vuelve a intentarlo.`);
      ocupar(null);
    }
  };

  return (
    <form ref={formulario} class={s.formulario} noValidate onSubmit={evento => { evento.preventDefault(); enviar(); }}>
      <div>
        <a class={s.volver} href={rutas.panel.resumen}>← Volver al resumen</a>
        <Encabezado titulo="Subir fotos a un álbum" texto={`Seleccionadas: ${imagenes.length} de ${MAXIMO} como máximo.`} />
      </div>

      <div class={s.album}>
        <Selector
          id="fotos-album"
          etiqueta="Álbum"
          opciones={albumes.map(album => ({ valor: album.id, etiqueta: album.titulo }))}
          valor={albumId}
          alCambiar={elegirAlbum}
        />
      </div>

      <section class={s.seccion} aria-labelledby="fotos-seleccionadas">
        <h2 id="fotos-seleccionadas">Fotos seleccionadas</h2>
        <ul class={s.cuadricula}>
          {imagenes.map((imagen, indice) => (
            <li key={imagen.id}>
              <img src={imagen.src} alt={imagen.alt} />
              <button type="button" class={s.quitar} aria-label={`Quitar la foto ${indice + 1}`} disabled={ocupado !== null} onClick={() => quitar(imagen.id)}>
                <span><Icono nombre="cerrar" medida={14} /></span>
              </button>
            </li>
          ))}
          <li hidden={imagenes.length >= MAXIMO}>
            <label class={s.agregar}>
              <span class={s.arriba}><Icono nombre="flecha" /></span>
              {ocupado === 'subiendo' ? 'Subiendo…' : 'Agregar'}
              <span class={s.oculto}> fotos</span>
              <input
                ref={selector}
                class={s.oculto}
                type="file"
                accept="image/*"
                multiple
                disabled={ocupado !== null}
                onChange={evento => { agregar([...evento.currentTarget.files ?? []]); evento.currentTarget.value = ''; }}
              />
            </label>
          </li>
        </ul>
        <p class="campo__error" role="alert">{problema}</p>
      </section>

      {imagenes.length > 0 && (
        <section class={s.seccion} aria-labelledby="fotos-descripciones">
          <h2 id="fotos-descripciones">Describe cada foto</h2>
          <p class={s.ayuda}>Ayuda a quienes usan lector de pantalla. Cuenta qué se ve, en pocas palabras.</p>
          {imagenes.map((imagen, indice) => {
            const falta = revisar && !imagen.alt.trim();
            const id = `foto-${imagen.id}`;
            return (
              <div key={imagen.id} class={s.descripcion}>
                <img src={imagen.src} alt="" />
                <div class="campo">
                  <label class={s.oculto} for={id}>Descripción de la foto {indice + 1}</label>
                  <textarea
                    id={id}
                    rows={1}
                    placeholder="Describe esta foto…"
                    value={imagen.alt}
                    required
                    aria-invalid={falta}
                    aria-describedby={falta ? `${id}-error` : undefined}
                    onInput={evento => {
                      const alt = evento.currentTarget.value;
                      cambiarImagenes(actuales => actuales.map(actual => (actual.id === imagen.id ? { ...actual, alt } : actual)));
                    }}
                  />
                  {falta && <p id={`${id}-error`} class={`campo__error ${s.falta}`}><Icono nombre="alerta" medida={14} />Falta la descripción</p>}
                </div>
              </div>
            );
          })}
        </section>
      )}

      <Credito credito={credito} alCambiar={cambiarCredito} />

      <div class={s.aviso}>
        <Icono nombre="info" medida={24} />
        <p><strong>{enBorrador ? 'Este álbum es un borrador: las fotos se verán cuando lo publiques.' : 'Las fotos se publican directamente en el álbum.'}</strong>Sube solo imágenes con autorización de las familias.</p>
      </div>

      <button type="submit" class={`boton boton--primary ${s.ancho}`} disabled={ocupado !== null}>
        {ocupado === 'enviando' ? (enBorrador ? 'Agregando…' : 'Publicando…') : enBorrador ? 'Agregar al borrador' : 'Publicar fotos'}
      </button>
    </form>
  );
}

function FotosEnviadas({ cantidad, album, alSubirMas }: { cantidad: number; album: ContenidoPanel; alSubirMas: () => void }) {
  const enBorrador = album.estado === 'borrador';
  const una = cantidad === 1;
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    scrollTo(0, 0);
    titulo.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div class={s.enviadas}>
      <span class={s.circulo}><Icono nombre="listo" medida={36} /></span>
      <h1 ref={titulo} tabIndex={-1}>
        {enBorrador
          ? (una ? 'Foto agregada al borrador' : 'Fotos agregadas al borrador')
          : (una ? 'Foto publicada' : 'Fotos publicadas')}
      </h1>
      <p>
        {una ? 'La foto se sumará' : `Las ${cantidad} fotos se sumarán`} a «{album.titulo}» en unos minutos.
        {enBorrador && ` ${una ? 'Se verá' : 'Se verán'} en el sitio cuando publiques el álbum.`}
      </p>
      <a class={`boton boton--primary ${s.ancho}`} href={rutas.panel.resumen}>Volver al resumen</a>
      <button type="button" class={`boton boton--secondary ${s.ancho}`} onClick={alSubirMas}>Subir más fotos</button>
    </div>
  );
}
