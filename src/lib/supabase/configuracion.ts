/** Dónde guarda `supabase-js` los tokens de la sesión en el navegador. */
export const CLAVE_AUTH = 'trafkintu:supabase';

export const urlSupabase = (import.meta.env.PUBLIC_SUPABASE_URL ?? '').replace(/\/+$/, '');
const clavePublica = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

export function configuracion() {
  if (!urlSupabase || !clavePublica) {
    throw new Error('Falta conectar Supabase: copia .env.example a .env y completa PUBLIC_SUPABASE_URL y PUBLIC_SUPABASE_PUBLISHABLE_KEY.');
  }
  return { url: urlSupabase, clave: clavePublica };
}
