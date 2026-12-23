// Menengah level: after the pulse the protons fall out of step (T2) while the magnetization along the field grows back (T1).
import { across, along, MATERIALS, type MaterialKey } from '../../../core/physics/magnetic-resonance';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { circle, COLORS, direction, fieldArrows, stage } from './view';

interface Values {
  flip: number;
  material: MaterialKey;
}

const PLAY = 10;
const LENGTH = 72;
const SPINS = 15;
const GRAPH = { x: 256, y: 62, width: 130, height: 140 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 164, scale: 1, yaw: 0.5, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Kipas panah proton yang menyebar, dan grafik magnetisasi sepanjang dan melintang medan terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { flip: 90, material: 'white' };
  let played = 0;

  const draw = (): Readout => {
    const { name, t1, t2 } = MATERIALS[v.material];
    const flip = (v.flip * Math.PI) / 180;
    const span = 2 * t1; // ms
    const t = (played / PLAY) * span;
    const mz = along(flip, t1, t);
    const mxy = across(flip, t2, t);

    kit.clear();
    view.line(circle(LENGTH, 0), '#475569', 1, { dash: '3 4' });
    view.line([[0, -LENGTH, 0], [0, LENGTH + 12, 0]], '#94a3b8', 1, { dash: '3 4' });
    fieldArrows(view, 88, -54, 62);
    // Each fan arrow drifts at its own rate. Rates spread like tan() make the average shrink exactly as exp(-t / T2).
    const reach = Math.min(Math.sin(flip), Math.sqrt(Math.max(0, 1 - mz * mz)));
    if (reach > 0.02) {
      for (let i = 0; i < SPINS; i += 1) {
        const drift = Math.tan(Math.PI * ((i + 0.5) / SPINS - 0.5)) * (t / t2);
        view.arrow([0, 0, 0], [LENGTH * reach * Math.cos(drift), LENGTH * mz, LENGTH * reach * Math.sin(drift)], COLORS.spin, 2, { opacity: 0.55 });
      }
    }
    const size = Math.hypot(mz, mxy);
    if (size > 0.03) view.arrow([0, 0, 0], direction(Math.atan2(mxy, mz), 0, LENGTH * size), COLORS.total, 6, { bias: 60 });
    if (Math.abs(mz) > 0.03) view.line([[0, 0, 0], [0, LENGTH * mz, 0]], COLORS.along, 4, { bias: 40 });
    if (mxy > 0.03) view.line([[0, 0, 0], [LENGTH * mxy, 0, 0]], COLORS.across, 4, { bias: 41 });
    view.label([0, LENGTH + 12, 0], 'k-text', 'B₀', { dx: 12, fill: COLORS.field });
    view.paint(kit.layer);

    const X = (ms: number) => GRAPH.x + (ms / span) * GRAPH.width;
    const Y = (m: number) => GRAPH.y + (GRAPH.height * (1 - m)) / 2;
    kit.line(X(0), GRAPH.y, X(0), GRAPH.y + GRAPH.height, 'var(--c-stage-muted)', 1);
    kit.line(X(0), Y(0), X(span), Y(0), 'var(--c-stage-muted)', 1);
    for (const mark of [-1, 0, 1]) kit.text(X(0) - 5, Y(mark) + 3.5, String(mark).replace('-', '−'), 'k-muted', 'end');
    kit.text(X(span), GRAPH.y + GRAPH.height + 14, `${formatNumber(span, 0)} ms`, 'k-muted', 'end');
    kit.text(GRAPH.x - 14, GRAPH.y - 12, 'bagian dari nilai penuh', 'k-muted');
    const curve = (f: (ms: number) => number) => `M ${Array.from({ length: 121 }, (_, i) => (span * i) / 120).map((ms) => `${X(ms).toFixed(1)} ${Y(f(ms)).toFixed(1)}`).join(' L ')}`;
    kit.path(curve((ms) => along(flip, t1, ms)), COLORS.along, 2);
    kit.path(curve((ms) => across(flip, t2, ms)), COLORS.across, 2);
    kit.circle(X(t), Y(mz), 4, COLORS.along, '#0f172a');
    kit.circle(X(t), Y(mxy), 4, COLORS.across, '#0f172a');
    kit.text(X(0), GRAPH.y + GRAPH.height + 32, `sepanjang medan ${formatFixed(mz, 2)}`, 'k-text', 'start', COLORS.along);
    kit.text(X(0), GRAPH.y + GRAPH.height + 47, `melintang ${formatFixed(mxy, 2)}`, 'k-text', 'start', COLORS.across);

    kit.text(12, 18, name, 'k-strong');
    kit.text(388, 18, `t = ${formatNumber(t, 0)} ms`, 'k-text', 'end');
    kit.text(12, 34, `T₁ = ${formatNumber(t1, 0)} ms, T₂ = ${formatNumber(t2, 0)} ms`, 'k-text');
    const state = mxy > 0.5 ? 'Proton masih serempak: sinyalnya kuat' : mxy > 0.05 ? 'Proton mulai tidak serempak: sinyal melemah' : 'Sinyal habis, magnetisasi masih pulih ke arah medan';
    kit.text(200, 272, state, 'k-strong', 'middle', mxy > 0.05 ? COLORS.across : COLORS.along);
    kit.text(200, 288, 'Biru: kelompok proton. Kuning: jumlahnya. Geser untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: 'M<sub>z</sub> = M₀ [1 − (1 − cos α) e<sup>−t/T₁</sup>], M<sub>xy</sub> = M₀ sin α e<sup>−t/T₂</sup>',
      items: [
        { label: 'Sinyal awal (sin α)', value: formatFixed(100 * Math.sin(flip), 0), unit: '%' },
        { label: 'Sinyal tinggal 37% setelah (T₂)', value: formatNumber(t2, 0), unit: 'ms' },
        { label: 'Sinyal setelah 100 ms', value: formatFixed(100 * across(flip, t2, 100), 1), unit: '%' },
        { label: 'Magnetisasi sepanjang medan setelah 500 ms', value: formatFixed(100 * along(flip, t1, 500), 1), unit: '%' },
      ],
      note: 'Dilihat dari kerangka yang ikut berputar dengan proton, sehingga putaran Larmor tidak tampak. Nilai T₁ dan T₂ perkiraan pada 1,5 T. Panah biru hanya ilustrasi penyebaran arah.',
      done: played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      played = 0;
      return draw();
    },
    tick(dt) {
      if (played >= PLAY) played = 0;
      played = Math.min(PLAY, played + dt);
      return draw();
    },
    reset() {
      played = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
