// Menengah level: a wide lamp gives a dark middle and a soft edge around it.
import { lightAt, shadows } from '../../../core/physics/shadow';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  source: number; // cm
  object: number; // cm
  far: number; // cm, ball to screen
}

const PLAY = 8;
const NEAR = 100; // cm
const LAMP = -98;
const FAR = 100; // cm
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 150, scale: 1, yaw: 0.65, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Lampu lebar, bola, dan layar dengan bayangan gelap dan bayangan kabur, serta grafik terang di layar', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { source: 10, object: 12, far: 50 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const far = played === null ? v.far : 10 + (FAR - 10) * (played / PLAY);
    const now = shadows(v.source, v.object, NEAR, far);

    kit.clear();
    const [x, screen] = [LAMP + NEAR * 0.96, LAMP + (NEAR + far) * 0.96];
    const circle = (at: number, r: number) => Array.from({ length: 30 }, (_, i): Vec3 => [at, r * Math.cos((i * Math.PI) / 15), r * Math.sin((i * Math.PI) / 15)]);
    view.face([[screen, -52, -52], [screen, 52, -52], [screen, 52, 52], [screen, -52, 52]], COLORS.screen, { bias: -70 });
    const rings = 14;
    for (let i = 0; i < rings; i += 1) {
      const r = (now.outer / 2) * (1 - i / rings);
      const light = lightAt(r - now.outer / rings / 4, v.source, v.object, NEAR, far);
      const c = Math.round(30 + 196 * light);
      view.face(circle(screen - 0.3, r), `rgb(${c},${c + 5},${c + 12})`, { bias: -69 + i * 0.2 });
    }
    for (const side of [-1, 1]) {
      view.line([[LAMP, (side * v.source) / 2, 0], [x, (side * v.object) / 2, 0], [screen, (side * (v.object * (1 + far / NEAR) - (v.source * far) / NEAR)) / 2, 0]], '#f97316', 1.4, { bias: 40 });
      view.line([[LAMP, (-side * v.source) / 2, 0], [x, (side * v.object) / 2, 0], [screen, (side * now.outer) / 2, 0]], COLORS.light, 1.4, { bias: 40 });
    }
    for (let i = 0; i < 12; i += 1) {
      const f = (time * 0.5 + i / 12) % 1;
      const from = (i % 2 === 0 ? 1 : -1) * (v.source / 2);
      const to = ((i % 4 < 2 ? 1 : -1) * v.object) / 2;
      const run = f * (screen - LAMP);
      view.ball([LAMP + run, from + ((to - from) * run) / (x - LAMP), 0], 1.8, COLORS.light, { bias: 60 });
    }
    view.face(circle(LAMP, v.source / 2 + 1), '#fef08a', { bias: 30 });
    view.ball([x, 0, 0], Math.max(3, v.object / 2), COLORS.object, { bias: 50 });
    view.label([LAMP, 0, 0], 'k-text', 'lampu lebar', { dy: 30, fill: COLORS.light });
    view.label([screen, -52, 0], 'k-text', 'layar', { dy: 16 });
    view.paint(kit.layer);

    const reach = niceMax(now.outer * 0.65);
    const { X, Y } = axes(kit, GRAPH, reach, 100, 'jarak dari tengah (cm)', 'terang (%)');
    kit.path(`M ${Array.from({ length: 81 }, (_, i) => i / 80).map((q) => q * reach).map((r) => `${X(r).toFixed(1)} ${Y(100 * lightAt(r, v.source, v.object, NEAR, far)).toFixed(1)}`).join(' L ')}`, COLORS.light, 2.2);

    kit.text(12, 18, now.umbra > 0 ? `Umbra ${formatFixed(now.umbra, 1)} cm` : 'Umbra tidak sampai ke layar', 'k-strong', 'start', now.umbra > 0 ? COLORS.object : COLORS.warn);
    kit.text(388, 18, `layar ${formatFixed(far, 0)} cm di belakang`, 'k-strong', 'end');
    kit.text(12, 34, `seluruh bayangan ${formatFixed(now.outer, 1)} cm`, 'k-text');
    kit.text(200, 272, now.umbra <= 0 ? 'Dari tengah layar, lampu terlihat seperti cincin' : (v.source * far) / NEAR < 2 ? 'Tepi bayangan masih cukup tajam' : 'Tepi bayangan kabur karena lampunya lebar', 'k-strong', 'middle', now.umbra > 0 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Jingga: batas umbra. Kuning: batas penumbra.', 'k-muted', 'middle');
    return {
      formulaHtml: `lebar tepi kabur = lebar lampu × b / a = ${formatNumber(v.source, 0)} × ${formatFixed(far, 0)} / ${NEAR} = <b>${formatFixed((v.source * far) / NEAR, 1)} cm</b>`,
      items: [
        { label: 'Umbra (gelap penuh)', value: formatFixed(now.umbra, 1), unit: 'cm' },
        { label: 'Seluruh bayangan', value: formatFixed(now.outer, 1), unit: 'cm' },
        { label: 'Umbra habis pada jarak', value: Number.isFinite(now.ends) ? formatFixed(now.ends, 0) : 'tidak pernah', unit: Number.isFinite(now.ends) ? 'cm' : '' },
      ],
      note: 'Bola berjarak 100 cm dari lampu. Lampu dan bola dianggap piringan bulat, dan cahaya pantulan dari dinding diabaikan.',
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
