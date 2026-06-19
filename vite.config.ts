
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  
  return {
    base: './', 
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [react()],
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY)
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    },
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      chunkSizeWarningLimit: 1500,
      emptyOutDir: true,
      rollupOptions: {
        // CORREÇÃO CRÍTICA: Externalizamos react/jsx-runtime
        // Isso impede que o Vite embute o helper JSX, forçando o uso da versão do CDN.
        external: [
          'react',
          'react-dom',
          'react-dom/client',
          'react/jsx-runtime', 
          'react-router-dom',
          'recharts',
          'lucide-react',
          '@google/genai'
        ],
        output: {
          globals: {
            react: 'React',
            'react-dom': 'ReactDOM',
            'recharts': 'Recharts',
            'react-router-dom': 'ReactRouterDOM'
          }
        }
      }
    }
  };
});
