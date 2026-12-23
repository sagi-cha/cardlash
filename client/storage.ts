import { isClassId } from '../shared/classes';
import type { ClassId } from '../shared/types';

const CLASS_KEY = 'cardlash.class';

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
