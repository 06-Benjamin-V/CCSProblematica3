import type { PostgrestError } from '@supabase/supabase-js';

/** El esquema no está tipado: cada consulta declara lo que espera recibir. */
type Consulta = PromiseLike<{ readonly data: unknown; readonly error: PostgrestError | null }>;

/** Devuelve los datos de una consulta o lanza su error; las pantallas muestran el mensaje. */
export async function pedir<T>(consulta: Consulta): Promise<T> {
  const { data, error } = await consulta;
  if (error) throw error;
  return data as T;
}

const TRAMO = 1000;

/** Trae todas las filas por tramos: Supabase corta cada respuesta en 1000 sin avisar. */
export async function pedirTodo<T>(tramo: (desde: number, hasta: number) => Consulta): Promise<T[]> {
  const filas: T[] = [];
  for (;;) {
    const nuevas = await pedir<T[]>(tramo(filas.length, filas.length + TRAMO - 1));
    filas.push(...nuevas);
    if (nuevas.length < TRAMO) return filas;
  }
}
