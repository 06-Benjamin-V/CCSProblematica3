# Conexión con el backend

Las páginas y los componentes no consultan Supabase por su cuenta: llaman a funciones
asíncronas, que son el contrato entre el diseño y los datos.

| Archivo | Qué contiene |
|---|---|
| `src/data/publico/consultas.ts` | Lecturas del sitio público. Se ejecutan durante el build. |
| `src/data/panel/consultas.ts` | Lecturas y acciones del panel. Se ejecutan en el navegador. |
| `src/data/publico/modelos.ts` y `src/data/panel/modelos.ts` | Los tipos que devuelven. |
| `src/data/publico/conversion.ts` | Convierte lo guardado por el editor en lo que muestra el sitio. |
| `src/data/direcciones.ts` | Convierte las direcciones de fotos y audios guardadas en la base. |
| `src/lib/sesion.ts` | La sesión, sobre Supabase Auth. |
| `src/lib/supabase/` | Clientes y llamadas a la base. Solo usan la clave pública. |
| `src/data/publico/mock.ts` y `ejemplo.ts` | Datos de ejemplo. Solo se usan con `DATOS_EJEMPLO=true`. |

Si una función falla, lanza un error: las pantallas ya muestran su mensaje.

Las tablas y los permisos están en [db.md](db.md), y las Edge Functions en
[functions.md](functions.md).

## Funciones del sitio público

Solo deben devolver contenido con `estado = 'publicado'`.

| Función | Devuelve |
|---|---|
| `obtenerPortada()` | Título y presentación del inicio |
| `listarEscuelas()`, `obtenerEscuela(id)` | Escuelas con sus totales |
| `listarPublicaciones({ escuelaId, limite })` | De la más reciente a la más antigua |
| `listarComentarios(publicacionId)` | Aprobados, del más antiguo al más reciente |
| `listarPoemas({ escuelaId })` | Del más reciente al más antiguo |
| `listarAlbumes({ escuelaId })`, `obtenerAlbum(id)` | Del más reciente al más antiguo |
| `listarTerritorios()`, `obtenerTerritorio(id)` | Territorios con sus relatos |
| `listarEspecies(territorioId)` | Fichas de flora y fauna |

## Funciones del panel

`cuenta.escuelaId` indica la escuela, pero viene del navegador: el permiso real lo
comprueba la base de datos.

| Función | Qué debe hacer |
|---|---|
| `ingresar(correo, contrasena)` | Devuelve la cuenta, o `undefined` si los datos no coinciden o está desactivada |
| `listarEncargados`, `crearEncargado`, `cambiarAcceso` | Solo administrador. `crearEncargado` devuelve `false` si el correo ya existe |
| `obtenerResumen(escuelaId)` | Cifras, borradores y actividad reciente |
| `listarContenidos(cuenta)` | Todos los estados, del modificado más recientemente al más antiguo |
| `abrirDocumento(cuenta, tipo, id?)` | Sin `id`, un documento nuevo. `undefined` si no existe |
| `guardarDocumento(cuenta, documento)` | Autoguardado: crea o actualiza por `id` y devuelve la fecha ISO |
| `publicarDocumento(cuenta, documento)` | Guarda y deja el estado en `publicado`, aunque estuviera retirado |
| `retirarContenido`, `eliminarContenido`, `duplicarContenido` | Solo se elimina lo que no está publicado. La copia nace como borrador |
| `subirImagen(cuenta, archivo)` | Sube la foto ya comprimida y devuelve su dirección |
| `subirMedio(cuenta, archivo, tipo)` | Sube audio o video y devuelve dirección, nombre y duración |
| `listarAlbumes(cuenta)`, `enviarFotos(cuenta, envio)` | Álbumes no retirados. Las fotos se suman al álbum elegido |
| `listarComentarios`, `listarPendientes` | Comentarios de la escuela y los que esperan moderación |
| `aprobarComentario`, `pedirEdicion`, `retirarComentario`, `responderComentario` | Acciones de moderación |
| `listarAvisos`, `marcarAvisosLeidos` | Avisos de la cuenta |
| `obtenerAjustes`, `guardarAjustes` | Nombre y preferencias de avisos |
| `listarEscuelas` | Identificador, título y nombre corto de cada escuela |
| `obtenerPerfil`, `guardarPerfil`, `publicarPerfil` | Perfil de la escuela, con borrador y versión publicada. `obtenerPerfil` trae además las escuelas y publicaciones que muestra esa página |
| `listarVideos(escuelaId)` | Los videos incluidos en los contenidos de la escuela |

## Estados de un contenido

Solo hay tres: `borrador`, `publicado` y `retirado`. No existe «en revisión», porque los
encargados publican directo.

```
borrador ──publicar──▶ publicado ──retirar──▶ retirado
                           ▲                     │
                           └──────publicar───────┘
```

Los comentarios pueden estar `pendiente`, `publicado` o `retirado`.

## Del editor al sitio

El editor guarda `BloqueEditor[]` y la publicación recibe `BloqueArticulo[]` en
`Publicacion.cuerpo`. La conversión está en `src/data/publico/conversion.ts`:

| Bloque del editor | Bloque del sitio |
|---|---|
| `texto` con formato `parrafo` | `texto`, con su HTML |
| `texto` con formato `subtitulo` | `subtitulo`, sin etiquetas (`textoDeHtml`) |
| `texto` con formato `cita` | `cita`, sin etiquetas, con su `autor` si lo tiene |
| `foto`, `galeria` | `foto`, `galeria`. Se omiten las imágenes sin `src` |
| `audio`, `video` | `audio`, `video`. El pie pasa a ser el título |

La primera `foto` es la principal: va en `Publicacion.foto` y no se repite en el cuerpo.

El sitio limpia el HTML con `limpiarHtmlGuardado` (`src/lib/texto-enriquecido.ts`) antes
de mostrarlo. No hay que quitar ese paso, aunque el editor también lo limpie.

La publicación «Una visita para aprender junto a la ruka» trae un ejemplo de cada bloque.

## Lo que falta

- Corregir un comentario cuando se pide edición. Hoy solo se marca.
- Borrar de Storage los archivos que ya no usa ningún contenido.
- Subir videos a YouTube. Los que se suben al editor tienen un máximo de 50 MiB.
- Editar desde el panel el título y la presentación del inicio
  (`src/data/publico/portada.ts`), y los territorios.
- Agrupar las regeneraciones cuando hay muchos cambios seguidos.

## Cómo se comporta la sesión

`src/lib/sesion.ts` envuelve Supabase Auth:

- La sesión vale para todas las pestañas. Al cerrarla en una, las demás vuelven al ingreso.
- Se cierra tras una hora sin actividad en ninguna pestaña, o al cerrar el navegador.
- Con «Mantener la sesión en este equipo» no ocurre ninguna de las dos cosas.
- Tras ingresar se vuelve a la página de origen, siempre que sea del mismo sitio.
- Con la sesión abierta, el pie del sitio lleva directo al panel, y las publicaciones
  muestran el formulario para comentar.

## Cómo probar

```sh
npm run supabase -- start
npm run supabase -- test db
npm run check
npm run build
npm run preview
```

Las cuentas locales están en [supabase/README.md](../supabase/README.md). El sitio se
compila con lo publicado en ese momento: tras publicar en local hay que repetir
`npm run build`.

La publicación y la disponibilidad del sitio están explicadas en
[architecture.md](architecture.md).
