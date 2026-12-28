import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const CONTENT_SECURITY_POLICY =
  "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'self'";

/**
 * GitHub Pages özel HTTP başlığı desteklemediği için güvenlik ilkesi sayfaya yazılır. Geliştirme sunucusu satır içi
 * betik kullandığından yalnızca derlemede eklenir.
 */
const securityPolicy = {
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY },
      injectTo: 'head-prepend',
    },
  ],
};

export default defineConfig({
  // Göreli yollar, sitenin alt klasörde (GitHub Pages) de çalışmasını sağlar.
  base: './',
  plugins: [react(), tailwindcss(), securityPolicy],
  test: {
    environment: 'jsdom',
    // Node 25'in kendi localStorage nesnesi jsdom'unkini gölgeler.
    execArgv: ['--no-experimental-webstorage'],
    include: ['tests/**/*.test.{js,jsx}'],
    setupFiles: './tests/setup.js',
  },
});
