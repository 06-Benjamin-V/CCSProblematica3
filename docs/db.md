# Base de datos

PostgreSQL en Supabase, esquema `public`, con RLS en todas las tablas. La definición está
en `supabase/migrations/`.

## Tablas en uso

| Tabla | Qué guarda |
|---|---|
| `escuela` | Datos y perfil publicado (`perfil`, jsonb) |
| `escuela_borrador` | Borrador del perfil |
| `usuario` | Cuenta: rol, cargo, escuela, si está activa y sus preferencias de avisos |
| `publicacion` | Todos los contenidos: publicaciones, poemas, álbumes y fichas |
| `territorio` | Lugares, con su ficha (`ficha`, jsonb) |
| `comentario` | Comentarios, respuestas y moderación |
| `hoja` | Hojas de las visitas, con un identificador aleatorio del navegador |
| `aviso` | Avisos de cada cuenta |
| `palabra_filtrada` | Palabras que retienen un comentario para revisión |

`codigo` es el identificador público, el que aparece en las direcciones y usa el
frontend. Las claves `bigint` son internas.

### Borrador y versión publicada

- `publicacion.documento` es lo que edita el panel. El autoguardado solo toca esta columna.
- `publicacion.publicado` es la copia que se hace al publicar. El sitio lee solo esta.
- `publicacion.actualizado` es la versión. Si cambió desde que se abrió el contenido,
  guardar falla con `PT409` y no se pisa nada.

Las fotos y los audios se guardan como `storage:multimedia/...`, no con la dirección
completa.

## Permisos

- **Sin sesión:** lee escuelas, territorios y contenidos publicados. No puede leer
  borradores ni cuentas.
- **Encargado:** lee y edita solo lo de su escuela, también en Storage
  (`escuelas/<codigo>/`). Comenta en cualquier publicación.
- **Administrador:** todo, además de las cuentas.

Las escrituras pasan por funciones SQL que comprueban la cuenta: `guardar_contenido`,
`publicar_contenido`, `retirar_contenido`, `eliminar_contenido`, `agregar_fotos`,
`comentar`, `moderar_comentario`, `guardar_perfil`, `publicar_perfil`, `cambiar_acceso` y
`dejar_hoja`, la única abierta a las visitas.

## Tablas sin uso

`archivo`, `especie`, `etiqueta`, `me_gusta`, `escuela_publicacion`,
`usuario_publicacion`, `etiqueta_publicacion`, `publicacion_comentario`,
`usuario_comentario`, `moderador_comentario` y `territorio_especie` vienen del primer
esquema. Quedaron sin permisos y se pueden eliminar cuando el equipo lo confirme.
