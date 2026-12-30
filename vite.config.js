import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { phoneServer } from './dev/phoneServer.js';

// The backend address comes from the .env file.
const apiOrigin = (mode) => loadEnv(mode, process.cwd(), 'DEV_API_').DEV_API_ORIGIN || 'http://localhost:4000';

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), phoneServer()],
  server: { port: 5173, strictPort: true, proxy: { '/api': apiOrigin(mode) } },
  test: { environment: 'jsdom', include: ['src/tests/**/*.test.{js,jsx}'] },
}));
