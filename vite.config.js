import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // rutas relativas: la web funciona en GitHub Pages con cualquier nombre de repositorio
  // (https://usuario.github.io/nombre-del-repo/) y también abriendo la carpeta dist
  base: './',
  plugins: [
    react(),
    tailwindcss(),
  ],
})
