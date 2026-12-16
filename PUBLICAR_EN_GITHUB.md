# Publicar el configurador en GitHub Pages

El proyecto ya está preparado: `vite.config.js` usa rutas relativas (`base: './'`), así que funciona con cualquier nombre de repositorio, y `.github/workflows/deploy.yml` arma y publica la web sola cada vez que subís cambios a `main`.

1. En github.com: **New repository** → nombre (por ejemplo `pick-up-bag`) → **Public** → **Create repository**.
2. Subí el proyecto (sin `node_modules` ni `dist`).
   - Desde la web: **uploading an existing file** y arrastrá el contenido de la carpeta `pick-up-bag`. La carpeta `.github` está oculta: si no la ves, subila con GitHub Desktop o creá el archivo a mano (Add file → Create new file → `.github/workflows/deploy.yml` y pegá el contenido).
   - O con la terminal, dentro de la carpeta:
     ```
     git init
     git add .
     git commit -m "Configurador 3D"
     git branch -M main
     git remote add origin https://github.com/USUARIO/pick-up-bag.git
     git push -u origin main
     ```
3. En el repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Pestaña **Actions**: esperá a que "Publicar en GitHub Pages" quede en verde (1 o 2 minutos). Si corrió antes del paso 3, entrá y tocá **Re-run all jobs**.
5. La web queda en `https://USUARIO.github.io/pick-up-bag/` (el link también aparece en Settings → Pages).

Cada vez que cambies algo y lo subas a `main`, la web se actualiza sola.
Nota: el repo y la web quedan públicos (con el plan gratis de GitHub, Pages requiere repo público).
