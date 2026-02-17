
import { useState, useEffect, useCallback } from 'react';
import { OrientationState } from '../types';

export const useDeviceOrientation = () => {
  const [state, setState] = useState<OrientationState>({
    isFaceDown: false,
    beta: null,
    gamma: null,
    permissionStatus: 'prompt',
  });

  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    const { beta, gamma } = event;
    
    // Logic: Face-down is typically when beta is near 180 or -180.
    // Front-to-back tilt: 0 (flat up), 180 (flat down).
    // We allow a threshold for slight angles.
    const isFaceDown = beta !== null && (Math.abs(beta) > 165);

    setState(prev => ({
      ...prev,
      beta,
      gamma,
      isFaceDown,
    }));
  }, []);

  const requestPermission = async () => {
    // Permission handling for iOS 13+
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      try {
        const permissionState = await (DeviceOrientationEvent as any).requestPermission();
        if (permissionState === 'granted') {
          window.addEventListener('deviceorientation', handleOrientation);
          setState(prev => ({ ...prev, permissionStatus: 'granted' }));
          return true;
        } else {
          setState(prev => ({ ...prev, permissionStatus: 'denied' }));
          return false;
        }
      } catch (error) {
        console.error('DeviceOrientation permission request failed:', error);
        setState(prev => ({ ...prev, permissionStatus: 'denied' }));
        return false;
      }
    } else {
      // Non-iOS or older devices
      window.addEventListener('deviceorientation', handleOrientation);
      setState(prev => ({ ...prev, permissionStatus: 'granted' }));
      return true;
    }
  };

  useEffect(() => {
    // Check if API is supported
    if (!window.DeviceOrientationEvent) {
      setState(prev => ({ ...prev, permissionStatus: 'unsupported' }));
    }

    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, [handleOrientation]);

  return { ...state, requestPermission };
};
