'use client';

// Picks Dasar / Menengah / Lanjut.
import { PillGroup } from './PillGroup';
import { LEVELS, LEVEL_LABELS } from '@/core/levels';
import type { Level } from '@/core/types';

interface Props {
  level: Level;
  onChange: (level: Level) => void;
}

export function LevelSwitch({ level, onChange }: Props) {
  return <PillGroup label="Tingkat materi" options={LEVELS} optionLabels={LEVEL_LABELS} value={level} onChange={onChange} />;
}
