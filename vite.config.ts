import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    watch: {
      ignored: [
        '**/design-reference/**',
        '**/*.fig',
      ],
    },
  },
});