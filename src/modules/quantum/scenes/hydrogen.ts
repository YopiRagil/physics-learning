// Menengah level: the Bohr model of hydrogen. Energy levels E_n = -13.5984 eV / n^2; a jump between two levels emits
// (down) or absorbs (up) one photon of energy |E_f - E_i| and wavelength h c / E. Played, the electron
// jumps again and again and each jump sends out or takes in one photon. The levels are solid shelves at the height of their energy
// and the electron is a ball standing on one of them.
import { HYDROGEN_IONIZATION_EV } from '../../../core/physics/constants';
import { hydrogenLevel, hydrogenTransition } from '../../../core/physics/quantum';
import { lightRgb } from '../../../core/color';
import { formatFixed, formatNumber } from '../../../core/format';
import { jumpMoment, photonShift } from '../../../core/photon-jump';
import { arc, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { hex, mountSvg, photonColor } from './view';

const LEVELS = [1, 2, 3, 4, 5, 6, 7];
const ALWAYS_LABELED = [1, 2, 3];
const BALMER_NM = [3, 4, 5, 6, 7].map((n) => hydrogenTransition(n, 2).wavelength * 1e9);
// World coordinates: the height is the energy, 0 for the ground state and `top` for E = 0.
const DIAGRAM = { x0: -42, x1: 42, top: 180, depth: 44 };
const STRIP = { x0: 20, x1: 380, y: 262, height: 14, nmMin: 380, nmMax: 780 };
const PHOTON_X = { near: 96, far: 150 };
const PHOTON_WAY = 90; // px from the atom to the place where the photon is drawn when the scene is not played
const LABEL_GAP = 11; // px, minimum distance between level labels
const MIN_ARROW = 12; // px, shortest jump arrow drawn (very close levels would otherwise give an invisible arrow)

const yOfEnergy = (ev: number): number => (1 + ev / HYDROGEN_IONIZATION_EV) * DIAGRAM.top;
const xOfNm = (nm: number): number => STRIP.x0 + ((nm - STRIP.nmMin) / (STRIP.nmMax - STRIP.nmMin)) * (STRIP.x1 - STRIP.x0);

export interface HydrogenValues {
  nInitial: number;
  nFinal: number;
}

export type HydrogenResult = ReturnType<typeof hydrogenTransition> & { initialEv: number; finalEv: number };

/** Pure physics for this scene: initial and final level (whole numbers). */
export function computeHydrogen({ nInitial, nFinal }: HydrogenValues): HydrogenResult {
  return {
    initialEv: hydrogenLevel(nInitial),
    finalEv: hydrogenLevel(nFinal),
    ...hydrogenTransition(nInitial, nFinal),
  };
}

function wavePoints(x0: number, x1: number, y: number, amplitude = 4, period = 14): Vec3[] {
  const points: Vec3[] = [];
  const step = x1 >= x0 ? 2 : -2;
  for (let x = x0; step > 0 ? x <= x1 : x >= x1; x += step) points.push([x, y - amplitude * Math.sin((Math.abs(x - x0) / period) * 2 * Math.PI), 0]);
  return points;
}

export function createScene(host: HTMLElement): Scene<HydrogenValues> {
  const { root, svg } = mountSvg(host, 'Diagram tingkat energi atom hidrogen dengan loncatan elektron, foton yang dipancarkan atau diserap, dan strip spektrum tampak');

  const infoTitle = svgEl('text', { class: 'qm-strong', x: 274, y: 56 });
  const infoLines = [0, 1, 2, 3, 4].map((i) => {
    const line = svgEl('text', { class: 'qm-text', x: 274, y: 76 + i * 18 });
    line.style.fontSize = '11px';
    return line;
  });
  const swatch = svgEl('rect', { x: 274, y: 164, width: 28, height: 14, rx: 3 });

  const strip = svgEl('g');
  const stripStep = 4;
  for (let nm = STRIP.nmMin; nm < STRIP.nmMax; nm += stripStep) {
    const [r, g, b] = lightRgb(nm + stripStep / 2);
    strip.append(svgEl('rect', { x: xOfNm(nm), y: STRIP.y, width: ((STRIP.x1 - STRIP.x0) * stripStep) / (STRIP.nmMax - STRIP.nmMin) + 0.5, height: STRIP.height, fill: `rgb(${r},${g},${b})` }));
  }
  const stripMarks = svgEl('g');
  for (const nm of BALMER_NM) {
    const mark = svgEl('line', { class: 'qm-tick', x1: xOfNm(nm), y1: STRIP.y + STRIP.height, x2: xOfNm(nm), y2: STRIP.y + STRIP.height + 5 });
    mark.style.stroke = 'var(--c-stage-text)';
    stripMarks.append(mark);
  }
  for (const nm of [400, 500, 600, 700]) {
    stripMarks.append(svgEl('text', { class: 'qm-muted', x: xOfNm(nm), y: STRIP.y + STRIP.height + 17, 'text-anchor': 'middle' }, `${nm}`));
  }
  const selectedHalo = svgEl('line', { stroke: '#0b1220', 'stroke-width': 4.5 }); // dark outline so the white marker also shows on yellow
  const selectedMark = svgEl('line', { stroke: '#ffffff', 'stroke-width': 2 });

  svg.append(
    svgEl('text', { class: 'qm-muted', x: 10, y: 18 }, 'Tingkat energi atom hidrogen (model Bohr)'),
    infoTitle, ...infoLines, swatch,
    svgEl('text', { class: 'qm-muted', x: STRIP.x0, y: STRIP.y - 6 }, 'Spektrum tampak (perkiraan warna); garis kecil di bawah = deret Balmer'),
    strip, stripMarks, selectedHalo, selectedMark,
  );

  let values: HydrogenValues;
  let calc: HydrogenResult;
  let time: number | null = null; // s since Mulai; null shows the jump as a still picture

  const picture = createPicture3d(svg, { cx: 104, cy: 224, scale: 1, yaw: 0.16, pitch: 0.12 }, (view) => {
    const emission = calc.kind === 'emisi';
    const none = calc.kind === 'tidak ada';
    const color = none ? null : photonColor(calc.wavelength * 1e9);
    const moment = time === null || none ? null : jumpMoment(time, emission);
    const selected = new Set([values.nInitial, values.nFinal]);
    // Labels: levels 1 to 3 and the picked levels. The levels crowd together near E = 0 (linear energy scale), so the
    // labels are pushed apart to at least LABEL_GAP, and the "n = infinity" label is hidden when a picked level is close to it.
    const labeled = LEVELS.filter((n) => selected.has(n) || ALWAYS_LABELED.includes(n));
    const crowdsTop = labeled.some((n) => DIAGRAM.top - yOfEnergy(hydrogenLevel(n)) < LABEL_GAP);
    const front = DIAGRAM.depth / 2;
    const sideLabels = (y: number, dy: number, left: string, right: string) => {
      view.label([DIAGRAM.x0, y, front], 'qm-muted', left, { dx: -6, dy: dy + 3.5, anchor: 'end' });
      view.label([DIAGRAM.x1, y, front], 'qm-muted', right, { dx: 8, dy: dy + 3.5, anchor: 'start' });
    };
    const top = DIAGRAM.top;
    view.line([[DIAGRAM.x0, top, front], [DIAGRAM.x1, top, front], [DIAGRAM.x1, top, -front], [DIAGRAM.x0, top, -front], [DIAGRAM.x0, top, front]], '#94a3b8', 1, { dash: '3 3', bias: top });
    if (!crowdsTop) sideLabels(top, 0, 'n = ∞', '0 eV');
    let previousY = crowdsTop ? Infinity : top;
    for (const n of [...LEVELS].reverse()) { // top to bottom = high n to low n
      const y = yOfEnergy(hydrogenLevel(n));
      const picked = selected.has(n);
      const thickness = n > 3 ? 1.5 : 4;
      // the upper face lies at the energy of the level; higher shelves are painted later
      view.box([0, y - thickness / 2, 0], [DIAGRAM.x1 - DIAGRAM.x0, thickness, DIAGRAM.depth], picked ? (color ? hex(color.rgb) : '#e2e8f0') : '#64748b', { bias: y });
      if (!labeled.includes(n)) continue;
      const shown = Math.min(y, previousY - LABEL_GAP);
      sideLabels(y, y - shown, `n = ${n}`, `${formatFixed(hydrogenLevel(n), 2)} eV`);
      previousY = shown;
    }
    const stand: Vec3 = [22, yOfEnergy(moment?.jumped ? calc.finalEv : calc.initialEv) + 5, front - 6];
    view.ball(stand, 5, '#facc15', { bias: 1000 });
    if (moment && moment.flash > 0) view.line(arc(stand, 5 + 12 * (1 - moment.flash)), '#facc15', 2, { opacity: moment.flash, bias: 1010 });

    // the spectral line gets stronger with every photon
    const line = moment ? Math.min(1, 0.2 + 0.2 * moment.jumps) : 1;
    for (const mark of [selectedHalo, selectedMark]) mark.setAttribute('opacity', line.toFixed(2));
    if (!color) return;
    const yi = yOfEnergy(calc.initialEv);
    const yf = yOfEnergy(calc.finalEv);
    const midY = (yi + yf) / 2;
    // Very close levels would give an arrow too short to see: draw at least MIN_ARROW, centred between the two shelves.
    const half = Math.max(Math.abs(yf - yi), MIN_ARROW) / 2;
    const direction = yf >= yi ? 1 : -1;
    view.arrow([2, midY - direction * half, front + 2], [2, midY + direction * half, front + 2], color.css, 3, { bias: 900 });
    const shift = !moment ? { dx: 0, opacity: 1 } : moment.photon === null ? { dx: 0, opacity: 0 } : photonShift(moment.photon, emission, PHOTON_WAY);
    if (shift.opacity === 0) return;
    const [from, to] = emission ? [PHOTON_X.near, PHOTON_X.far] : [PHOTON_X.far, PHOTON_X.near];
    const ahead = Math.sign(to - from);
    const look = { opacity: shift.opacity, bias: 1100 };
    view.line(wavePoints(from + shift.dx, to + shift.dx - 10 * ahead, midY), color.css, 2.5, look);
    view.arrow([to + shift.dx - 14 * ahead, midY, 0], [to + shift.dx, midY, 0], color.css, 2, look);
  }, 'qm-halo', { yaw: 0.35, pitch: [0.05, 0.3] });

  function draw(): void {
    const color = calc.kind === 'tidak ada' ? null : photonColor(calc.wavelength * 1e9);
    const nm = calc.wavelength * 1e9;
    infoTitle.textContent = `n = ${values.nInitial} → n = ${values.nFinal}`;
    const lines = calc.kind === 'tidak ada'
      ? ['Tidak ada loncatan', 'Pilih tingkat awal', 'dan akhir berbeda.', '', '']
      : [
        calc.kind === 'emisi' ? 'Foton dipancarkan' : 'Foton diserap',
        `E foton = ${formatFixed(calc.photonEv, 2)} eV`,
        `λ = ${formatNumber(nm, nm < 1000 ? 1 : 0)} nm`,
        calc.series ? `Deret ${calc.series}` : 'Deret di luar Pfund',
        color?.visible ? 'Cahaya tampak' : calc.region === 'ultraungu' ? 'Tidak tampak (UV)' : 'Tidak tampak (IR)',
      ];
    infoLines.forEach((line, i) => { line.textContent = lines[i]; });
    swatch.style.display = color ? '' : 'none';
    if (color) {
      swatch.setAttribute('fill', color.css);
      swatch.setAttribute('y', '164');
    }

    const showMark = color && color.visible;
    for (const mark of [selectedHalo, selectedMark]) {
      mark.style.display = showMark ? '' : 'none';
      if (!showMark) continue;
      mark.setAttribute('x1', String(xOfNm(nm)));
      mark.setAttribute('x2', String(xOfNm(nm)));
      mark.setAttribute('y1', String(STRIP.y - 3));
      mark.setAttribute('y2', String(STRIP.y + STRIP.height + 3));
    }
  }

  function readout(): Readout {
    const nm = calc.wavelength * 1e9;
    const noteByKind: Record<string, string> = {
      emisi: `Elektron turun dari tingkat ${values.nInitial} ke tingkat ${values.nFinal} dan melepas selisih energinya sebagai satu foton. Elektron tidak pernah berada di antara dua tingkat. Energi atom hanya boleh bernilai tertentu, karena itu spektrum atom berupa garis-garis tajam, bukan pita yang kontinu.`,
      serapan: `Atom menyerap satu foton yang energinya tepat sama dengan selisih tingkat ${values.nInitial} dan ${values.nFinal}; foton dengan energi lain tidak diserap. Elektron naik dari tingkat ${values.nInitial} ke tingkat ${values.nFinal}. Inilah asal garis gelap pada spektrum serapan.`,
      'tidak ada': 'Tingkat awal dan akhir sama, jadi tidak ada loncatan dan tidak ada foton. Pilih dua tingkat yang berbeda.',
    };
    const note = noteByKind[calc.kind];
    const outside = calc.kind !== 'tidak ada' && !photonColor(nm).visible ? ` Foton ini ${calc.region === 'ultraungu' ? 'ultraungu' : 'inframerah'} sehingga tidak tampak; garis pada strip hanya untuk cahaya tampak.` : '';
    const energy = (ev: number): string => formatFixed(ev, 2);
    return {
      formulaHtml:
        'E<sub>n</sub> = −13,60 eV / n²,   E<sub>foton</sub> = |E<sub>f</sub> − E<sub>i</sub>|,   λ = h c / E<sub>foton</sub><br>' +
        (calc.kind === 'tidak ada'
          ? 'E<sub>f</sub> = E<sub>i</sub> → tidak ada foton'
          : `|(${energy(calc.finalEv)}) − (${energy(calc.initialEv)})| eV = <b>${formatFixed(calc.photonEv, 2)}</b> eV → λ = <b>${formatNumber(nm, nm < 1000 ? 1 : 0)}</b> nm`),
      items: [
        { label: 'Tingkat awal (n)', value: formatNumber(values.nInitial, 0), unit: '' },
        { label: 'Tingkat akhir (n)', value: formatNumber(values.nFinal, 0), unit: '' },
        { label: 'Energi tingkat awal', value: energy(calc.initialEv), unit: 'eV' },
        { label: 'Energi tingkat akhir', value: energy(calc.finalEv), unit: 'eV' },
        { label: 'Jenis', value: calc.kind === 'emisi' ? 'pemancaran foton' : calc.kind === 'serapan' ? 'penyerapan foton' : 'tidak ada loncatan', unit: '' },
        { label: 'Energi foton', value: calc.kind === 'tidak ada' ? '0' : formatFixed(calc.photonEv, 2), unit: 'eV' },
        { label: 'Panjang gelombang (λ, vakum)', value: calc.kind === 'tidak ada' ? '–' : formatNumber(nm, nm < 1000 ? 1 : 0), unit: calc.kind === 'tidak ada' ? '' : 'nm' },
        { label: 'Frekuensi (f = c / λ)', value: calc.kind === 'tidak ada' ? '–' : formatFixed(calc.frequency / 1e14, 2), unit: calc.kind === 'tidak ada' ? '' : '× 10¹⁴ Hz' },
        { label: 'Deret', value: calc.series || (calc.kind === 'tidak ada' ? '–' : 'di luar Pfund'), unit: '' },
      ],
      note: `${note}${outside} Model Bohr cocok untuk hidrogen, tetapi bukan gambaran lengkap atom (lihat Batas model).`,
      done: calc.kind === 'tidak ada',
    };
  }

  return {
    update(next: HydrogenValues) {
      values = next;
      calc = computeHydrogen(values);
      time = null;
      draw();
      picture.redraw();
      return readout();
    },
    tick(dt) {
      time = (time ?? 0) + dt;
      picture.redraw();
      return readout();
    },
    reset() {
      time = null;
      picture.resetView();
      if (calc) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
