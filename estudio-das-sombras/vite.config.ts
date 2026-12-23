import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  root: fileURLToPath(new URL('./cliente', import.meta.url)),
  base: '/',
  plugins: [react()],
  build: { outDir: '../dist/cliente', emptyOutDir: true, target: 'es2022', chunkSizeWarningLimit: 900 },
  server: { proxy: { '/api': 'http://127.0.0.1:4830', '/previa': 'http://127.0.0.1:4830', '/demo': 'http://127.0.0.1:4830' } },
  test: { root: fileURLToPath(new URL('.', import.meta.url)), include: ['testes/**/*.test.ts'], testTimeout: 20000, pool: 'forks', css: true },
});
