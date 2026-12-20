import { useState } from 'preact/hooks';
import type { ContenidoPanel, EstadoContenido } from '@/data/panel/modelos';
import { editadoHace, fechaEdicion } from '@/lib/fechas';
import { rutas } from '@/lib/rutas';
import { tipos } from '../etiquetas';
import { Estado } from './Estado';
import { Filtros } from './Filtros';
import { Icono } from './Icono';
import type { Opcion } from './Selector';
import { Ventana } from './Ventana';
import s from './ContenidosMovil.module.css';

const filtros: readonly { valor: EstadoContenido; etiqueta: string }[] = [
  { valor: 'borrador', etiqueta: 'Borradores' },
  { valor: 'revision', etiqueta: 'En revisión' },
  { valor: 'publicado', etiqueta: 'Publicados' },
  { valor: 'retirado', etiqueta: 'Retirados' },
];

function meta(contenido: ContenidoPanel) {
  const tipo = tipos[contenido.tipo].corto;
  if (contenido.tipo === 'album' && contenido.fotos) {
    return `${tipo} · ${contenido.fotos.length} ${contenido.fotos.length === 1 ? 'fotografía' : 'fotografías'}`;
  }
  if (contenido.estado === 'publicado') return `${tipo} · ${fechaEdicion(contenido.actualizado)}`;
  return `${tipo} · editado ${editadoHace(contenido.actualizado)}`;
}

export function ContenidosMovil({ contenidos }: { contenidos: readonly ContenidoPanel[] }) {
  const [estado, filtrar] = useState<EstadoContenido | 'todos'>('todos');
  const [aviso, avisar] = useState<ContenidoPanel | null>(null);

  const cuenta = (valor: EstadoContenido) => contenidos.filter(contenido => contenido.estado === valor).length;
  const opciones: readonly Opcion<EstadoContenido | 'todos'>[] = [
    { valor: 'todos', etiqueta: 'Todos' },
    ...filtros
      .filter(filtro => filtro.valor !== 'retirado' || cuenta('retirado') > 0)
      .map(filtro => ({ valor: filtro.valor, etiqueta: `${filtro.etiqueta} · ${cuenta(filtro.valor)}` })),
  ];
  const visibles = estado === 'todos' ? contenidos : contenidos.filter(contenido => contenido.estado === estado);

  return (
    <div class={s.contenidos}>
      <h1 class={s.oculto}>Contenidos</h1>

      <div class={s.info}>
        <Icono nombre="info" />
        <p><strong>Desde el teléfono puedes revisar el estado y subir fotos.</strong>Para escribir o editar, usa un computador.</p>
      </div>
      <a class={`boton boton--primary ${s.subir}`} href={rutas.panel.subirFotos}>Subir fotos</a>

      <Filtros etiqueta="Estado" opciones={opciones} valor={estado} alCambiar={filtrar} />

      {visibles.length > 0
        ? (
          <ul class={s.lista} aria-label="Contenidos">
            {visibles.map(contenido => {
              const datos = (
                <>
                  <span class={s.caja}><Icono nombre={tipos[contenido.tipo].icono} /></span>
                  <span class={s.texto}><strong>{contenido.titulo}</strong><span>{meta(contenido)}</span></span>
                  <Estado estado={contenido.estado} />
                </>
              );
              return (
                <li key={contenido.id}>
                  {contenido.estado === 'publicado' && contenido.enlace
                    ? <a class={s.fila} href={contenido.enlace}>{datos}</a>
                    : <button type="button" class={s.fila} aria-haspopup="dialog" onClick={() => avisar(contenido)}>{datos}</button>}
                </li>
              );
            })}
          </ul>
        )
        : <p class={s.vacio}>No hay contenidos con este estado.</p>}

      {aviso && (
        <Ventana titulo={aviso.titulo} compacta alCerrar={() => avisar(null)}>
          <div class={s.editar}>
            <span class={s.circulo}><Icono nombre="editar" medida={24} /></span>
            <h3>Para editar, usa un computador</h3>
            <p>El editor necesita una pantalla más grande. Este contenido está guardado y te espera en el panel del computador.</p>
            <p class={s.estado}>Estado: <Estado estado={aviso.estado} /> · editado {editadoHace(aviso.actualizado)}</p>
          </div>
          <div class="ventana__acciones">
            <button type="button" class="boton boton--primary" onClick={() => avisar(null)}>Entendido</button>
          </div>
        </Ventana>
      )}
    </div>
  );
}
