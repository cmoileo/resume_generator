import { defineConfig, type Plugin } from 'vite'
import solid from 'vite-plugin-solid'
import { resolve } from 'path'
import fs from 'fs'

function copyManifest(): Plugin {
  return {
    name: 'copy-manifest',
    
    closeBundle() {
      const src = resolve(__dirname, 'manifest.json')
      const destDir = resolve(__dirname, 'dist')
      const dest = resolve(destDir, 'manifest.json')
      if (fs.existsSync(src)) {
        if (!fs.existsSync(destDir)) {
          fs.mkdirSync(destDir, { recursive: true })
        }
        fs.copyFileSync(src, dest)
        console.log('✓ manifest.json copié dans dist/')
      }
    },
  }
}

export default defineConfig({
  plugins: [
    
    
    
    solid({
      extensions: ['.ts', '.tsx'],
    }),
    copyManifest(),
  ],

  build: {
    rollupOptions: {
      
      input: {
        
        popup: resolve(__dirname, 'src/popup/popup.html'),
        onboarding: resolve(__dirname, 'src/onboarding/onboarding.html'),
        
        content: resolve(__dirname, 'src/content/content.ts'),
        service_worker: resolve(__dirname, 'src/background/service_worker.ts'),
      },
      output: {
        
        entryFileNames: (chunk) => {
          
          if (chunk.name === 'service_worker') return 'service_worker.js'
          if (chunk.name === 'content') return 'content.js'
          
          return 'assets/[name]-[hash].js'
        },
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: 'assets/[name][extname]',
      },
    },

    outDir: 'dist',
    emptyOutDir: true,

    
    target: 'esnext',

    
    minify: false,
  },

  
  optimizeDeps: {
    exclude: ['@mlc-ai/web-llm'],
  },
})
