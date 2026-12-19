import type { Resumen } from '@/data/panel/consultas';
import type { Actividad, Borrador, TipoContenido } from '@/data/panel/modelos';
import { haceCuanto } from '@/lib/fechas';
import { rutas } from '@/lib/rutas';
import { usePanel } from '../contexto';
import { enMinuscula, escuelas, tipos } from '../etiquetas';
import { Encabezado } from './Encabezado';
import { Icono, type NombreIcono } from './Icono';
import s from './ResumenEscritorio.module.css';

const iconoActividad: Record<Actividad['tipo'], NombreIcono> = { comentario: 'comentario', hojas: 'hoja', publicado: 'listo' };

function describir(actividad: Actividad) {
  const contenido = `«${actividad.contenido}»`;
  switch (actividad.tipo) {
    case 'comentario': return `${escuelas[actividad.escuelaId].nombre} comentó ${contenido}`;
    case 'hojas': return `${actividad.cantidad} ${actividad.cantidad === 1 ? 'hoja nueva' : 'hojas nuevas'} en ${contenido}`;
    case 'publicado': return `Publicaste ${contenido}`;
  }
}

function TarjetaBorrador({ borrador }: { borrador: Borrador }) {
  const { titulo, tipo, fotografias, foto, guardado } = borrador;
  const src = typeof foto?.src === 'string' ? foto.src : foto?.src.src;
  return (
    <li class={s.borrador}>
      {src
        ? <img src={src} alt={foto?.alt} width={72} height={72} />
        : <span class={s.sinFoto}><Icono nombre={tipos[tipo].icono} medida={24} /></span>}
      <div class={s.borradorTexto}>
        <h3>{titulo}</h3>
        <p>{tipos[tipo].nombre}{fotografias !== undefined && ` · ${fotografias} ${fotografias === 1 ? 'foto' : 'fotos'}`}</p>
        <p class={s.guardado}>
          <Icono nombre="reloj" medida={14} />
          {guardado.en === 'servidor' ? `Guardado en el servidor ${enMinuscula(haceCuanto(guardado.fecha))}` : 'Guardado en este equipo · sin sincronizar'}
        </p>
      </div>
      <span class={s.estado}><Icono nombre="editar" medida={16} />Borrador</span>
      <a class="boton boton--secondary" href={rutas.panel.editar(tipo, borrador.id)} aria-label={`Continuar: ${titulo}`}>Continuar</a>
    </li>
  );
}

export function ResumenEscritorio({ saludo, resumen }: { saludo: string; resumen: Resumen }) {
  const { pendientes } = usePanel();
  const { indicadores, borradores, actividad } = resumen;
  const cifras: { icono: NombreIcono; valor: number; etiqueta: string }[] = [
    { icono: 'listo', valor: indicadores.publicadas, etiqueta: 'Publicadas' },
    { icono: 'editar', valor: indicadores.borradores, etiqueta: 'Borradores' },
    { icono: 'comentario', valor: pendientes.length, etiqueta: 'Comentarios por revisar' },
    { icono: 'hoja', valor: indicadores.hojasDelMes, etiqueta: 'Hojas este mes' },
  ];

  return (
    <div class={s.resumen}>
      <Encabezado titulo={saludo} />

      <ul class={s.cifras} aria-label="Cifras de tu escuela">
        {cifras.map(({ icono, valor, etiqueta }) => (
          <li key={etiqueta} data-icono={icono}>
            <Icono nombre={icono} medida={24} />
            <strong>{valor}</strong>
            <span>{etiqueta}</span>
          </li>
        ))}
      </ul>

      <div class={s.columnas}>
        <section aria-labelledby="resumen-borradores">
          <h2 id="resumen-borradores" class={s.titulo}>Continúa donde quedaste</h2>
          {borradores.length > 0
            ? <ul class={s.borradores}>{borradores.map(borrador => <TarjetaBorrador key={borrador.id} borrador={borrador} />)}</ul>
            : <p class={s.vacio}>No tienes borradores pendientes.</p>}
        </section>
        <section aria-labelledby="resumen-actividad">
          <h2 id="resumen-actividad" class={s.titulo}>Actividad reciente</h2>
          {actividad.length > 0
            ? (
              <ul class={s.actividad}>
                {actividad.map(item => (
                  <li key={item.id}>
                    <Icono nombre={iconoActividad[item.tipo]} />
                    <div>
                      <p>{describir(item)}</p>
                      <time dateTime={item.fecha}>{haceCuanto(item.fecha)}</time>
                    </div>
                  </li>
                ))}
              </ul>
            )
            : <p class={s.vacio}>Todavía no hay actividad.</p>}
        </section>
      </div>

      <section aria-labelledby="resumen-crear">
        <h2 id="resumen-crear" class={s.titulo}>¿Qué quieres compartir hoy?</h2>
        <ul class={s.tipos}>
          {(Object.keys(tipos) as TipoContenido[]).map(tipo => (
            <li key={tipo}>
              <a href={rutas.panel.crear(tipo)}>
                <span class={s.caja}><Icono nombre={tipos[tipo].icono} medida={24} /></span>
                <span><strong>{tipos[tipo].nombre}</strong><span>{tipos[tipo].detalle}</span></span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
