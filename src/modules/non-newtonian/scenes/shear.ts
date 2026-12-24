// Menengah level: a fluid between two plates; shear stress against shear rate, and the apparent viscosity.
import { FLUIDS, rateAt, stressAt } from '../../../core/physics/non-newtonian';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, shade, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, fluidOf, GRAPH, stage, track } from './view';

interface Values {
  fluid: string;
  stress: number; // Pa
  gap: number; // mm
}

const HALF = 74;
const DEEP = 34;
const X_MAX = 60;
const Y_MAX = 120;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 158, scale: 1, yaw: 0.3, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Fluida di antara dua pelat; pelat atas ditarik dan lapisan fluida bergeser, serta grafik tegangan geser terhadap laju geser', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { fluid: 'ketchup', stress: 60, gap: 5 };
  let moved = 0; // px, travel of the top plate

  /** Drawn plate speed, px/s: squeezed so that slow and fast stay visible. */
  const pace = () => Math.min(75, 9 * Math.sqrt(rateAt(fluidOf(v.fluid), v.stress)));

  const draw = (): Readout => {
    const f = fluidOf(v.fluid);
    const rate = rateAt(f, v.stress);
    const still = rate === 0;
    const eta = still ? null : v.stress / rate;
    const speed = (rate * v.gap) / 1000; // m/s
    const color = COLORS[v.fluid];
    const tall = 22 + v.gap * 5; // px
    const low = -46;
    const top = low + tall;

    kit.clear();
    view.box([0, low - 5, 0], [HALF * 2 + 24, 10, DEEP * 2 + 6], '#475569', { bias: -300 });
    view.box([0, low + tall / 2, 0], [HALF * 2, tall, DEEP * 2], color, { opacity: 0.45, bias: -100 });
    // layers: marks that move with the speed of their own height
    const rows = 6;
    for (let row = 0; row < rows; row += 1) {
      const h = (row + 0.5) / rows;
      for (let i = 0; i < 7; i += 1) {
        const x = (((i * 2 * HALF) / 7 + moved * h) % (2 * HALF)) - HALF;
        view.ball([x, low + h * tall, DEEP], 2.4, v.fluid === 'starch' || v.fluid === 'mayo' ? '#78350f' : '#ffffff', { bias: 40 });
      }
    }
    // speed profile on the front side
    if (!still) {
      const long = 14 + pace() * 0.45;
      view.line([[-HALF + 12, low, DEEP], [-HALF + 12, top, DEEP]], '#0f172a', 1.4, { bias: 60 });
      for (let i = 1; i <= 4; i += 1) view.arrow([-HALF + 12, low + (tall * i) / 4 - 2, DEEP], [-HALF + 12 + 6 + (long * i) / 4, low + (tall * i) / 4 - 2, DEEP], COLORS.flow, 3, { bias: 64 });
    }
    const drift = moved % 24;
    view.box([0, top + 4, 0], [HALF * 2, 8, DEEP * 2], COLORS.metal, { bias: 80 });
    for (let i = 0; i < 6; i += 1) {
      const x = -HALF + 6 + i * 24 + drift;
      if (x < HALF - 2) view.line([[x, top + 8.2, -DEEP + 4], [x, top + 8.2, DEEP - 4]], shade('#94a3b8', 0.75), 2, { bias: 100 });
    }
    const pull: Vec3 = [HALF, top + 4, 0];
    view.arrow(pull, [HALF + 6 + (v.stress / 120) * 34, top + 4, 0], COLORS.push, 5, { bias: 120 });
    view.label([-HALF + 34, top + 8, -DEEP], 'k-text', still ? 'pelat atas diam' : 'pelat atas bergeser', { dy: -14 - 26 * Math.max(0, camera.yaw - 0.3) });
    view.label([0, low - 10, DEEP], 'k-text', `celah ${formatNumber(v.gap, 0)} mm, pelat bawah diam`, { dy: 15 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, X_MAX, Y_MAX, 'laju geser (1/s)', 'tegangan geser (Pa)');
    for (const id of ['syrup', 'ketchup', 'starch', 'mayo'].sort((a, b) => Number(a === v.fluid) - Number(b === v.fluid))) {
      const points = Array.from({ length: 121 }, (_, i) => (i / 120) * X_MAX).map((r) => [r, stressAt(FLUIDS[id], r)] as const).filter(([, s]) => s <= Y_MAX);
      kit.path(track(points.map(([r, s]) => [X(r), Y(s)] as const)), id === v.fluid ? COLORS[id] : COLORS.muted, id === v.fluid ? 2.6 : 1.1);
    }
    const outside = rate > X_MAX;
    kit.circle(outside ? X(X_MAX) : X(rate), Y(v.stress), 4.5, outside ? 'none' : '#ffffff', outside ? '#ffffff' : '#0f172a');
    kit.text(326, 240, outside ? 'titiknya di luar grafik' : 'abu-abu: tiga zat lainnya', 'k-muted', 'middle');

    const [status, tone] = still ? ['Tegangannya belum cukup: mayones bertahan seperti padatan', COLORS.warn]
      : v.fluid === 'syrup' ? ['Newton: dua kali ditarik, dua kali lebih cepat bergeser', COLORS.good]
      : v.fluid === 'ketchup' ? ['Mengencer: laju geser naik jauh lebih cepat dari tegangan', COLORS.good]
      : v.fluid === 'starch' ? ['Mengental: ditarik lebih kuat, hanya sedikit lebih cepat', COLORS.warn]
      : ['Melewati tegangan luluh 60 Pa, mayones mulai mengalir', COLORS.good];
    kit.text(12, 18, `${f.name}, ${formatNumber(v.stress, 0)} Pa`, 'k-strong');
    kit.text(388, 18, eta === null ? 'tidak mengalir' : `η semu ${formatNumber(eta, 2)} Pa·s`, 'k-strong', 'end', tone);
    kit.text(12, 34, `laju geser ${formatNumber(rate, 1)} per sekon`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', tone);
    kit.text(200, 288, 'Jingga: tarikan. Hijau: laju tiap lapisan, diringkas.', 'k-muted', 'middle');
    return {
      formulaHtml: eta === null ? `τ = ${formatNumber(v.stress, 0)} Pa ≤ τ<sub>0</sub> = 60 Pa, jadi <b>laju gesernya 0</b>` : `η<sub>semu</sub> = τ / γ̇ = ${formatNumber(v.stress, 0)} / ${formatNumber(rate, 1)} = <b>${formatNumber(eta, 2)} Pa·s</b>`,
      items: [
        { label: 'Laju pelat atas', value: formatNumber(speed * 100, speed < 0.1 ? 1 : 0), unit: 'cm/s' },
        { label: 'Rumus zat ini', value: f.yieldStress ? 'τ = 60 + 0,5 γ̇' : f.n === 1 ? 'τ = 3 γ̇' : f.n < 1 ? 'τ = 12 γ̇^0,4' : 'τ = 0,5 γ̇²', unit: '' },
      ],
      note: 'Angka tiap zat adalah contoh yang dibulatkan. Rumus pangkat hanya cocok pada rentang laju geser yang diukur; pada laju yang sangat kecil atau sangat besar kekentalan sungguhan mendatar.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      moved += pace() * dt;
      return draw();
    },
    reset() {
      moved = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
