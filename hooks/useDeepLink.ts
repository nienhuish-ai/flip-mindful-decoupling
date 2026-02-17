
import { useState, useEffect, useCallback } from 'react';
import { App, URLOpenListenerEvent } from '@capacitor/app';

interface DeepLinkState {
  triggerApp: string | null;
  clearTrigger: () => void;
}

export const useDeepLink = (): DeepLinkState => {
  const [triggerApp, setTriggerApp] = useState<string | null>(null);

  useEffect(() => {
    // Listen for deep link opens (flipapp://open?from=instagram)
    const listener = App.addListener('appUrlOpen', (event: URLOpenListenerEvent) => {
      try {
        const url = new URL(event.url);
        const fromApp = url.searchParams.get('from');
        if (fromApp) {
          setTriggerApp(fromApp);
        }
      } catch {
        // Fallback: parse manually for schemes without proper URL format
        const match = event.url.match(/[?&]from=([^&]+)/);
        if (match) {
          setTriggerApp(decodeURIComponent(match[1]));
        }
      }
    });

    // Check if app was launched with a URL (cold start)
    App.getLaunchUrl().then(result => {
      if (result?.url) {
        try {
          const url = new URL(result.url);
          const fromApp = url.searchParams.get('from');
          if (fromApp) {
            setTriggerApp(fromApp);
          }
        } catch {
          const match = result.url.match(/[?&]from=([^&]+)/);
          if (match) {
            setTriggerApp(decodeURIComponent(match[1]));
          }
        }
      }
    }).catch(() => {});

    return () => {
      listener.then(l => l.remove());
    };
  }, []);

  const clearTrigger = useCallback(() => {
    setTriggerApp(null);
  }, []);

  return { triggerApp, clearTrigger };
};
