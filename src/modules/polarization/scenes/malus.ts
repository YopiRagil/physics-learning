// Dasar level: unpolarised light passes an ideal polariser (axis vertical, 0 deg) and then an analyser turned by theta.
// After the polariser the intensity is I0/2; after the analyser (I0/2) cos^2(theta) (Malus). Polarisers are drawn face-on
// with lines along their transmission axis; double arrows on the beam show the vibration direction of the electric field,
// with length proportional to its amplitude. Bars show intensities as a percentage of I0. Static scene.
import { formatFixed, formatNumber } from '../../../core/format';
import { malus, unpolarisedThrough } from '../../../core/physics/polarization';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, doubleArrow, mountSvg, pctText, polariserDisc } from './view';

const BEAM_Y = 88;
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
  svg.append(svgEl('text', { class: 'pl-muted', x: 10, y: 14 }, 'Polarisator dilihat dari depan; garis = arah sumbu transmisi'));

  // beam segments: opacity follows the intensity in each segment
  const segIn = svgEl('line', { x1: 33, x2: POL1_X - DISC_R, y1: BEAM_Y, y2: BEAM_Y, stroke: COLORS.beam, 'stroke-width': 6, opacity: 0.9 });
  const segMid = svgEl('line', { x1: POL1_X + DISC_R, x2: ANALYSER_X - DISC_R, y1: BEAM_Y, y2: BEAM_Y, stroke: COLORS.beam, 'stroke-width': 6 });
  const segOut = svgEl('line', { x1: ANALYSER_X + DISC_R, x2: 362, y1: BEAM_Y, y2: BEAM_Y, stroke: COLORS.beam, 'stroke-width': 6 });
  svg.append(
    segIn, segMid, segOut,
    svgEl('circle', { cx: 24, cy: BEAM_Y, r: 9, fill: COLORS.beam }),
    svgEl('rect', { x: 362, y: BEAM_Y - 16, width: 18, height: 32, rx: 2, fill: '#64748b' }),
    svgEl('text', { class: 'pl-muted', x: 371, y: BEAM_Y + 30, 'text-anchor': 'middle' }, 'detektor'),
  );
  // unpolarised light: vibrations in every direction perpendicular to the beam
  for (const a of [0, 45, 90, 135]) svg.append(doubleArrow(72, BEAM_Y, 14, a));
  svg.append(
    polariserDisc(POL1_X, BEAM_Y, DISC_R, 0),
    doubleArrow(200, BEAM_Y, ARROW_HALF, 0),
    svgEl('line', { class: 'pl-dash', x1: ANALYSER_X, x2: ANALYSER_X, y1: BEAM_Y - DISC_R - 9, y2: BEAM_Y + DISC_R + 9 }),
  );
  const analyser = svgEl('g');
  const outArrow = svgEl('g');
  svg.append(analyser, outArrow);

  svg.append(
    svgEl('text', { class: 'pl-muted', x: 72, y: 50, 'text-anchor': 'middle' }, 'tak terpolarisasi'),
    svgEl('text', { class: 'pl-muted', x: 200, y: 50, 'text-anchor': 'middle' }, 'terpolarisasi'),
    svgEl('text', { class: 'pl-muted', x: 72, y: BEAM_Y + 34, 'text-anchor': 'middle' }, 'I₀'),
    svgEl('text', { class: 'pl-muted', x: 200, y: BEAM_Y + 34, 'text-anchor': 'middle' }, 'I₀/2'),
    svgEl('text', { class: 'pl-text', x: POL1_X, y: BEAM_Y + 50, 'text-anchor': 'middle' }, 'polarisator (0°)'),
  );
  const outLabel = svgEl('text', { class: 'pl-muted', x: 318, y: 50, 'text-anchor': 'middle' });
  const outIntensity = svgEl('text', { class: 'pl-muted', x: 318, y: BEAM_Y + 34, 'text-anchor': 'middle' }, '(I₀/2) cos²θ');
  const analyserLabel = svgEl('text', { class: 'pl-text', x: ANALYSER_X, y: BEAM_Y + 50, 'text-anchor': 'middle' });
  svg.append(outLabel, outIntensity, analyserLabel);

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

  function update(values: MalusValues): Readout {
    const { angle } = values;
    const r = computeMalus(values);

    analyser.replaceChildren(polariserDisc(ANALYSER_X, BEAM_Y, DISC_R, angle));
    outArrow.replaceChildren(doubleArrow(318, BEAM_Y, ARROW_HALF * r.amplitude, angle));
    segMid.setAttribute('opacity', (0.15 + 0.75 * r.afterPolariser).toFixed(3));
    segOut.setAttribute('opacity', (0.15 + 0.75 * r.afterAnalyser).toFixed(3));
    outLabel.textContent = r.afterAnalyser < 5e-4 ? 'tidak ada cahaya' : 'terpolarisasi';
    analyserLabel.textContent = `penganalisis (${formatNumber(angle, 0)}°)`;

    [1, r.afterPolariser, r.afterAnalyser].forEach((fraction, i) => {
      rows[i].bar.setAttribute('width', (BAR.width * fraction).toFixed(1));
      rows[i].value.textContent = `${pctText(fraction)} %`;
    });
    const angleText = formatNumber(angle, 0);
    const cos2Text = formatFixed(r.cos2, 3);
    info.textContent = `I = (I₀/2) cos²θ = 50,0 % × ${cos2Text} = ${pctText(r.afterAnalyser)} % dari I₀`;

    readout = {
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
    return readout;
  }

  return {
    update,
    tick: () => readout,
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
