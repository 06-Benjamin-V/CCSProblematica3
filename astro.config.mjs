// @ts-check
import preact from '@astrojs/preact';
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

const { PUBLIC_SUPABASE_URL } = loadEnv('production', '.', 'PUBLIC_');
const supabase = PUBLIC_SUPABASE_URL ? new URL(PUBLIC_SUPABASE_URL) : undefined;

export default defineConfig({
  output: 'static',
  integrations: [preact()],
  image: {
    // Las fotos que suben las escuelas se optimizan durante el build.
    remotePatterns: supabase
      ? [{
          protocol: supabase.protocol.slice(0, -1),
          hostname: supabase.hostname,
          port: supabase.port,
          pathname: '/storage/v1/object/public/multimedia/**',
        }]
      : [],
  },
});
