import { defineConfig } from 'wxt';
import { existsSync } from 'node:fs';

// WXT loads .env after evaluating this config, so load it first to configure the dev server port.
if (existsSync('.env')) process.loadEnvFile('.env');

// See https://wxt.dev/api/reference/wxt/interfaces/inlineconfig.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  dev: {
    server: {
      port: process.env.PORT ? Number(process.env.PORT) : 3020
    }
  }
});
