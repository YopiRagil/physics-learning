// Dasar level: vials with the same material in dots of different sizes, under a lamp in a dark room.
import { atomCount, excites, LAMPS, peakFromSize, swapNmEv, type LampId } from '../../../core/physics/quantum-dots';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { blend, COLORS, fraction, frame, GRAPH, scattered, stage, waveColor, waveName } from './view';

interface Values {
  size: number;
  lamp: LampId;
  amount: number;
}

const [LAMP_ON, END] = [1.5, 9]; // s
const RACK = [2.2, 3, 4, 5, 6]; // nm
const NAMES: Record<LampId, string> = { uv: 'ultraviolet', blue: 'biru', green: 'hijau', red: 'merah' };
const LAMP_COLORS: Record<LampId, string> = { uv: '#7c5cd6', blue: waveColor(LAMPS.blue), green: waveColor(LAMPS.green), red: waveColor(LAMPS.red) };
const DULL = '#3b4658';
const SHELF = 66;
const DOT_SCALE = 3.2; // px of radius for each nm of diameter

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 206, scale: 1, yaw: 0.2, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Rak berisi botol titik kuantum dengan ukuran berbeda, disinari lampu di ruang gelap', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.4, pitch: [0.12, 0.42] });
  let v: Values = { size: 3, lamp: 'uv', amount: 3 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 5;
    const on = time >= LAMP_ON;
    const nm = peakFromSize(v.size);
    const works = excites(v.lamp, v.size);
    const lit = on && works;
    const strength = 0.45 + 0.11 * v.amount;
    const look = (size: number, share: number): string => (on && excites(v.lamp, size) ? blend(DULL, waveColor(peakFromSize(size)), share) : on ? blend(DULL, LAMP_COLORS[v.lamp], 0.12) : DULL);

    kit.clear();
    view.box([0, -5, 8], [218, 8, 76], '#334155', { bias: -300 });
    view.box([0, SHELF - 4, -30], [218, 6, 30], '#475569', { bias: -200 });
    for (const x of [-104, 104]) view.box([x, SHELF / 2 - 4, -30], [6, SHELF - 4, 26], '#475569', { bias: -250 });
    RACK.forEach((size, i) => {
      const x = -84 + i * 42;
      view.cylinder([x, SHELF, -30], 11, 26, look(size, 0.8), { bias: 10 });
      view.cylinder([x, SHELF + 26, -30], 11, 8, '#64748b', { bias: 12, opacity: 0.45 });
      view.label([x, SHELF - 4, -15], 'k-muted', `${formatNumber(size, 1)} nm`, { dy: 11 });
    });
    // the chosen vial and one of its dots, enlarged
    view.cylinder([-52, 0, 26], 17, 34, look(v.size, strength), { bias: 60 });
    view.cylinder([-52, 34, 26], 17, 8, '#64748b', { bias: 62, opacity: 0.45 });
    const radius = DOT_SCALE * v.size;
    const middle: Vec3 = [52, 21, 26];
    const color = look(v.size, 0.9);
    view.ball(middle, radius, color, { bias: 60 });
    const grains = Math.round(radius * radius / 7);
    for (let k = 0; k < grains; k += 1) {
      const y = 1 - (2 * (k + 0.5)) / grains;
      const ring = Math.sqrt(1 - y * y);
      const angle = k * 2.39996;
      const normal: Vec3 = [ring * Math.cos(angle), y, ring * Math.sin(angle)];
      if (normal[2] * Math.cos(camera.yaw) - normal[0] * Math.sin(camera.yaw) < 0.1) continue;
      view.ball([middle[0] + normal[0] * radius, middle[1] + y * radius, middle[2] + normal[2] * radius], 2.4, color, { bias: 80 });
    }
    // lamp
    view.box([0, 142, 0], [190, 8, 14], COLORS.metal, { bias: 100 });
    view.box([0, 136, 0], [180, 4, 10], on ? LAMP_COLORS[v.lamp] : '#1e293b', { bias: 90 });
    if (on) {
      const run = time - LAMP_ON;
      for (let k = 0; k < 5; k += 1) {
        const u = fraction(run * 0.7 + k / 5);
        const [a, b] = scattered(k + 3);
        if (u < run * 0.7) view.ball([-52 + (a - 0.5) * 22, 132 - u * 92, 34 + (b - 0.5) * 12], 2.6, LAMP_COLORS[v.lamp], { bias: 120 });
      }
      if (lit && run > 1) for (let k = 0; k < 2 + v.amount; k += 1) {
        const u = fraction(run * 0.6 + k / (2 + v.amount));
        const angle = 2.4 + k * 1.9;
        view.ball([-52 + Math.cos(angle) * (18 + 42 * u), 18 + 14 * Math.sin(k * 2.2) * u, 34 + 8 * Math.sin(angle)], 3.4, waveColor(nm), { bias: 130, opacity: 1 - 0.6 * u });
      }
    }
    view.label([-52, -9, 46], 'k-text', 'botol pilihan', { dy: 11 });
    view.label([52, -9, 46], 'k-text', `1 titik: ${formatNumber(v.size, 1)} nm`, { dy: 11 });
    view.paint(kit.layer);

    // measured colour against size, and the lamp
    const { X, Y } = frame(kit, [2, 7], [350, 650], [2, 4, 6], [400, 500, 600], 'garis tengah (nm)', 'panjang gelombang (nm)');
    let last: [number, number] | null = null;
    for (let size = 2.2; size <= 6.51; size += 0.1) {
      const wave = peakFromSize(size);
      if (last) kit.line(last[0], last[1], X(size), Y(wave), waveColor(wave), 3);
      last = [X(size), Y(wave)];
    }
    kit.line(GRAPH.x, Y(LAMPS[v.lamp]), GRAPH.x + GRAPH.width, Y(LAMPS[v.lamp]), LAMP_COLORS[v.lamp], 1.6, '4 3');
    kit.circle(X(v.size), Y(nm), 5, waveColor(nm), '#ffffff');
    kit.text(394, 240, `putus-putus: lampu ${LAMPS[v.lamp]} nm`, 'k-muted', 'end');

    kit.text(12, 18, on ? `Lampu ${NAMES[v.lamp]} menyala` : 'Ruang gelap, lampu mati', 'k-strong');
    kit.text(388, 18, `titik ${formatNumber(v.size, 1)} nm`, 'k-strong', 'end', waveColor(nm));
    kit.text(12, 34, 'bahan semua botol sama: CdSe', 'k-text');
    const name = waveName(nm);
    kit.text(200, 272, !on ? 'Semua botol tampak gelap' : works ? `Menyala ${name}, sekitar ${formatNumber(nm, 0)} nm` : `Botol pilihan tidak menyala: foton ${NAMES[v.lamp]} kurang kuat`, 'k-strong', 'middle', lit ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Titik diperbesar jutaan kali; butirnya bukan hitungan atom.', 'k-muted', 'middle');
    const atoms = atomCount(v.size);
    return {
      formulaHtml: `foton lampu ${formatFixed(swapNmEv(LAMPS[v.lamp]), 2)} eV, titik ${formatNumber(v.size, 1)} nm perlu ${formatFixed(swapNmEv(nm), 2)} eV: <b>${works ? `menyala ${name}` : 'tidak menyala'}</b>`,
      items: [
        { label: 'Panjang gelombang warna titik', value: formatNumber(nm, 0), unit: 'nm' },
        { label: 'Energi satu foton titik', value: formatFixed(swapNmEv(nm), 2), unit: 'eV' },
        { label: 'Isi satu titik, sekitar', value: formatNumber(Number(atoms.toPrecision(2)), 0), unit: 'atom' },
      ],
      note: `Warna dihitung dari hasil ukur puncak serapan CdSe; pancaran sungguhan sedikit lebih merah.${v.lamp === 'uv' ? ' Ultraviolet tidak terlihat; di gambar warnanya dibuat ungu. Jangan menatap lampunya dan jangan mengarahkannya ke mata atau kulit.' : ''}`,
      done: played !== null && played >= END,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= END) played = 0;
      played = Math.min(END, played + dt);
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
