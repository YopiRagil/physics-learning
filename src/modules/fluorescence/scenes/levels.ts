// Menengah level: one dye molecule on its energy staircase, and a board of 100 molecules that shows the quantum yield.
import { absorption, DYES, emission, gap, lightShare, photonEnergy, uptake } from '../../../core/physics/fluorescence';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, GRAPH, mixed, photon, scattered, stage, waveColor } from './view';

interface Values {
  topic: 'jump' | 'count';
  dye: string;
  light: number; // nm
}

const [HIT, SETTLED, FALL, END] = [1.6, 3.6, 4.4, 7]; // s
const FLOORS = 0.17; // eV between drawn vibration floors
const EV = 33; // px
const GROUND = -72;
const PLACE = mixed(100);
const smooth = (u: number) => { const x = Math.min(1, Math.max(0, u)); return x * x * (3 - 2 * x); };
const colorName = (nm: number) => (nm < 400 ? 'ultraviolet' : nm < 440 ? 'ungu' : nm < 490 ? 'biru' : nm < 510 ? 'biru-hijau' : nm < 565 ? 'hijau' : nm < 590 ? 'kuning' : nm < 625 ? 'jingga' : 'merah');

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 150, scale: 1, yaw: 0.3, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Molekul pewarna naik dan turun di tangga energi, atau papan berisi 100 molekul yang berpendar', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.45, pitch: [0.08, 0.6] });
  let v: Values = { topic: 'jump', dye: 'fluorescein', light: 470 };
  let played: number | null = null;

  const jump = (time: number, taken: boolean) => {
    const dye = DYES[v.dye];
    const [inE, outE, step] = [photonEnergy(v.light), photonEnergy(dye.emit), gap(dye)];
    const Y = (e: number) => GROUND + EV * e;
    for (const [base, color] of [[0, COLORS.floor], [step, COLORS.upper]] as const)
      for (let i = 0; i < 5; i += 1) view.box([0, Y(base + i * FLOORS), 0], [104, i ? 0.8 : 3, 34], color, { bias: -200 + i, opacity: i ? 0.45 : 1 });
    const [inColor, outColor] = [waveColor(v.light), waveColor(dye.emit)];
    // where the electron is: energy and sideways place
    let [e, x] = [0, -28];
    const down = (from: number, to: number, u: number) => { // floor by floor
      const steps = Math.max(1, Math.ceil(Math.abs(from - to) / FLOORS));
      const s = Math.min(steps, u * steps);
      const whole = Math.floor(s);
      return from + ((to - from) * (whole + smooth((s - whole) * 2))) / steps;
    };
    const rest = step - outE; // eV left in vibration after the light has gone
    if (taken && time >= HIT) {
      if (time < HIT + 0.25) e = inE * smooth((time - HIT) / 0.25);
      else if (time < SETTLED) { const u = (time - HIT - 0.25) / (SETTLED - HIT - 0.25); [e, x] = [down(inE, step, u), -28 + 40 * u]; }
      else if (time < FALL) [e, x] = [step, 12];
      else if (time < FALL + 0.25) [e, x] = [step + (rest - step) * smooth((time - FALL) / 0.25), 12];
      else { const u = Math.min(1, (time - FALL - 0.25) / 1.2); [e, x] = [down(rest, 0, u), 12 + 20 * u]; }
      const warm = (time > HIT + 0.25 && time < SETTLED && inE - step > 0.02) || (time > FALL + 0.25 && time < FALL + 1.45 && rest > 0.005);
      if (warm) for (let k = 0; k < 4; k += 1) {
        const [a, b] = scattered(k + Math.floor(time * 6) * 4);
        view.ball([x + (a - 0.5) * 34, Y(e) + 4 + b * 14, 14], 2, COLORS.heat, { bias: 90, opacity: 0.9 });
      }
    }
    view.ball([x, Y(e) + 7, 10], 6, COLORS.electron, { bias: 100 });
    if (taken) {
      view.arrow([-28, 0 + GROUND + 3, 16], [-28, Y(inE), 16], inColor, 2.5, { bias: 40, opacity: 0.55 });
      view.arrow([12, Y(step), 16], [12, Y(rest) + 2, 16], outColor, 2.5, { bias: 40, opacity: 0.55 });
    } else view.arrow([-28, GROUND + 3, 16], [-28, Y(inE), 16], inColor, 2.5, { bias: 40, dash: '4 3' });
    const flight = Y(Math.min(inE, step) / 2);
    if (time < HIT || (!taken && time < HIT * 2.2)) photon(view, [-96 + (68 * time) / HIT, flight, 16], inColor);
    if (taken && time > FALL + 0.12) {
      const u = (time - FALL - 0.12) / 1.6;
      if (u < 1) photon(view, [20 + 84 * u, flight, 16], outColor);
    }
    view.label([-52, Y(0), 17], 'k-muted', 'keadaan dasar', { dx: 0, dy: 16, anchor: 'start' });
    view.label([-52, Y(step + 4 * FLOORS), -17], 'k-muted', 'keadaan tereksitasi', { dx: 0, dy: -8, anchor: 'start' });
    view.paint(kit.layer);

    // spectra
    const [first, last] = [300, 700];
    const X = (nm: number) => GRAPH.x + ((nm - first) / (last - first)) * GRAPH.width;
    const bottom = GRAPH.y + GRAPH.height;
    kit.text(256, 54, 'serapan dan pancaran', 'k-muted');
    kit.path(`M ${GRAPH.x} ${bottom} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    for (const nm of [300, 500, 700]) kit.text(X(nm), bottom + 14, String(nm), 'k-muted', 'middle');
    kit.text(X(500), bottom + 28, 'panjang gelombang (nm)', 'k-muted', 'middle');
    const curve = (f: (nm: number) => number) => Array.from({ length: 81 }, (_, i) => { const nm = first + i * 5; return `${i ? 'L' : 'M'} ${X(nm).toFixed(1)} ${(bottom - 112 * f(nm)).toFixed(1)}`; }).join(' ');
    kit.path(curve((nm) => absorption(dye, nm)), waveColor(dye.absorb), 1.8);
    kit.path(curve((nm) => emission(dye, nm)), outColor, 2.4);
    kit.line(X(v.light), GRAPH.y, X(v.light), bottom, inColor, 1.4, '4 3');
    kit.circle(X(v.light), bottom - 112 * absorption(dye, v.light), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'tipis: serap, tebal: pancar', 'k-muted', 'middle');
  };

  const count = (time: number, taken: boolean) => {
    const dye = DYES[v.dye];
    const lucky = Math.round(100 * dye.yield);
    const [inColor, outColor] = [waveColor(v.light), waveColor(dye.emit)];
    const rows = 10;
    view.box([0, -22, 0], [150, 5, 124], '#1e293b', { bias: -300 });
    for (let k = 0; k < 100; k += 1) {
      const x = -64 + (k % rows) * 14.2;
      const z = -54 + Math.floor(k / rows) * 12;
      const hit = 0.6 + (PLACE[k] / 100) * 4.2; // s, when the photon arrives
      const since = time - hit;
      const lights = PLACE[(k * 37 + 11) % 100] < lucky;
      const start: Vec3 = [x - 26, 66, z];
      if (since < 0 && since > -0.6) { const u = 1 + since / 0.6; view.ball([start[0] + 26 * u, 66 - 78 * u, z], 2.4, inColor, { bias: 60 }); }
      if (!taken) { view.ball([x, -16, z], 4, '#64748b'); continue; }
      const color = since < 0 ? '#64748b' : since < 0.3 ? '#ffffff' : lights ? outColor : COLORS.heat;
      view.ball([x, -16, z], 4, color);
      if (since > 0.3 && since < 1.5 && lights) { const u = (since - 0.3) / 1.2; view.ball([x + 34 * u * (scattered(k)[0] - 0.2), -12 + 88 * u, z], 2.4, outColor, { bias: 60, opacity: 1 - 0.7 * u }); }
    }
    view.paint(kit.layer);

    const share = taken ? lightShare(dye, v.light) : 0;
    const lost = taken ? dye.yield - share : 0;
    const bars: [string, number, string][] = [['cahaya', share, outColor], ['turun', lost, '#facc15'], ['gelap', taken ? 1 - dye.yield : 0, COLORS.heat]];
    const bottom = GRAPH.y + GRAPH.height;
    kit.text(256, 54, 'energi yang diserap (%)', 'k-muted');
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${bottom} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    for (const p of [50, 100]) kit.text(GRAPH.x - 5, bottom - (p / 100) * 116 + 3.5, String(p), 'k-muted', 'end');
    bars.forEach(([name, part, color], i) => {
      const x = GRAPH.x + 8 + i * 35;
      kit.rect(x, bottom - 116 * part, 24, 116 * part, color, 'none', 1);
      kit.text(x + 12, bottom - 116 * part - 5, formatNumber(100 * part, 0), 'k-text', 'middle');
      kit.text(x + 12, bottom + 14, name, 'k-muted', 'middle');
    });
    kit.text(326, 226, 'turun: selisih warna foton', 'k-muted', 'middle');
    kit.text(326, 240, 'gelap: molekul tanpa cahaya', 'k-muted', 'middle');
  };

  const draw = (): Readout => {
    const time = played ?? (v.topic === 'count' ? END : 0);
    const dye = DYES[v.dye];
    const state = uptake(dye, v.light);
    const taken = state === 'taken';
    const [inE, outE] = [photonEnergy(v.light), photonEnergy(dye.emit)];
    kit.clear();
    if (v.topic === 'jump') jump(time, taken);
    else count(time, taken);
    kit.text(12, 18, `${dye.name}, cahaya ${v.light} nm (${colorName(v.light)})`, 'k-strong');
    kit.text(388, 18, taken ? `pancaran ${dye.emit} nm` : 'tidak diserap', 'k-strong', 'end', taken ? waveColor(dye.emit) : COLORS.warn);
    kit.text(12, 34, v.topic === 'jump' ? `foton ${formatFixed(inE, 2)} eV, perlu ${formatFixed(gap(dye), 2)} eV` : 'tiap molekul menerima satu foton', 'k-text');
    const status = state === 'weak' ? 'Energi foton kurang: cahaya lewat begitu saja'
      : state === 'outside' ? 'Di luar pita serapan pertama: hampir tidak diserap'
        : v.topic === 'count' ? `${Math.round(100 * dye.yield)} dari 100 molekul memancarkan cahaya`
          : time < HIT ? 'Foton datang membawa energi yang cukup'
            : time < SETTLED ? 'Naik, lalu turun sedikit demi sedikit sambil bergetar'
              : time < FALL ? 'Menunggu di lantai terendah keadaan tereksitasi'
                : `Turun dan memancarkan foton ${colorName(dye.emit)}`;
    kit.text(200, 272, status, 'k-strong', 'middle', taken ? COLORS.good : COLORS.warn);
    kit.text(200, 288, v.topic === 'jump' ? 'Tinggi = energi. Jingga: energi getaran. Waktu sangat diperlambat.' : 'Abu-abu: belum kena. Warna pancaran: berpendar. Jingga: panas.', 'k-muted', 'middle');
    const share = lightShare(dye, v.light);
    return {
      formulaHtml: v.topic === 'jump'
        ? `E = h c / λ = 1.240 / ${v.light} = <b>${formatFixed(inE, 2)} eV</b>${taken ? `; pancaran 1.240 / ${dye.emit} = <b>${formatFixed(outE, 2)} eV</b>` : ''}`
        : taken ? `efisiensi energi = Φ λ<sub>serap</sub> / λ<sub>pancar</sub> = ${formatFixed(dye.yield, 2)} × ${v.light} / ${dye.emit} = <b>${formatNumber(100 * share, 0)}%</b>` : 'tidak ada foton yang diserap',
      items: [
        { label: 'Energi foton lampu', value: formatFixed(inE, 2), unit: 'eV' },
        { label: 'Energi foton pancaran', value: taken ? formatFixed(outE, 2) : '–', unit: taken ? 'eV' : undefined },
        v.topic === 'jump'
          ? { label: 'Selisih, menjadi getaran', value: taken ? formatFixed(inE - outE, 2) : '–', unit: taken ? 'eV' : undefined }
          : { label: 'Hasil kuantum Φ', value: formatFixed(dye.yield, 2) },
      ],
      note: 'Puncak dan hasil kuantum berasal dari sumber. Bentuk pita, lebar pita, dan jarak lantai getaran adalah gambaran contoh. Hanya pita serapan pertama yang digambar.',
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
