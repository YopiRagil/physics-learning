// Lanjut level: a sound from the side reaches the far ear a little later. The brain reads the direction from this delay.
import { earDelay, phaseLimit, SOUND_SPEED } from '../../../core/physics/ear';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  angle: number; // degrees, right positive
  radius: number; // cm
  frequency: number; // Hz
}

const WINDOW = 0.003; // s
const UPPER = { x: 262, y: 74, width: 124, height: 46 };
const LOWER = { x: 262, y: 158, width: 124, height: 46 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 150, scale: 1, yaw: 0, pitch: 0.95 };
  const { kit, view, svg } = stage(host, 'Kepala dilihat dari atas dengan gelombang bunyi yang tiba lebih dulu di satu telinga, dan grafik getaran di kedua telinga', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { angle: 40, radius: 8.75, frequency: 500 };
  let time = 0;

  const draw = (): Readout => {
    const angle = (v.angle * Math.PI) / 180;
    const delay = earDelay(v.radius / 100, Math.abs(angle));
    const limit = phaseLimit(v.radius / 100);
    const r = v.radius * 3.4;
    // straight ahead is away from the viewer (-z)
    const toward: Vec3 = [Math.sin(angle), 0, -Math.cos(angle)];
    const source: Vec3 = [toward[0] * 92, 0, toward[2] * 92];

    kit.clear();
    view.face(Array.from({ length: 36 }, (_, i): Vec3 => [104 * Math.cos((Math.PI * i) / 18), -r, 104 * Math.sin((Math.PI * i) / 18)]), '#0f2440', { bias: -400 });
    const px = Math.max(9, Math.min(60, ((SOUND_SPEED / v.frequency) * 100 * 3.4) / 4));
    for (let i = 0; i < 9; i += 1) {
      const far = 8 + ((time * 30 + i * px) % (9 * px));
      if (far > 175) continue;
      const arc = Array.from({ length: 25 }, (_, k): Vec3 => {
        const a = Math.atan2(-toward[2], -toward[0]) + ((k - 12) / 12) * 0.7;
        return [source[0] + far * Math.cos(a), 0, source[2] + far * Math.sin(a)];
      }).filter((p) => Math.hypot(p[0], p[2]) > r + 1 && Math.hypot(p[0], p[2]) < 104);
      view.line(arc, COLORS.sound, 1.8, { opacity: Math.max(0.15, 0.75 - far / 260), bias: -20 });
    }
    view.ball([0, 0, 0], r, '#d6a77a');
    view.prism([[-5, 0], [5, 0], [0, 5]], -r - 1, 9, '#c08457', { bias: 30 });
    view.ball([-r, 0, 0], 6, COLORS.left, { bias: 60 });
    view.ball([r, 0, 0], 6, COLORS.right, { bias: 60 });
    view.ball(source, 7, '#facc15', { bias: 60 });
    // the near ear is reached straight, the far one around the head
    const near = v.angle >= 0 ? 1 : -1;
    if (v.angle !== 0) {
      const edge = Math.atan2(toward[2], toward[0]) - near * (Math.PI / 2);
      const farEar = near > 0 ? Math.PI : 0;
      let sweep = farEar - edge;
      while (sweep > Math.PI) sweep -= 2 * Math.PI;
      while (sweep < -Math.PI) sweep += 2 * Math.PI;
      view.line(Array.from({ length: 13 }, (_, i): Vec3 => [(r + 3) * Math.cos(edge + (sweep * i) / 12), 0, (r + 3) * Math.sin(edge + (sweep * i) / 12)]), '#f472b6', 3, { bias: 80 });
    }
    view.label([-r, 0, 0], 'k-text', 'kiri', { dx: -20, dy: 4, fill: COLORS.left });
    view.label([r, 0, 0], 'k-text', 'kanan', { dx: 26, dy: 4, fill: COLORS.right });
    view.paint(kit.layer);

    const late = v.angle >= 0 ? { left: delay, right: 0 } : { left: 0, right: delay };
    const plot = (box: typeof UPPER, name: string, color: string, shift: number) => {
      const mid = box.y + box.height / 2;
      kit.text(box.x, box.y - 6, name, 'k-text', 'start', color);
      kit.line(box.x, mid, box.x + box.width, mid, 'var(--c-stage-muted)', 1);
      const wave = Array.from({ length: 125 }, (_, i) => {
        const t = (i / 124) * WINDOW - shift;
        const y = t < 0 ? 0 : Math.sin(2 * Math.PI * v.frequency * t);
        return `${box.x + i} ${(mid - (box.height / 2) * 0.9 * y).toFixed(1)}`;
      });
      kit.path(`M ${wave.join(' L ')}`, color, 1.8);
      const start = box.x + (shift / WINDOW) * box.width;
      kit.line(start, box.y, start, box.y + box.height, '#f472b6', 1.2, '3 3');
    };
    plot(UPPER, 'telinga kiri', COLORS.left, late.left);
    plot(LOWER, 'telinga kanan', COLORS.right, late.right);
    kit.text(LOWER.x + LOWER.width / 2, LOWER.y + LOWER.height + 16, 'waktu, lebar grafik 3 ms', 'k-muted', 'middle');

    const micro = delay * 1e6;
    kit.text(12, 18, `Selisih waktu ${formatFixed(micro, 0)} µs`, 'k-strong', 'start', '#f472b6');
    kit.text(388, 18, v.angle === 0 ? 'tepat di depan' : `${formatNumber(Math.abs(v.angle), 0)}° ke ${v.angle > 0 ? 'kanan' : 'kiri'}`, 'k-strong', 'end', '#facc15');
    const clear = v.frequency < limit;
    kit.text(200, 272, v.angle === 0 ? 'Kedua telinga menerima bunyi serempak' : clear ? 'Selisih fase menunjukkan arahnya dengan jelas' : 'Nada terlalu tinggi: selisih fasenya menjadi rancu', 'k-strong', 'middle', clear ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Merah muda: lintasan tambahan. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `Δt = (r / v)(θ + sin θ) = ${formatNumber(v.radius / 100, 4)} / 343 × (${formatFixed(Math.abs(angle), 2)} + ${formatFixed(Math.sin(Math.abs(angle)), 2)}) = <b>${formatFixed(micro, 0)} µs</b>`,
      items: [
        { label: 'Lintasan tambahan', value: formatFixed(delay * SOUND_SPEED * 100, 1), unit: 'cm' },
        { label: 'Selisih fase', value: formatFixed(360 * delay * v.frequency, 0), unit: '°' },
        { label: 'Selisih waktu terbesar (dari samping)', value: formatFixed(earDelay(v.radius / 100, Math.PI / 2) * 1e6, 0), unit: 'µs' },
        { label: 'Fase mulai rancu di atas', value: formatFixed(limit, 0), unit: 'Hz' },
      ],
      note: 'Kepala dianggap bola dan sumbernya jauh. Untuk nada tinggi, otak juga memakai bayangan bunyi oleh kepala dan bentuk daun telinga, yang tidak digambar di sini. Gerak gelombang diperlambat.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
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
