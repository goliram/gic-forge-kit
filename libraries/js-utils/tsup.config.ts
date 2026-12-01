import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts', 'src/a11y.ts', 'src/color.ts', 'src/dom.ts', 'src/events.ts', 'src/format.ts', 'src/keyboard.ts', 'src/object.ts', 'src/storage.ts', 'src/string.ts', 'src/svg.ts', 'src/theme.ts', 'src/validation.ts'],
  format: ['esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  target: 'es2022',
  splitting: false,
  treeshake: true,
});
