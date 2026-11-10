import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.dopas.app',
  appName: 'DOPAS',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;

