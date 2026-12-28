// Menengah level: an on-chip wire fills with charge like a row of small resistors and capacitors, and three lengths race.
import { ASPECT, KAPPA, lineDelay, lineVoltage, RHO, signalSpeed, wireCapacitance, wireResistance, type Insulation, type Metal } from '../../../core/physics/chip-wires';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, GRAPH, lamp, mix, niceMax, percent, showSpan, sig, slower, span, stage, trace, wire } from './view';

interface Values {
  topic: 'one' | 'race';
  length: number; // mm
  width: number; // nm
  metal: Metal;
  insulation: Insulation;
}

const PLAY = 8; // s
const PARTS = [1 / 3, 2 / 3, 1];
const RACE_COLORS = [COLORS.good, COLORS.signal, COLORS.warn];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 158, scale: 1, yaw: 0.3, pitch: 0.36 };
  const { kit, view, svg } = stage(host, 'Tegangan yang merambat di kabel cip karena hambatan dan kapasitansinya', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.25, pitch: [0.2, 0.6] });
  let v: Values = { topic: 'one', length: 5, width: 200, metal: 'copper', insulation: 'oxide' };
  let time = 0;

  const draw = (): Readout => {
    kit.clear();
    const [L, W] = [v.length / 1000, v.width * 1e-9];
    const R = wireResistance(RHO[v.metal], L, W);
    const Cap = wireCapacitance(KAPPA[v.insulation], L);
    const RC = R * Cap;
    const half = lineDelay(R, Cap);
    const flight = L / signalSpeed(KAPPA[v.insulation]);
    const metal = v.metal === 'copper' ? COLORS.copper : COLORS.aluminium;
    const thick = 3 + v.width / 50; // picture only: wider wires are drawn wider
    const drawn = (length: number) => 60 + 15 * length;
    const caption = (factor: number, text: string) => kit.text(200, 288, `${text} Diperlambat sekitar ${slower(factor)} kali.`, 'k-muted', 'middle');
    const items = [
      { label: 'Hambatan kabel (R)', value: sig(R), unit: 'Ω' },
      { label: 'Kapasitansi kabel (C)', value: sig(Cap * 1e15), unit: 'fF' },
      { label: 'Waktu tempuh cahaya di isolator itu', ...span(flight) },
    ];
    const formulaHtml = `t = 0,38 R C = <b>${showSpan(half)}</b>`;
    const note = `Tinggi kabel ${ASPECT} kali lebarnya. Ukuran, jarak, dan kapasitansi per panjang adalah contoh. Kabel digerakkan sumber ideal.`;

    if (v.topic === 'one') {
      const end = niceMax((4 * half) / 1e-12) * 1e-12;
      const now = (time / PLAY) * end;
      const T = now / RC;
      const long = drawn(v.length);
      const x0 = -long / 2;
      const y = 0;
      const base = -40;
      view.box([0, base, 0], [236, 5, 66], '#64748b', { bias: -300 });
      view.box([0, (y + base) / 2, 0], [230, y - base - 4, 58], v.insulation === 'oxide' ? '#93c5fd' : '#a7f3d0', { opacity: 0.16, bias: -200 });
      wire(view, [x0, y, 0], long, [1.4 * thick, thick], (u) => (time === 0 ? 0 : lineVoltage(u, T)), { tall: 70, base: mix('#334155', metal, 0.55) });
      const reached = lineVoltage(1, T);
      view.line([[x0, y + 0.7 * thick + 35, 0], [x0 + long, y + 0.7 * thick + 35, 0]], '#e2e8f0', 1, { dash: '3 4', bias: 40 });
      view.box([x0 - 9, y, 0], [16, 22, 22], COLORS.chip, { bias: 10 });
      lamp(view, [x0 + long + 8, y, 0], reached >= 0.5);
      view.label([x0 - 9, y, 11], 'k-text', 'pengirim', { dy: 26 });
      view.label([x0 + long + 8, y, 0], 'k-text', 'ujung', { dy: 22 });
      view.paint(kit.layer);

      const ns = end >= 0.999e-9;
      const unit = ns ? 1e-9 : 1e-12;
      const { X, Y } = axes(kit, GRAPH, end / unit, 100, `waktu (${ns ? 'ns' : 'ps'})`, 'tegangan ujung (%)');
      kit.line(GRAPH.x, Y(50), GRAPH.x + GRAPH.width, Y(50), '#94a3b8', 1, '3 4');
      kit.path(trace(Array.from({ length: 81 }, (_, k): [number, number] => [X((end * k) / 80 / unit), Y(100 * lineVoltage(1, (end * k) / 80 / RC))])), COLORS.high, 2);
      kit.circle(X(half / unit), Y(50), 3, COLORS.good);
      kit.circle(X(now / unit), Y(100 * reached), 4, '#ffffff', '#0f172a');

      kit.text(12, 18, `Ujung mencapai 50% setelah ${showSpan(half)}`, 'k-strong');
      kit.text(388, 18, `ujung ${percent(reached)}`, 'k-strong', 'end', COLORS.high);
      kit.text(12, 34, `${v.length.toString().replace('.', ',')} mm, lebar ${v.width} nm`, 'k-text');
      kit.text(12, 50, 'tinggi tirai = tegangan', 'k-text', 'start', COLORS.high);
      const status: [string, string | undefined] = half < flight ? ['Kabel ini cepat: yang membatasi laju cahaya, bukan R C', COLORS.signal]
        : time === 0 ? ['Pengirim siap menaikkan tegangan', undefined]
          : reached < 0.5 ? ['Ujung belum mencapai separuh: masih terbaca 0', COLORS.warn] : ['Ujung melewati separuh: kini terbaca 1', COLORS.good];
      kit.text(200, 272, status[0], 'k-strong', 'middle', status[1]);
      caption(PLAY / end, 'Garis putus: separuh tegangan.');
      return { formulaHtml, items, note, done: time >= PLAY };
    }

    const end = 1.25 * half;
    const now = (time / PLAY) * end;
    const delays = PARTS.map((part) => half * part ** 2);
    const base = -12;
    view.box([0, base, 0], [224, 5, 140], '#64748b', { bias: -300 });
    PARTS.forEach((part, k) => {
      const long = 180 * part;
      const z = 46 - 46 * k;
      const on = now >= delays[k] * (1 - 1e-9);
      wire(view, [-92, base + 14, z], long, [9, 7], (u) => (time === 0 ? 0 : lineVoltage(u, now / (RC * part ** 2))), { cells: 15, bias: 30, base: mix('#334155', metal, 0.55) });
      view.box([-99, base + 14, z], [12, 16, 16], COLORS.chip, { bias: 32 });
      lamp(view, [-92 + long + 8, base + 14, z], on);
      view.label([-92 + long + 8, base + 14, z], 'k-text', showSpan(delays[k]), { dy: -10, fill: RACE_COLORS[k] });
    });
    view.paint(kit.layer);
    const ns = half >= 0.999e-9;
    const unit = ns ? 1e-9 : 1e-12;
    const { X, Y } = axes(kit, GRAPH, v.length, niceMax(half / unit), 'panjang (mm)', `tundaan (${ns ? 'ns' : 'ps'})`);
    kit.path(trace(Array.from({ length: 41 }, (_, k): [number, number] => [X((v.length * k) / 40), Y((half * (k / 40) ** 2) / unit)])), '#cbd5e1', 1.8);
    PARTS.forEach((part, k) => kit.circle(X(v.length * part), Y(delays[k] / unit), 4, RACE_COLORS[k], '#0f172a'));
    const count = delays.filter((d) => now >= d * (1 - 1e-9)).length;
    kit.text(12, 18, 'Panjang 1 : 2 : 3', 'k-strong');
    kit.text(388, 18, `waktu ${showSpan(now)}`, 'k-strong', 'end');
    kit.text(12, 34, `yang terpanjang ${v.length.toString().replace('.', ',')} mm, lebar ${v.width} nm`, 'k-text');
    const short = delays[0] < flight / 3;
    kit.text(200, 272, short ? 'Yang pendek sudah dibatasi laju cahaya, bukan R C saja' : count === 3 ? 'Tundaannya 1 : 4 : 9, bukan 1 : 2 : 3' : count === 0 ? (time === 0 ? 'Ketiganya mulai bersama' : 'Belum ada ujung yang mencapai separuh') : `${count} dari 3 ujung sudah mencapai separuh`, 'k-strong', 'middle', short ? COLORS.signal : count === 3 ? COLORS.good : undefined);
    caption(PLAY / end, 'Lampu hijau: ujung lewat 50%.');
    return { formulaHtml, items, note: `${note} Angka di bawah gambar untuk kabel terpanjang.`, done: time >= PLAY };
  };
  return {
    update(values) {
      v = values;
      time = 0;
      return draw();
    },
    tick(dt) {
      if (time >= PLAY) time = 0;
      time = Math.min(PLAY, time + dt);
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
