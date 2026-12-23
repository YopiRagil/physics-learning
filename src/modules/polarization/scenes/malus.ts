// Dasar level: unpolarised light passes an ideal polariser (axis vertical, 0 deg) and then an analyser turned by theta.
// After the polariser the intensity is I0/2; after the analyser (I0/2) cos^2(theta) (Malus). Polarisers are discs across the
// beam with lines along their transmission axis; double arrows on the beam show the vibration direction of the electric field,
// with length proportional to its amplitude. Bars show intensities as a percentage of I0. Static scene that can be turned.
import { formatFixed, formatNumber } from '../../../core/format';
import { malus, unpolarisedThrough } from '../../../core/physics/polarization';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, beamPicture, beamX, bench, doubleArrow, mountSvg, pctText, polariser } from './view';

const BEAM_Y = 82;
const BENCH_Y = -44;
const POL1_X = 135;
const ANALYSER_X = 265;
const DISC_R = 30;
const ARROW_HALF = 18; // px, half length of the field arrow after the first polariser
const BAR = { x0: 125, width: 210, top: 172, gap: 24, height: 14, valueX: 345 };

export interface MalusValues {
  /** analyser angle to the polariser axis, degrees */
  angle: number;
}

/** Pure physics for this scene: intensities relative to the incident intensity I0 = 1. */
export function computeMalus({ angle }: MalusValues) {
  const afterPolariser = unpolarisedThrough(1);
  const afterAnalyser = malus(afterPolariser, angle);
  const cos2 = malus(1, angle);
  return { afterPolariser, afterAnalyser, cos2, amplitude: Math.sqrt(cos2) };
}

export function createScene(host: HTMLElement): Scene<MalusValues> {
  const { root, svg } = mountSvg(host, 'Cahaya tak terpolarisasi melewati polarisator lalu penganalisis yang diputar; intensitasnya ditampilkan sebagai batang');
  svg.append(svgEl('text', { class: 'pl-muted', x: 10, y: 14 }, 'Garis pada polarisator = arah sumbu transmisi. Geser gambar untuk memutar.'));

  const picture = beamPicture(svg, BEAM_Y, (view) => {
    const { angle } = values;
    const r = computeMalus(values);
    const [first, second] = [beamX(POL1_X), beamX(ANALYSER_X)];
    // beam segments: opacity follows the intensity in each segment
    const beam = (x0: number, x1: number, opacity: number) => view.line([[x0, 0, 0], [x1, 0, 0]], COLORS.beam, 6, { opacity: Number(opacity.toFixed(3)), bias: -20 });
    beam(beamX(33), first, 0.9);
    beam(first, second, 0.15 + 0.75 * r.afterPolariser);
    beam(second, beamX(362), 0.15 + 0.75 * r.afterAnalyser);

    bench(view, BENCH_Y);
    view.line([[beamX(24), BENCH_Y, 0], [beamX(24), 0, 0]], '#94a3b8', 3, { bias: -50 });
    view.ball([beamX(24), 0, 0], 10, COLORS.beam);
    view.box([beamX(371), BENCH_Y / 2 + 8, 0], [16, 16 - BENCH_Y, 30], '#64748b');

    // unpolarised light: vibrations in every direction perpendicular to the beam
    for (const a of [0, 45, 90, 135]) doubleArrow(view, beamX(72), 14, a);
    polariser(view, first, DISC_R, 0, BENCH_Y);
    doubleArrow(view, beamX(200), ARROW_HALF, 0);
    view.line([[second, DISC_R + 9, 0], [second, -DISC_R - 9, 0]], 'var(--c-stage-muted)', 1, { dash: '3 3', bias: 6 });
    polariser(view, second, DISC_R, angle, BENCH_Y);
    doubleArrow(view, beamX(318), ARROW_HALF * r.amplitude, angle);

    const above = (stageX: number, text: string) => view.label([beamX(stageX), 38, 0], 'pl-muted', text);
    above(66, 'tak terpolarisasi');
    above(200, 'terpolarisasi');
    above(328, r.afterAnalyser < 5e-4 ? 'tidak ada cahaya' : 'terpolarisasi');
    const below = (stageX: number, text: string) => view.label([beamX(stageX), -30, 0], 'pl-muted', text);
    below(72, 'I₀');
    below(200, 'I₀/2');
    below(320, '(I₀/2) cos²θ');
    view.label([first, BENCH_Y, 0], 'pl-text', 'polarisator (0°)', { dy: 19 });
    view.label([second, BENCH_Y, 0], 'pl-text', `penganalisis (${formatNumber(angle, 0)}°)`, { dy: 19 });
    view.label([beamX(371), BENCH_Y, 0], 'pl-muted', 'detektor', { dy: 19 });
  });

  // intensity bars, percent of I0
  svg.append(svgEl('text', { class: 'pl-muted', x: 10, y: BAR.top - 8 }, 'Intensitas cahaya (% dari I₀)'));
  const rows = ['Cahaya datang', 'Setelah polarisator', 'Setelah penganalisis'].map((label, i) => {
    const y = BAR.top + i * BAR.gap;
    const bar = svgEl('rect', { x: BAR.x0, y, height: BAR.height, fill: COLORS.bar, opacity: 0.85 });
    const value = svgEl('text', { class: 'pl-text', x: BAR.valueX, y: y + 11 });
    svg.append(
      svgEl('text', { class: 'pl-text', x: 10, y: y + 11 }, label),
      svgEl('rect', { x: BAR.x0, y, width: BAR.width, height: BAR.height, fill: 'none', stroke: '#475569', 'stroke-width': 1 }),
      bar,
      value,
    );
    return { bar, value };
  });
  const info = svgEl('text', { class: 'pl-text', x: 10, y: 256 });
  svg.append(
    info,
    svgEl('text', { class: 'pl-muted', x: 10, y: 280 }, 'Polarisator ideal: tanpa rugi, tepat membuang komponen getar'),
    svgEl('text', { class: 'pl-muted', x: 10, y: 294 }, 'yang tegak lurus sumbunya. Panjang panah ∝ amplitudo medan.'),
  );

  let readout: Readout;
  let values: MalusValues;

  function describe(): Readout {
    const { angle } = values;
    const r = computeMalus(values);

    [1, r.afterPolariser, r.afterAnalyser].forEach((fraction, i) => {
      rows[i].bar.setAttribute('width', (BAR.width * fraction).toFixed(1));
      rows[i].value.textContent = `${pctText(fraction)} %`;
    });
    const angleText = formatNumber(angle, 0);
    const cos2Text = formatFixed(r.cos2, 3);
    info.textContent = `I = (I₀/2) cos²θ = 50,0 % × ${cos2Text} = ${pctText(r.afterAnalyser)} % dari I₀`;

    return {
      formulaHtml:
        'I<sub>1</sub> = I<sub>0</sub> / 2,   I<sub>2</sub> = I<sub>1</sub> cos²θ<br>' +
        `I<sub>2</sub> = 50,0 % × cos²${angleText}° = 50,0 % × ${cos2Text} = <b>${pctText(r.afterAnalyser)} %</b> dari I<sub>0</sub>`,
      items: [
        { label: 'Sudut penganalisis (θ)', value: angleText, unit: '°' },
        { label: 'cos²θ', value: cos2Text },
        { label: 'Amplitudo medan relatif (cos θ)', value: formatFixed(r.amplitude, 3) },
        { label: 'Intensitas setelah polarisator', value: pctText(r.afterPolariser), unit: '% dari I₀' },
        { label: 'Intensitas setelah penganalisis', value: pctText(r.afterAnalyser), unit: '% dari I₀' },
      ],
      note:
        (r.afterAnalyser < 5e-4
          ? 'Sumbu penganalisis tegak lurus sumbu polarisator (bersilang), jadi tidak ada cahaya yang lewat. '
          : angle === 0
            ? 'Sumbu penganalisis sejajar sumbu polarisator, jadi semua cahaya terpolarisasi itu lewat. '
            : `Penganalisis hanya meneruskan komponen getar sepanjang sumbunya: amplitudo menjadi cos θ kali semula, intensitas cos²θ = ${cos2Text} kali. `) +
        'Polarisator pertama selalu meneruskan separuh cahaya tak terpolarisasi. Polarisator dianggap ideal (tanpa rugi).',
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
