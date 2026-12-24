import { cp, readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, extname, join, normalize, resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const TYPES: Record<string, string> = { '.js': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm', '.jpg': 'image/jpeg', '.png': 'image/png' }

/** CesiumJS loads its workers and pictures by address, so they are served next to the app at /cesium/. */
function cesiumFiles(): Plugin {
  const source = join(dirname(createRequire(import.meta.url).resolve('@cesium/engine/package.json')), 'Build')
  let out = 'dist'
  return {
    name: 'cesium-files',
    configResolved(config) { out = resolve(config.root, config.build.outDir) },
    configureServer(server) {
      server.middlewares.use('/cesium', (request, response, next) => {
        const file = normalize(join(source, decodeURIComponent((request.url ?? '/').split('?')[0])))
        if (!file.startsWith(source)) return next()
        readFile(file).then(body => {
          response.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream')
          response.end(body)
        }, () => next())
      })
    },
    async closeBundle() {
      // The bundled Natural Earth tiles are left out: the globe uses its own picture of the Earth.
      for (const folder of ['Assets', 'ThirdParty', 'Workers']) {
        await cp(join(source, folder), join(out, 'cesium', folder), { recursive: true, filter: path => !path.includes('NaturalEarthII') })
      }
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), cesiumFiles()],
})
