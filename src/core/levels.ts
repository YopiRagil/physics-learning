// Learning levels shared by every module.
import type { Level } from './types';

export const LEVELS: readonly Level[] = ['dasar', 'menengah', 'lanjut'];

export const LEVEL_LABELS: Record<Level, string> = {
  dasar: 'Dasar',
  menengah: 'Menengah',
  lanjut: 'Lanjut',
};

export function isLevel(value: unknown): value is Level {
  return typeof value === 'string' && (LEVELS as readonly string[]).includes(value);
}
