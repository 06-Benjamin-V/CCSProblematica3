import abrir from '@/components/icons/ExpandIcon.svg?raw';
import ajustes from '@/components/icons/SettingsIcon.svg?raw';
import alerta from '@/components/icons/AlertIcon.svg?raw';
import arrastrar from '@/components/icons/GripIcon.svg?raw';
import audio from '@/components/icons/AudioIcon.svg?raw';
import buscar from '@/components/icons/SearchIcon.svg?raw';
import campana from '@/components/icons/BellIcon.svg?raw';
import cerrar from '@/components/icons/CloseIcon.svg?raw';
import comentario from '@/components/icons/CommentIcon.svg?raw';
import documento from '@/components/icons/DocumentIcon.svg?raw';
import duplicar from '@/components/icons/CopyIcon.svg?raw';
import editar from '@/components/icons/EditIcon.svg?raw';
import eliminar from '@/components/icons/TrashIcon.svg?raw';
import flecha from '@/components/icons/ArrowIcon.svg?raw';
import hoja from '@/components/icons/LeafIcon.svg?raw';
import imagen from '@/components/icons/ImageIcon.svg?raw';
import info from '@/components/icons/InfoIcon.svg?raw';
import inicio from '@/components/icons/HomeIcon.svg?raw';
import libro from '@/components/icons/BookIcon.svg?raw';
import listo from '@/components/icons/CheckIcon.svg?raw';
import mas from '@/components/icons/PlusIcon.svg?raw';
import masAcciones from '@/components/icons/DotsIcon.svg?raw';
import menu from '@/components/icons/MenuIcon.svg?raw';
import panel from '@/components/icons/PanelIcon.svg?raw';
import pausa from '@/components/icons/PauseIcon.svg?raw';
import reloj from '@/components/icons/ClockIcon.svg?raw';
import reproducir from '@/components/icons/PlayIcon.svg?raw';
import sinConexion from '@/components/icons/OfflineIcon.svg?raw';
import siguiente from '@/components/icons/ChevronIcon.svg?raw';
import texto from '@/components/icons/TextSizeIcon.svg?raw';
import transcripcion from '@/components/icons/TranscriptIcon.svg?raw';
import ubicacion from '@/components/icons/LocationIcon.svg?raw';
import usuario from '@/components/icons/UserIcon.svg?raw';
import ver from '@/components/icons/EyeIcon.svg?raw';
import video from '@/components/icons/VideoIcon.svg?raw';
import s from './Icono.module.css';

// Los mismos SVG del sitio público. Preact no puede usar los componentes de
// Astro, así que se insertan como texto; son archivos del propio proyecto.
const iconos = {
  abrir, ajustes, alerta, arrastrar, audio, buscar, campana, cerrar, comentario, documento, duplicar, editar, eliminar,
  flecha, hoja, imagen, info, inicio, libro, listo, mas, masAcciones, menu, panel, pausa, reloj, reproducir, siguiente, sinConexion,
  texto, transcripcion, ubicacion, usuario, ver, video,
};

export type NombreIcono = keyof typeof iconos;

/** Icono decorativo: el texto o la etiqueta de quien lo usa da el significado. */
export function Icono({ nombre, medida = 20 }: { nombre: NombreIcono; medida?: number }) {
  return (
    <span
      class={s.icono}
      style={{ width: `${medida}px`, height: `${medida}px` }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: iconos[nombre] }}
    />
  );
}
