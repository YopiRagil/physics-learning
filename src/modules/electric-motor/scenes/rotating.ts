// Lanjut level: three coils fed with currents 120 degrees apart make a field that turns with constant strength; the rotor follows a
// little slower (slip). With one phase only, the field just swings back and forth.
import { phaseCurrents, synchronousRpm, totalField } from '../../../core/physics/electric-motor';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { stage } from './view';

interface Values {
  frequency: number;
  slip: number;
  supply: 'three' | 'one';
}

const PHASES = ['#f87171', '#4ade80', '#60a5fa'];
const NAMES = ['A', 'B', 'C'];
/** Seconds on screen for one period of the current. */
const PERIOD = 4;
const RADIUS = 74;
const UNIT = 30; // px for the peak field of one coil
const GRAPH = { x: 246, y: 72, width: 138, height: 92 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 138, scale: 1, yaw: 0.35, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Tiga pasang kumparan mengelilingi rotor, panah medan tiap fase dan medan gabungan, serta grafik tiga arus', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { frequency: 50, slip: 4, supply: 'three' };
  let time = 0; // s on screen

  const draw = (): Readout => {
    const single = v.supply === 'one';
    const phase = (2 * Math.PI * time) / PERIOD;
    const currents = phaseCurrents(phase, single);
    const field = totalField(currents);
    const strength = Math.hypot(field.x, field.y);
    const sync = synchronousRpm(v.frequency);
    const rotor = single ? 0 : sync * (1 - v.slip / 100);
    const rotorTurn = single ? 0 : phase * (1 - v.slip / 100);

    kit.clear();
    const ring = (radius: number, z: number): Vec3[] => Array.from({ length: 49 }, (_, i) => [radius * Math.cos((i * Math.PI) / 24), radius * Math.sin((i * Math.PI) / 24), z]);
    for (const z of [-22, 22]) view.line(ring(RADIUS + 13, z), '#64748b', z > 0 ? 5 : 4, { bias: z > 0 ? 0 : -60 });
    PHASES.forEach((color, i) => {
      const angle = (2 * Math.PI * i) / 3;
      for (const side of [0, Math.PI]) {
        const a = angle + side;
        const centre: Vec3 = [RADIUS * Math.cos(a), RADIUS * Math.sin(a), 0];
        view.box(centre, [16, 24, 34], color, { turn: a, opacity: 0.3 + 0.7 * Math.abs(currents[i]) });
      }
      view.label([(RADIUS + 25) * Math.cos(angle), (RADIUS + 25) * Math.sin(angle), 0], 'k-strong', NAMES[i], { dy: 4, fill: color });
    });
    view.wheel([0, 0, -4], 50, 30, '#475569', { turn: rotorTurn, bias: -20 });
    view.ball([40 * Math.cos(rotorTurn), 40 * Math.sin(rotorTurn), 12], 4.5, '#f97316', { bias: 30 });
    currents.forEach((value, i) => {
      if (Math.abs(value) < 0.04) return;
      const angle = (2 * Math.PI * i) / 3;
      view.arrow([0, 0, 14], [UNIT * value * Math.cos(angle), UNIT * value * Math.sin(angle), 14], PHASES[i], 2.5, { bias: 60 });
    });
    if (strength > 0.04) view.arrow([0, 0, 16], [UNIT * field.x, UNIT * field.y, 16], '#ffffff', 5, { bias: 80 });
    view.paint(kit.layer);

    const X = (cycles: number) => GRAPH.x + cycles * GRAPH.width;
    const Y = (value: number) => GRAPH.y + (GRAPH.height / 2) * (1 - value);
    kit.text(GRAPH.x, GRAPH.y - 14, 'arus tiap fase', 'k-muted');
    kit.line(GRAPH.x, Y(0), GRAPH.x + GRAPH.width, Y(0), 'var(--c-stage-muted)', 1);
    const cursor = (time / PERIOD) % 1;
    PHASES.forEach((color, i) => {
      if (single && i > 0) return;
      const points = Array.from({ length: 61 }, (_, n) => `${X(n / 60).toFixed(1)} ${Y(phaseCurrents((2 * Math.PI * n) / 60, single)[i]).toFixed(1)}`);
      kit.path(`M ${points.join(' L ')}`, color, 1.8);
      kit.circle(X(cursor), Y(currents[i]), 3.2, color, '#0f172a');
    });
    kit.line(X(cursor), GRAPH.y, X(cursor), GRAPH.y + GRAPH.height, '#ffffff', 1);
    kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 14, `satu periode = ${formatFixed(1000 / v.frequency, 1)} ms`, 'k-muted', 'middle');
    kit.text(GRAPH.x, 206, `medan gabungan ${formatFixed(strength, 2)} B₁`, 'k-strong');
    kit.text(GRAPH.x, 222, `medan: ${single ? 'tidak berputar' : `${formatNumber(sync, 0)} rpm`}`, 'k-text');
    kit.text(GRAPH.x, 238, `rotor: ${formatNumber(rotor, 0)} rpm`, 'k-text', 'start', '#fb923c');

    kit.text(12, 18, `${single ? 'Satu fase' : 'Tiga fase'}, ${v.frequency} Hz`, 'k-strong');
    kit.text(388, 18, `diperlambat ${formatNumber(v.frequency * PERIOD, 0)}×`, 'k-text', 'end');
    kit.text(200, 270, single ? 'Medan hanya bolak-balik: rotor yang diam tidak mulai berputar' : 'Medan gabungan (putih) berputar dengan kuat yang tetap', 'k-strong', 'middle');
    kit.text(200, 287, 'Titik jingga ikut rotor. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: single
        ? 'B = B₁ cos ωt pada satu garis = dua medan ½ B₁ yang berputar berlawanan arah'
        : `n<sub>s</sub> = 60 f / p = <b>${formatNumber(sync, 0)} rpm</b> (p = 1), n = n<sub>s</sub> (1 − s) = <b>${formatNumber(rotor, 0)} rpm</b>`,
      items: [
        { label: 'Laju sinkron', value: single ? 'tidak ada' : formatNumber(sync, 0), unit: single ? '' : 'rpm' },
        { label: 'Laju rotor', value: formatNumber(rotor, 0), unit: 'rpm' },
        { label: 'Kuat medan gabungan', value: single ? '0 sampai 1' : '1,50', unit: 'B₁' },
        { label: 'Frekuensi arus di rotor (s f)', value: single ? '–' : formatFixed((v.slip / 100) * v.frequency, 2), unit: single ? '' : 'Hz' },
      ],
      note: `B₁ adalah medan terbesar satu kumparan; rpm berarti putaran per menit. Tiap kumparan dianggap memberi medan seragam searah sumbunya. ${v.slip === 0 && !single ? 'Slip 0% berarti rotor induksi tidak mendapat torsi; ini hanya dicapai motor sinkron.' : 'Slip rotor diatur dengan slider, tidak dihitung dari beban.'}`,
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
