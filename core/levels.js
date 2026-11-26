// Learning levels shared by every module.
export const LEVELS = ['dasar', 'menengah', 'lanjut'];

export const LEVEL_LABELS = {
  dasar: 'Dasar',
  menengah: 'Menengah',
  lanjut: 'Lanjut',
};

export function isLevel(value) {
  return LEVELS.includes(value);
}
