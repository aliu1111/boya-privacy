import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.puzzlepaint.app',
  appName: 'PuzzlePaint',
  webDir: 'build',
  plugins: {
    ScreenOrientation: {
      orientation: 'landscape'
    }
  }
};

export default config;
