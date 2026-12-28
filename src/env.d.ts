/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_SUPABASE_URL?: string;
  readonly PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string;
  /** `true` compila el sitio con datos de ejemplo, sin Supabase. */
  readonly DATOS_EJEMPLO?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
