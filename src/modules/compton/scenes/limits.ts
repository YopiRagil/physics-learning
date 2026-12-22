// Lanjut level: limits of Compton scattering. Plot of the scattered photon energy E' and the electron kinetic energy K against theta
// for the chosen E, with the selected angle, the largest K (Compton edge) and the backscatter energy E'(180 deg). Below: relativistic
// electron speed and the limits as numbers. Numbers come from core/physics/compton.ts. Static scene.
import {
  ELECTRON_REST_ENERGY,
  backscatterEnergy,
  comptonEdge,
  electronBeta,
  electronKineticEnergy,
  scatteredEnergy,
  transferredFraction,
} from '../../../core/physics/compton';
import { SPEED_OF_LIGHT } from '../../../core/physics/constants';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, MODEL_NOTE, fixed, fromKev, kev, line, mountSvg, px, rich, toKev } from './view';

export interface LimitsValues {
  /** Incident photon energy, keV. */
  energy: number;
  /** Scattering angle, degrees. */
  angle: number;
}

const CHART = { x0: 46, x1: 326, y0: 40, y1: 188 };

/** Tick step (1, 2 or 5 times a power of ten) that gives at most five intervals up to `max`. */
function tickStep(max: number): number {
  const power = 10 ** Math.floor(Math.log10(max / 5));
  return [1, 2, 5, 10].map((k) => k * power).find((step) => max / step <= 5 + 1e-9) ?? 10 * power;
}

export function createScene(host: HTMLElement): Scene<LimitsValues> {
  const { root, svg } = mountSvg(
    host,
    'Grafik energi foton hambur dan energi kinetik elektron terhadap sudut hamburan 0 sampai 180 derajat, dengan titik pada sudut terpilih, garis energi kinetik maksimum, dan energi hamburan balik',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: LimitsValues) {
      const E = values.energy;
      const theta = values.angle;
      const none = theta === 0;
      const energy = fromKev(E);
      const kinetic = electronKineticEnergy(energy, theta);
      const Eout = toKev(scatteredEnergy(energy, theta));
      const K = toKev(kinetic);
      const edge = toKev(comptonEdge(energy));
      const back = toKev(backscatterEnergy(energy));
      const beta = electronBeta(kinetic);
      const eText = fixed(E, 0);
      const outText = none ? eText : kev(Eout, E);
      const kText = none ? '0' : kev(K, E);
      const betaText = none ? '0' : fixed(beta, 4);
      const gammaText = none ? '1' : fixed(1 + kinetic / ELECTRON_REST_ENERGY, 4);
      const fraction = none ? '0' : fixed(transferredFraction(energy, theta), 4);
      const edgeText = kev(edge, E);
      const backText = kev(back, E);
      const edgeFraction = fixed(transferredFraction(energy, 180), 4);
      const halfRest = fixed(toKev(ELECTRON_REST_ENERGY) / 2, 1);

      layer.replaceChildren();

      // ---- axes
      const { x0, x1, y0, y1 } = CHART;
      const step = tickStep(E);
      const top = Math.ceil(E / step - 1e-9) * step;
      const xOf = (deg: number) => x0 + (deg / 180) * (x1 - x0);
      const yOf = (value: number) => y1 - (value / top) * (y1 - y0);
      rich(layer, 'cp-muted', 8, 14, 'Energi (keV)');
      line(layer, 'cp-axis', 176, 10, 192, 10);
      layer.lastElementChild?.setAttribute('style', `stroke:${COLORS.photonOut};stroke-width:3`);
      rich(layer, 'cp-text', 196, 14, "E' foton hambur", 'start', COLORS.photonOut);
      line(layer, 'cp-axis', 300, 10, 316, 10);
      layer.lastElementChild?.setAttribute('style', `stroke:${COLORS.electron};stroke-width:3`);
      rich(layer, 'cp-text', 320, 14, 'K elektron', 'start', COLORS.electron);
      line(layer, 'cp-axis', x0, y0, x0, y1);
      line(layer, 'cp-axis', x0, y1, x1, y1);
      for (let i = 0; i * step <= top * (1 + 1e-9); i++) {
        const y = yOf(i * step);
        line(layer, 'cp-axis', x0 - 4, y, x0, y);
        rich(layer, 'cp-muted', x0 - 7, y + 3.5, fixed(i * step, 0), 'end');
      }
      for (const deg of [0, 45, 90, 135, 180]) {
        line(layer, 'cp-axis', xOf(deg), y1, xOf(deg), y1 + 4);
        rich(layer, 'cp-muted', xOf(deg), y1 + 15, `${deg}°`, 'middle');
      }
      rich(layer, 'cp-muted', 345, y1 + 15, 'sudut θ');

      // ---- limits and curves
      const edgeY = yOf(edge);
      const backY = yOf(back);
      layer.append(svgEl('line', { class: 'cp-guide', x1: x0, y1: px(edgeY), x2: x1 + 4, y2: px(edgeY), style: `stroke:${COLORS.electron}` }));
      const curve = (f: (deg: number) => number) => {
        const points: string[] = [];
        for (let deg = 0; deg <= 180; deg += 2) points.push(`${px(xOf(deg))},${px(yOf(toKev(f(deg))))}`);
        return points.join(' ');
      };
      layer.append(
        svgEl('polyline', { class: 'cp-wave', stroke: COLORS.photonOut, points: curve((deg) => scatteredEnergy(energy, deg)) }),
        svgEl('polyline', { class: 'cp-wave', stroke: COLORS.electron, points: curve((deg) => electronKineticEnergy(energy, deg)) }),
        svgEl('circle', { cx: x1, cy: px(backY), r: 3, fill: COLORS.photonOut }),
        svgEl('circle', { cx: x1, cy: px(edgeY), r: 3, fill: COLORS.electron }),
      );
      // the two labels on the right are kept at least 14 px apart
      const middle = (edgeY + backY) / 2;
      const half = Math.max(7, Math.abs(edgeY - backY) / 2);
      const edgeAbove = edgeY <= backY;
      rich(layer, 'cp-text', x1 + 9, middle + (edgeAbove ? -half : half) + 4, 'K_{maks}', 'start', COLORS.electron);
      rich(layer, 'cp-text', x1 + 9, middle + (edgeAbove ? half : -half) + 4, "E'(180°)", 'start', COLORS.photonOut);

      // ---- chosen angle
      line(layer, 'cp-guide', xOf(theta), y0 - 6, xOf(theta), y1);
      layer.append(
        svgEl('circle', { cx: px(xOf(theta)), cy: px(yOf(Eout)), r: 5, fill: COLORS.photonOut, stroke: '#ffffff', 'stroke-width': 1.5 }),
        svgEl('circle', { cx: px(xOf(theta)), cy: px(yOf(K)), r: 5, fill: COLORS.electron, stroke: '#ffffff', 'stroke-width': 1.5 }),
      );
      rich(layer, 'cp-strong', xOf(theta), y0 - 10, `θ = ${theta}°`, 'middle', COLORS.angle);

      // ---- numbers
      rich(layer, 'cp-strong', 8, 222, `Pada θ = ${theta}°, E = ${eText} keV`);
      rich(layer, 'cp-text', 8, 238, `E' = ${outText} keV`, 'start', COLORS.photonOut);
      rich(layer, 'cp-text', 8, 253, `K = ${kText} keV`, 'start', COLORS.electron);
      rich(layer, 'cp-text', 8, 268, none ? 'tidak ada pental: v = 0' : `β = v/c = ${betaText}`);
      rich(layer, 'cp-strong', 214, 222, 'Batas pada θ = 180°');
      rich(layer, 'cp-text', 214, 238, `E'(180°) = ${backText} keV`, 'start', COLORS.photonOut);
      rich(layer, 'cp-text', 214, 253, `K_{maks} = ${edgeText} keV`, 'start', COLORS.electron);
      rich(layer, 'cp-text', 214, 268, `K_{maks}/E = ${edgeFraction}`);
      rich(layer, 'cp-muted', 8, 290, 'Elektron tidak pernah menerima seluruh energi foton: K_{maks} < E.');

      readout = {
        formulaHtml:
          `E'(180°) = E / (1 + 2E / m<sub>e</sub>c²) = <b>${backText} keV</b>` +
          `<br>K<sub>maks</sub> = E · 2ε / (1 + 2ε), ε = E / m<sub>e</sub>c² = ${fixed(energy / ELECTRON_REST_ENERGY, 4)}, K<sub>maks</sub> = <b>${edgeText} keV</b>` +
          `<br>γ = 1 + K / m<sub>e</sub>c² = ${gammaText}, β = √(1 − 1/γ²) = <b>${betaText}</b>`,
        items: [
          { label: 'Energi foton datang (E)', value: eText, unit: 'keV' },
          { label: `Energi foton hambur pada θ terpilih (E')`, value: outText, unit: 'keV' },
          { label: 'Energi kinetik elektron pada θ terpilih (K)', value: kText, unit: 'keV' },
          { label: 'Bagian energi untuk elektron (K/E)', value: fraction },
          { label: 'Faktor Lorentz elektron (γ)', value: gammaText },
          { label: 'Laju elektron dibagi laju cahaya (β = v/c)', value: betaText },
          { label: 'Laju elektron (v)', value: none ? '0' : fixed((beta * SPEED_OF_LIGHT) / 1e8, 4), unit: none ? 'm/s' : '× 10⁸ m/s' },
          { label: 'Energi kinetik maksimum, tepi Compton (K maks)', value: edgeText, unit: 'keV' },
          { label: "Energi foton hamburan balik (E' pada 180°)", value: backText, unit: 'keV' },
          { label: 'Bagian energi terbesar (K maks / E)', value: edgeFraction },
        ],
        note:
          (none ? 'Pada θ = 0° tidak ada hamburan, jadi elektron tetap diam. ' : '') +
          `Elektron tidak pernah menerima seluruh energi foton: paling banyak ${edgeText} keV dari ${eText} keV. Untuk E yang sangat besar, E'(180°) mendekati mₑc²/2 = ${halfRest} keV, tetapi selalu di bawahnya. ${MODEL_NOTE}`,
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
