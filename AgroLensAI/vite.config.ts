import path from 'path';
import dns from 'node:dns';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Windows Chrome often resolves localhost to IPv6 (::1) and shows error -102
// if the server is only bound to IPv4.
dns.setDefaultResultOrder('ipv4first');

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    const geminiKey = (
      env.GEMINI_API_KEY ||
      env.API_KEY ||
      env.GOOGLE_API_KEY ||
      env.VITE_GEMINI_API_KEY ||
      ''
    ).trim().replace(/^['"]|['"]$/g, '');
    return {
      server: {
        port: 3000,
        host: true,
        strictPort: true,
      },
      plugins: [react()],
      optimizeDeps: {
        exclude: ['maplibre-gl'],
      },
      define: {
        'process.env.API_KEY': JSON.stringify(geminiKey),
        'process.env.GEMINI_API_KEY': JSON.stringify(geminiKey)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
