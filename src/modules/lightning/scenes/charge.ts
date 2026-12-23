// Dasar level: charges separate in the cloud, a leader grows downwards, then the stroke.
import { stage as mountStage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, drawBolt, drawCloud, drawGround } from './draw';

const CLOUD_Y = 176;

const STAGES = [
  'Muatan terpisah di dalam awan',
  'Tanah di bawah awan menjadi bermuatan positif',
  'Lintasan bermuatan (leader) turun dari awan',
  'Sambaran: muatan mengalir, udara memanas dan memuai',
];

export function createScene(host: HTMLElement): Scene<{ stage: string }> {
  const camera: Camera = { cx: 200, cy: 236, scale: 1, yaw: 0.18, pitch: 0.24 };
  const { kit, view, svg } = mountStage(host, 'Awan petir dengan muatan positif di atas dan negatif di bawah, lalu sambaran ke tanah', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { pitch: [0.08, 0.5] });
  let start = 1;
  let time = 0;

  const draw = (): Readout => {
    const stage = Math.min(3, start - 1 + Math.floor(time / 2.5));
    kit.clear();
    drawGround(view, 300);
    drawCloud(view, camera, [0, CLOUD_Y, 0]);
    // Before Mulai (time 0) show the separated state, so the signs never overlap.
    const spread = stage === 0 && time > 0 ? 0.3 + 0.7 * Math.min(1, time / 2.5) : 1;
    for (let i = 0; i < 6; i++) {
      view.label([-45 + i * 18, CLOUD_Y - 4 + 26 * spread, 0], 'k-strong', '+', { dy: 4, fill: COLORS.plus });
      view.label([-45 + i * 18, CLOUD_Y - 4 - 22 * spread, 0], 'k-strong', '−', { dy: 4, fill: COLORS.minus });
    }
    if (stage >= 1) for (let i = 0; i < 8; i++) view.label([-70 + i * 20, 0, i % 2 ? 22 : -22], 'k-strong', '+', { dy: 3, fill: COLORS.plus });
    if (stage >= 2) drawBolt(view, [0, CLOUD_Y - 44, 0], [0, 0, 0], stage === 2 ? Math.min(1, (time % 2.5) / 2.2) : 1);
    view.paint(kit.layer);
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
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
