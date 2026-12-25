import type { BloqueEditor, DocumentoEditor } from '@/data/panel/modelos';
import { escuelas } from '@/data/publico/mock';
import { textoDeHtml } from '@/lib/texto-enriquecido';
import { usePanel } from '../../contexto';
import { nombreEstado } from '../Estado';
import { textoCredito } from './Credito';
import { Reproductor } from './Reproductor';
import { limpiarHtml } from './texto';
import s from './Editor.module.css';

function Bloque({ bloque, poema }: { bloque: BloqueEditor; poema: boolean }) {
  switch (bloque.tipo) {
    case 'texto':
      if (bloque.formato === 'cita') {
        const texto = textoDeHtml(bloque.html);
        return texto ? (
          <figure class={s.citaVista}>
            <blockquote>“{texto}”</blockquote>
            {bloque.autor && <figcaption>{bloque.autor}</figcaption>}
          </figure>
        ) : null;
      }
      return bloque.formato === 'subtitulo'
        ? <h3 class={s.subtituloVista} dangerouslySetInnerHTML={{ __html: limpiarHtml(bloque.html) }} />
        : <div class={`${s.textoVista} ${poema ? s.poemaVista : ''}`} dangerouslySetInnerHTML={{ __html: limpiarHtml(bloque.html) }} />;
    case 'foto': {
      if (!bloque.imagen.src) return null;
      const pie = [bloque.pie, bloque.credito && textoCredito(bloque.credito)].filter(Boolean).join(' · ');
      return (
        <figure class={s.figuraVista} data-tamano={bloque.tamano}>
          <img src={bloque.imagen.src} alt={bloque.imagen.alt} />
          {pie && <figcaption>{pie}</figcaption>}
        </figure>
      );
    }
    case 'video':
      return (
        <figure class={s.figuraVista} data-tamano="completa">
          <video src={bloque.medio.src} controls preload="metadata" aria-label={bloque.pie || bloque.medio.nombre} />
          {bloque.pie && <figcaption>{bloque.pie}</figcaption>}
        </figure>
      );
    case 'audio':
      return (
        <figure class={s.figuraVista} data-tamano="completa">
          <Reproductor medio={bloque.medio} />
          {bloque.pie && <figcaption>{bloque.pie}</figcaption>}
        </figure>
      );
    case 'galeria':
      return (
        <ul class={s.mosaicoVista} style={{ '--columnas': bloque.columnas }}>
          {bloque.imagenes.map(imagen => <li key={imagen.id}><img src={imagen.src} alt={imagen.alt} /></li>)}
        </ul>
      );
  }
}

export function VistaPrevia({ documento }: { documento: DocumentoEditor }) {
  const { cuenta } = usePanel();
  const { tipo, datos, narracion } = documento;
  const escuela = escuelas.find(item => item.id === cuenta.escuelaId)?.titulo;
  const etiqueta = tipo === 'ficha' ? datos.grupo : tipo === 'poema' ? datos.formato : datos.categoria;
  const bajada = tipo === 'ficha' ? datos.nombreCientifico : documento.bajada;

  return (
    <>
      <article class={s.vista}>
        <p class={s.etiquetas}><span class={s.escuela}>{escuela}</span>{etiqueta}</p>
        <h2 class={s.tituloVista}>{documento.titulo.trim() || 'Sin título'}</h2>
        {bajada && <p class={`${s.bajadaVista} ${tipo === 'ficha' ? s.cientifico : ''}`}>{bajada}</p>}
        {datos.autoria && <p class={s.autoriaVista}><strong>{datos.autoria}</strong>{nombreEstado(documento.estado)}</p>}
        {documento.bloques.map(bloque => <Bloque key={bloque.id} bloque={bloque} poema={tipo === 'poema'} />)}
        {tipo === 'ficha' && datos.fuente && <p class={s.fuenteVista}>Fuente: {datos.fuente}</p>}
      </article>
      <aside class={s.lateral}>
        {narracion && <Reproductor medio={narracion} detalle="Narración de la comunidad" />}
      </aside>
    </>
  );
}
