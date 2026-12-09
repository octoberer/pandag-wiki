import type { IncomingMessage } from 'node:http'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

function r2Host(req: IncomingMessage) {
  const host = req.headers['x-r2-host']
  if (typeof host === 'string' && host.endsWith('.r2.cloudflarestorage.com')) return host
  return ''
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': {
        target: 'https://pandag.yhjx.top',
        changeOrigin: true,
      },
      // 开发时把文件 PUT 转到 R2。签名校验 host，转发前改成桶的主机名。
      '/r2-upload': {
        target: 'https://r2.cloudflarestorage.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/r2-upload/, ''),
        configure(proxy) {
          proxy.on('start', (req, _res, target) => {
            const host = r2Host(req)
            delete req.headers['x-r2-host']
            if (!host || !(target instanceof URL)) return
            target.protocol = 'https:'
            target.host = host
          })
        },
      },
    },
  },
})
