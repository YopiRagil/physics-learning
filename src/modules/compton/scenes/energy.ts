// Menengah level: how the photon shares its energy and momentum with the electron. Left: the collision with the angles theta and phi.
// Right: the momentum triangle p = p' + p_e to scale (the arrow p has a fixed length). Below: the energy split bar and the numbers.
// Numbers come from core/physics/compton.ts. Played, the photon flies in with all the energy and momentum; the collision splits them.
import { ELECTRON_REST_ENERGY, electronKineticEnergy, recoilAngle, scatteredEnergy, transferredFraction } from '../../../core/physics/compton';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, HIT, MODEL_NOTE, RUN, type CollisionDrawing, arrow, cosText, drawCollision, electronMomentumKev, fixed, fromKev, kev, line, mountSvg, rect, rich, toKev } from './view';

export interface EnergyValues {
  /** Incident photon energy, keV. */
  energy: number;
  /** Scattering angle, degrees. */
  angle: number;
}

/** Momentum triangle: start point of p and p', and the drawn length of p, px. */
const TRI = { x: 300, y: 152, length: 78 };
const BAR = { x0: 8, x1: 392, y: 207, height: 12 };
const DEG = Math.PI / 180;

export function createScene(host: HTMLElement): Scene<EnergyValues> {
  const { root, svg } = mountSvg(
    host,
    'Diagram tumbukan foton dengan elektron beserta sudut hamburan dan sudut pental, segitiga momentum menurut skala, dan batang pembagian energi',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let collision: CollisionDrawing;
  const picture = createPicture3d(svg, { cx: 96, cy: 110, scale: 1, yaw: 0.16, pitch: 0.2 }, (view) => drawCollision(view, collision), 'cp-halo', { yaw: 0.35, pitch: [0.1, 0.35] });
  let readout: Readout;
  let values: EnergyValues;
  let time: number | null = null; // s since Mulai; null shows the finished picture

  const render = (): Readout => {
    const E = values.energy;
    const theta = values.angle;
    const none = theta === 0;
    const energy = fromKev(E);
    const kinetic = electronKineticEnergy(energy, theta);
    const Eout = toKev(scatteredEnergy(energy, theta));
    const K = toKev(kinetic);
    const pe = electronMomentumKev(kinetic);
    const phi = recoilAngle(energy, theta);
    const fraction = none ? '0' : fixed(transferredFraction(energy, theta), 4);
    const eText = fixed(E, 0);
    const outText = none ? eText : kev(Eout, E);
    const kText = none ? '0' : kev(K, E);
    const peText = none ? '0' : kev(pe, E);
    const phiText = none ? 'tidak ada pental' : `${fixed(phi, 2)}°`;
    const restText = fixed(toKev(ELECTRON_REST_ENERGY), 3);

    const moment = time === null ? 1 : Math.min(1, time / RUN);
    const collided = moment >= HIT || none;
    layer.replaceChildren();
    // what is only known after the collision
    const after = svgEl('g', { opacity: collided ? 1 : 0.12 });
    layer.append(after);

    // ---- collision (wavelength is inversely proportional to the energy, so the wave periods are in the ratio E / E')
    rich(layer, 'cp-strong', 8, 16, 'Tumbukan');
    collision = {
      photonLength: 58,
      electronLength: 44,
      periodIn: 7,
      periodOut: (7 * E) / Eout,
      colorIn: COLORS.photonIn,
      colorOut: COLORS.photonOut,
      theta,
      phi,
      labelIn: 'E',
      labelOut: "E'",
      labelElectron: 'e⁻',
      noRecoil: 'tidak ada pental',
      showPhi: true,
      moment,
    };
    picture.redraw();

    // ---- momentum triangle
    rich(layer, 'cp-strong', 214, 16, 'Segitiga momentum');
    rich(layer, 'cp-muted', 214, 30, "p = p' + p_{e} (jumlah vektor)");
    const scale = TRI.length / E;
    const endX = TRI.x + TRI.length;
    const outX = TRI.x + Eout * scale * Math.cos(theta * DEG);
    const outY = TRI.y - Eout * scale * Math.sin(theta * DEG);
    const midX = (TRI.x + endX) / 2;
    if (none) {
      arrow(layer, TRI.x, TRI.y, endX, TRI.y, COLORS.photonIn);
      arrow(after, TRI.x, TRI.y - 18, endX, TRI.y - 18, COLORS.photonOut);
      rich(after, 'cp-strong', midX, TRI.y - 27, "p' = p", 'middle', COLORS.photonOut);
      rich(after, 'cp-text', 390, TRI.y - 48, 'tidak ada pental: p_{e} = 0', 'end', COLORS.electron);
    } else {
      // at 180 degrees the three arrows lie on one line: p_e is drawn above it, between dashed guides
      const lift = theta === 180 ? 20 : 0;
      if (lift) {
        line(after, 'cp-guide', outX, TRI.y, outX, TRI.y - lift);
        line(after, 'cp-guide', endX, TRI.y, endX, TRI.y - lift);
      }
      arrow(layer, TRI.x, TRI.y, endX, TRI.y, COLORS.photonIn);
      arrow(after, TRI.x, TRI.y, outX, outY, COLORS.photonOut);
      // drawn with its own length and direction: it ends exactly at the tip of p because momentum is conserved
      const peX = outX + pe * scale * Math.cos(phi * DEG);
      const peY = outY + pe * scale * Math.sin(phi * DEG);
      arrow(after, outX, outY - lift, peX, peY - lift, COLORS.electron);
      const outMidX = (TRI.x + outX) / 2;
      const outMidY = (TRI.y + outY) / 2;
      if (lift) rich(after, 'cp-strong', outMidX, TRI.y + 16, "p'", 'middle', COLORS.photonOut);
      else {
        // on the side away from p_e: above the arrow p' for acute angles, below it for obtuse ones
        const c = Math.cos(theta * DEG);
        rich(after, 'cp-strong', outMidX - 11 * Math.sin(theta * DEG), outMidY - 11 * c + (c < -0.5 ? 6 : 3), "p'", 'middle', COLORS.photonOut);
      }
      rich(after, 'cp-strong', (outX + peX) / 2 + 13 * Math.sin(phi * DEG), (outY + peY) / 2 - lift - 10 * Math.cos(phi * DEG) + 2, 'p_{e}', 'middle', COLORS.electron);
    }
    rich(layer, 'cp-strong', midX, TRI.y + 16, 'p', 'middle', COLORS.photonIn);
    rich(layer, 'cp-muted', 214, 184, `Skala: panjang panah p = ${eText} keV/c`);

    // ---- energy split
    rich(layer, 'cp-muted', 8, 201, `E = E' + K = ${eText} keV`);
    const split = collided ? BAR.x0 + (Eout / E) * (BAR.x1 - BAR.x0) : BAR.x1;
    rect(layer, BAR.x0, BAR.y, split - BAR.x0, BAR.height, collided ? COLORS.photonOut : COLORS.photonIn);
    rect(layer, split, BAR.y, BAR.x1 - split, BAR.height, COLORS.electron);
    rich(after, 'cp-text', 8, 233, `foton hambur E' = ${outText} keV`, 'start', COLORS.photonOut);
    rich(after, 'cp-text', 392, 233, `elektron K = ${kText} keV`, 'end', COLORS.electron);

    // ---- numbers
    rich(layer, 'cp-text', 8, 254, `p = ${eText} keV/c`, 'start', COLORS.photonIn);
    rich(after, 'cp-text', 124, 254, `p' = ${outText} keV/c`, 'start', COLORS.photonOut);
    rich(after, 'cp-text', 392, 254, `p_{e} = ${peText} keV/c`, 'end', COLORS.electron);
    rich(layer, 'cp-text', 8, 272, `θ = ${theta}°`, 'start', COLORS.angle);
    rich(after, 'cp-text', 124, 272, none ? 'φ: tidak ada pental' : `φ = ${phiText}`, 'start', COLORS.angle);
    rich(after, 'cp-text', 392, 272, `K/E = ${fraction}`, 'end');
    rich(layer, 'cp-muted', 8, 292, theta === 180 ? 'Ketiga panah segaris; p_{e} digeser ke atas supaya terlihat.' : "E: foton datang, E': foton hambur, e⁻: elektron.");

    readout = {
      formulaHtml:
        `E' = E / (1 + (E / m<sub>e</sub>c²)(1 − cos θ)) = ${eText} keV / (1 + (${eText} / ${restText})(1 − ${cosText(theta)})) = <b>${outText} keV</b>` +
        `<br>K = E − E' = <b>${kText} keV</b>` +
        `<br>cot φ = (1 + E / m<sub>e</sub>c²) tan(θ/2), ${none ? '<b>tidak ada pental</b>' : `φ = <b>${phiText}</b>`}`,
      items: [
        { label: 'Energi foton datang (E)', value: eText, unit: 'keV' },
        { label: "Energi foton hambur (E')", value: outText, unit: 'keV' },
        { label: 'Energi kinetik elektron (K)', value: kText, unit: 'keV' },
        { label: 'Bagian energi untuk elektron (K/E)', value: fraction },
        { label: 'Sudut hamburan foton (θ)', value: String(theta), unit: '°' },
        none
          ? { label: 'Sudut pental elektron (φ)', value: 'tidak ada pental' }
          : { label: 'Sudut pental elektron (φ)', value: fixed(phi, 2), unit: '°' },
        { label: 'Momentum foton datang (p)', value: eText, unit: 'keV/c' },
        { label: "Momentum foton hambur (p')", value: outText, unit: 'keV/c' },
        { label: 'Momentum elektron (pₑ)', value: peText, unit: 'keV/c' },
      ],
      note:
        (none
          ? 'Pada θ = 0° foton berjalan lurus. Elektron tidak menerima energi maupun momentum, jadi sudut pentalnya tidak terdefinisi. '
          : theta === 180
            ? 'Foton berbalik arah dan elektron terpental lurus ke depan. Pada sudut ini elektron menerima energi paling besar. '
            : 'Segitiga momentum tertutup: ujung panah pₑ tepat berada di ujung panah p. Artinya momentum sebelum dan sesudah tumbukan sama. ') +
        `Panjang panah elektron pada diagram tumbukan tidak menurut skala; panjang panah pada segitiga menurut skala. ${MODEL_NOTE}`,
      done: time !== null && moment === 1,
    };
    return readout;
  };

  return {
    update(next: EnergyValues) {
      values = next;
      time = null;
      return render();
    },
    tick(dt) {
      time = (time ?? 0) + dt;
      return render();
    },
    reset() {
      time = null;
      picture.resetView();
      if (values) render();
    },
    destroy() {
      root.remove();
    },
  };
}
