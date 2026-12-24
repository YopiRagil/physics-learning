// Menengah level: a 32 by 32 Ising lattice run with Metropolis steps, with temperature and an external field.
import { accept, brokenShare, CRITICAL, energy, initial, simulate, spontaneous, type Start } from '../../../core/physics/phase-transition';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { arrowPoints, svgEl } from '../../../core/svg';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, curve, drawBoard, GRAPH, signed, stage } from './view';

interface Values {
  temperature: number; // kT/J
  field: number; // h/J
  start: Start;
  graph: 'temperature' | 'time';
}

const N = 32;
const SWEEPS = 600;
const LAST = 200; // sweeps in the average
const PLAY = 12; // s

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 152, scale: 1, yaw: 0.4, pitch: 0.68 };
  const { kit, svg } = stage(host, 'Kisi Ising 32 kali 32: kotak jingga yang menonjol berarti atas, biru berarti bawah, garis kuning memisahkan tetangga yang berlawanan', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.35, pitch: [0.5, 1.1] });
  let v: Values = { temperature: 2, field: 0, start: 'random', graph: 'temperature' };
  const make = () => simulate(initial(N, v.start), N, SWEEPS, () => v.temperature, v.field);
  let run = make();
  let played: number | null = null;

  const draw = (): Readout => {
    const k = Math.min(SWEEPS, Math.floor(SWEEPS * ((played ?? PLAY) / PLAY) ** 1.5));
    const spins = run.spins.subarray(k * N * N, (k + 1) * N * N);
    const m = run.m[k];
    const T = v.temperature;
    const exact = spontaneous(T);
    kit.clear();
    drawBoard(kit, camera, spins, N, { walls: true });
    if (v.field !== 0) {
      const long = 12 + 20 * Math.abs(v.field);
      const [tail, tip] = v.field > 0 ? [250, 250 - long] : [250 - long, 250];
      kit.layer.append(svgEl('polygon', { points: arrowPoints(18, tail, 18, tip, 5) ?? '', fill: '#f472b6' }));
      kit.text(28, 250, 'medan', 'k-text', 'start', '#f472b6');
    }

    if (v.graph === 'temperature') {
      const { X, Y } = axes(kit, GRAPH, 4, 1, 'suhu kT/J', '|m|');
      const line: [number, number][] = [[X(0), Y(1)]];
      for (let t = 0.6; t < CRITICAL - 0.002; t += t < 2.1 ? 0.05 : 0.004) line.push([X(t), Y(spontaneous(t))]);
      line.push([X(CRITICAL), Y(0)], [X(4), Y(0)]);
      kit.path(curve(line), COLORS.exact, 2);
      kit.circle(X(T), Y(Math.abs(m)), 4, COLORS.now, '#0f172a');
      kit.text(326, 240, 'hijau: kisi tak berhingga,', 'k-muted', 'middle', COLORS.exact);
      kit.text(326, 253, 'tanpa medan', 'k-muted', 'middle', COLORS.exact);
    } else {
      const X = (sweep: number) => GRAPH.x + (sweep / SWEEPS) * GRAPH.width;
      const Y = (value: number) => GRAPH.y + (GRAPH.height * (1 - value)) / 2;
      kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height}`, 'var(--c-stage-muted)', 1);
      kit.path(`M ${GRAPH.x} ${Y(0)} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
      kit.text(GRAPH.x - 20, GRAPH.y - 12, 'magnetisasi m', 'k-muted');
      for (const value of [1, 0, -1]) kit.text(GRAPH.x - 5, Y(value) + 3.5, signed(value), 'k-muted', 'end');
      for (const sweep of [300, 600]) kit.text(X(sweep), 210, String(sweep), 'k-muted', 'middle');
      kit.text(330, 224, 'putaran', 'k-muted', 'middle');
      if (k > 1) kit.path(curve(Array.from({ length: Math.floor(k / 2) + 1 }, (_, i) => [X(2 * i), Y(run.m[2 * i])])), COLORS.up, 1.6);
      kit.circle(X(k), Y(m), 4, COLORS.now, '#0f172a');
    }

    let sum = 0;
    for (let i = SWEEPS - LAST + 1; i <= SWEEPS; i += 1) sum += run.m[i];
    const mean = sum / LAST;
    const strong = Math.abs(m) > 0.5;
    kit.text(12, 18, `kT/J = ${formatNumber(T, 2)}, medan h/J = ${signed(v.field, 1)}`, 'k-strong');
    kit.text(388, 18, `m = ${signed(m)}`, 'k-strong', 'end', COLORS.up);
    kit.text(12, 34, `putaran ${k}, energi ${signed(energy(spins, N, v.field))} J tiap spin`, 'k-text');
    let [status, good] = ['', true];
    if (v.field !== 0) {
      if (strong && m * v.field < 0) [status, good] = ['Masih melawan medan: tertahan di keadaan lama', false];
      else if (strong) status = 'Kebanyakan spin searah medan';
      else status = 'Medan menarik spin, panas mengacaknya';
    } else if (T < CRITICAL) {
      if (Math.abs(m) >= 0.75 * exact) status = 'Di bawah suhu kritis: satu arah menang';
      else [status, good] = ['Di bawah suhu kritis, daerahnya masih berebut', false];
    } else if (Math.abs(m) < 0.3) status = 'Di atas suhu kritis: tidak ada arah yang menang';
    else [status, good] = ['Sedikit di atas suhu kritis, kisi kecil masih berayun', false];
    if (T > 2.6 && v.field === 0 && Math.abs(m) >= 0.3) status = 'Panas mulai mengacak keteraturan awal';
    kit.text(200, 272, status, 'k-strong', 'middle', good ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Jingga: atas. Biru: bawah. Garis kuning: batas tetangga yang berlawanan.', 'k-muted', 'middle');
    return {
      formulaHtml: `membalik spin yang 4 tetangganya searah: ΔE = 8J, peluang e<sup>−8/${formatNumber(T, 2)}</sup> = <b>${formatNumber(100 * accept(8, T), 2)}%</b> (tanpa medan)`,
      items: [
        { label: `Rata-rata m, ${LAST} putaran terakhir`, value: signed(mean) },
        { label: '|m| kisi tak berhingga, tanpa medan', value: formatNumber(exact, 2) },
        { label: 'Pasangan yang berlawanan', value: formatNumber(100 * brokenShare(spins, N) , 0), unit: '%' },
      ],
      note: 'Satu putaran = 1.024 undian, rata-rata satu kesempatan untuk setiap spin. Tepi kisi disambung ke tepi seberangnya. Kisi ini terbatas dan waktunya terbatas, jadi hasilnya bisa berbeda dari garis hijau, terutama di dekat suhu kritis.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      const same = values.temperature === v.temperature && values.field === v.field && values.start === v.start;
      v = values;
      if (!same) run = make();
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
