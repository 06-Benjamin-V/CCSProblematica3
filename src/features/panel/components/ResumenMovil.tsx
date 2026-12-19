import type { Resumen } from '@/data/panel/consultas';
import type { Actividad } from '@/data/panel/modelos';
import { haceCuanto } from '@/lib/fechas';
import { rutas } from '@/lib/rutas';
import { usePanel } from '../contexto';
import { enMinuscula, escuelas } from '../etiquetas';
import { Encabezado } from './Encabezado';
import { Icono, type NombreIcono } from './Icono';
import s from './ResumenMovil.module.css';

function describir(actividad: Actividad): { icono: NombreIcono; titulo: string; detalle: string } {
  const detalle = `«${actividad.contenido}» · ${enMinuscula(haceCuanto(actividad.fecha))}`;
  switch (actividad.tipo) {
    case 'comentario': return { icono: 'comentario', titulo: `Comentario de ${escuelas[actividad.escuelaId].nombre}`, detalle: `En ${detalle}` };
    case 'hojas': return { icono: 'hoja', titulo: `${actividad.cantidad} ${actividad.cantidad === 1 ? 'hoja nueva' : 'hojas nuevas'}`, detalle: `En ${detalle}` };
    case 'publicado': return { icono: 'listo', titulo: 'Contenido publicado', detalle };
  }
}

export function ResumenMovil({ saludo, resumen }: { saludo: string; resumen: Resumen }) {
  const { cuenta, pendientes, abrir } = usePanel();
  const { indicadores, actividad } = resumen;
  const cantidad = pendientes.length;
  const cifras: { icono: NombreIcono; valor: number; etiqueta: string }[] = [
    { icono: 'listo', valor: indicadores.publicadas, etiqueta: 'Publicadas' },
    { icono: 'editar', valor: indicadores.borradores, etiqueta: 'Borradores' },
    { icono: 'reloj', valor: indicadores.enRevision, etiqueta: 'En revisión' },
    { icono: 'hoja', valor: indicadores.hojasDelMes, etiqueta: 'Hojas este mes' },
  ];

  const fila = (icono: NombreIcono, titulo: string, detalle: string) => (
    <>
      <span class={s.caja}><Icono nombre={icono} /></span>
      <span class={s.filaTexto}><strong>{titulo}</strong><span>{detalle}</span></span>
    </>
  );

  return (
    <div class={s.resumen}>
      <Encabezado titulo={saludo} texto={`Esto es lo que pasa hoy en ${escuelas[cuenta.escuelaId].nombre}.`} />

      {cantidad > 0 && (
        <section class={s.revisar} aria-labelledby="resumen-revisar">
          <h2 id="resumen-revisar">
            <Icono nombre="alerta" />{cantidad === 1 ? '1 comentario espera tu revisión' : `${cantidad} comentarios esperan tu revisión`}
          </h2>
          {cantidad === 1 && <p>{escuelas[pendientes[0].escuelaId].nombre} comentó en «{pendientes[0].contenido}».</p>}
          <a class="boton boton--primary" href={rutas.panel.comentarios}>Revisar ahora</a>
        </section>
      )}

      <ul class={s.cifras} aria-label="Cifras de tu escuela">
        {cifras.map(({ icono, valor, etiqueta }) => (
          <li key={etiqueta}><Icono nombre={icono} /><strong>{valor}</strong><span>{etiqueta}</span></li>
        ))}
      </ul>

      <section aria-labelledby="resumen-acciones">
        <h2 id="resumen-acciones" class={s.titulo}>Acciones rápidas</h2>
        <ul class={s.lista}>
          <li><a class={s.fila} href={rutas.panel.subirFotos}>{fila('imagen', 'Subir fotos a un álbum', 'Desde la galería del teléfono')}<Icono nombre="siguiente" medida={18} /></a></li>
          <li><a class={s.fila} href={rutas.panel.comentarios}>{fila('comentario', 'Revisar comentarios', cantidad === 0 ? 'Sin pendientes' : `${cantidad} ${cantidad === 1 ? 'pendiente' : 'pendientes'}`)}<Icono nombre="siguiente" medida={18} /></a></li>
          <li><button type="button" class={s.fila} aria-haspopup="dialog" onClick={() => abrir('computador')}>{fila('editar', 'Escribir o editar contenido', 'Disponible en computador')}<Icono nombre="siguiente" medida={18} /></button></li>
        </ul>
      </section>

      {actividad.length > 0 && (
        <section aria-labelledby="resumen-actividad">
          <h2 id="resumen-actividad" class={s.titulo}>Actividad reciente</h2>
          <ul class={s.lista}>
            {actividad.map(item => {
              const { icono, titulo, detalle } = describir(item);
              return <li key={item.id}><div class={s.fila}>{fila(icono, titulo, detalle)}</div></li>;
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
