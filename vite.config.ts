import { reactRouter } from '@react-router/dev/vite';
import tailwindcss from '@tailwindcss/vite';
import { reactCompilerPreset } from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [
    tailwindcss(),
    // React Compiler through Babel, as in spacion-19. React Router's plugin
    // owns the React transform; this only adds the compiler pass in front.
    babel({ presets: [reactCompilerPreset()] }),
    reactRouter(),
  ],
  resolve: {
    alias: { '~': fileURLToPath(new URL('./app', import.meta.url)) },
  },
  server: { port: 5274, strictPort: true },
});
