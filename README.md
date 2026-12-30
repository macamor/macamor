# MACAMOR — Pastelería Artesanal

Landing estática para GitHub Pages. HTML, CSS y JavaScript sin framework; diseño responsive con Flexbox y CSS Grid.

## Antes de publicar
1. Crear un repositorio GitHub llamado `macamor`.
2. Copiar el contenido de esta carpeta a la raíz del repositorio.
3. Crear una planilla Google llamada `macamor` con las hojas y encabezados de abajo.
4. Instalar `google-apps-script.gs` en Extensiones > Apps Script y desplegar como Aplicación web.
5. Pegar la URL `/exec` en `js/configuracion.js`.
6. Completar alias de Mercado Pago y verificar el número de WhatsApp.
7. Reemplazar `TU-USUARIO` en `index.html`, `robots.txt` y `sitemap.xml` por el usuario/URL real de GitHub Pages.
8. Subir fotos propias a `multimedia/imagenes/` y audio propio a `multimedia/audios/voz-valentina.mp3`.
9. Activar GitHub Pages desde Settings > Pages > Deploy from a branch > main > /(root).

## Google Sheets
Hoja `productos`, fila 1:
`codigo | nombre | detalle | precio | activo | url_imagen`

Hoja `delivery`, fila 1:
`localidad | precio | activo`

Ejemplo de productos: código P01, nombre Brownie, detalle ..., precio 4500, activo 1, URL `multimedia/imagenes/producto1.png`. Para ocultar un producto, poner activo en 0. Se pueden agregar tantas filas como productos se necesiten.

Ejemplo de delivery:
- Choele Choel | 2000 | 1
- Luis Beltrán | 4000 | 1

Los precios deben cargarse como números, sin símbolo `$` ni separadores de miles. La hoja debe mantener esos nombres de encabezados.

**Acceso a la planilla:** el despliegue de Apps Script debe permitir acceso a cualquier persona porque el catálogo se consulta desde una web pública. No guardar datos personales ni información sensible en estas hojas.

## Imágenes y audio
- Portada: `multimedia/imagenes/portada.jpg`
- Foto de Valentina: `multimedia/imagenes/valentina.jpg`
- Productos: `producto1.png` a `producto8.png` (los enlaces exactos se guardan en la columna `url_imagen`).
- Audio: `multimedia/audios/voz-valentina.mp3`

Las carpetas vacías se conservan en el repositorio mediante un archivo `.gitkeep`.

## Nota técnica
La página genera el pedido en el navegador y lo pasa a WhatsApp; no almacena órdenes ni procesa pagos. Mercado Pago se incorpora como alias visible/copiable para colaboraciones, no como checkout automático. La confirmación final del pedido y el pago se coordinan directamente con Valentina.

Leaflet usa OpenStreetMap para el mapa. Es necesario mantener la atribución visible.

## Identidad visual y tipografía
Color principal: `#C1272D`. La tipografía del logotipo se configuró como **Pacifico**, cargada desde Google Fonts. Está publicada bajo la licencia SIL Open Font License 1.1, que permite su uso comercial. Se utiliza solo en el nombre MACAMOR y en el monograma; los textos generales conservan una tipografía sans serif legible.

## Colaboración voluntaria
Alias Mercado Pago: `amarycreer.23`  
CVU: `0000003100033122810864`  
Titular: Valentina Macarena Liendaf
