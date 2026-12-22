import { isClassId } from '../shared/classes';
import type { ClassId, PlayerIndex } from '../shared/types';

export interface StoredSession {
  code: string;
  name: string;
  token: string;
  you: PlayerIndex;
}

const SESSION_KEY = 'cardlash.session';
const NAME_KEY = 'cardlash.name';
const CLASS_KEY = 'cardlash.class';

function readJson(key: string, storage: Storage): unknown {
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as unknown) : null;
  } catch {
    return null;
  }
}

export function loadSession(): StoredSession | null {
  const value = readJson(SESSION_KEY, sessionStorage);
  if (typeof value !== 'object' || value === null) return null;
  const v = value as Record<string, unknown>;
  const you = v.you === 0 || v.you === 1 ? v.you : null;
  if (typeof v.code !== 'string' || typeof v.name !== 'string' || typeof v.token !== 'string' || you === null) {
    return null;
  }
  return { code: v.code, name: v.name, token: v.token, you };
}

export function saveSession(session: StoredSession): void {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Storage can be unavailable in private modes; reconnect just won't work.
  }
}

export function clearSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

export function loadName(): string {
  try {
    return localStorage.getItem(NAME_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveName(name: string): void {
  try {
    localStorage.setItem(NAME_KEY, name);
  } catch {
    // ignore
  }
}

export function loadClass(): ClassId {
  try {
    const raw = localStorage.getItem(CLASS_KEY);
    return isClassId(raw) ? raw : 'warden';
  } catch {
    return 'warden';
  }
}

export function saveClass(classId: ClassId): void {
  try {
    localStorage.setItem(CLASS_KEY, classId);
  } catch {
    // ignore
  }
}
