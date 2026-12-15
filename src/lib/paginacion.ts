// Paginación en el navegador para listas ya renderizadas (ver Paginacion.astro).
// Sin JavaScript la lista se muestra completa y la navegación queda oculta.

interface Opciones {
  porPagina: number;
  /** Elemento al que se vuelve al cambiar de página. */
  ancla: HTMLElement;
}

export class Paginacion {
  private items: HTMLElement[] = [];
  private actual = 1;
  private readonly paginas: HTMLOListElement;
  private readonly anterior: HTMLButtonElement;
  private readonly siguiente: HTMLButtonElement;

  constructor(private readonly nav: HTMLElement, private readonly opciones: Opciones) {
    this.paginas = nav.querySelector<HTMLOListElement>('[data-paginas]')!;
    this.anterior = nav.querySelector<HTMLButtonElement>('[data-anterior]')!;
    this.siguiente = nav.querySelector<HTMLButtonElement>('[data-siguiente]')!;
    this.anterior.addEventListener('click', () => this.mostrar(this.actual - 1, { enfocar: true }));
    this.siguiente.addEventListener('click', () => this.mostrar(this.actual + 1, { enfocar: true }));
  }

  private get total() {
    return Math.max(1, Math.ceil(this.items.length / this.opciones.porPagina));
  }

  /** Cambia los elementos a paginar (por ejemplo, tras filtrar) y vuelve a la página 1. */
  actualizar(items: HTMLElement[]) {
    this.items = items;
    this.paginas.replaceChildren(
      ...Array.from({ length: this.total }, (_, i) => {
        const li = document.createElement('li');
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'pagina';
        boton.dataset.pagina = String(i + 1);
        boton.textContent = String(i + 1);
        boton.setAttribute('aria-label', `Página ${i + 1}`);
        boton.addEventListener('click', () => this.mostrar(i + 1, { enfocar: true }));
        li.append(boton);
        return li;
      }),
    );
    this.nav.hidden = this.total < 2;
    this.mostrar(1);
  }

  mostrar(pagina: number, { enfocar = false } = {}) {
    const { porPagina, ancla } = this.opciones;
    this.actual = Math.min(Math.max(pagina, 1), this.total);
    this.items.forEach((item, i) => {
      item.hidden = Math.floor(i / porPagina) + 1 !== this.actual;
    });
    for (const boton of this.paginas.querySelectorAll<HTMLButtonElement>('button')) {
      if (Number(boton.dataset.pagina) === this.actual) boton.setAttribute('aria-current', 'page');
      else boton.removeAttribute('aria-current');
    }
    this.anterior.disabled = this.actual === 1;
    this.siguiente.disabled = this.actual === this.total;
    if (enfocar) {
      ancla.scrollIntoView({ block: 'start' });
      this.items.find(item => !item.hidden)?.querySelector<HTMLElement>('a, button')?.focus({ preventScroll: true });
    }
  }
}
