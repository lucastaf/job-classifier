import { defineConfig } from 'wxt';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite'

// WXT loads .env after evaluating this config, so load it first to configure the dev server port.
if (existsSync('.env')) process.loadEnvFile('.env');

// See https://wxt.dev/api/reference/wxt/interfaces/inlineconfig.html
export default defineConfig({
  vite: () => ({
    plugins: [
      tailwindcss(),
      {
        name: 'initialize-wxt-importer-css',
        async configResolved(config) {
          // WXT creates a runnable Vite environment directly for entrypoint imports.
          // That path does not start the normal server's build hooks.
          if (!config.environments.inline) return;
          const css = config.plugins.find((plugin) => plugin.name === 'vite:css');
          const start = css?.buildStart;
          if (typeof start === 'function') await Reflect.apply(start, undefined, []);
          else if (start) await Reflect.apply(start.handler, undefined, []);
        },
      },
    ],
  }),
  modules: ['@wxt-dev/module-react'],
  entrypointsDir: "./entrypoints",
  dev: {
    server: {
      port: process.env.PORT ? Number(process.env.PORT) : 3020
    }
  },
  manifest: {
    permissions: ['tabs', "storage", "webNavigation"]
  },
  srcDir: "src"
});
