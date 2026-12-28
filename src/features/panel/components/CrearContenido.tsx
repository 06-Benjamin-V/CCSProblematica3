import type { TipoContenido } from '@/data/panel/modelos';
import { rutas } from '@/lib/rutas';
import { tipos } from '../etiquetas';
import { Icono } from './Icono';
import { Ventana } from './Ventana';
import s from './CrearContenido.module.css';

export function CrearContenido({ alCerrar }: { alCerrar: () => void }) {
  return (
    <Ventana titulo="Crear contenido" alCerrar={alCerrar}>
      <ul class={s.tipos}>
        {(Object.keys(tipos) as TipoContenido[]).map(tipo => (
          <li key={tipo}>
            <a class={s.tipo} href={rutas.panel.crear(tipo)}>
              <Icono nombre={tipos[tipo].icono} medida={24} />
              {tipos[tipo].nombre}
            </a>
          </li>
        ))}
      </ul>
    </Ventana>
  );
}
