/**
 * Minimal client-side cookie helpers. The app is a pure SPA talking directly to an external
 * ASP.NET Core API (no Next.js backend of its own), so there is no server able to set an
 * httpOnly cookie on the API's behalf - the token has to be readable by client JS to attach it
 * as an Authorization header. Proxy (src/proxy.ts) reads the same cookies to gate routes.
 */

export function setCookie(name: string, value: string, maxAgeSeconds: number): void {
  if (typeof document === "undefined") return;
  const secure = typeof window !== "undefined" && window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax${secure}`;
}

export function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export function deleteCookie(name: string): void {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
}
