// Dasar level: the Bohr model of hydrogen. The learner picks the level n; the scene shows the orbit radius n^2 a0, the
// level energy -13.6 eV / n^2 on an energy diagram with the ionisation line (E = 0), and a schematic orbit picture (not to
// scale). Static scene: it redraws when the slider changes.
import { HYDROGEN_IONIZATION_EV } from '../../../core/physics/constants';
import { BOHR_RADIUS, levelEnergy, orbitRadius } from '../../../core/physics/atom';
import { formatFixed, formatNumber } from '../../../core/format';
import { arrowPoints, subLabel, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, LEVELS, createDiagram, energyText, mountSvg } from './view';

const CENTER = { x: 95, y: 135 };
const orbitPx = (n: number): number => 16 + 14 * (n - 1); // schematic, not to scale
const BOX = { x0: 250, x1: 315, yTop: 44, yBottom: 222 };

export interface LevelsValues {
  /** level number 1 to 6 */
  n: number;
}

/** Pure physics for this scene: radius in m, energies in eV. */
export function computeLevels({ n }: LevelsValues) {
  const energy = levelEnergy(n);
  return { radius: orbitRadius(n), energy, ionisation: -energy, ratio: orbitRadius(n) / BOHR_RADIUS };
}

const nm4 = (m: number): string => formatFixed(m * 1e9, 4);

export function createScene(host: HTMLElement): Scene<LevelsValues> {
  const { root, svg } = mountSvg(host, 'Model Bohr atom hidrogen: orbit elektron (tidak berskala) dan diagram tingkat energi dengan garis ionisasi');
  svg.append(
    svgEl('text', { class: 'at-muted', x: 10, y: 16 }, 'Orbit Bohr (tidak berskala)'),
    svgEl('text', { class: 'at-muted', x: 205, y: 16 }, 'Tingkat energi hidrogen'),
  );
  const orbits = LEVELS.map((n) => svgEl('circle', { class: 'at-orbit', cx: CENTER.x, cy: CENTER.y, r: orbitPx(n) }));
  const electron = svgEl('circle', { r: 4.5, fill: COLORS.electron });
  svg.append(
    ...orbits,
    svgEl('circle', { cx: CENTER.x, cy: CENTER.y, r: 5, fill: COLORS.nucleus }),
    svgEl('text', { class: 'at-strong', x: CENTER.x, y: CENTER.y + 4, 'text-anchor': 'middle' }, '+'),
    electron,
  );
  const diagram = createDiagram(svg, BOX);
  const ionArrow = svgEl('polygon', { fill: COLORS.electron, opacity: 0.85 });
  svg.append(ionArrow);
  const radiusText = subLabel('r = n² a', '0', { class: 'at-text', x: 10, y: 246 });
  const energyLine = svgEl('text', { class: 'at-text', x: 10, y: 262 });
  svg.append(
    radiusText, energyLine,
    svgEl('text', { class: 'at-muted', x: 10, y: 280 }, 'Jari-jari nyata sebanding dengan n²; gambar orbit tidak berskala.'),
    svgEl('text', { class: 'at-muted', x: 10, y: 294 }, 'Elektron tidak benar-benar mengorbit seperti planet.'),
  );
  const radiusTail = svgEl('tspan', { dy: -3 });
  radiusText.append(radiusTail);

  let readout: Readout;

  function update(values: LevelsValues): Readout {
    const { n } = values;
    const r = computeLevels(values);
    orbits.forEach((orbit, i) => {
      const picked = LEVELS[i] === n;
      // inline style, because the .at-orbit class rule would override presentation attributes
      orbit.style.stroke = picked ? COLORS.picked : '';
      orbit.style.strokeWidth = picked ? '2.5' : '';
      orbit.style.strokeDasharray = picked ? 'none' : '';
    });
    const angle = -Math.PI / 4;
    electron.setAttribute('cx', (CENTER.x + orbitPx(n) * Math.cos(angle)).toFixed(1));
    electron.setAttribute('cy', (CENTER.y + orbitPx(n) * Math.sin(angle)).toFixed(1));

    diagram.highlight(new Map([[n, COLORS.picked]]));
    const yLevel = diagram.y(r.energy);
    const arrowX = BOX.x0 + 18;
    ionArrow.setAttribute('points', yLevel - BOX.yTop > 6 ? arrowPoints(arrowX, yLevel - 1, arrowX, BOX.yTop + 1, 3) : '');

    radiusTail.textContent = `\u00a0= ${n}² × ${formatFixed(BOHR_RADIUS * 1e9, 5)} nm = ${nm4(r.radius)} nm`;
    energyLine.textContent = `E = ${energyText(r.energy)} eV; untuk lepas perlu ${formatFixed(r.ionisation, 2)} eV`;

    readout = {
      formulaHtml:
        `r<sub>n</sub> = n² a<sub>0</sub> = ${n}² × ${formatFixed(BOHR_RADIUS * 1e9, 5)} nm = <b>${nm4(r.radius)}</b> nm<br>` +
        `E<sub>n</sub> = −${formatFixed(HYDROGEN_IONIZATION_EV, 2)} eV / n² = −${formatFixed(HYDROGEN_IONIZATION_EV, 2)} / ${n * n} = <b>${energyText(r.energy)}</b> eV`,
      items: [
        { label: 'Tingkat (n)', value: formatNumber(n, 0) },
        { label: 'Jari-jari orbit (r = n² a₀)', value: nm4(r.radius), unit: 'nm' },
        { label: 'Perbandingan r / a₀ (= n²)', value: formatNumber(r.ratio, 0) },
        { label: 'Energi tingkat (Eₙ)', value: energyText(r.energy), unit: 'eV' },
        { label: 'Energi untuk melepas elektron dari tingkat ini', value: formatFixed(r.ionisation, 2), unit: 'eV' },
        { label: 'Jari-jari Bohr (a₀)', value: formatFixed(BOHR_RADIUS * 1e9, 5), unit: 'nm' },
      ],
      note:
        `Pada n = ${n} elektron berjarak ${nm4(r.radius)} nm dari inti dan energinya ${energyText(r.energy)} eV. Energi negatif berarti elektron terikat: acuan nol adalah elektron yang sudah lepas (garis putus-putus di atas), dan energi yang diperlukan untuk melepasnya adalah ${formatFixed(r.ionisation, 2)} eV (panah kuning, bila cukup panjang untuk digambar). Makin besar n, orbit makin jauh (sebanding n²) dan tingkat energi makin rapat menuju nol. Gambar orbit tidak berskala, dan model Bohr hanya gambaran sederhana untuk hidrogen.`,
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
