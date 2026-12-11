# Sitio personal · Abel Noriega

Sitio estático (sin dependencias) generado con `node build.js` y publicado en GitHub Pages mediante Jenkins.

## Editar contenido
Todo el contenido está en `data/profile.json`. El diseño está en `src/`.

## Probar en local
```
npm run serve   # http://localhost:8000
```

## Despliegue
Lo hace GitHub Actions (`.github/workflows/pages.yml`): en cada push a `main` compila el sitio y lo publica en GitHub Pages. No requiere servidor propio.

Requiere que en Settings → Pages la fuente sea **GitHub Actions**. El sitio queda en https://abe1n0riega.github.io/me/
