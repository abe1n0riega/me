# Abel Noriega · Portafolio bilingüe

Este repositorio genera dos páginas estáticas con Node.js, sin dependencias de npm. GitHub Actions compila y publica el resultado en GitHub Pages al actualizar la rama `main`.

## Edición

- En `data/profile.json`, modifica los textos en `en` y `es`. Los enlaces y la formación se comparten entre idiomas. La lista histórica `experience` se conserva como referencia y no se publica de forma automática.
- El orden de `nav` coincide con el de las secciones definidas en `build.js`. Cada proyecto admite un enlace, una lista de notas o un ejercicio con eventos ficticios.
- Los archivos de `src/` definen la plantilla, los iconos, la navegación y los estilos de pantalla e impresión. Las imágenes y la fuente local están en `assets/`. Manrope se distribuye bajo la licencia SIL Open Font License incluida en la carpeta.
- Al cambiar de dominio, actualiza `siteUrl`. Si cambia la portada, actualiza también la imagen para redes sociales en `assets/og.png`.

## Prueba local

Con Node.js 20 o posterior, ejecuta `npm run build` y abre `dist/index.html` o `dist/es.html`. Con Python 3 también puedes ejecutar `npm run serve` y visitar http://localhost:8000. No edites `dist/` directamente porque se regenera en cada compilación.

Antes de publicar, revisa el menú móvil, los enlaces externos, las respuestas de la simulación, la impresión y el cambio de idioma. Para conservar la publicación automática, mantén el flujo de trabajo existente en `.github/workflows/pages.yml`.
