// Dasar level: a person walks toward a mirror. The picture stays as far behind it, and the same part of the body is seen.
import { EYE_GAP, neededMirror } from '../../../core/physics/mirror';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { person } from '../../../core/figures3d';
import { COLORS, stage } from './view';

interface Values {
  distance: number; // m
  height: number; // cm
  mirror: number; // cm
}

const PLAY = 8;
const PX = 43; // per m
const [START, STOP] = [2.4, 0.5]; // m
const BOX = { x: 290, y: 66, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 196, scale: 1, yaw: 0.3, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Orang berdiri di depan cermin dan bayangannya di belakang cermin, serta bagian badan yang terlihat', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { distance: 1.5, height: 160, mirror: 80 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const d = played === null ? v.distance : START + (STOP - START) * (played / PLAY);
    const height = v.height / 100;
    const needed = neededMirror(height);
    const eye = height - EYE_GAP;
    const top = needed.to;
    const bottom = Math.max(0.02, top - v.mirror / 100);
    const lowest = Math.max(0, 2 * bottom - eye); // lowest point of the body that is still seen
    const whole = lowest < 0.02;

    kit.clear();
    view.face([[-100, 0, -36], [100, 0, -36], [100, 0, 36], [-100, 0, 36]], '#1e293b', { bias: -300 });
    const step = played === null ? 0 : 1.2 * Math.abs(Math.sin(time * 6));
    person(view, [-d * PX, step, 0], height * PX, COLORS.body, 1);
    person(view, [d * PX, step, 0], height * PX, COLORS.body, -1, 0.45, -60);
    view.face([[0, bottom * PX, -26], [0, top * PX, -26], [0, top * PX, 26], [0, bottom * PX, 26]], COLORS.glass, { opacity: 0.45, stroke: '#e0f2fe', bias: 30 });
    for (const [body, glass] of [[height, (eye + height) / 2], [lowest, (eye + lowest) / 2]]) {
      view.line([[-d * PX, body * PX, 0], [0, glass * PX, 0], [-d * PX, eye * PX, 0]], COLORS.ray, 1.6, { bias: 80 });
      view.line([[0, glass * PX, 0], [d * PX, body * PX, 0]], COLORS.ray, 1.2, { bias: 70, dash: '4 4', opacity: 0.7 });
      const f = (time * 0.6) % 1;
      const dot: Vec3 = f < 0.5 ? [-d * PX * (1 - 2 * f), (body + (glass - body) * 2 * f) * PX, 0] : [-d * PX * (2 * f - 1), (glass + (eye - glass) * (2 * f - 1)) * PX, 0];
      view.ball(dot, 2.6, COLORS.ray, { bias: 90 });
    }
    view.label([0, top * PX, 0], 'k-text', 'cermin', { dy: -14, fill: COLORS.glass });
    view.label([-d * PX, 0, 30], 'k-text', 'kamu', { dy: 18, anchor: 'end', dx: 10 });
    view.label([d * PX, 0, 30], 'k-text', 'bayangan', { dy: 18, anchor: 'start', dx: -16, fill: '#cbd5e1' });
    view.paint(kit.layer);

    // ruler of the body: the part that is seen
    const Y = (m: number) => BOX.y + BOX.height * (1 - m / 2);
    kit.text(BOX.x - 24, BOX.y - 12, 'bagian yang terlihat', 'k-muted');
    kit.rect(BOX.x + 10, Y(height), 34, Y(0) - Y(height), '#334155', 'none', 4);
    kit.rect(BOX.x + 10, Y(height), 34, Y(lowest) - Y(height), whole ? COLORS.good : COLORS.warn, 'none', 4);
    kit.rect(BOX.x + 62, Y(top), 10, Y(bottom) - Y(top), COLORS.glass, 'none', 2);
    kit.line(BOX.x + 4, Y(0), BOX.x + 84, Y(0), 'var(--c-stage-muted)', 1);
    kit.text(BOX.x + 27, Y(0) + 14, 'badan', 'k-muted', 'middle');
    kit.text(BOX.x + 69, Y(0) + 14, 'cermin', 'k-muted', 'middle');

    kit.text(12, 18, `Bayangan ${formatFixed(d, 1)} m di belakang cermin`, 'k-strong', 'start', COLORS.glass);
    kit.text(388, 18, `kamu ${formatFixed(d, 1)} m di depan`, 'k-strong', 'end');
    kit.text(12, 34, `cermin ${formatNumber(v.mirror, 0)} cm, butuh ${formatFixed(needed.length * 100, 0)} cm`, 'k-text');
    kit.text(200, 272, whole ? 'Seluruh badan terlihat dari kepala sampai kaki' : `Kaki tidak terlihat sampai setinggi ${formatFixed(lowest * 100, 0)} cm`, 'k-strong', 'middle', whole ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Kuning: cahaya dari badan ke cermin lalu ke mata.', 'k-muted', 'middle');
    return {
      formulaHtml: `cermin yang dibutuhkan = ½ × tinggi badan = ½ × ${formatNumber(v.height, 0)} = <b>${formatFixed(needed.length * 100, 0)} cm</b>`,
      items: [
        { label: 'Jarak kamu ke bayangan', value: formatFixed(2 * d, 1), unit: 'm' },
        { label: 'Tepi atas cermin', value: formatFixed(top * 100, 0), unit: 'cm dari lantai' },
        { label: 'Tepi bawah yang dibutuhkan', value: formatFixed(needed.from * 100, 0), unit: 'cm dari lantai' },
        { label: 'Bagian badan yang terlihat', value: formatFixed((100 * (height - lowest)) / height, 0), unit: '%' },
      ],
      note: 'Mata dianggap 12 cm di bawah puncak kepala, dan tepi atas cermin dipasang tepat di tempat yang dibutuhkan.',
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
      time += dt;
      return draw();
    },
    reset() {
      played = null;
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
