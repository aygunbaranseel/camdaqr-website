import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/expo-api': {
        target: 'https://api.expo.dev',
        changeOrigin: true,
        secure: false,
        // ⚡ ÇÖZÜM: Vite sunucusu adresi Expo'ya atarken '/expo-api' yazısını silecek!
        rewrite: (path) => path.replace(/^\/expo-api/, '')
      }
    }
  }
})