// Lanjut level: limits of Compton scattering. Plot, as solid bands on a board, of the scattered photon energy E' and the electron kinetic energy K against theta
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
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, MODEL_NOTE, board, fixed, fromKev, kev, line, mountSvg, ribbon, rich, toKev } from './view';

export interface LimitsValues {
  /** Incident photon energy, keV. */
  energy: number;
  /** Scattering angle, degrees. */
  angle: number;
}

/** The board with the plot: size in px and the depths of its front, of the space between the two bands and of the front band. */
const CHART = { width: 280, height: 142, back: -12, middle: 0, front: 12 };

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
  let values: LimitsValues;
  let readout: Readout;

  const picture = createPicture3d(svg, { cx: 186, cy: 183, scale: 1, yaw: 0.14, pitch: 0.15 }, (view) => {
    const E = values.energy;
    const energy = fromKev(E);
    const { width, height, back, middle, front } = CHART;
    const step = tickStep(E);
    const top = Math.ceil(E / step - 1e-9) * step;
    const [x0, x1] = [-width / 2, width / 2];
    const xOf = (deg: number) => x0 + (deg / 180) * width;
    const yOf = (value: number) => (value / top) * height;
    board(view, x0, x1, 0, height, back);
    view.box([0, -2, (back + front) / 2], [width, 4, front - back], '#475569', { bias: -5000 });
    for (let i = 0; i * step <= top * (1 + 1e-9); i++) {
      const y = yOf(i * step);
      view.line([[x0, y, back], [x1, y, back]], '#475569', 0.8, { bias: -4000 });
      view.label([x0, y, back], 'cp-muted', fixed(i * step, 0), { dx: -7, dy: 3.5, anchor: 'end' });
    }
    for (const deg of [0, 45, 90, 135, 180]) view.label([xOf(deg), 0, front], 'cp-muted', `${deg}°`, { dy: 16 });
    view.label([x1, 0, front], 'cp-muted', 'sudut θ', { dx: 20, dy: 16, anchor: 'start' });

    // ---- limits and curves
    const edgeY = yOf(toKev(comptonEdge(energy)));
    const backY = yOf(toKev(backscatterEnergy(energy)));
    const curve = (f: (deg: number) => number) => {
      const points: [number, number][] = [];
      for (let deg = 0; deg <= 180; deg += 5) points.push([xOf(deg), yOf(toKev(f(deg)))]);
      return points;
    };
    ribbon(view, curve((deg) => scatteredEnergy(energy, deg)), back, middle, COLORS.photonOut);
    ribbon(view, curve((deg) => electronKineticEnergy(energy, deg)), middle, front, COLORS.electron, 1000);
    view.line([[x0, edgeY, front], [x1 + 4, edgeY, front]], COLORS.electron, 1, { dash: '3 3', bias: 1500 });
    view.ball([x1, backY, middle], 3, COLORS.photonOut, { bias: 1600 });
    view.ball([x1, edgeY, front], 3, COLORS.electron, { bias: 1600 });
    // the two labels on the right are kept at least 14 px apart
    const between = (edgeY + backY) / 2;
    const half = Math.max(7, Math.abs(edgeY - backY) / 2);
    const edgeAbove = edgeY >= backY;
    view.label([x1, between + (edgeAbove ? half : -half), front], 'cp-text', 'K_{maks}', { dx: 9, dy: 4, anchor: 'start', fill: COLORS.electron });
    view.label([x1, between + (edgeAbove ? -half : half), front], 'cp-text', "E'(180°)", { dx: 9, dy: 4, anchor: 'start', fill: COLORS.photonOut });

    // ---- chosen angle
    const chosen = xOf(values.angle);
    const pane: Vec3[] = [[chosen, 0, back], [chosen, 0, front], [chosen, height, front], [chosen, height, back]];
    view.face(pane, COLORS.angle, { opacity: 0.25, bias: 1700 });
    view.line([pane[1], pane[2]], COLORS.angle, 1.2, { dash: '3 3', bias: 1710 });
    view.ball([chosen, yOf(toKev(scatteredEnergy(energy, values.angle))), middle], 5, COLORS.photonOut, { bias: 1800 });
    view.ball([chosen, yOf(toKev(electronKineticEnergy(energy, values.angle))), front], 5, COLORS.electron, { bias: 1810 });
    view.label([chosen, height, back], 'cp-strong', `θ = ${values.angle}°`, { dy: -7, fill: COLORS.angle });
  }, 'cp-halo', { yaw: 0.1, pitch: [0.1, 0.24] });

  return {
    update(next: LimitsValues) {
      values = next;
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

      picture.redraw();
      layer.replaceChildren();
      line(layer, 'cp-axis', 176, 10, 192, 10);
      layer.lastElementChild?.setAttribute('style', `stroke:${COLORS.photonOut};stroke-width:3`);
      rich(layer, 'cp-text', 196, 14, "E' foton hambur", 'start', COLORS.photonOut);
      line(layer, 'cp-axis', 300, 10, 316, 10);
      layer.lastElementChild?.setAttribute('style', `stroke:${COLORS.electron};stroke-width:3`);
      rich(layer, 'cp-text', 320, 14, 'K elektron', 'start', COLORS.electron);
      rich(layer, 'cp-muted', 8, 14, 'Energi (keV)');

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
    reset() {
      picture.resetView();
      if (values) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
