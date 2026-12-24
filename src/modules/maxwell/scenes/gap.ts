// Menengah level: the changing field between capacitor plates makes the same magnetic field as the current in the wire.
import { gapField, timeToField } from '../../../core/physics/maxwell';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, shade, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, ring, stage } from './view';

interface Values {
  place: string;
  current: number; // A
  plate: number; // cm
  loop: number; // cm
}

const PLAY = 7;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const LIMIT = 1e6; // V/m, end of the animation

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 142, scale: 1, yaw: 0.62, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Kapasitor pelat bundar yang sedang diisi, dengan lintasan melingkar di sekitar kawat atau di celah', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { place: 'gap', current: 1, plate: 5, loop: 4 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const [plate, loop] = [v.plate / 100, v.loop / 100];
    const now = gapField(v.current, plate, loop);
    const inGap = v.place === 'gap';
    const b = inGap ? now.gap : now.wire;
    const share = inGap ? now.share : 1;
    const full = timeToField(v.current, plate, LIMIT);
    const part = played === null ? 0.35 : Math.max(0.02, played / PLAY);
    const moving = v.current > 0;

    kit.clear();
    const M = 7.4; // px per cm
    const P = v.plate * M;
    const L = v.loop * M;
    const disc = (x: number, color: string, bias: number) => { view.face(ring(x - 2, 0, 0, P).slice(0, -1), shade(color, 0.6), { bias }); view.face(ring(x + 2, 0, 0, P).slice(0, -1), color, { bias: bias + 1, opacity: 0.94 }); view.line(ring(x + 2, 0, 0, P, 48), '#475569', 1.4, { bias: bias + 2 }); };
    for (const side of [-1, 1]) for (let i = 0; i < 8; i += 1) view.ball([side * (37 + i * 8), 0, 0], 3.4, COLORS.wire, { bias: side < 0 ? -200 : 100 });
    view.line([[-96, 0, 0], [-34, 0, 0]], COLORS.wire, 6, { bias: -190 });
    view.line([[34, 0, 0], [96, 0, 0]], COLORS.wire, 6, { bias: 110 });
    disc(-32, '#cbd5e1', -100);
    disc(32, '#94a3b8', 40);
    if (moving) for (let i = 0; i < 4; i += 1) {
      const step = (time * 0.5 + i / 4) % 1;
      view.ball([-94 + step * 58, 0, 0], 4, COLORS.electric, { bias: -150 });
      view.ball([38 + step * 56, 0, 0], 4, COLORS.electric, { bias: 150 });
    }
    // charges and the growing field between the plates
    for (let i = 0; i < 12; i += 1) {
      const r = P * Math.sqrt((i + 0.5) / 12) * 0.92;
      const a = i * 2.39996;
      const [y, z] = [r * Math.cos(a), r * Math.sin(a)];
      view.arrow([-27, y, z], [-27 + 8 + 44 * part, y, z], COLORS.electric, 1.2 + 2 * part, { opacity: 0.5 + 0.5 * part, bias: -20 });
      if (i / 12 < part + 0.1) { view.ball([-29, y, z], 2.6, COLORS.positive, { bias: -30 }); view.ball([35, y, z], 2.6, COLORS.negative, { bias: 60 }); }
    }
    // field ring and the loop itself
    const x = inGap ? 0 : -66;
    view.line(ring(x, 0, 0, L, 48), COLORS.surface, 2.6, { bias: inGap ? 20 : 30 });
    for (let i = 0; i < 10; i += 1) {
      const a = time * 0.9 + (i * Math.PI) / 5; // right-hand rule around the +x current
      const at = (t: number): Vec3 => [x, L * Math.cos(t), L * Math.sin(t)];
      const long = Math.min(0.5, 13 / L) * (0.45 + 0.55 * Math.min(1, b / Math.max(1e-12, now.wire)));
      view.arrow(at(a), at(a + long), COLORS.magnetic, 3.2, { bias: 60 });
    }
    view.label([x, L, 0], 'k-text', 'lintasan', { dy: -8, fill: '#c4b5fd' });
    view.label([-94, 0, 0], 'k-strong', 'I', { dy: 22, fill: COLORS.electric });
    view.paint(kit.layer);

    const list = Array.from({ length: 50 }, (_, i) => 0.2 + i * 0.2);
    const peak = gapField(v.current, plate, plate).gap * 1e6;
    const top = niceMax(Math.max(0.1, peak * 1.5));
    const { X, Y } = axes(kit, GRAPH, 10, top, 'jarak dari sumbu (cm)', 'medan B (µT)');
    const curve = (field: 'gap' | 'wire') => `M ${list.map((r) => [r, gapField(v.current, plate, r / 100)[field] * 1e6] as const).filter(([, y]) => y <= top).map(([r, y]) => `${X(r).toFixed(1)} ${Y(y).toFixed(1)}`).join(' L ')}`;
    kit.path(curve('wire'), COLORS.muted, 1.6);
    kit.path(curve('gap'), COLORS.magnetic, 2.2);
    kit.circle(X(v.loop), Y(Math.min(top, b * 1e6)), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, b * 1e6 > top ? 'nilainya di atas batas grafik' : 'biru: celah, abu-abu: kawat', 'k-muted', 'middle');

    kit.text(12, 18, `Arus ${formatNumber(v.current, 1)} A`, 'k-strong');
    kit.text(388, 18, `B = ${formatNumber(b * 1e6, 2)} µT`, 'k-strong', 'end', COLORS.magnetic);
    kit.text(12, 34, `${formatNumber(part * full * 1e9, 0)} ns, E = ${formatNumber((part * LIMIT) / 1000, 0)} kV/m`, 'k-text');
    kit.text(200, 272, !inGap ? 'Di sini medan magnet dibuat oleh muatan yang mengalir' : v.loop >= v.plate ? 'Tanpa muatan lewat, medan magnetnya sama seperti di kawat' : 'Lintasannya hanya melingkupi sebagian medan listrik', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Kuning: medan listrik yang terus bertambah di celah.', 'k-muted', 'middle');
    return {
      formulaHtml: `I<sub>D</sub> = ε<sub>0</sub> A ΔE/Δt = <b>${formatNumber(v.current, 1)} A</b>, B = μ<sub>0</sub> I<sub>lingkup</sub> / (2π r) = <b>${formatNumber(b * 1e6, 2)} µT</b>`,
      items: [
        { label: 'Laju perubahan medan listrik', value: formatNumber(now.rate / 1e12, 2), unit: '× 10¹² V/m tiap detik' },
        { label: 'Arus yang dilingkupi lintasan', value: formatNumber(v.current * share, 2), unit: 'A' },
        { label: 'Waktu sampai 1.000 kV/m', value: formatNumber(full * 1e9, 0), unit: 'ns' },
      ],
      note: 'Pelatnya bundar, celahnya sempit dan hampa, dan arusnya tetap. Medan di tepi pelat dianggap rata. Celah digambar lebih lebar, dan waktunya sangat diperlambat.',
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
