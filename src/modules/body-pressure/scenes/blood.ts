// Dasar level: the weight of the blood itself raises the pressure below the heart and lowers it above.
import { HEART, heightEffect, MEAN } from '../../../core/physics/body-pressure';
import { person } from '../../../core/figures3d';
import { formatFixed } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  height: number; // cm
  point: number; // % of the body height above the soles
  posture: string;
}

const PLAY = 9;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 234, scale: 1, yaw: 0.5, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Orang berdiri atau berbaring dengan titik ukur tekanan darah, dan grafik tekanan terhadap tinggi titik', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { height: 170, point: 0, posture: 'stand' };
  let played: number | null = null;

  const draw = (): Readout => {
    const point = played === null ? v.point : 50 - 50 * Math.cos((2 * Math.PI * played) / PLAY);
    const standing = v.posture === 'stand';
    const rise = standing ? ((point / 100 - HEART) * v.height) / 100 : 0;
    const effect = heightEffect(rise);
    const pressure = MEAN + effect;

    kit.clear();
    const beat = 1 + 0.18 * Math.max(0, Math.sin(2 * Math.PI * 1.1 * (played ?? 0)));
    const tall = v.height * 1.02;
    view.box([0, -4, 0], [170, 8, 70], '#475569', { bias: -300 });
    /** Place along the body, 0 = soles, 1 = crown. */
    const along = (part: number, z = 0): Vec3 => (standing ? [0, part * tall, z] : [(part - 0.5) * tall, 24, z]);
    if (standing) person(view, [0, 0, 0], tall, COLORS.skin, 1, 0.55);
    else {
      view.box([0, 6, 0], [tall + 6, 12, 44], '#94a3b8', { bias: -100 });
      for (const z of [-7, 7]) view.line([along(0.02, z), along(0.48, z)], '#64748b', 13, { opacity: 0.55 });
      view.box(along(0.65), [0.36 * tall, 18, 36], COLORS.skin, { opacity: 0.55 });
      view.ball(along(0.92), 0.085 * tall, '#d6a77a', { opacity: 0.55 });
    }
    const parts = 24;
    for (let i = 0; i < parts; i += 1) {
      const middle = (i + 0.5) / parts;
      const here = standing ? heightEffect(((middle - HEART) * v.height) / 100) : 0;
      const share = Math.max(0, Math.min(1, (here + 45) / 150));
      view.line([along(i / parts, 8), along((i + 1) / parts, 8)], `rgb(${Math.round(70 + 185 * share)},${Math.round(130 - 90 * share)},${Math.round(230 - 190 * share)})`, 5, { bias: 100 });
    }
    view.ball(along(HEART, 10), 8 * beat, COLORS.heart, { bias: 120 });
    view.ball(along(point / 100, 12), 5, COLORS.probe, { bias: 140 });
    view.label(along(point / 100, 12), 'k-strong', `${formatFixed(pressure, 0)} mmHg`, standing ? { dx: 24, dy: 4, anchor: 'start', fill: COLORS.probe } : { dy: -22, fill: COLORS.probe });
    if (standing) view.label(along(HEART, 10), 'k-text', 'jantung', { dx: -24, dy: 4, anchor: 'end' });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 240, 200, 'tekanan (mmHg)', 'tinggi titik (cm)');
    const at = (part: number) => MEAN + (standing ? heightEffect(((part - HEART) * v.height) / 100) : 0);
    kit.line(X(at(0)), Y(0), X(at(1)), Y(v.height), COLORS.blood, 2.2);
    kit.line(X(MEAN), 66, X(MEAN), 196, COLORS.muted, 1, '3 3');
    kit.circle(X(pressure), Y((point / 100) * v.height), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Tekanan ${formatFixed(pressure, 0)} mmHg`, 'k-strong', 'start', COLORS.probe);
    kit.text(388, 18, standing ? 'berdiri' : 'berbaring', 'k-strong', 'end');
    kit.text(12, 34, `titik ukur ${formatFixed((point / 100) * v.height, 0)} cm dari telapak kaki`, 'k-text');
    kit.text(200, 272, !standing ? 'Berbaring: tekanan di seluruh tubuh hampir sama' : Math.abs(rise) < 0.03 ? 'Setinggi jantung: tidak ada tambahan' : rise < 0 ? 'Di bawah jantung: tekanannya lebih besar' : 'Di atas jantung: tekanannya lebih kecil', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Garis di badan: merah untuk tekanan besar, biru untuk kecil.', 'k-muted', 'middle');
    return {
      formulaHtml: `p = p<sub>jantung</sub> − ρ g h = ${formatFixed(MEAN, 0)} ${effect < 0 ? '−' : '+'} ${formatFixed(Math.abs(effect), 0)} = <b>${formatFixed(pressure, 0)} mmHg</b>`,
      items: [
        { label: 'Tinggi titik terhadap jantung', value: formatFixed(rise * 100, 0), unit: 'cm' },
        { label: 'Pengaruh berat darah', value: formatFixed(effect, 0), unit: 'mmHg' },
        { label: 'Tekanan di titik itu', value: formatFixed((pressure * 133.322) / 1000, 1), unit: 'kPa' },
      ],
      note: 'Tekanan rata-rata di jantung memakai contoh 120/80 mmHg. Darah dianggap diam dan pembuluhnya kaku. Ini model fisika, bukan alat untuk menilai kesehatan.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= PLAY) played = 0;
      played = Math.min(PLAY, played + dt);
      return draw();
    },
    reset() {
      played = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
