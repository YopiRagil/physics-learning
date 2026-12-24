// Menengah level: displaced electrons swing back at the plasma frequency; radio waves below it are turned back by the ionosphere.
import { plasmaFrequency, ray, reflects, restoringField } from '../../../core/physics/plasma';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, scattered, stage } from './view';

interface Values {
  mode: 'swing' | 'radio';
  density: number; // 1e10 per m3
  frequency: number; // MHz
  angle: number; // degrees from the vertical
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const SLOW = 0.1; // microseconds shown per second
const SPAN = 0.5; // microseconds in the graph
const SHIFT = 13;
const TRAVEL = 4.5; // s from the transmitter to the end of the ray
const [BELOW, THICK, ABOVE] = [46, 20, 34]; // drawn heights: ground to layer, half layer, space above

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 146, scale: 1, yaw: 0.35, pitch: 0.22 };
  const { kit, view, svg } = stage(host, 'Elektron plasma yang berayun, atau gelombang radio yang menuju ionosfer, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.7, pitch: [0.08, 0.7] });
  let v: Values = { mode: 'swing', density: 100, frequency: 7, angle: 0 };
  let played: number | null = null;
  const length = () => (v.mode === 'swing' ? SPAN / SLOW : TRAVEL);

  const swing = (own: number): string => {
    const at = (played ?? 0) * SLOW;
    const wave = (t: number) => Math.cos(2 * Math.PI * own * t);
    const x = SHIFT * wave(at);
    view.box([0, 0, 0], [152, 80, 50], '#475569', { opacity: 0.18, bias: -300 });
    for (let i = 0; i < 6; i += 1) for (let j = 0; j < 4; j += 1) for (const z of [-13, 13]) {
      const p: Vec3 = [-62.5 + 25 * i, -30 + 20 * j, z];
      view.ball(p, 5, COLORS.ion);
      view.ball([p[0] + x, p[1], z], 3, COLORS.electron, { bias: 20 });
    }
    // the bare edges: ions without electrons on one side, extra electrons on the other
    const edge = (from: number, to: number, color: string) => view.face([[from, -40, 25], [to, -40, 25], [to, 40, 25], [from, 40, 25]], color, { opacity: 0.4, bias: 60, stroke: 'none' });
    if (Math.abs(x) > 0.5) {
      const side = Math.sign(x);
      edge(-side * 76, -side * 76 + x, COLORS.ion);
      edge(side * 76, side * 76 + x, COLORS.electron);
      view.arrow([side * (8 + 3 * Math.abs(x)) / 2, 54, 0], [-side * (8 + 3 * Math.abs(x)) / 2, 54, 0], COLORS.field, 3);
    }
    view.label([0, 54, 0], 'k-text', 'gaya pada elektron', { dy: -10, fill: COLORS.field });
    view.paint(kit.layer);
    const { x: left, y: top, width, height } = GRAPH;
    const X = (t: number) => left + (t / SPAN) * width;
    const mid = top + height / 2;
    kit.path(`M ${left} ${top} V ${top + height} H ${left + width}`, 'var(--c-stage-muted)', 1);
    kit.text(left - 20, top - 12, 'letak elektron', 'k-muted');
    kit.text(left - 4, mid - 56.5, 'kanan', 'k-muted', 'end');
    kit.text(left - 4, mid + 3.5, 'tengah', 'k-muted', 'end');
    kit.text(left - 4, mid + 63.5, 'kiri', 'k-muted', 'end');
    for (const t of [SPAN / 2, SPAN]) kit.text(X(t), top + height + 14, formatNumber(t, 2), 'k-muted', 'middle');
    kit.text(left + width / 2, top + height + 28, 'waktu (µs)', 'k-muted', 'middle');
    const place = (t: number) => `${X(t).toFixed(1)} ${(mid - 60 * wave(t)).toFixed(1)}`;
    kit.line(X(0), mid, X(SPAN), mid, '#475569', 1);
    const until = played === null ? SPAN : at;
    kit.path(`M ${Array.from({ length: 181 }, (_, i) => (until * i) / 180).map(place).join(' L ')}`, COLORS.electron, 1.8);
    kit.circle(X(at), mid - 60 * wave(at), 4, '#ffffff', '#0f172a');
    kit.text(12, 18, `Frekuensi plasma ${formatNumber(own, 2)} MHz`, 'k-strong');
    kit.text(388, 18, `sekali ayun ${formatNumber(1 / own, 3)} µs`, 'k-strong', 'end', COLORS.electron);
    kit.text(200, 288, 'Merah: ion, hampir diam. Biru: elektron. Diperlambat 10 juta kali.', 'k-muted', 'middle');
    const speed = Math.sin(2 * Math.PI * own * at);
    if (Math.abs(x) < 3) return 'Elektron melewati tengah dan terus melaju';
    if (played === null || Math.abs(speed) < 0.3) return 'Elektron tergeser: ion menariknya kembali';
    return x * speed > 0 ? 'Elektron ditarik kembali ke tengah' : 'Elektron kebablasan dan mulai diperlambat';
  };

  const radio = (own: number, back: boolean): string => {
    const path = ray(v.density * 1e10, v.frequency * 1e6, v.angle, BELOW, THICK, ABOVE);
    const start = -path[path.length - 1][0] / 2;
    const points = path.map(([x, y]): [number, number] => [x + start, y]);
    view.box([0, -BELOW - 4, 0], [226, 6, 60], '#166534', { bias: -400 });
    view.box([0, THICK, 0], [226, 2 * THICK, 60], COLORS.plasma, { opacity: 0.2, bias: -300 });
    for (let k = 0; k < Math.round(20 + v.density / 2); k += 1) {
      const [a, b, c] = scattered(k + 3);
      // more electrons near the middle of the layer
      const y = b < 0.5 ? Math.sqrt(b / 2) : 1 - Math.sqrt((1 - b) / 2);
      view.ball([(a - 0.5) * 220, 2 * THICK * y, (c - 0.5) * 54], 1.3, COLORS.electron, { bias: -100 });
    }
    view.line([[start, -BELOW, 0], [start, -BELOW + 15, 0]], '#cbd5e1', 3, { bias: 50 });
    // distance along the ray
    const far = [0];
    for (let i = 1; i < points.length; i += 1) far.push(far[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    const total = far[far.length - 1];
    const spot = (s: number, side = 0): Vec3 => {
      const i = Math.max(1, Math.min(points.length - 1, far.findIndex((d) => d >= s)));
      const gap = far[i] - far[i - 1] || 1;
      const [dx, dy] = [(points[i][0] - points[i - 1][0]) / gap, (points[i][1] - points[i - 1][1]) / gap];
      const f = s - far[i - 1];
      return [points[i - 1][0] + dx * f - dy * side, points[i - 1][1] + dy * f, dx * side];
    };
    const head = played === null ? total : total * (played / TRAVEL);
    view.line(points.map(([x, y]): Vec3 => [x, y, 0]), COLORS.wave, 1, { opacity: 0.35, bias: 90, dash: '3 3' });
    const pieces = Math.max(1, Math.ceil(head / 1.2));
    const wiggle = Array.from({ length: pieces + 1 }, (_, i) => (head * i) / pieces);
    view.line(wiggle.map((s) => spot(s, 3 * Math.sin((2 * Math.PI * (head - s)) / 9))), COLORS.wave, 1.6, { bias: 100 });
    view.ball(spot(head), 3.6, '#ffffff', { bias: 110 });
    view.label([-113, 2 * THICK, 0], 'k-text', 'ionosfer', { dy: -10, anchor: 'start', fill: COLORS.plasma });
    view.label([113, -BELOW, 30], 'k-text', 'tanah', { dy: 18, anchor: 'end' });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 200, 16, 'elektron (10¹⁰ per m³)', 'frekuensi (MHz)');
    kit.path(`M ${Array.from({ length: 51 }, (_, i) => i * 4).map((n) => `${X(n).toFixed(1)} ${Y(plasmaFrequency(n * 1e10) / 1e6).toFixed(1)}`).join(' L ')}`, COLORS.plasma, 2.2);
    const felt = v.frequency * Math.cos((v.angle * Math.PI) / 180);
    kit.circle(X(v.density), Y(Math.min(16, felt)), 4, felt > 16 ? 'none' : COLORS.wave, felt > 16 ? COLORS.wave : '#0f172a');
    kit.text(326, 240, 'ungu: frekuensi plasma', 'k-muted', 'middle', COLORS.plasma);
    kit.text(326, 254, felt > 16 ? 'titik di luar grafik' : 'hijau: f cos θ', 'k-muted', 'middle', COLORS.wave);
    kit.text(12, 18, `Gelombang ${formatNumber(v.frequency, 0)} MHz, miring ${formatNumber(v.angle, 0)}°`, 'k-strong');
    kit.text(388, 18, back ? 'kembali ke tanah' : 'tembus', 'k-strong', 'end', back ? COLORS.good : COLORS.info);
    kit.text(200, 288, 'Tebal lapisan dan panjang gelombang tidak sesuai skala.', 'k-muted', 'middle');
    const height = spot(head)[1];
    if (played !== null && height < 0 && head < total / 2) return 'Gelombang naik menuju ionosfer';
    if (played !== null && head < total * 0.98) {
      if (height <= 2 * THICK && height >= 0) return back ? 'Elektron ikut bergetar dan membelokkan gelombang' : 'Gelombang masih merambat di dalam lapisan';
      if (back) return 'Gelombang turun lagi ke tanah';
    }
    return back ? 'Dipantulkan: f cos θ di bawah frekuensi plasma' : 'Tembus ke antariksa: f cos θ di atas frekuensi plasma';
  };

  const draw = (): Readout => {
    const density = v.density * 1e10;
    const own = plasmaFrequency(density) / 1e6;
    const back = reflects(density, v.frequency * 1e6, v.angle);
    kit.clear();
    const status = v.mode === 'swing' ? swing(own) : radio(own, back);
    kit.text(12, 34, v.mode === 'swing' ? `${formatNumber(v.density / 100, 2)} × 10¹² elektron tiap m³` : `frekuensi plasma ${formatNumber(own, 2)} MHz`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', v.mode === 'radio' && !back ? COLORS.info : COLORS.good);
    return {
      formulaHtml: `f<sub>p</sub> = √(n e² / ε<sub>0</sub> m) / 2π = <b>${formatNumber(own, 2)} MHz</b>`,
      items: [
        { label: 'Waktu sekali ayun', value: formatNumber(1 / own, 3), unit: 'µs' },
        { label: 'Medan bila elektron tergeser 1 mm', value: formatNumber(restoringField(density, 1e-3), 1), unit: 'V/m' },
        ...(v.mode === 'radio' ? [{ label: 'f cos θ', value: formatNumber(v.frequency * Math.cos((v.angle * Math.PI) / 180), 1), unit: 'MHz' }] : []),
      ],
      note: 'Lapisannya dianggap datar, dengan kerapatan yang naik merata sampai tengah lalu turun lagi. Tumbukan dan medan magnet Bumi tidak dihitung.',
      done: played !== null && played >= length(),
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= length()) played = 0;
      played = Math.min(length(), played + dt);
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
