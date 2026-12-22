// Menengah level: the Bohr model of hydrogen. Energy levels E_n = -13.5984 eV / n^2; a jump between two levels emits
// (down) or absorbs (up) one photon of energy |E_f - E_i| and wavelength h c / E. Played, the electron
// jumps again and again and each jump sends out or takes in one photon.
import { HYDROGEN_IONIZATION_EV } from '../../../core/physics/constants';
import { hydrogenLevel, hydrogenTransition } from '../../../core/physics/quantum';
import { lightRgb } from '../../../core/color';
import { formatFixed, formatNumber } from '../../../core/format';
import { jumpMoment, photonShift } from '../../../core/photon-jump';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { mountSvg, photonColor } from './view';

const LEVELS = [1, 2, 3, 4, 5, 6, 7];
const ALWAYS_LABELED = [1, 2, 3];
const BALMER_NM = [3, 4, 5, 6, 7].map((n) => hydrogenTransition(n, 2).wavelength * 1e9);
const DIAGRAM = { x0: 56, x1: 140, yTop: 40, yBottom: 226 }; // yTop is E = 0, yBottom is the ground state
const STRIP = { x0: 20, x1: 380, y: 262, height: 14, nmMin: 380, nmMax: 780 };
const PHOTON_X = { near: 198, far: 252 };
const PHOTON_WAY = 90; // px from the atom to the place where the photon is drawn when the scene is not played
const LABEL_GAP = 11; // px, minimum distance between level labels
const MIN_ARROW = 12; // px, shortest jump arrow drawn (very close levels would otherwise give an invisible arrow)

const yOfEnergy = (ev: number): number => DIAGRAM.yTop + (-ev / HYDROGEN_IONIZATION_EV) * (DIAGRAM.yBottom - DIAGRAM.yTop);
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

function wavePoints(x0: number, x1: number, y: number, amplitude = 4, period = 14): string {
  const points: string[] = [];
  const step = x1 >= x0 ? 2 : -2;
  for (let x = x0; step > 0 ? x <= x1 : x >= x1; x += step) points.push(`${x.toFixed(1)},${(y + amplitude * Math.sin((Math.abs(x - x0) / period) * 2 * Math.PI)).toFixed(1)}`);
  return points.join(' ');
}

export function createScene(host: HTMLElement): Scene<HydrogenValues> {
  const { root, svg } = mountSvg(host, 'Diagram tingkat energi atom hidrogen dengan loncatan elektron, foton yang dipancarkan atau diserap, dan strip spektrum tampak');

  const levelLines = new Map<number, SVGLineElement>();
  const levelLabels = new Map<number, SVGTextElement>();
  const energyLabels = new Map<number, SVGTextElement>();
  for (const n of LEVELS) {
    const y = yOfEnergy(hydrogenLevel(n));
    levelLines.set(n, svgEl('line', { x1: DIAGRAM.x0, x2: DIAGRAM.x1, y1: y, y2: y, stroke: 'var(--c-stage-muted)', 'stroke-width': 1.5 }));
    levelLabels.set(n, svgEl('text', { class: 'qm-muted', x: DIAGRAM.x0 - 6, y: y + 3.5, 'text-anchor': 'end' }, `n = ${n}`));
    energyLabels.set(n, svgEl('text', { class: 'qm-muted', x: DIAGRAM.x1 + 6, y: y + 3.5 }, `${formatFixed(hydrogenLevel(n), 2)} eV`));
  }

  const infinityLabels = [
    svgEl('text', { class: 'qm-muted', x: DIAGRAM.x0 - 6, y: DIAGRAM.yTop + 3.5, 'text-anchor': 'end' }, 'n = ∞'),
    svgEl('text', { class: 'qm-muted', x: DIAGRAM.x1 + 6, y: DIAGRAM.yTop + 3.5 }, '0 eV'),
  ];
  const jumpArrow = svgEl('polygon');
  const photonWave = svgEl('polyline', { fill: 'none', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
  const photonHead = svgEl('polygon');
  const electron = svgEl('circle', { cx: DIAGRAM.x0 + 64, r: 5, fill: '#facc15', stroke: '#0f172a', 'stroke-width': 1.2 });
  const flash = svgEl('circle', { cx: DIAGRAM.x0 + 64, fill: 'none', stroke: '#facc15', 'stroke-width': 2 });
  const infoTitle = svgEl('text', { class: 'qm-strong', x: 262, y: 56 });
  const infoLines = [0, 1, 2, 3, 4].map((i) => {
    const line = svgEl('text', { class: 'qm-text', x: 262, y: 76 + i * 18 });
    line.style.fontSize = '11px';
    return line;
  });
  const swatch = svgEl('rect', { x: 262, y: 164, width: 28, height: 14, rx: 3 });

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
    svgEl('line', { x1: DIAGRAM.x0, x2: DIAGRAM.x1, y1: DIAGRAM.yTop, y2: DIAGRAM.yTop, class: 'qm-dim' }),
    ...infinityLabels,
    ...LEVELS.flatMap((n) => [levelLines.get(n)!, levelLabels.get(n)!, energyLabels.get(n)!]),
    photonWave, photonHead, jumpArrow, flash, electron,
    infoTitle, ...infoLines, swatch,
    svgEl('text', { class: 'qm-muted', x: STRIP.x0, y: STRIP.y - 6 }, 'Spektrum tampak (perkiraan warna); garis kecil di bawah = deret Balmer'),
    strip, stripMarks, selectedHalo, selectedMark,
  );

  let values: HydrogenValues;
  let calc: HydrogenResult;
  let time: number | null = null; // s since Mulai; null shows the jump as a still picture

  function drawMoment(): void {
    const emission = calc.kind === 'emisi';
    const none = calc.kind === 'tidak ada';
    const moment = time === null || none ? null : jumpMoment(time, emission);
    const y = yOfEnergy(moment?.jumped ? calc.finalEv : calc.initialEv).toFixed(1);
    electron.setAttribute('cy', y);
    flash.setAttribute('cy', y);
    flash.setAttribute('r', (5 + 12 * (1 - (moment?.flash ?? 0))).toFixed(1));
    flash.setAttribute('opacity', (moment?.flash ?? 0).toFixed(2));
    const shift = !moment ? { dx: 0, opacity: 1 } : moment.photon === null ? { dx: 0, opacity: 0 } : photonShift(moment.photon, emission, PHOTON_WAY);
    for (const part of [photonWave, photonHead]) {
      part.setAttribute('transform', `translate(${shift.dx.toFixed(1)} 0)`);
      part.setAttribute('opacity', shift.opacity.toFixed(2));
    }
    // the spectral line gets stronger with every photon
    const line = moment ? Math.min(1, 0.2 + 0.2 * moment.jumps) : 1;
    for (const mark of [selectedHalo, selectedMark]) mark.setAttribute('opacity', line.toFixed(2));
  }

  function draw(): void {
    const selected = new Set([values.nInitial, values.nFinal]);
    const color = calc.kind === 'tidak ada' ? null : photonColor(calc.wavelength * 1e9);
    // Labels: levels 1 to 3 and the picked levels. The levels crowd together near E = 0 (linear energy scale), so the
    // labels are pushed apart to at least LABEL_GAP, and the "n = infinity" label is hidden when a picked level is close to it.
    const labeled = LEVELS.filter((n) => selected.has(n) || ALWAYS_LABELED.includes(n));
    const crowdsTop = labeled.some((n) => yOfEnergy(hydrogenLevel(n)) - DIAGRAM.yTop < LABEL_GAP);
    infinityLabels.forEach((label) => { label.style.display = crowdsTop ? 'none' : ''; });
    let previousY = crowdsTop ? -Infinity : DIAGRAM.yTop;
    const labelY = new Map<number, number>();
    for (const n of [...labeled].sort((a, b) => b - a)) { // top to bottom = high n to low n
      const y = Math.max(yOfEnergy(hydrogenLevel(n)), previousY + LABEL_GAP);
      labelY.set(n, y);
      previousY = y;
    }
    for (const n of LEVELS) {
      const picked = selected.has(n);
      levelLines.get(n)!.setAttribute('stroke', picked ? (color ? color.css : 'var(--c-stage-text)') : 'var(--c-stage-muted)');
      levelLines.get(n)!.setAttribute('stroke-width', String(picked ? 3 : 1.5));
      const shown = labelY.has(n);
      levelLabels.get(n)!.style.display = shown ? '' : 'none';
      energyLabels.get(n)!.style.display = shown ? '' : 'none';
      if (shown) {
        levelLabels.get(n)!.setAttribute('y', (labelY.get(n)! + 3.5).toFixed(1));
        energyLabels.get(n)!.setAttribute('y', (labelY.get(n)! + 3.5).toFixed(1));
      }
    }

    const yi = yOfEnergy(calc.initialEv);
    const yf = yOfEnergy(calc.finalEv);
    const midY = (yi + yf) / 2;
    if (!color) {
      jumpArrow.setAttribute('points', '');
      photonWave.setAttribute('points', '');
      photonHead.setAttribute('points', '');
    } else {
      // Very close levels would give an arrow too short to see: draw at least MIN_ARROW, centred between the two lines.
      const half = Math.max(Math.abs(yf - yi), MIN_ARROW) / 2;
      const direction = yf >= yi ? 1 : -1;
      jumpArrow.setAttribute('points', arrowPoints(DIAGRAM.x0 + 44, midY - direction * half, DIAGRAM.x0 + 44, midY + direction * half, 3));
      jumpArrow.setAttribute('fill', color.css);
      photonWave.setAttribute('stroke', color.css);
      photonHead.setAttribute('fill', color.css);
      if (calc.kind === 'emisi') {
        photonWave.setAttribute('points', wavePoints(PHOTON_X.near, PHOTON_X.far - 10, midY));
        photonHead.setAttribute('points', arrowPoints(PHOTON_X.far - 14, midY, PHOTON_X.far, midY, 2));
      } else {
        photonWave.setAttribute('points', wavePoints(PHOTON_X.far, PHOTON_X.near + 10, midY));
        photonHead.setAttribute('points', arrowPoints(PHOTON_X.near + 14, midY, PHOTON_X.near, midY, 2));
      }
    }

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
      drawMoment();
      return readout();
    },
    tick(dt) {
      time = (time ?? 0) + dt;
      drawMoment();
      return readout();
    },
    reset() {
      time = null;
      if (calc) drawMoment();
    },
    destroy() {
      root.remove();
    },
  };
}
