// Menengah level: a chain of ideal polarisers. The first is at 0 deg, the last at the final angle Theta, with N intermediate
// polarisers equally spaced in angle in between (step Theta / (N + 1)). Unpolarised light is halved by the first one and each
// next one applies Malus's law, so the final intensity is (1/2) cos^(2(N+1))(Theta / (N + 1)). Bars show the intensity after
// every polariser as a percentage of I0. Static scene that can be turned.
import { formatFixed, formatNumber } from '../../../core/format';
import { malus, polariserChain } from '../../../core/physics/polarization';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, beamPicture, beamX, bench, doubleArrow, mountSvg, pctText, polariser } from './view';

const BEAM_Y = 55;
const BENCH_Y = -30;
const ROW = { x0: 40, x1: 384 };
const CHART = { top: 140, base: 214, title: 124 };
const BAR_SCALE = (CHART.base - CHART.top) / 0.5; // px per unit intensity (50 % fills the chart)

export interface ThreeValues {
  /** angle of the last polariser, degrees */
  total: number;
  /** number of intermediate polarisers */
  steps: number;
}

/** Pure physics for this scene: angles in degrees, intensities relative to I0 = 1. */
export function computeThree({ total, steps }: ThreeValues) {
  const count = steps + 2;
  const step = total / (steps + 1);
  const angles = Array.from({ length: count }, (_, i) => step * i);
  const intensities = polariserChain(angles);
  const final = intensities[intensities.length - 1];
  return { count, step, angles, intensities, final, stepCos2: malus(1, step), ratio: final / intensities[0] };
}

const SUPERSCRIPT = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** Whole number as superscript digits, e.g. 22 -> "²²". */
function sup(value: number): string {
  return String(value).split('').map((c) => SUPERSCRIPT[Number(c)]).join('');
}

/** Angle as shown on screen: whole degrees when whole, else 1 decimal, e.g. 45 -> "45", 8.1818 -> "8,2". */
function degText(deg: number): string {
  return Math.abs(deg - Math.round(deg)) < 1e-9 ? formatNumber(deg, 0) : formatFixed(deg, 1);
}

export function createScene(host: HTMLElement): Scene<ThreeValues> {
  const { root, svg } = mountSvg(host, 'Rantai polarisator ideal: polarisator penyela di antara dua polarisator membuat cahaya bisa lewat; batang menunjukkan intensitas setelah tiap polarisator');
  svg.append(
    svgEl('text', { class: 'pl-muted', x: 10, y: 14 }, 'Garis pada polarisator = arah sumbu transmisi. Geser gambar untuk memutar.'),
  );
  const chart = svgEl('g');
  svg.append(chart);
  svg.append(
    svgEl('text', { class: 'pl-muted', x: 10, y: CHART.title }, 'Intensitas setelah tiap polarisator (% dari I₀)'),
    svgEl('line', { class: 'pl-axis', x1: ROW.x0 - 4, x2: ROW.x1, y1: CHART.base, y2: CHART.base }),
    svgEl('line', { class: 'pl-axis', x1: ROW.x0 - 4, x2: ROW.x0, y1: CHART.top, y2: CHART.top }),
    svgEl('line', { class: 'pl-axis', x1: ROW.x0 - 4, x2: ROW.x0 - 4, y1: CHART.top, y2: CHART.base }),
    svgEl('text', { class: 'pl-muted', x: ROW.x0 - 7, y: CHART.top + 3, 'text-anchor': 'end' }, '50'),
    svgEl('text', { class: 'pl-muted', x: ROW.x0 - 7, y: CHART.base + 3, 'text-anchor': 'end' }, '0'),
  );
  const infoA = svgEl('text', { class: 'pl-text', x: 10, y: 238 });
  const infoB = svgEl('text', { class: 'pl-text', x: 10, y: 254 });
  svg.append(
    infoA, infoB,
    svgEl('text', { class: 'pl-muted', x: 10, y: 280 }, 'Polarisator ideal (tanpa rugi). Penyela diputar dengan jarak sudut'),
    svgEl('text', { class: 'pl-muted', x: 10, y: 294 }, 'yang sama. Sudut diukur dari polarisator pertama.'),
  );

  /** Places shared by the picture and the bars below it (stage px). */
  function layout(count: number) {
    const spacing = (ROW.x1 - ROW.x0) / count;
    const many = count > 7;
    return { spacing, many, labelClass: many ? 'pl-small' : 'pl-text', xOf: (i: number): number => ROW.x0 + (i + 0.5) * spacing };
  }

  let readout: Readout;
  let values: ThreeValues;

  const picture = beamPicture(svg, BEAM_Y, (view) => {
    const r = computeThree(values);
    const { spacing, many, labelClass, xOf } = layout(r.count);
    const radius = Math.min(21, spacing * 0.6);
    bench(view, BENCH_Y);
    view.line([[beamX(16), 0, 0], [beamX(ROW.x1 + 6), 0, 0]], COLORS.beam, 4, { opacity: 0.35, bias: -20 });
    view.line([[beamX(16), BENCH_Y, 0], [beamX(16), 0, 0]], '#94a3b8', 2.5, { bias: -50 });
    view.ball([beamX(16), 0, 0], 8, COLORS.beam);
    r.angles.forEach((angle, i) => {
      const x = beamX(xOf(i));
      polariser(view, x, radius, angle, BENCH_Y);
      // vibration direction after this polariser, length ~ amplitude, drawn when there is room between discs
      if (spacing >= 44 && i < r.count - 1) doubleArrow(view, beamX(xOf(i) + spacing / 2), 14 * Math.sqrt(r.intensities[i] / 0.5), angle);
      if (!many || i === 0 || i === r.count - 1) view.label([x, BENCH_Y, 0], labelClass, `${degText(angle)}°`, { dy: 15 });
    });
    if (many) view.label([beamX((xOf(0) + xOf(r.count - 1)) / 2), BENCH_Y, 0], 'pl-small', `tiap langkah ${degText(r.step)}°`, { dy: 15 });
  });

  function describe(): Readout {
    const { total, steps } = values;
    const r = computeThree(values);
    const { spacing, labelClass, xOf } = layout(r.count);
    chart.replaceChildren(...r.intensities.flatMap((intensity, i) => {
      const x = xOf(i);
      const height = intensity * BAR_SCALE;
      const barWidth = Math.min(22, spacing * 0.55);
      return [
        svgEl('rect', { x: (x - barWidth / 2).toFixed(1), y: (CHART.base - height).toFixed(1), width: barWidth.toFixed(1), height: height.toFixed(1), fill: COLORS.bar, opacity: 0.85 }),
        svgEl('text', { class: labelClass, x: x.toFixed(1), y: (CHART.base - height - 3).toFixed(1), 'text-anchor': 'middle' }, pctText(intensity)),
      ];
    }));

    const exponent = 2 * (steps + 1);
    const finalText = pctText(r.final);
    infoA.textContent = `Θ = ${formatNumber(total, 0)}°, N = ${steps}: ${r.count} polarisator, langkah ${degText(r.step)}°`;
    infoB.textContent = `I akhir = ½ cos${sup(exponent)}(${degText(r.step)}°) = ${finalText} % dari I₀`;

    const crossed = r.final < 5e-4;
    return {
      formulaHtml:
        'I<sub>akhir</sub> = ½ I<sub>0</sub> cos<sup>2(N+1)</sup>(Θ / (N + 1))<br>' +
        `= ½ × cos<sup>${exponent}</sup>(${formatNumber(total, 0)}° / ${steps + 1}) = ½ × cos<sup>${exponent}</sup>(${degText(r.step)}°) = <b>${finalText} %</b> dari I<sub>0</sub>`,
      items: [
        { label: 'Sudut polarisator terakhir (Θ)', value: formatNumber(total, 0), unit: '°' },
        { label: 'Jumlah penyela (N)', value: steps },
        { label: 'Jumlah polarisator', value: r.count },
        { label: 'Sudut antarpolarisator', value: degText(r.step), unit: '°' },
        { label: 'cos² sudut antarpolarisator', value: formatFixed(r.stepCos2, 3) },
        { label: 'Intensitas akhir', value: finalText, unit: '% dari I₀' },
        { label: 'Bagian yang sampai ke ujung dari I₁ (intensitas setelah polarisator pertama)', value: pctText(r.ratio), unit: '%' },
      ],
      note:
        (crossed
          ? 'Dua polarisator bersilang (90°) tanpa penyela menghalangi semua cahaya. Coba tambahkan satu penyela: cahaya bisa lewat lagi. '
          : steps === 0
            ? 'Tanpa penyela, hasilnya hukum Malus biasa untuk dua polarisator. '
            : `Setiap penyela memutar arah getar sebesar ${degText(r.step)}°. Makin kecil langkahnya, makin sedikit cahaya yang hilang di tiap tahap, jadi makin banyak penyela, makin banyak cahaya yang lewat. `) +
        'Polarisator dianggap ideal (tanpa rugi).',
      done: true,
    };
  }

  return {
    update(next) {
      values = next;
      readout = describe();
      picture.redraw();
      return readout;
    },
    tick: () => readout,
    reset() {
      picture.resetView();
      if (readout) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
