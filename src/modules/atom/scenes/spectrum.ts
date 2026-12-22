// Menengah level: a jump of the hydrogen electron from level `from` to level `to`. Down (from > to) emits a photon, up
// (from < to) absorbs one; the photon energy is |E_from - E_to| and its wavelength h c / E. The bottom strip shows the line
// spectrum of every jump between the lower of the two levels and the levels above it (up to n = 6) on a logarithmic
// wavelength axis. Played, the electron jumps again and again, each jump sends out or takes in one photon, and the picked line grows.
import { lightRgb } from '../../../core/color';
import { formatFixed, formatNumber } from '../../../core/format';
import { jumpEnergy, levelEnergy, photonWavelength, seriesName } from '../../../core/physics/atom';
import { jumpMoment, photonShift } from '../../../core/photon-jump';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, LEVELS, createDiagram, energyText, mountSvg, nmText, photonColor } from './view';

const BOX = { x0: 52, x1: 112, yTop: 34, yBottom: 176 };
const INFO_X = 220;
const STRIP = { x0: 20, x1: 380, y: 216, height: 22, nmMin: 80, nmMax: 10000 };
const PHOTON_WAY = 100; // px from the atom to the place where the photon is drawn when the scene is not played
const MIN_ARROW = 12; // px, shortest jump arrow drawn

const xOfNm = (nm: number): number =>
  STRIP.x0 + (Math.log10(nm / STRIP.nmMin) / Math.log10(STRIP.nmMax / STRIP.nmMin)) * (STRIP.x1 - STRIP.x0);

export interface SpectrumValues {
  /** initial level 1 to 6 */
  from: number;
  /** final level 1 to 6 */
  to: number;
}

/** Pure physics for this scene: energies in eV, wavelengths in nm. */
export function computeSpectrum({ from, to }: SpectrumValues) {
  const lower = Math.min(from, to);
  const kind: 'emisi' | 'serapan' | 'tidak ada' = from > to ? 'emisi' : from < to ? 'serapan' : 'tidak ada';
  const photonEv = Math.abs(jumpEnergy(from, to));
  // all jumps between the lower level and the levels above it, up to n = 6
  const lines = LEVELS.filter((n) => n > lower).map((upper) => ({ upper, nm: photonWavelength(jumpEnergy(upper, lower)) }));
  return {
    kind,
    lower,
    fromEv: levelEnergy(from),
    toEv: levelEnergy(to),
    photonEv,
    nm: kind === 'tidak ada' ? 0 : photonWavelength(photonEv),
    series: seriesName(lower),
    lines,
  };
}

function wavePoints(x0: number, x1: number, y: number): string {
  const points: string[] = [];
  const step = x1 >= x0 ? 2 : -2;
  for (let x = x0; step > 0 ? x <= x1 : x >= x1; x += step) points.push(`${x.toFixed(1)},${(y + 4 * Math.sin((Math.abs(x - x0) / 14) * 2 * Math.PI)).toFixed(1)}`);
  return points.join(' ');
}

export function createScene(host: HTMLElement): Scene<SpectrumValues> {
  const { root, svg } = mountSvg(host, 'Diagram tingkat energi hidrogen dengan loncatan elektron, foton yang dipancarkan atau diserap, dan spektrum garis');
  svg.append(svgEl('text', { class: 'at-muted', x: 10, y: 16 }, 'Tingkat energi hidrogen (model Bohr)'));
  const diagram = createDiagram(svg, BOX);
  const jumpArrow = svgEl('polygon');
  const photonWave = svgEl('polyline', { fill: 'none', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
  const photonHead = svgEl('polygon');
  const electron = svgEl('circle', { cx: BOX.x0 + 46, r: 5, fill: COLORS.electron, stroke: '#0f172a', 'stroke-width': 1.2 });
  const flash = svgEl('circle', { cx: BOX.x0 + 46, fill: 'none', stroke: COLORS.electron, 'stroke-width': 2 });
  svg.append(jumpArrow, photonWave, photonHead, flash, electron);

  const infoTitle = svgEl('text', { class: 'at-strong', x: INFO_X, y: 40 });
  const infoLines = [0, 1, 2, 3, 4].map((i) => svgEl('text', { class: 'at-text', x: INFO_X, y: 60 + i * 17 }));
  const swatch = svgEl('rect', { x: INFO_X, y: 146, width: 28, height: 12, rx: 3 });
  const swatchText = svgEl('text', { class: 'at-muted', x: INFO_X + 34, y: 156 });
  svg.append(infoTitle, ...infoLines, swatch, swatchText);

  // line spectrum on a log axis; the visible part (380 to 750 nm) is shaded with its approximate colors
  const stripTitle = svgEl('text', { class: 'at-muted', x: STRIP.x0, y: STRIP.y - 8 });
  const band = svgEl('g');
  for (let nm = 380; nm < 750; nm += 10) {
    const [r, g, b] = lightRgb(nm + 5);
    band.append(svgEl('rect', { x: xOfNm(nm).toFixed(1), y: STRIP.y, width: (xOfNm(nm + 10) - xOfNm(nm) + 0.4).toFixed(1), height: STRIP.height, fill: `rgb(${r},${g},${b})`, opacity: 0.35 }));
  }
  const axis = svgEl('g');
  axis.append(svgEl('rect', { x: STRIP.x0, y: STRIP.y, width: STRIP.x1 - STRIP.x0, height: STRIP.height, fill: 'none', stroke: 'var(--c-stage-muted)', 'stroke-width': 1 }));
  for (const nm of [100, 300, 1000, 3000, 10000]) {
    const x = xOfNm(nm);
    axis.append(
      svgEl('line', { class: 'at-axis', x1: x, x2: x, y1: STRIP.y + STRIP.height, y2: STRIP.y + STRIP.height + 4 }),
      svgEl('text', { class: 'at-muted', x, y: STRIP.y + STRIP.height + 15, 'text-anchor': nm === 10000 ? 'end' : 'middle' }, nm === 10000 ? '10.000 nm' : formatNumber(nm, 0)),
    );
  }
  const marks = svgEl('g');
  svg.append(stripTitle, band, axis, marks);
  svg.append(
    svgEl('text', { class: 'at-muted', x: 10, y: 280 }, 'Daerah berwarna di strip = cahaya tampak (perkiraan warna).'),
    svgEl('text', { class: 'at-muted', x: 10, y: 294 }, 'Sumbu panjang gelombang logaritmik; garis tebal = loncatan terpilih.'),
  );

  let readout: Readout;
  let calc: ReturnType<typeof computeSpectrum>;
  let pickedMarks: SVGLineElement[] = [];
  let time: number | null = null; // s since Mulai; null shows the jump as a still picture

  function drawMoment(): void {
    const emission = calc.kind === 'emisi';
    const moment = time === null || calc.kind === 'tidak ada' ? null : jumpMoment(time, emission);
    const y = diagram.y(moment?.jumped ? calc.toEv : calc.fromEv).toFixed(1);
    electron.setAttribute('cy', y);
    flash.setAttribute('cy', y);
    flash.setAttribute('r', (5 + 12 * (1 - (moment?.flash ?? 0))).toFixed(1));
    flash.setAttribute('opacity', (moment?.flash ?? 0).toFixed(2));
    const shift = !moment ? { dx: 0, opacity: 1 } : moment.photon === null ? { dx: 0, opacity: 0 } : photonShift(moment.photon, emission, PHOTON_WAY);
    for (const part of [photonWave, photonHead]) {
      part.setAttribute('transform', `translate(${shift.dx.toFixed(1)} 0)`);
      part.setAttribute('opacity', shift.opacity.toFixed(2));
    }
    const line = moment ? Math.min(1, 0.2 + 0.2 * moment.jumps) : 1;
    for (const mark of pickedMarks) mark.setAttribute('opacity', line.toFixed(2));
  }

  function update(values: SpectrumValues): Readout {
    const { from, to } = values;
    const r = computeSpectrum(values);
    calc = r;
    time = null;
    const color = r.kind === 'tidak ada' ? null : photonColor(r.nm);

    diagram.highlight(new Map(r.kind === 'tidak ada' ? [[from, COLORS.picked]] : [[from, color!.css], [to, color!.css]]));
    const yi = diagram.y(r.fromEv);
    const yf = diagram.y(r.toEv);
    const midY = (yi + yf) / 2;
    if (!color) {
      for (const el of [jumpArrow, photonWave, photonHead]) el.setAttribute('points', '');
    } else {
      const half = Math.max(Math.abs(yf - yi), MIN_ARROW) / 2;
      const direction = yf >= yi ? 1 : -1;
      const ax = BOX.x0 + 30;
      jumpArrow.setAttribute('points', arrowPoints(ax, midY - direction * half, ax, midY + direction * half, 3));
      jumpArrow.setAttribute('fill', color.css);
      photonWave.setAttribute('stroke', color.css);
      photonHead.setAttribute('fill', color.css);
      const near = BOX.x1 + 60; // clear of the energy labels
      const far = INFO_X - 8;
      if (r.kind === 'emisi') {
        photonWave.setAttribute('points', wavePoints(near, far - 10, midY));
        photonHead.setAttribute('points', arrowPoints(far - 14, midY, far, midY, 2));
      } else {
        photonWave.setAttribute('points', wavePoints(far, near + 10, midY));
        photonHead.setAttribute('points', arrowPoints(near + 14, midY, near, midY, 2));
      }
    }

    infoTitle.textContent = `n = ${from} → n = ${to}`;
    const seriesText = r.series ? `Deret ${r.series}` : `Deret lain (ke n = ${r.lower})`;
    const lines = r.kind === 'tidak ada'
      ? ['Tidak ada transisi:', 'tingkat awal = tingkat akhir.', 'Pilih dua tingkat berbeda.', '', '']
      : [
        r.kind === 'emisi' ? 'Pemancaran foton' : 'Penyerapan foton',
        `E foton = ${formatFixed(r.photonEv, 2)} eV`,
        `λ = ${nmText(r.nm)} nm`,
        seriesText,
        color!.name ? 'Cahaya tampak' : `Tidak tampak (${color!.region})`,
      ];
    infoLines.forEach((line, i) => { line.textContent = lines[i]; });
    swatch.style.display = color ? '' : 'none';
    swatchText.style.display = color ? '' : 'none';
    if (color) {
      swatch.setAttribute('fill', color.css);
      swatchText.textContent = color.name ? `warna perkiraan: ${color.name}` : 'warna hanya penanda';
    }

    stripTitle.textContent = r.lower < 6 ? `Garis loncatan ke n = ${r.lower} dari tingkat di atasnya (sampai n = 6)` : '';
    marks.replaceChildren();
    pickedMarks = [];
    for (const line of r.lines) {
      const picked = r.kind !== 'tidak ada' && line.upper === Math.max(from, to);
      const lineColor = photonColor(line.nm).css;
      const x = xOfNm(line.nm).toFixed(1);
      const bar = svgEl('line', { x1: x, x2: x, y1: picked ? STRIP.y - 3 : STRIP.y + 2, y2: picked ? STRIP.y + STRIP.height + 3 : STRIP.y + STRIP.height - 2, stroke: picked ? '#ffffff' : lineColor, 'stroke-width': picked ? 2 : 1.5 });
      if (picked) {
        const halo = svgEl('line', { x1: x, x2: x, y1: STRIP.y - 3, y2: STRIP.y + STRIP.height + 3, stroke: '#0b1220', 'stroke-width': 4.5 });
        pickedMarks = [halo, bar];
        marks.append(halo);
      }
      marks.append(bar);
    }

    const kindText = r.kind === 'emisi' ? 'pemancaran (emisi)' : r.kind === 'serapan' ? 'penyerapan (absorpsi)' : 'tidak ada transisi';
    const visibleNote = !color ? '' : color.name
      ? ` Foton ${nmText(r.nm)} nm termasuk cahaya tampak, warnanya kira-kira ${color.name}.`
      : ` Foton ${nmText(r.nm)} nm adalah ${color.region} sehingga tidak tampak oleh mata; warna di gambar hanya penanda.`;
    const noteByKind = {
      emisi: `Elektron turun dari n = ${from} ke n = ${to} dan melepas selisih energinya sebagai satu foton.${visibleNote} Garis-garis pada strip adalah semua loncatan yang berakhir di n = ${r.lower}; atom hanya memancarkan panjang gelombang tertentu ini, sehingga spektrumnya berupa garis.`,
      serapan: `Atom menyerap satu foton yang energinya tepat sama dengan selisih tingkat ${from} dan ${to}, lalu elektron naik ke n = ${to}.${visibleNote} Garis serapan berada di posisi yang sama dengan garis pancaran antara dua tingkat yang sama.`,
      'tidak ada': 'Tingkat awal dan akhir sama, jadi tidak ada transisi dan tidak ada foton. Pilih dua tingkat yang berbeda.',
    };
    readout = {
      formulaHtml:
        'E<sub>foton</sub> = |E<sub>akhir</sub> − E<sub>awal</sub>|,   λ = h c / E<sub>foton</sub>,   h c = 1239,84 eV·nm<br>' +
        (r.kind === 'tidak ada'
          ? 'E<sub>akhir</sub> = E<sub>awal</sub> → tidak ada transisi'
          : `|(${energyText(r.toEv)}) − (${energyText(r.fromEv)})| eV (dihitung tanpa pembulatan) = <b>${formatFixed(r.photonEv, 2)}</b> eV → λ = 1239,84 / ${formatFixed(r.photonEv, 4)} = <b>${nmText(r.nm)}</b> nm`),
      items: [
        { label: 'Tingkat awal (n)', value: formatNumber(from, 0) },
        { label: 'Tingkat akhir (n)', value: formatNumber(to, 0) },
        { label: 'Energi tingkat awal', value: energyText(r.fromEv), unit: 'eV' },
        { label: 'Energi tingkat akhir', value: energyText(r.toEv), unit: 'eV' },
        { label: 'Jenis', value: kindText },
        { label: 'Energi foton', value: r.kind === 'tidak ada' ? '–' : formatFixed(r.photonEv, 2), unit: r.kind === 'tidak ada' ? '' : 'eV' },
        { label: 'Panjang gelombang (λ, vakum)', value: r.kind === 'tidak ada' ? '–' : nmText(r.nm), unit: r.kind === 'tidak ada' ? '' : 'nm' },
        { label: 'Deret', value: r.kind === 'tidak ada' ? '–' : r.series || `ke n = ${r.lower} (tidak dibahas)` },
        { label: 'Daerah', value: !color ? '–' : color.name ? `tampak (${color.name})` : color.region },
      ],
      note: `${noteByKind[r.kind]} Model Bohr hanya gambaran sederhana yang cocok untuk hidrogen.`,
      done: r.kind === 'tidak ada',
    };
    drawMoment();
    return readout;
  }

  return {
    update,
    tick(dt) {
      time = (time ?? 0) + dt;
      drawMoment();
      return readout;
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
