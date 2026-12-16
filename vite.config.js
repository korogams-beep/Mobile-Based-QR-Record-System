import { defineConfig } from 'vite'
import laravel from 'laravel-vite-plugin'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig({
  plugins: [
    laravel({ input: ['resources/css/app.css', 'resources/js/app.jsx'], refresh: true }),
    react(),
    tailwindcss(),
  ],

  resolve: {
    alias: {
      // Point lucide-react at its single pre-built CJS bundle.
      // Without this, Vite crawls 5 000+ individual ESM icon files on every
      // cold start, which is what causes the slow first load.
      'lucide-react': path.resolve(
        __dirname,
        'node_modules/lucide-react/dist/cjs/lucide-react.js',
      ),
    },
  },

  optimizeDeps: {
    // Pre-bundle these heavy packages once at startup instead of
    // discovering and transforming them request-by-request.
    include: [
      'lucide-react',
      'react',
      'react-dom',
      '@inertiajs/react',
      'recharts',
      'qrcode.react',
    ],
  },

  server: {
    watch: {
      ignored: ['**/storage/framework/views/**'],
    },
  },
})
