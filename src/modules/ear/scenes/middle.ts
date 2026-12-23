// Menengah level: three small bones pass the sound from air to fluid. Without them almost all of it would bounce back.
import { decibel, pressureOf, transmitted } from '../../../core/physics/ear';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  mode: 'bones' | 'none';
  ratio: number; // area of the eardrum / area of the oval window
  lever: number;
  level: number; // dB
}

const BARS = { x: 268, y: 70, width: 118, height: 126 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 148, scale: 1, yaw: 0.35, pitch: 0.25 };
  const { kit, view, svg } = stage(host, 'Gendang telinga, tiga tulang pendengaran, dan cairan telinga dalam, dengan bagan energi yang masuk', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { mode: 'bones', ratio: 17, lever: 1.3, level: 60 };
  let time = 0;

  const draw = (): Readout => {
    const bones = v.mode === 'bones';
    const gain = v.ratio * v.lever;
    const passed = transmitted(bones ? gain : 1);
    const beat = Math.sin(time * 6);
    const loud = 0.35 + 0.65 * ((v.level - 30) / 60);
    const move = 5 * loud * beat;

    kit.clear();
    const disc = (x: number, r: number, color: string, bulge: number, opacity: number, y = 0) => {
      for (let i = 0; i < 20; i += 1) {
        const [a0, a1] = [(Math.PI * i) / 10, (Math.PI * (i + 1)) / 10];
        view.face([[x + bulge, y, 0], [x, y + r * Math.cos(a0), r * Math.sin(a0)], [x, y + r * Math.cos(a1), r * Math.sin(a1)]], color, { opacity });
      }
    };
    // sound comes in from the left; what is not passed on goes back
    for (let i = 0; i < 4; i += 1) {
      const t = (time * 0.6 + i / 4) % 1;
      const arc = (x: number, opacity: number, color: string) => view.line(Array.from({ length: 13 }, (_, k): Vec3 => [x - 4 * Math.cos(((k - 6) / 6) * 1.2), 26 * Math.sin(((k - 6) / 6) * 1.2), 0]), color, 2.4, { opacity });
      arc(-108 + 58 * t, 0.8 * loud, COLORS.sound);
      arc(-50 - 58 * t, 0.8 * loud * (1 - passed), COLORS.warn);
    }
    view.box([78, 0, 0], [52, 76, 52], COLORS.fluid, { opacity: 0.4, bias: -60 });
    const small = 42 / Math.sqrt(v.ratio) + 3;
    if (bones) {
      disc(-46, 42, COLORS.skin, 9 + move, 0.55);
      const inner = move / v.lever;
      view.line([[-37 + move, 0, 0], [-26 + move * 0.6, 34, 0]], COLORS.bone, 8, { bias: 30 });
      view.line([[-26 + move * 0.6, 34, 0], [4, 38, 0], [16 + inner * 0.6, 10, 0]], COLORS.bone, 7, { bias: 32 });
      view.line([[16 + inner * 0.6, 10, 0], [50 + inner, 6, 7]], COLORS.bone, 4, { bias: 34 });
      view.line([[16 + inner * 0.6, 10, 0], [50 + inner, 6, -7]], COLORS.bone, 4, { bias: 33 });
      disc(51 + inner, small, COLORS.bone, 0, 0.95, 6);
      view.label([-46, -42, 0], 'k-text', 'gendang telinga', { dy: 16, fill: COLORS.skin });
      view.label([4, 40, 0], 'k-text', 'tulang pendengaran', { dy: -10, fill: COLORS.bone });
    } else {
      view.label([-10, 0, 0], 'k-text', 'bunyi langsung ke cairan', { dy: -44 });
    }
    for (let i = 0; i < 4; i += 1) {
      const t = (time * 0.8 + i / 4) % 1;
      const r = 5 + 26 * t;
      view.line(Array.from({ length: 13 }, (_, k): Vec3 => [52 + r * Math.cos(((k - 6) / 6) * 1.3), 6 + r * Math.sin(((k - 6) / 6) * 1.3), 0]), '#bfdbfe', 2, { opacity: Math.min(1, 2.2 * passed) * (1 - t), bias: 40 });
    }
    view.label([78, -38, 0], 'k-text', 'cairan', { dy: 16, fill: '#93c5fd' });
    view.paint(kit.layer);

    // energy that gets in, with and without the bones
    const base = BARS.y + BARS.height;
    kit.text(BARS.x - 6, BARS.y - 16, 'energi bunyi yang masuk', 'k-muted');
    kit.line(BARS.x, base, BARS.x + BARS.width, base, 'var(--c-stage-muted)', 1);
    const bar = (x: number, part: number, name: string, active: boolean) => {
      const h = Math.max(1.5, part * BARS.height);
      kit.rect(x, base - h, 40, h, active ? COLORS.good : '#475569', 'none', 2);
      kit.text(x + 20, base - h - 6, `${formatFixed(100 * part, part < 0.01 ? 1 : 0)}%`, 'k-strong', 'middle');
      kit.text(x + 20, base + 14, name, 'k-muted', 'middle');
    };
    bar(BARS.x + 8, transmitted(1), 'tanpa', !bones);
    bar(BARS.x + 68, transmitted(gain), 'dengan', bones);
    kit.text(BARS.x + 58, base + 28, 'tulang pendengaran', 'k-muted', 'middle');

    kit.text(12, 18, bones ? `Tekanan naik ${formatFixed(gain, 0)} kali` : 'Tanpa tulang pendengaran', 'k-strong', 'start', bones ? COLORS.good : COLORS.warn);
    kit.text(388, 18, `bunyi ${formatNumber(v.level, 0)} dB`, 'k-strong', 'end', COLORS.sound);
    kit.text(200, 272, bones ? 'Gaya dari bidang luas dipusatkan ke bidang kecil' : 'Hampir semua bunyi memantul dari permukaan cairan', 'k-strong', 'middle', bones ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Biru: bunyi datang. Jingga: bunyi memantul. Gerak dilebihkan.', 'k-muted', 'middle');
    return {
      formulaHtml: `p₂ / p₁ = (A₁ / A₂) × tuas = ${formatNumber(v.ratio, 0)} × ${formatNumber(v.lever, 1)} = <b>${formatFixed(gain, 1)}</b> = ${formatFixed(decibel(gain), 0)} dB`,
      items: [
        { label: 'Tekanan bunyi di gendang', value: formatFixed(pressureOf(v.level) * 1000, v.level < 50 ? 2 : 1), unit: 'mPa' },
        { label: 'Tekanan di cairan', value: formatFixed(pressureOf(v.level) * 1000 * (bones ? gain : 1), v.level < 50 ? 2 : 1), unit: 'mPa' },
        { label: 'Energi yang masuk ke cairan', value: formatFixed(100 * passed, passed < 0.01 ? 2 : 0), unit: '%' },
        { label: 'Energi yang memantul', value: formatFixed(100 * (1 - passed), passed < 0.01 ? 2 : 0), unit: '%' },
      ],
      note: 'Perbandingan luas pada sumber berkisar 14–20 dan panjang tuas 1,3. Penguatan sungguhan sekitar 20 dB pada 200–10.000 Hz, karena gendang tidak bergerak serempak dan tulang punya massa. Cairan dianggap seperti air laut.',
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
