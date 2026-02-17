
import { TrackedApp } from '../types';

const TRACKED_APPS_KEY = 'flip_tracked_apps';

export const presetApps: Omit<TrackedApp, 'setupComplete'>[] = [
  { id: 'instagram', name: 'Instagram', urlScheme: 'instagram://', icon: '📸' },
  { id: 'tiktok', name: 'TikTok', urlScheme: 'snssdk1233://', icon: '🎵' },
  { id: 'twitter', name: 'X / Twitter', urlScheme: 'twitter://', icon: '𝕏' },
  { id: 'youtube', name: 'YouTube', urlScheme: 'youtube://', icon: '▶️' },
  { id: 'reddit', name: 'Reddit', urlScheme: 'reddit://', icon: '🟠' },
  { id: 'snapchat', name: 'Snapchat', urlScheme: 'snapchat://', icon: '👻' },
  { id: 'facebook', name: 'Facebook', urlScheme: 'fb://', icon: '🔵' },
  { id: 'whatsapp', name: 'WhatsApp', urlScheme: 'whatsapp://', icon: '💬' },
];

export function getTrackedApps(): TrackedApp[] {
  const stored = localStorage.getItem(TRACKED_APPS_KEY);
  if (!stored) return [];
  try {
    return JSON.parse(stored) as TrackedApp[];
  } catch {
    return [];
  }
}

export function saveTrackedApps(apps: TrackedApp[]): void {
  localStorage.setItem(TRACKED_APPS_KEY, JSON.stringify(apps));
}

export function addTrackedApp(appId: string): TrackedApp[] {
  const current = getTrackedApps();
  if (current.some(a => a.id === appId)) return current;

  const preset = presetApps.find(a => a.id === appId);
  if (!preset) return current;

  const updated = [...current, { ...preset, setupComplete: false }];
  saveTrackedApps(updated);
  return updated;
}

export function removeTrackedApp(appId: string): TrackedApp[] {
  const updated = getTrackedApps().filter(a => a.id !== appId);
  saveTrackedApps(updated);
  return updated;
}

export function markAppSetupComplete(appId: string): TrackedApp[] {
  const apps = getTrackedApps();
  const updated = apps.map(a =>
    a.id === appId ? { ...a, setupComplete: true } : a
  );
  saveTrackedApps(updated);
  return updated;
}

export function getAppByTriggerName(name: string): TrackedApp | undefined {
  const normalized = name.toLowerCase().trim();
  const tracked = getTrackedApps();
  return tracked.find(a => a.id === normalized || a.name.toLowerCase() === normalized);
}

export function getDeepLinkUrl(appId: string): string {
  return `flipapp://open?from=${encodeURIComponent(appId)}`;
}
