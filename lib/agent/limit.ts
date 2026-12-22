import "server-only";
// Fixed window per warm server instance. Never save messages or IPs to disk.
const windows = new Map<string, { count: number; until: number }>();
export function allowed(ip: string, now = Date.now()) {
  const existing = windows.get(ip);
  if (existing && existing.until > now) return ++existing.count <= 20;
  if (windows.size >= 10000) {
    for (const [key, value] of windows)
      if (value.until <= now) windows.delete(key);
    if (windows.size >= 10000) return false;
  }
  windows.set(ip, { count: 1, until: now + 3600000 });
  return true;
}
