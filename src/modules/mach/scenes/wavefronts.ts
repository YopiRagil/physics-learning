// Dasar level: wave fronts of a source that moves to the left at Mach number M, drawn in the frame of the source (the source stays at
// a fixed place). frontCircles() gives the eight newest fronts for a phase that loops 0..1; at the wrap circle k becomes circle k + 1,
// so the loop is seamless, and the oldest circle fades out during its last period. For M > 1 the two lines of the Mach cone are the
// common tangents of the circles through the source. Animated without an end (Mulai/Jeda).
import { frontCircles, machAngle, wavelengthAhead, wavelengthBehind } from '../../../core/physics/mach';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, angleArc, arrow, cleanMach, fixed, line, mountSvg, px, rich } from './view';

export interface WavefrontsValues {
  mach: number;
}

const COUNT = 8;
/** Distance that sound travels in one period, px. */
const SCALE = 13;
const SOURCE = { x: 110, y: 132 };
const VIEW = { x: 4, y: 24, width: 392, height: 216 };
/** Duration of one emission period on the screen, s. */
const PERIOD_ON_SCREEN = 1.2;

let clipCounter = 0;

export function createScene(host: HTMLElement): Scene<WavefrontsValues> {
  const { root, svg } = mountSvg(host, 'Muka gelombang bunyi berbentuk lingkaran dari sumber yang bergerak ke kiri, dengan garis kerucut Mach bila sumber lebih cepat daripada bunyi');
  const clipId = `mc-clip-${(clipCounter += 1)}`;
  const clip = svgEl('clipPath', { id: clipId });
  clip.append(svgEl('rect', { ...VIEW }));
  const defs = svgEl('defs');
  defs.append(clip);
  const pattern = svgEl('g', { 'clip-path': `url(#${clipId})` });
  const fronts = Array.from({ length: COUNT }, () => svgEl('circle', { class: 'mc-front', cy: SOURCE.y }));
  const centres = Array.from({ length: COUNT }, () => svgEl('circle', { cy: SOURCE.y, r: 1.6, fill: COLORS.centre }));
  const cone = svgEl('g');
  pattern.append(...fronts, ...centres, cone);
  const overlay = svgEl('g');
  svg.append(defs, pattern, overlay);

  let mach = 2;
  let phase = 0;
  let readout: Readout;

  function drawFronts(): void {
    frontCircles(mach, COUNT, phase).forEach(({ behind, radius }, k) => {
      const cx = px(SOURCE.x + behind * SCALE);
      const opacity = Math.min(1, COUNT - radius).toFixed(2); // radius equals the age in periods
      fronts[k].setAttribute('cx', cx);
      fronts[k].setAttribute('r', (radius * SCALE).toFixed(2));
      fronts[k].setAttribute('opacity', opacity);
      centres[k].setAttribute('cx', cx);
      centres[k].setAttribute('opacity', opacity);
    });
  }

  function drawStatic(): void {
    cone.replaceChildren();
    overlay.replaceChildren();
    const machText = fixed(mach, 1);
    const regime = mach < 1 ? 'subsonik (lebih lambat dari bunyi)' : mach > 1 ? 'supersonik (lebih cepat dari bunyi)' : 'tepat di laju bunyi';
    rich(overlay, 'mc-strong', 8, 15, `M = ${machText}: ${regime}`);

    if (mach > 1) {
      const a = (machAngle(mach) * Math.PI) / 180;
      const length = 420; // beyond the stage; the clip path cuts it
      for (const side of [-1, 1]) {
        line(cone, 'mc-cone', SOURCE.x, SOURCE.y, SOURCE.x + length * Math.cos(a), SOURCE.y + side * length * Math.sin(a));
      }
      line(cone, 'mc-guide', SOURCE.x, SOURCE.y, VIEW.x + VIEW.width, SOURCE.y);
      angleArc(overlay, SOURCE.x, SOURCE.y, machAngle(mach));
    }
    if (mach >= 1) {
      rich(overlay, 'mc-small', 8, 74, 'belum ada');
      rich(overlay, 'mc-small', 8, 86, 'gelombang di sini');
    }

    arrow(overlay, SOURCE.x - 9, SOURCE.y, SOURCE.x - 45, SOURCE.y, COLORS.source, 3);
    rich(overlay, 'mc-muted', SOURCE.x - 14, SOURCE.y - 10, 'arah gerak', 'end', COLORS.source);
    overlay.append(svgEl('circle', { cx: SOURCE.x, cy: SOURCE.y, r: 5, fill: COLORS.source, stroke: '#7c2d12', 'stroke-width': 1 }));
    rich(overlay, 'mc-muted', SOURCE.x - 8, SOURCE.y + 18, 'sumber', 'end', COLORS.source);

    if (mach < 1) {
      rich(overlay, 'mc-strong', 8, 258, `← depan: ${fixed(wavelengthAhead(mach), 1)} λ₀`, 'start', COLORS.front);
      rich(overlay, 'mc-strong', 392, 258, `belakang: ${fixed(wavelengthBehind(mach), 1)} λ₀ →`, 'end', COLORS.front);
    } else if (mach > 1) {
      rich(overlay, 'mc-strong', 200, 258, 'Garis kuning: kerucut Mach, menyinggung semua lingkaran', 'middle', COLORS.cone);
    } else {
      rich(overlay, 'mc-strong', 200, 258, 'Semua lingkaran bersinggungan di sumber', 'middle', COLORS.cone);
    }
    rich(overlay, 'mc-small', 200, 275, 'Digambar mengikuti sumber. Titik abu-abu: pusat lingkaran, tempat muka gelombang', 'middle');
    rich(overlay, 'mc-small', 200, 287, 'itu dipancarkan. Yang digambar hanya 8 muka gelombang terbaru.', 'middle');
  }

  function makeReadout(): Readout {
    const m = fixed(mach, 1);
    const items: Readout['items'] = [{ label: 'Bilangan Mach (M = v/c)', value: m }];
    let formulaHtml: string;
    let note: string;
    if (mach < 1) {
      const ahead = fixed(wavelengthAhead(mach), 1);
      const behind = fixed(wavelengthBehind(mach), 1);
      items.push(
        { label: 'Rezim', value: 'subsonik' },
        { label: 'Panjang gelombang di depan sumber', value: ahead, unit: 'λ₀' },
        { label: 'Panjang gelombang di belakang sumber', value: behind, unit: 'λ₀' },
      );
      formulaHtml = `λ<sub>depan</sub> = (1 − M) λ₀ = (1 − ${m}) λ₀ = <b>${ahead} λ₀</b><br>λ<sub>belakang</sub> = (1 + M) λ₀ = (1 + ${m}) λ₀ = <b>${behind} λ₀</b>`;
      note = 'λ₀ adalah panjang gelombang bila sumber diam. Lingkaran bersarang: rapat di depan sumber dan renggang di belakangnya. Tidak ada kerucut Mach karena bunyi selalu mendahului sumber.';
    } else if (mach > 1) {
      const angle = fixed(machAngle(mach), 2);
      items.push({ label: 'Rezim', value: 'supersonik' }, { label: 'Setengah sudut kerucut Mach (α)', value: angle, unit: '°' });
      formulaHtml = `sin α = 1 / M = 1 / ${m} = ${fixed(1 / mach, 4)}<br>α = <b>${angle}°</b>`;
      note = 'Sumber mendahului bunyinya sendiri. Muka gelombang bertumpuk pada garis singgung bersama, yaitu kerucut Mach. Di luar kerucut bunyi sumber belum sampai.';
    } else {
      items.push({ label: 'Rezim', value: 'tepat di laju bunyi' }, { label: 'Kerucut Mach', value: 'belum terbentuk (perlu M > 1)' });
      formulaHtml = 'M = v / c = 1,0 → v = c<br>semua muka gelombang bersinggungan di tempat sumber berada';
      note = 'Sumber bergerak secepat bunyi, jadi tidak ada muka gelombang yang bisa mendahuluinya. Semua muka gelombang bersinggungan di satu titik, yaitu di tempat sumber berada.';
    }
    return { formulaHtml, items, note: `${note} Gambar ini skematis: bunyi dianggap merambat sebagai lingkaran di udara diam.` };
  }

  return {
    update(values: WavefrontsValues) {
      mach = cleanMach(values.mach);
      drawStatic();
      drawFronts();
      readout = makeReadout();
      return readout;
    },
    tick(dt: number) {
      phase = (phase + dt / PERIOD_ON_SCREEN) % 1;
      drawFronts();
      return readout;
    },
    reset() {
      phase = 0;
      drawFronts();
    },
    destroy() {
      root.remove();
    },
  };
}
