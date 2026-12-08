import path from 'node:path';
import { fileURLToPath } from 'node:url';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiBaseUrl = (process.env.VITE_API_BASE_URL ?? env.VITE_API_BASE_URL)?.trim();

  if (command === 'build' && mode === 'production' && !apiBaseUrl) {
    throw new Error(
      'VITE_API_BASE_URL is required for production builds. Set it in your deploy environment before running vite build.',
    );
  }

  return {
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    plugins: [
      tanstackRouter({
        target: 'react',
        autoCodeSplitting: true,
        routesDirectory: './src/routes',
        generatedRouteTree: './src/routeTree.gen.ts',
      }),
      react(),
      tailwindcss(),
      babel({ presets: [reactCompilerPreset()] }),
    ],
    build: {
      chunkSizeWarningLimit: 1000,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'react-vendor',
                test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                priority: 40,
              },
              {
                name: 'chart-vendor',
                test: /[\\/]node_modules[\\/]recharts[\\/]/,
                priority: 35,
              },
              {
                name: 'zod-vendor',
                test: /[\\/]node_modules[\\/]zod[\\/]/,
                priority: 35,
              },
              {
                name: 'tanstack-vendor',
                test: /[\\/]node_modules[\\/]@tanstack[\\/]/,
                priority: 30,
              },
              {
                name: 'ui-vendor',
                test: /[\\/]node_modules[\\/](@radix-ui|radix-ui|lucide-react|@base-ui)[\\/]/,
                priority: 25,
              },
              {
                name: 'date-vendor',
                test: /[\\/]node_modules[\\/]date-fns[\\/]/,
                priority: 20,
              },
            ],
          },
        },
      },
    },
    server: {
      port: 3000,
    },
  };
});
