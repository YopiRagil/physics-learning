// Dasar level: charges separate in the cloud, a leader grows downwards, then the stroke.
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';
import { drawBolt, drawCloud } from './draw';

const STAGES = [
  'Muatan terpisah di dalam awan',
  'Tanah di bawah awan menjadi bermuatan positif',
  'Lintasan bermuatan (leader) turun dari awan',
  'Sambaran: muatan mengalir, udara memanas dan memuai',
];

export function createScene(host: HTMLElement): Scene<{ stage: string }> {
  const kit = createKit(host, 'Awan petir dengan muatan positif di atas dan negatif di bawah, lalu sambaran ke tanah');
  let start = 1;
  let time = 0;

  const draw = (): Readout => {
    const stage = Math.min(3, start - 1 + Math.floor(time / 2.5));
    kit.clear();
    drawCloud(kit, 200, 70);
    // Before Mulai (time 0) show the separated state, so the signs never overlap.
    const spread = stage === 0 && time > 0 ? 0.3 + 0.7 * Math.min(1, time / 2.5) : 1;
    for (let i = 0; i < 6; i++) {
      kit.text(155 + i * 18, 74 - 26 * spread, '+', 'k-strong', 'middle', '#fca5a5');
      kit.text(155 + i * 18, 74 + 22 * spread, '−', 'k-strong', 'middle', '#93c5fd');
    }
    kit.rect(0, 250, 400, 20, '#3f6212', 'none', 0);
    if (stage >= 1) for (let i = 0; i < 8; i++) kit.text(130 + i * 20, 247, '+', 'k-strong', 'middle', '#fca5a5');
    if (stage === 2) drawBolt(kit, 200, 115, 248, Math.min(1, (time % 2.5) / 2.2));
    if (stage === 3) drawBolt(kit, 200, 115, 248);
    kit.text(200, 290, `${stage + 1}. ${STAGES[stage]}`, 'k-strong', 'middle');
    return {
      formulaHtml: `Tahap ${stage + 1} dari 4: <b>${STAGES[stage]}</b>`,
      items: [{ label: 'Tahap', value: STAGES[stage] }],
      note: 'Gambar disederhanakan; pemisahan muatan di awan nyata lebih rumit.',
      done: stage === 3,
    };
  };

  return {
    update(values) {
      start = Number(values.stage);
      time = 0;
      return draw();
    },
    tick(dt) {
      if (start - 1 + Math.floor(time / 2.5) > 3) time = 0;
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      draw();
    },
    destroy: kit.destroy,
  };
}
