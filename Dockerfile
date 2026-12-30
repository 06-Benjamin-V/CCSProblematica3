FROM node:24-alpine AS build
WORKDIR /app
ENV HUSKY=0
# Valores públicos: quedan en el JavaScript del sitio. Nunca pasar aquí una clave secreta.
ARG PUBLIC_SUPABASE_URL=""
ARG PUBLIC_SUPABASE_PUBLISHABLE_KEY=""
# "true" compila con datos de ejemplo, sin Supabase.
ARG DATOS_EJEMPLO=""

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY astro.config.mjs tsconfig.json ./
COPY src ./src
COPY public ./public
RUN npm run check && npm run build

FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
