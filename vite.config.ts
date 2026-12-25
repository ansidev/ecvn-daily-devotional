import { defineConfig } from 'vite-plus';

export default defineConfig({
  fmt: {
    ignorePatterns: ['dist/**', '.astro/**', 'pnpm-lock.yaml', 'src/content/devotionals/**/*.md'],
    singleQuote: true,
    semi: true,
  },
  lint: {
    ignorePatterns: ['dist/**', '.astro/**'],
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
});
