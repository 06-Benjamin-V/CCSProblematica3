# Arquitectura

- **Frontend:** Astro y TypeScript, con despliegue previsto en Vercel.
- **Backend:** Supabase para PostgreSQL, autenticación, archivos y funciones.
- **Contenedor:** Docker sirve la compilación estática con Nginx para validación en CI.

## Organización

- `src/pages/`: rutas y páginas.
- `src/components/` y `src/layouts/`: interfaz compartida.
- `src/features/`: módulos de negocio.
- `src/lib/supabase/`: conexión con Supabase.
- `supabase/`: configuración local, migraciones SQL y funciones.

## Seguridad y contenido

El acceso a datos debe protegerse mediante políticas RLS. Las claves secretas se usan
exclusivamente en el servidor; el navegador utiliza la clave pública.

## Panel de encargados

Cada página del panel es un archivo Astro con una sola isla Preact (`client:only`).
El panel se arma en el navegador porque depende de la sesión y no se indexa.

- Habla directo con Supabase mediante `supabase-js` y la clave pública.
- La seguridad está en RLS: cada cuenta ve y edita solo lo de su escuela
  (`escuela_id`). Los encargados publican directo, sin una revisión previa.
- Los componentes no consultan Supabase por su cuenta: usan las funciones de
  `src/data/panel/consultas.ts`. El detalle está en
  [integracion-backend.md](integracion-backend.md).
- La vista previa de un borrador se muestra dentro del panel.

## Sitio público y publicación

El sitio público es estático. Durante el build, Astro lee de Supabase solo lo
publicado (`estado = 'publicado'`) y genera el HTML, que Vercel sirve desde su CDN.
Las visitas solo consultan Supabase para las hojas y para reproducir audios y videos.

Publicar regenera el sitio:

1. Un contenido entra o sale de «publicado» (se publica, se retira o se edita).
2. El panel llama a la Edge Function `rebuild-sitio`.
3. La función comprueba la cuenta y llama al *Deploy Hook* de Vercel. No agrupa cambios.
4. Vercel compila y el cambio aparece en el sitio en uno o dos minutos.

El volumen previsto (2 a 5 publicaciones al día, unas 30 a la semana) cabe en los
planes gratuitos. La clave secreta solo existe en la Edge Function.

## Garantías de disponibilidad

**El sitio público siempre está arriba.** Vercel hace despliegues atómicos: compila
la versión nueva aparte mientras la actual sigue atendiendo, y cambia el dominio de
golpe cuando está lista. Quien tiene una página abierta la sigue viendo y recibe la
versión nueva al recargar o navegar. Si el build falla, queda la versión anterior y
la publicación no aparece hasta corregir el error. Las páginas no dependen de
Supabase: si falla, el sitio se sigue viendo, sin hojas, audios ni videos.

Caso borde: una imagen diferida de un contenido retirado en ese despliegue puede no
cargar en una página que llevaba mucho rato abierta. El resto sigue funcionando;
*Skew Protection* de Vercel lo cubre si algún día hace falta.

**Un encargado no rompe el trabajo de otro.** El panel habla directo con Supabase y
no depende de los despliegues: que otro encargado publique no recarga ni cambia la
pantalla de nadie. Contenidos distintos son filas distintas y no chocan.

Para dos personas editando el mismo contenido, el editor usa concurrencia
optimista:

1. Al abrir un contenido, el editor guarda su fecha de última modificación.
2. Al guardar, Supabase acepta el cambio solo si esa fecha no cambió.
3. Si otra persona guardó entremedio, no se sobrescribe nada: el editor avisa y
   permite ver la otra versión o guardar la propia como copia.

Si un contenido se elimina o se retira mientras alguien lo tiene abierto, el editor
avisa en lugar de fallar. Las listas del panel se recargan después de cada acción
para mostrar el estado real.

## Comentarios y fotos

- **Comentarios:** solo comentan los encargados, con su sesión, así que no hace falta
  captcha. Se publican al momento, salvo que el filtro de lenguaje los retenga para
  revisión. Forman parte del HTML: aparecen con la siguiente regeneración.
- **Fotos:** se guardan en Supabase Storage. El panel las comprime en el navegador
  (WebP, unos 1600 px de ancho) antes de subirlas.

## Ambientes

| | Supabase | Vercel |
|---|---|---|
| Desarrollo | Local (`supabase start`) o proyecto de desarrollo | Previews de cada rama |
| Producción | Proyecto de producción | Rama `main` |

Las tablas se definen con migraciones en `supabase/migrations`. Ver [db.md](db.md).

## Cuándo revisar esta decisión

Conviene pasar a ISR de Vercel (páginas que se renuevan a pedido) si se necesita
que lo publicado aparezca en segundos o si el build supera unos cinco minutos.
