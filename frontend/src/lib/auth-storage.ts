import { deleteCookie, getCookie, setCookie } from "@/lib/cookies";
import type { UserDto } from "@/lib/api/types";

const TOKEN_COOKIE = "am_token";
const USER_COOKIE = "am_user";

export function saveAuthSession(token: string, user: UserDto, expiresAtUtc: string): void {
  const maxAgeSeconds = Math.max(60, Math.floor((new Date(expiresAtUtc).getTime() - Date.now()) / 1000));
  setCookie(TOKEN_COOKIE, token, maxAgeSeconds);
  setCookie(USER_COOKIE, JSON.stringify(user), maxAgeSeconds);
}

export function getStoredToken(): string | null {
  return getCookie(TOKEN_COOKIE);
}

export function getStoredUser(): UserDto | null {
  const raw = getCookie(USER_COOKIE);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserDto;
  } catch {
    return null;
  }
}

export function clearAuthSession(): void {
  deleteCookie(TOKEN_COOKIE);
  deleteCookie(USER_COOKIE);
}
