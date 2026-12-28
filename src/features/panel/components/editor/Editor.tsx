import { useEffect, useId, useRef, useState } from 'preact/hooks';
import { nuevoId } from '@/data/panel/documentos';
import { esConflicto, noExiste, subirImagen, subirMedio } from '@/data/panel/consultas';
import type { DocumentoEditor, TipoContenido } from '@/data/panel/modelos';
import { rutas } from '@/lib/rutas';
import { usePanel } from '../../contexto';
import { useConexion } from '../../ganchos';
import { dejarAviso } from '../AvisoBreve';
import { Icono } from '../Icono';
import { BarraEditor, type Modo } from './BarraEditor';
import { Bloques } from './Bloques';
import { Lateral } from './Lateral';
import { OtraVersion } from './OtraVersion';
import { listoParaPublicar, revisar } from './revision';
import { RevisarPublicar } from './RevisarPublicar';
import { SinConexion } from './SinConexion';
import { useAutoguardado } from './useAutoguardado';
import { VistaPrevia } from './VistaPrevia';
import '@/styles/campos.css';
import s from './Editor.module.css';

const etiquetaTitulo: Record<TipoContenido, string> = {
  publicacion: 'Título',
  album: 'Título del álbum',
  poema: 'Título',
  ficha: 'Nombre común',
};

const publicado: Record<TipoContenido, string> = {
  publicacion: 'Publicación publicada',
  album: 'Álbum publicado',
  poema: 'Poema publicado',
  ficha: 'Ficha publicada',
};

const ajustarAlto = (campo: HTMLTextAreaElement | null) => {
  if (!campo) return;
  campo.style.height = 'auto';
  campo.style.height = `${campo.scrollHeight}px`;
};

export function Editor({ inicial }: { inicial: DocumentoEditor }) {
  const { cuenta } = usePanel();
  const id = useId();
  const [documento, cambiar] = useState(inicial);
  const [modo, cambiarModo] = useState<Modo>('editar');
  const [revisando, abrirRevision] = useState(false);
  const [faltaTitulo, marcarTitulo] = useState(false);
  const [anuncio, anunciar] = useState('');
  const titulo = useRef<HTMLTextAreaElement>(null);
  const bajada = useRef<HTMLTextAreaElement>(null);
  const { estado: guardado, publicar: enviar } = useAutoguardado(cuenta, documento);
  const conectado = useConexion();
  const [sinConexion, avisarSinConexion] = useState(!conectado);
  const requisitos = revisar(documento);

  const actualizar = (cambios: Partial<DocumentoEditor>) => cambiar(anterior => ({ ...anterior, ...cambios }));

  useEffect(() => {
    ajustarAlto(titulo.current);
    ajustarAlto(bajada.current);
  }, [modo]);

  useEffect(() => {
    const direccion = new URL(location.href);
    if (guardado.tipo !== 'guardado' || guardado.fecha === inicial.guardado || direccion.searchParams.get('id') === documento.id) return;
    direccion.searchParams.set('id', documento.id);
    history.replaceState(null, '', direccion);
  }, [guardado]);

  useEffect(() => { avisarSinConexion(!conectado); }, [conectado]);

  const pedirPublicacion = () => {
    if (listoParaPublicar(documento)) { abrirRevision(true); return; }
    cambiarModo('editar');
    if (!documento.titulo.trim()) {
      marcarTitulo(true);
      requestAnimationFrame(() => titulo.current?.focus());
    } else {
      requestAnimationFrame(() => document.getElementById('antes-de-publicar')?.focus());
    }
  };

  const publicar = async () => {
    try {
      await enviar();
    } catch (error) {
      if (!esConflicto(error) && !noExiste(error)) throw error;
      abrirRevision(false);
      return;
    }
    dejarAviso({ titulo: publicado[documento.tipo], detalle: `«${documento.titulo.trim()}» aparecerá en el sitio en unos minutos.` });
    location.assign(rutas.panel.contenidos);
  };

  const subirFoto = async (archivo: File) => ({ id: nuevoId(), src: await subirImagen(cuenta, archivo), alt: '' });
  const ficha = documento.tipo === 'ficha';

  return (
    <div class={s.editor}>
      <BarraEditor documento={documento} guardado={guardado} modo={modo} alCambiarModo={cambiarModo} alPublicar={pedirPublicacion} />
      <div class={s.cuerpo}>
        {modo === 'vista'
          ? <VistaPrevia documento={documento} />
          : (
            <>
              <section class={s.lienzo} aria-label="Contenido">
                <div class={s.encabezadoTitulo} data-error={faltaTitulo}>
                  <label for={`${id}-titulo`}>{etiquetaTitulo[documento.tipo]}</label>
                  <span class={s.obligatorio}>Obligatorio</span>
                </div>
                <textarea
                  ref={titulo}
                  id={`${id}-titulo`}
                  class={s.titulo}
                  rows={1}
                  value={documento.titulo}
                  placeholder={ficha ? 'Escribe el nombre común' : 'Escribe el título'}
                  required
                  aria-invalid={faltaTitulo}
                  aria-describedby={faltaTitulo ? `${id}-titulo-error` : undefined}
                  onInput={evento => {
                    ajustarAlto(evento.currentTarget);
                    actualizar({ titulo: evento.currentTarget.value.replace(/\n/g, ' ') });
                    if (evento.currentTarget.value.trim()) marcarTitulo(false);
                  }}
                  onKeyDown={evento => { if (evento.key === 'Enter') evento.preventDefault(); }}
                />
                {faltaTitulo && (
                  <p id={`${id}-titulo-error`} class={s.errorTitulo}>
                    <Icono nombre="alerta" medida={16} />Escribe un título para poder publicar. Es lo primero que verán las familias.
                  </p>
                )}
                <textarea
                  ref={bajada}
                  class={`${s.bajada} ${ficha ? s.cientifico : ''}`}
                  rows={1}
                  aria-label={ficha ? 'Nombre científico' : documento.tipo === 'poema' ? 'Presentación breve' : 'Resumen breve'}
                  value={ficha ? documento.datos.nombreCientifico : documento.bajada}
                  placeholder={ficha ? 'Nombre científico' : documento.tipo === 'poema' ? 'Presentación breve (opcional)' : 'Agrega un resumen breve (opcional)'}
                  onInput={evento => {
                    ajustarAlto(evento.currentTarget);
                    const valor = evento.currentTarget.value;
                    actualizar(ficha ? { datos: { ...documento.datos, nombreCientifico: valor } } : { bajada: valor });
                  }}
                />
                <Bloques
                  tipo={documento.tipo}
                  bloques={documento.bloques}
                  alCambiar={bloques => actualizar({ bloques })}
                  alSubirImagen={subirFoto}
                  alSubirMedio={(archivo, tipo) => subirMedio(cuenta, archivo, tipo)}
                  alAnunciar={anunciar}
                />
              </section>
              <Lateral
                documento={documento}
                requisitos={requisitos}
                alCambiarDatos={datos => actualizar({ datos })}
                alCambiarNarracion={narracion => actualizar({ narracion })}
                alSubirNarracion={archivo => subirMedio(cuenta, archivo, 'audio')}
                alAnunciar={anunciar}
              />
            </>
          )}
      </div>
      <p class={s.oculto} role="status">{anuncio}</p>
      {sinConexion && !revisando && <SinConexion guardado={guardado} alCerrar={() => avisarSinConexion(false)} />}
      {(guardado.tipo === 'conflicto' || guardado.tipo === 'eliminado') && <OtraVersion documento={documento} eliminado={guardado.tipo === 'eliminado'} />}
      {revisando && <RevisarPublicar alPublicar={publicar} alCerrar={() => abrirRevision(false)} />}
    </div>
  );
}
