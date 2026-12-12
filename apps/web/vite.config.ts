/// <reference types="vitest/config" />
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import path from "path";
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    server: {
      port: env.VITE_PORT ?? 5173
    },
    plugins: [tailwindcss(), tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
      routeFileIgnorePattern: "_components",
    }), react(), babel({
      presets: [reactCompilerPreset()]
    })],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src")
      }
    }
  }
});