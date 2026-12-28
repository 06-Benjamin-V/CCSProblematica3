// Búsqueda y filtros en el navegador para listados ya renderizados (por ejemplo
// Publicaciones y Galería). Cada elemento lleva en data-busqueda su texto y en
// data-<filtro> su valor. El estado se guarda en la URL para poder compartirlo.
import type { Paginacion } from '@/lib/paginacion';

export interface FiltroListado {
  /** Nombre del parámetro en la URL y del dato en cada elemento (data-<clave>). */
  readonly clave: string;
  /** Selector (Selector.astro) que elige el valor. */
  readonly selector: HTMLElement;
  /** Valor que no filtra, por ejemplo «ambas» o «todas». */
  readonly todos: string;
}

export interface EstadoListado {
  q: string;
  filtros: Record<string, string>;
  /** Si hay búsqueda o algún filtro elegido. */
  readonly activo: boolean;
}

interface Opciones {
  raiz: HTMLElement;
  items: HTMLElement[];
  filtros: readonly FiltroListado[];
  paginacion: Paginacion;
  /** Texto del conteo, por ejemplo «3 publicaciones». */
  contar: (total: number) => string;
  /** Excluye elementos de la grilla aunque coincidan (se siguen contando). */
  ocultar?: (item: HTMLElement, estado: EstadoListado) => boolean;
  /** Se llama después de aplicar, con el total de coincidencias. */
  alAplicar?: (estado: EstadoListado, total: number) => void;
}

export const normalizar = (texto: string) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

export class ListadoFiltrable {
  private q = '';
  private readonly valores: Record<string, string> = {};
  private readonly campo: HTMLInputElement;
  private readonly conteo: HTMLElement;
  private readonly vacio: HTMLElement;

  constructor(private readonly opciones: Opciones) {
    const { raiz, filtros } = opciones;
    const formulario = raiz.querySelector<HTMLFormElement>('[data-barra-busqueda]')!;
    this.campo = formulario.querySelector<HTMLInputElement>('input[name="q"]')!;
    this.conteo = raiz.querySelector<HTMLElement>('[data-conteo]')!;
    this.vacio = raiz.querySelector<HTMLElement>('[data-vacio]')!;

    // Estado inicial desde la URL, ignorando valores que no existen.
    const parametros = new URLSearchParams(location.search);
    this.q = parametros.get('q') ?? '';
    this.campo.value = this.q;
    for (const filtro of filtros) {
      const valor = parametros.get(filtro.clave);
      const valido = valor !== null && filtro.selector.querySelector(`[data-valor="${CSS.escape(valor)}"]`) !== null;
      this.valores[filtro.clave] = valido ? valor : filtro.todos;
      this.asignar(filtro, this.valores[filtro.clave]!);
      filtro.selector.addEventListener('selector:cambio', evento => {
        this.valores[filtro.clave] = (evento as CustomEvent<string>).detail;
        this.aplicar();
      });
    }

    formulario.addEventListener('submit', evento => {
      evento.preventDefault();
      this.q = this.campo.value;
      this.aplicar();
    });
    // Al vaciar el campo se vuelve a mostrar todo sin tener que pulsar «Buscar».
    this.campo.addEventListener('input', () => {
      if (this.campo.value === '' && this.q !== '') {
        this.q = '';
        this.aplicar();
      }
    });
    this.vacio.querySelector('[data-quitar]')?.addEventListener('click', () => this.limpiar());

    this.aplicar();
  }

  private asignar(filtro: FiltroListado, valor: string) {
    filtro.selector.dispatchEvent(new CustomEvent('selector:asignar', { detail: valor }));
  }

  private get estado(): EstadoListado {
    const filtros = { ...this.valores };
    const activo = this.q.trim() !== '' || this.opciones.filtros.some(filtro => filtros[filtro.clave] !== filtro.todos);
    return { q: this.q, filtros, activo };
  }

  /** Vuelve a mostrar todo y enfoca la búsqueda. */
  limpiar() {
    this.q = '';
    this.campo.value = '';
    for (const filtro of this.opciones.filtros) {
      this.valores[filtro.clave] = filtro.todos;
      this.asignar(filtro, filtro.todos);
    }
    this.aplicar();
    this.campo.focus();
  }

  private aplicar() {
    const { items, filtros, paginacion, contar, ocultar, alAplicar } = this.opciones;
    const estado = this.estado;
    const palabras = normalizar(estado.q).split(/\s+/).filter(Boolean);

    let total = 0;
    const visibles = items.filter(item => {
      const coincide =
        filtros.every(filtro => estado.filtros[filtro.clave] === filtro.todos || item.dataset[filtro.clave] === estado.filtros[filtro.clave]) &&
        palabras.every(palabra => normalizar(item.dataset.busqueda ?? '').includes(palabra));
      if (coincide) total += 1;
      const visible = coincide && !ocultar?.(item, estado);
      item.hidden = !visible;
      return visible;
    });

    this.conteo.textContent = contar(total);
    this.vacio.hidden = total > 0;
    paginacion.actualizar(visibles);
    alAplicar?.(estado, total);

    const url = new URL(location.href);
    if (estado.q.trim()) url.searchParams.set('q', estado.q.trim());
    else url.searchParams.delete('q');
    for (const filtro of filtros) {
      const valor = estado.filtros[filtro.clave]!;
      if (valor === filtro.todos) url.searchParams.delete(filtro.clave);
      else url.searchParams.set(filtro.clave, valor);
    }
    history.replaceState(null, '', url);
  }
}
