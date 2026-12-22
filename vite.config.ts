import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// The dev server shows the home page for folders in public/, so point it at the game's file.
// Vercel does this by itself, and vercel.json handles /game/crochet there.
const serveCrochetGame: Plugin = {
  name: 'serve-crochet-game',
  configureServer(server) {
    server.middlewares.use((request, _response, next) => {
      request.url = request.url?.replace(/^\/games?\/crochet\/?(?=\?|$)/, '/games/crochet/index.html')
      next()
    })
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), serveCrochetGame],
})
