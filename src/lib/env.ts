function readBooleanFlag(value: string | undefined): boolean {
  if (!value) return false;
  return ['true', '1', 'yes', 'on'].includes(value.trim().toLowerCase());
}

const isProdBuild = import.meta.env.PROD;
const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

if (isProdBuild && !configuredApiBaseUrl) {
  throw new Error(
    'VITE_API_BASE_URL is required for production builds. Set it in your deploy environment before running vite build.',
  );
}

export const env = {
  apiBaseUrl: configuredApiBaseUrl || 'http://localhost:8000',
  appName: import.meta.env.VITE_APP_NAME ?? 'Contract Farming',
  isDevelopment: import.meta.env.VITE_APP_ENV === 'Development',
  enableDevtools: readBooleanFlag(import.meta.env.VITE_ENABLE_DEVTOOLS),
} as const;
