import { useId, useRef, useState } from 'preact/hooks';
import type { DatosEditor, DocumentoEditor, MedioEditor, TipoContenido } from '@/data/panel/modelos';
import { categoriasPublicacion } from '@/data/publico/modelos';
import { Icono } from '../Icono';
import { Reproductor } from './Reproductor';
import type { Requisito } from './revision';
import s from './Editor.module.css';

interface Campo {
  readonly clave: keyof DatosEditor;
  readonly etiqueta: string;
  readonly opciones?: readonly string[];
  readonly fecha?: boolean;
  readonly ayuda?: string;
  readonly ejemplo?: string;
}

const fecha: Campo = { clave: 'fecha', etiqueta: 'Fecha de publicación', fecha: true, ayuda: 'Si la dejas vacía, se usa el día en que se publique.' };

const campos: Record<TipoContenido, { titulo: string; campos: readonly Campo[] }> = {
  publicacion: {
    titulo: 'Datos de la publicación',
    campos: [
      { clave: 'categoria', etiqueta: 'Categoría', opciones: categoriasPublicacion },
      { clave: 'autoria', etiqueta: 'Autoría pública', ejemplo: 'Equipo de 5.º básico' },
      fecha,
    ],
  },
  album: {
    titulo: 'Datos del álbum',
    campos: [
      { clave: 'categoria', etiqueta: 'Categoría', opciones: categoriasPublicacion },
      { clave: 'autoria', etiqueta: 'Autoría pública', ejemplo: 'Equipo de 6.º básico' },
      fecha,
    ],
  },
  poema: {
    titulo: 'Datos del poema o relato',
    campos: [
      { clave: 'formato', etiqueta: 'Formato', opciones: ['Poema', 'Relato'] },
      { clave: 'autoria', etiqueta: 'Autoría', ejemplo: 'Colectiva · 5.º básico' },
      fecha,
    ],
  },
  ficha: {
    titulo: 'Datos de la ficha',
    campos: [
      { clave: 'grupo', etiqueta: 'Tipo', opciones: ['Flora', 'Fauna'] },
      { clave: 'clase', etiqueta: 'Clase', ejemplo: 'Ave, mamífero o planta' },
      { clave: 'nombreCientifico', etiqueta: 'Nombre científico', ejemplo: 'Schoenoplectus californicus' },
      { clave: 'fuente', etiqueta: 'Fuente', ejemplo: 'Guía de humedales de La Araucanía' },
    ],
  },
};

interface Props {
  documento: DocumentoEditor;
  requisitos: readonly Requisito[];
  alCambiarDatos: (datos: DatosEditor) => void;
  alCambiarNarracion: (narracion?: MedioEditor) => void;
  alSubirNarracion: (archivo: File) => Promise<MedioEditor>;
  alAnunciar: (mensaje: string) => void;
}

export function Lateral({ documento, requisitos, alCambiarDatos, alCambiarNarracion, alSubirNarracion, alAnunciar }: Props) {
  const id = useId();
  const archivo = useRef<HTMLInputElement>(null);
  const [subiendo, cambiarSubiendo] = useState(false);
  const { titulo, campos: lista } = campos[documento.tipo];
  const { datos, narracion } = documento;

  const subir = async (seleccionado?: File) => {
    if (!seleccionado) return;
    cambiarSubiendo(true);
    try {
      alCambiarNarracion(await alSubirNarracion(seleccionado));
      alAnunciar('Narración agregada');
    } catch {
      alAnunciar('No pudimos subir la narración. Vuelve a intentarlo.');
    } finally {
      cambiarSubiendo(false);
    }
  };

  return (
    <aside class={s.lateral} aria-label="Datos y revisión">
      <section class={s.tarjeta} aria-labelledby={`${id}-datos`}>
        <h2 id={`${id}-datos`}>{titulo}</h2>
        {lista.map(campo => (
          <div key={campo.clave} class="campo">
            <label for={`${id}-${campo.clave}`}>{campo.etiqueta}</label>
            {campo.opciones
              ? (
                <select id={`${id}-${campo.clave}`} value={datos[campo.clave]} onChange={evento => alCambiarDatos({ ...datos, [campo.clave]: evento.currentTarget.value })}>
                  {campo.opciones.map(opcion => <option key={opcion}>{opcion}</option>)}
                </select>
              )
              : (
                <input
                  id={`${id}-${campo.clave}`}
                  {...(campo.fecha ? { type: 'date' as const } : { type: 'text' as const, placeholder: campo.ejemplo && `Por ejemplo: ${campo.ejemplo}` })}
                  value={datos[campo.clave]}
                  aria-describedby={campo.ayuda && `${id}-${campo.clave}-ayuda`}
                  onInput={evento => alCambiarDatos({ ...datos, [campo.clave]: evento.currentTarget.value })}
                />
              )}
            {campo.ayuda && <p id={`${id}-${campo.clave}-ayuda`} class={s.ayuda}>{campo.ayuda}</p>}
          </div>
        ))}
      </section>

      <section class={s.tarjeta} aria-labelledby={`${id}-narracion`}>
        <h2 id={`${id}-narracion`}>Narración de audio</h2>
        {narracion
          ? (
            <>
              <Reproductor medio={narracion} />
              <div class="campo">
                <label for={`${id}-transcripcion`}>Transcripción</label>
                <textarea id={`${id}-transcripcion`} value={narracion.transcripcion} onInput={evento => alCambiarNarracion({ ...narracion, transcripcion: evento.currentTarget.value })} />
              </div>
              <button type="button" class="boton boton--secondary" onClick={() => { alCambiarNarracion(undefined); alAnunciar('Narración quitada'); }}>
                Quitar narración
              </button>
            </>
          )
          : (
            <button type="button" class={`boton boton--secondary ${s.subir}`} disabled={subiendo} onClick={() => archivo.current?.click()}>
              <Icono nombre="audio" />{subiendo ? 'Subiendo…' : 'Subir narración'}
            </button>
          )}
        <input ref={archivo} class={s.oculto} type="file" accept="audio/*" tabIndex={-1} aria-hidden="true" onChange={evento => { subir(evento.currentTarget.files?.[0]); evento.currentTarget.value = ''; }} />
      </section>

      <section id="antes-de-publicar" class={s.tarjeta} aria-labelledby={`${id}-revision`} tabIndex={-1}>
        <h2 id={`${id}-revision`}>Antes de publicar</h2>
        <ul class={s.requisitos}>
          {requisitos.map(requisito => (
            <li key={requisito.texto} data-estado={requisito.listo ? 'listo' : requisito.opcional ? 'opcional' : 'falta'}>
              <Icono nombre={requisito.listo ? 'listo' : requisito.opcional ? 'info' : 'alerta'} medida={18} />
              {requisito.texto}
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}
