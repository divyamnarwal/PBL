import { defineConfig, loadEnv } from 'vite';
import { resolve } from 'path';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const auth = ['API_KEY','AUTH_DOMAIN','PROJECT_ID','STORAGE_BUCKET','MESSAGING_SENDER_ID','APP_ID']
    .every(key => env['VITE_FIREBASE_' + key] && !env['VITE_FIREBASE_' + key].startsWith('your_'));
  return {
  define: { __AUTH_ENABLED__: JSON.stringify(auth) },
  plugins: [react()],
  root: 'public',
  envDir: resolve(__dirname), // Load .env from project root, not from 'public'
  publicDir: false, // Disable publicDir since root is already public
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'public/index.html'),
        ...(auth ? { login: resolve(__dirname, 'public/login.html'),
        signup: resolve(__dirname, 'public/signup.html') } : {}),
        dashboard: resolve(__dirname, 'public/dashboard.html'),
        recommendations: resolve(__dirname, 'public/recommendations.html'),
        predictions: resolve(__dirname, 'public/predictions.html'),

      }
    }
  },
  server: {
    port: 3000,
    open: true
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'js'),
      '@src': resolve(__dirname, 'src'),
      // Resolve /js and /src imports from project root (not public folder)
      '/js': resolve(__dirname, 'js'),
      '/src': resolve(__dirname, 'src')
    }
  }
  };
});
