import { useEffect, useState } from 'preact/hooks';
import type { DocumentoEditor } from '@/data/panel/modelos';
import { escuelas } from '@/data/publico/mock';
import { haceCuanto } from '@/lib/fechas';
import { rutas } from '@/lib/rutas';
import { usePanel } from '../../contexto';
import { tipos } from '../../etiquetas';
import { useConexion } from '../../ganchos';
import { Estado } from '../Estado';
import { Icono } from '../Icono';
import { Segmentos } from './Segmentos';
import type { EstadoGuardado } from './useAutoguardado';
import s from './Editor.module.css';

export type Modo = 'editar' | 'vista';

interface Props {
  documento: DocumentoEditor;
  guardado: EstadoGuardado;
  modo: Modo;
  alCambiarModo: (modo: Modo) => void;
  alPublicar: () => void;
}

function useMinuto() {
  const [, avanzar] = useState(0);
  useEffect(() => {
    const intervalo = setInterval(() => avanzar(valor => valor + 1), 30_000);
    return () => clearInterval(intervalo);
  }, []);
}

export function BarraEditor({ documento, guardado, modo, alCambiarModo, alPublicar }: Props) {
  const { cuenta } = usePanel();
  useMinuto();
  const conectado = useConexion();
  const escuela = escuelas.find(item => item.id === cuenta.escuelaId)?.titulo;
  const mensaje = {
    guardado: `Guardado en ${conectado ? 'el servidor' : 'este equipo'} · ${haceCuanto(guardado.fecha).toLowerCase()}`,
    guardando: 'Guardando…',
    error: 'No se pudo guardar. Revisa el espacio del navegador.',
  }[guardado.tipo];

  return (
    <header class={s.barra}>
      <a class={`boton boton--ghost ${s.volver}`} href={rutas.panel.contenidos}>
        <span class={s.atras}><Icono nombre="flecha" /></span>Volver a contenidos
      </a>
      <div class={s.identidad}>
        <h1>{documento.titulo.trim() || 'Sin título'}</h1>
        <p>{tipos[documento.tipo].nombre} · {escuela}</p>
      </div>
      <p class={s.guardado} data-estado={guardado.tipo} role={guardado.tipo === 'error' ? 'alert' : undefined}>
        <Icono nombre={guardado.tipo === 'error' ? 'alerta' : guardado.tipo === 'guardando' ? 'reloj' : 'listo'} medida={16} />
        {mensaje}
      </p>
      <Estado estado={documento.estado} />
      <Segmentos
        etiqueta="Modo"
        grande
        opciones={[
          { valor: 'editar', etiqueta: <><Icono nombre="editar" medida={18} />Editar</> },
          { valor: 'vista', etiqueta: <><Icono nombre="ver" medida={18} />Vista previa</> },
        ]}
        valor={modo}
        alCambiar={alCambiarModo}
      />
      <button type="button" class="boton boton--primary" aria-haspopup="dialog" onClick={alPublicar}>Revisar y publicar</button>
    </header>
  );
}
