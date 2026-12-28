// Dasar level: a magnet that comes near a dish of ferrofluid, and tiny grains that stay afloat while coarse ones sink.
import { criticalField, criticalPull, magnetField, OIL, sinking, spikeSpacing, spreadHeight, surfacePull } from '../../../core/physics/magnetic-nanoparticles';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, clamp, COLORS, curve, GRAPH, hash, lasting, lattice, runner, span, spike, stage } from './view';

interface Values { topic: 'pull' | 'sink'; gap: number; grain: '1' | '10' | '50' }

const CM = 11; // px per cm
const FAR = 10; // cm, where the magnet waits
const FALL = 6; // s on screen for the coarse grains to reach the bottom
const ONSET = criticalField() * 1000; // mT

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 108, scale: 1, yaw: 0.35, pitch: 0.38 };
  const { kit, view, svg } = stage(host, 'Cairan magnet di cawan dengan magnet yang mendekat dari bawah, atau dua tabung berisi butir halus dan butir kasar, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.55, pitch: [0.2, 0.7] });

  const pull = (v: Values, t: number): Readout => {
    camera.cy = 108;
    const phase = t % 9;
    const near = phase < 3 ? phase / 3 : phase < 6 ? 1 : 1 - (phase - 6) / 3;
    const gap = FAR + (v.gap - FAR) * near * near * (3 - 2 * near);
    const field = magnetField(gap / 100) * 1000;
    const excess = surfacePull(field / 1000) / criticalPull() - 1;
    const spiky = excess > 0;
    const radius = 5 * CM;
    view.cylinder([0, -8, 0], radius + 4, 8, '#bae6fd', { opacity: 0.4, bias: -200 });
    view.cylinder([0, -6, 0], radius, 6, COLORS.fluid, { top: '#1e293b', bias: -100 });
    const spacing = spikeSpacing() * 100 * CM;
    if (spiky) {
      const tall = 24 * (1 - Math.exp(-0.8 * Math.sqrt(excess)));
      for (const [x, z] of lattice(spacing, radius, radius, (a, b) => Math.hypot(a, b) < radius - 4)) {
        const taper = 1 - 0.6 * (Math.hypot(x, z) / radius) ** 2;
        spike(view, camera, [x, 0, z], spacing * 0.42, tall * taper, COLORS.fluid);
      }
    }
    const top = -8 - gap * CM;
    view.cylinder([0, top - CM, 0], 2 * CM, CM, COLORS.north, { bias: -400 });
    view.cylinder([0, top - 2 * CM, 0], 2 * CM, CM, COLORS.south, { bias: -500 });
    view.line([[radius + 14, -8, 0], [radius + 14, top, 0]], '#e2e8f0', 1.2, { dash: '3 3', bias: 300 });
    view.label([radius + 14, (top - 8) / 2, 0], 'k-text', `${formatNumber(gap, 1)} cm`, { dx: 5, dy: 4, anchor: 'start' });
    view.label([-2 * CM, top - CM, 0], 'k-text', 'magnet', { dx: -8, dy: 4, anchor: 'end' });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 10, 120, 'jarak magnet (cm)', 'medan (mT)');
    kit.path(curve(span(2, 10).map((d) => [X(d), Y(magnetField(d / 100) * 1000)])), COLORS.field, 2.2);
    kit.line(X(0), Y(ONSET), X(10), Y(ONSET), COLORS.good, 1.6, '5 3');
    kit.circle(X(gap), Y(field), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, `hijau: duri mulai, ${formatNumber(ONSET, 1)} mT`, 'k-muted', 'middle', COLORS.good);

    const coming = phase < 3;
    const [status, tone] = spiky
      ? [phase >= 6 ? 'Magnet menjauh: duri mengecil' : 'Medan cukup kuat: permukaan cairan menjadi duri', COLORS.good]
      : v.gap < 10 && magnetField(v.gap / 100) * 1000 > ONSET
        ? [coming ? 'Magnet mendekat: medannya masih terlalu lemah' : 'Magnet jauh: cairan kembali rata', undefined]
        : ['Medan terlalu lemah: permukaan tetap rata', COLORS.warn];
    kit.text(12, 18, spiky ? 'Cairan berduri' : 'Cairan rata', 'k-strong');
    kit.text(388, 18, `medan ${formatNumber(field, 1)} mT`, 'k-strong', 'end', spiky ? COLORS.good : undefined);
    kit.text(12, 34, `jarak terdekat ${formatNumber(v.gap, 1)} cm`, 'k-text');
    kit.text(200, 272, status as string, 'k-strong', 'middle', tone);
    kit.text(200, 288, 'Jarak antarduri menurut hitungan. Tinggi dan bentuk duri hanya gambaran.', 'k-muted', 'middle');
    return {
      formulaHtml: spiky ? `medan <b>${formatNumber(field, 1)} mT</b> &gt; ${formatNumber(ONSET, 1)} mT: berduri` : `medan <b>${formatNumber(field, 1)} mT</b> &lt; ${formatNumber(ONSET, 1)} mT: rata`,
      items: [
        { label: 'Medan di cairan', value: formatNumber(field, 1), unit: 'mT' },
        { label: 'Medan saat magnet paling dekat', value: formatNumber(magnetField(v.gap / 100) * 1000, 1), unit: 'mT' },
        { label: 'Jarak antarduri', value: spiky ? formatNumber(spikeSpacing() * 1000, 1) : '–', unit: spiky ? 'mm' : undefined },
      ],
      note: 'Magnet, cairan, dan butirnya contoh. Medan dihitung di sumbu magnet; di pinggir cawan sebenarnya lebih lemah.',
    };
  };

  const sink = (v: Values, t: number): Readout => {
    camera.cy = 200;
    const size = Number(v.grain) * 1e-6;
    const total = OIL.depth / sinking(size);
    const s = clamp(t / FALL);
    const depth = 110; // px for 5 cm
    view.box([0, -4, 0], [214, 8, 90], COLORS.base, { bias: -900 });
    for (const [x, coarse] of [[-54, false], [54, true]] as const) {
      view.cylinder([x, 0, 0], 38, depth, COLORS.oil, { opacity: 0.28, bias: -300 });
      for (let i = 0; i < 70; i += 1) {
        const r = 34 * Math.sqrt(hash(i + 7));
        const a = 2 * Math.PI * hash(i + 90);
        const y0 = 4 + (depth - 8) * hash(i + 200);
        const jig = (k: number) => 3 * Math.sin(t * (2 + 2 * hash(i + k)) + 6.28 * hash(i + k + 11));
        if (coarse) view.ball([x + r * Math.cos(a), Math.max(3 + 5 * hash(i + 400), y0 - depth * s), r * Math.sin(a)], 3.4, '#a8a29e');
        else view.ball([x + r * Math.cos(a) + jig(1), clamp(y0 + jig(2), 3, depth - 3), r * Math.sin(a)], 1.8, '#a8a29e');
      }
    }
    view.label([-54, depth, 0], 'k-text', '10 nm', { dy: -24 });
    view.label([54, depth, 0], 'k-text', `${v.grain} µm`, { dy: -24 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 1, 5, 'waktu', 'batas atas butir (cm)', false);
    kit.text(X(1), 210, lasting(Math.log10(total)), 'k-muted', 'end');
    kit.text(X(0), 210, '0', 'k-muted', 'middle');
    kit.line(X(0), Y(5), X(1), Y(5), COLORS.good, 2.2);
    kit.line(X(0), Y(5), X(1), Y(0), COLORS.warn, 2.2);
    kit.circle(X(s), Y(5), 4, '#ffffff', '#0f172a');
    kit.circle(X(s), Y(5 * (1 - s)), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, 'hijau: 10 nm', 'k-muted', 'middle', COLORS.good);
    kit.text(332, 254, `jingga: ${v.grain} µm`, 'k-muted', 'middle', COLORS.warn);
    kit.text(12, 18, 'Tabung minyak, 5 cm', 'k-strong');
    kit.text(388, 18, `${v.grain} µm: ${lasting(Math.log10(total))}`, 'k-strong', 'end', COLORS.warn);
    kit.text(12, 34, s > 0 && s < 1 ? `sudah ${lasting(Math.log10(total * s))}` : s < 1 ? 'mulai' : 'butir kasar sampai di dasar', 'k-text');
    kit.text(200, 272, s < 1 ? 'Butir kasar turun, butir nano terus melayang' : 'Butir kasar mengendap, butir nano tetap tersebar', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Ukuran butir tidak sesuai skala. Waktunya dipercepat atau diperlambat.', 'k-muted', 'middle');
    return {
      formulaHtml: `waktu = 5 cm ÷ ${sinking(size) < 1e-5 ? `${formatNumber(sinking(size) * 1e6, 2)} µm/s` : `${formatNumber(sinking(size) * 1000, 2)} mm/s`} = <b>${lasting(Math.log10(total))}</b>`,
      items: [
        { label: `Laju turun butir ${v.grain} µm`, value: formatNumber(sinking(size) * 1e6, 2), unit: 'µm/s' },
        { label: 'Butir 10 nm tanpa dorongan molekul: waktu turun 5 cm', value: lasting(Math.log10(OIL.depth / sinking(1e-8))) },
        { label: 'Tinggi sebaran butir 10 nm karena dorongan molekul', value: formatNumber(spreadHeight(1e-8) * 100, 0), unit: 'cm' },
      ],
      note: 'Minyak contoh, 10 kali lebih kental daripada air. Butir dianggap bulat dan tidak saling menempel.',
    };
  };

  const run = runner<Values>({ topic: 'pull', gap: 3, grain: '10' }, (v) => (v.topic === 'pull' ? 4 : 2.4), (v, t) => {
    kit.clear();
    return v.topic === 'pull' ? pull(v, t) : sink(v, t);
  }, () => orbit.reset(), () => kit.destroy());
  return run.scene;
}
