
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.yourname.flip',
  appName: 'Flip',
  webDir: 'out',
  bundledWebRuntime: false,
  server: {
    iosScheme: 'flipapp',
    androidScheme: 'https'
  },
  ios: {
    contentInset: 'always'
  }
};

export default config;
