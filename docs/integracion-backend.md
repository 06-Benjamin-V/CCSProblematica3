# Guía para conectar el backend

El frontend funciona con datos de ejemplo. Esta guía explica qué
reemplazar para conectarlo con Supabase, sin tocar el diseño ni los componentes.

## La idea central

Las páginas y los componentes no consultan los datos por su cuenta: llaman a funciones
asíncronas. Para conectar Supabase se cambia **el interior** de esas funciones y se
mantiene su nombre, lo que reciben y lo que devuelven.

| Archivo | Qué contiene |
|---|---|
| `src/data/publico/consultas.ts` | Lecturas del sitio público. Se ejecutan durante el build. |
| `src/data/panel/consultas.ts` | Lecturas y acciones del panel. Se ejecutan en el navegador. |
| `src/data/publico/modelos.ts` y `src/data/panel/modelos.ts` | Los tipos que devuelven. Son el contrato. |
| `src/lib/sesion.ts` | La sesión simulada. La reemplaza Supabase Auth. |
| `src/lib/supabase/client.ts` | Cliente del navegador con la clave pública. Todavía no se usa. |
| `src/data/publico/mock.ts` y `src/data/panel/mock.ts` | Datos de ejemplo. Se borran al final. |

`client.ts` solo funciona en el navegador. Las lecturas del sitio público ocurren en el
build y necesitan otro cliente, también con la clave pública.

Si una función falla, debe lanzar un error: las pantallas ya muestran su mensaje.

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

`cuenta.escuelaId` indica la escuela, pero viene del navegador: el permiso real lo tiene
que comprobar la RLS.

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
| `listarVideos(escuelaId)` | Videos del canal de YouTube |

## Estados de un contenido

Solo hay tres: `borrador`, `publicado` y `retirado`. No existe «en revisión», porque los
encargados publican directo.

```
borrador ──publicar──▶ publicado ──retirar──▶ retirado
                           ▲                     │
                           └──────publicar───────┘
```

La moderación sí existe para los comentarios: `pendiente` o `publicado`.

## Del editor al sitio

El editor guarda `BloqueEditor[]` y la publicación recibe `BloqueArticulo[]` en
`Publicacion.cuerpo`. Al conectar la base hay que convertir uno en el otro:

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

## Diferencias con el esquema de `feature/backend`

Comparado con `20261113000000_db.sql`. Conviene resolverlas antes de escribir consultas.

| Tema | Hoy en la base | Lo que usa el frontend |
|---|---|---|
| Identificadores | `bigint` que asigna la base | El editor crea un UUID antes de guardar por primera vez. Las escuelas y los territorios usan texto que aparece en las direcciones, como `monte-verde` |
| Cuerpo | `publicacion.contenido` es texto | Una lista de bloques (`BloqueEditor[]`). Una columna `jsonb` la guarda tal cual |
| Datos del editor | No hay columnas | `DatosEditor`: categoría, autoría, fecha, formato, grupo, nombre científico y fuente. También la narración |
| Última modificación | No existe | `actualizado`: ordena las listas y evita que dos personas se pisen |
| Estado | Texto libre | Restringirlo con un `CHECK` a los tres valores de arriba |
| Fichas | Tabla `especie`, con estado `activo` | Son un contenido más del editor: tienen borrador, publicado y retirado |
| Escuela | Nombre, descripción y ubicación | Además comuna, correo, emblema, portada y su crédito, con borrador del perfil |
| Territorio | Nombre y ubicación | Además bajada, fotos, relatos y narraciones |
| Respuestas | No existen | `respondeA`: el comentario al que responde |
| Pedir edición | No existe | `edicionPedida` |
| Autor del comentario | `usuario` solo se lee con sesión | El sitio público muestra el nombre, el cargo y la escuela de quien comenta (`autor`, `cargo`, `escuelaId`) |
| Hojas | `me_gusta` exige una cuenta | Cualquier visita deja una hoja, sin iniciar sesión ni mostrar identidad |
| Cargo | No existe | «Encargada» o «Encargado», aparte del rol |
| Avisos, ajustes y videos | No hay tablas | Las necesitan `listarAvisos`, `obtenerAjustes` y `listarVideos` |

## Permisos que hay que cerrar

Importa resolverlos antes de usar datos reales:

1. **Un usuario puede cambiar su propio rol.** La política «Usuario actualiza su propio
   perfil» deja modificar toda la fila, incluidos `rol`, `activo` y `escuela_id_escuela`.
   Debe permitir solo el nombre.
2. **Cualquier cuenta activa edita todo.** Las políticas de gestión usan
   `es_usuario_activo()` sin mirar la escuela ni el rol. Cada encargado debe tocar solo lo
   de su escuela, también en Storage.
3. **`crear-usuario` no valida el rol pedido.** Un encargado podría crear un
   administrador. En el frontend, solo el administrador crea cuentas.
4. **`rebuild-sitio` no comprueba la sesión.** Solo revisa que venga la cabecera
   `Authorization`, no que el token sea válido.

La clave `service_role` va solo en las Edge Functions. Nunca en el navegador, en variables
`PUBLIC_` ni en un commit.

## Orden sugerido

1. Ajustar el esquema y los permisos con una migración nueva.
2. Copiar `.env.example` a `.env` con la dirección y la clave pública.
3. Reemplazar `ingresar` y `src/lib/sesion.ts` por Supabase Auth.
4. Conectar contenidos: listar, abrir, guardar, publicar, retirar y eliminar.
5. Conectar `subirImagen`, `subirMedio` y `enviarFotos` con Storage.
6. Conectar las lecturas del sitio público y la regeneración al publicar.
7. Conectar comentarios, perfil, avisos y ajustes.
8. Borrar los archivos `mock.ts`.

Solo los archivos de `src/data` importan datos de ejemplo. Entre ellos está
`src/data/panel/documentos.ts`: antes del último paso hay que quitarle `documentoDeEjemplo`.

## Lo que falta en el frontend hasta tener backend

- Escribir un comentario desde la publicación.
- Corregir un comentario cuando se pide edición. Hoy solo se marca.
- Contar las hojas entre todas las visitas. Hoy se guardan en cada navegador.
- Borrar de Storage los archivos que ya no usa ningún contenido.
- Subir videos a YouTube.

## Cómo se comporta la sesión

Al reemplazar `src/lib/sesion.ts` hay que mantener este comportamiento:

- La sesión vale para todas las pestañas. Al cerrarla en una, las demás vuelven al ingreso.
- Se cierra tras una hora sin actividad en ninguna pestaña, o al cerrar el navegador.
- Con «Mantener la sesión en este equipo» no ocurre ninguna de las dos cosas.
- Tras ingresar se vuelve a la página de origen, siempre que sea del mismo sitio.
- Con la sesión abierta, el pie del sitio lleva directo al panel, y las publicaciones
  muestran otro mensaje en lugar de «Ingresar para comentar». Ahí irá el formulario.

## Cómo probar

```
npm run check
npm run build
npm run preview
```

Con los datos de ejemplo se ingresa con `encargada@monteverde.cl`,
`encargado@rucaraqui.cl` o `admin@trafkintu.cl` y cualquier contraseña.

La publicación y la disponibilidad del sitio están explicadas en
[architecture.md](architecture.md).
