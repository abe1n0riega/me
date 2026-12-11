# Sitio personal · Abel Noriega

Sitio estático (sin dependencias) generado con `node build.js` y publicado en GitHub Pages mediante Jenkins.

## Editar contenido
Todo el contenido está en `data/profile.json`. El diseño está en `src/`.

## Probar en local
```
npm run serve   # http://localhost:8000
```

## Despliegue
1. Crea el repo en GitHub y sube este proyecto (rama `main`).
2. En `Jenkinsfile` cambia `REPO` por `github.com/USUARIO/REPO.git`.
3. En Jenkins crea la credencial `github-pages` (usuario + token con permiso `repo`) y un job *Multibranch Pipeline* apuntando al repo. Necesita Node.js 18+ en el agente.
4. Tras el primer build, en GitHub: Settings → Pages → Source: *Deploy from a branch* → `gh-pages` / `/ (root)`.
5. Para que GitHub avise a Jenkins en cada push, configura un webhook a `https://TU_JENKINS/github-webhook/`.

Si el repo se llama `USUARIO.github.io`, el sitio queda en la raíz; si no, en `https://USUARIO.github.io/REPO/` (las rutas son relativas, funciona en ambos).
