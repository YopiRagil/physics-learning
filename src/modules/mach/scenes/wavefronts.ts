// Dasar level: wave fronts of a source that moves to the left at Mach number M, drawn in the frame of the source (the source stays at
// a fixed place). frontCircles() gives the eight newest fronts for a phase that loops 0..1; at the wrap circle k becomes circle k + 1,
// so the loop is seamless, and the oldest circle fades out during its last period. In 3D the fronts are spheres,
// drawn as their outline and their level cut. For M > 1 they all touch the Mach cone with its tip at the source; seen square to the axis the
// edges of the cone are the common tangents of the outlines. Animated without an end (Mulai/Jeda).
import { frontCircles, machAngle, wavelengthAhead, wavelengthBehind } from '../../../core/physics/mach';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, cleanMach, fixed, mountSvg, rich } from './view';

export interface WavefrontsValues {
  mach: number;
}

const COUNT = 8;
/** Distance that sound travels in one period, px. */
const SCALE = 13;
const SOURCE = { x: 110, y: 132 };
const VIEW = { x: 4, y: 24, width: 392, height: 216 };
/** Drawn length of the cone along its axis, px, and number of its strips. */
const CONE = 400;
const STRIPS = 28;
/** Duration of one emission period on the screen, s. */
const PERIOD_ON_SCREEN = 1.2;

let clipCounter = 0;

export function createScene(host: HTMLElement): Scene<WavefrontsValues> {
  const { root, svg } = mountSvg(host, 'Muka gelombang bunyi berbentuk bola dari sumber yang bergerak ke kiri, dengan kerucut Mach bila sumber lebih cepat daripada bunyi');
  const clipId = `mc-clip-${(clipCounter += 1)}`;
  const clip = svgEl('clipPath', { id: clipId });
  clip.append(svgEl('rect', { ...VIEW }));
  const defs = svgEl('defs');
  defs.append(clip);
  const overlay = svgEl('g');
  svg.append(defs, overlay);

  let mach = 2;
  let phase = 0;
  let readout: Readout;

  const picture = createPicture3d(svg, { cx: SOURCE.x, cy: SOURCE.y, scale: 1, yaw: 0, pitch: 0.32 }, (view) => {
    const { yaw, pitch } = picture.camera;
    const turn = Array.from({ length: 41 }, (_, i) => (2 * Math.PI * i) / 40);
    frontCircles(mach, COUNT, phase).forEach(({ behind, radius }) => {
      const x = behind * SCALE;
      const r = radius * SCALE;
      if (r < 0.5) return;
      const opacity = Math.min(1, COUNT - radius); // radius equals the age in periods
      // a sphere always looks like a circle: its outline lies in the plane square to the line of sight
      const outline = turn.map((a): Vec3 => {
        const [across, up] = [r * Math.cos(a), r * Math.sin(a)];
        return [x + across * Math.cos(yaw) + up * Math.sin(yaw) * Math.sin(pitch), up * Math.cos(pitch), across * Math.sin(yaw) - up * Math.cos(yaw) * Math.sin(pitch)];
      });
      view.face(outline, COLORS.front, { opacity: 0.07 * opacity });
      view.line(outline, COLORS.front, 1.5, { opacity });
      view.line(turn.map((a): Vec3 => [x + r * Math.cos(a), 0, r * Math.sin(a)]), COLORS.front, 0.8, { opacity: 0.5 * opacity });
      view.ball([x, 0, 0], 1.6, COLORS.centre, { opacity });
    });
    if (mach > 1) {
      const angle = (machAngle(mach) * Math.PI) / 180;
      const wide = CONE * Math.tan(angle);
      const rim = (a: number): Vec3 => [CONE, wide * Math.cos(a), wide * Math.sin(a)];
      for (let i = 0; i < STRIPS; i += 1) view.face([[0, 0, 0], rim((2 * Math.PI * i) / STRIPS), rim((2 * Math.PI * (i + 1)) / STRIPS)], COLORS.cone, { opacity: 0.07 });
      view.line(turn.map(rim), COLORS.cone, 1.2, { opacity: 0.6 });
      /** Point at `length` from the tip, `a` rad from the axis, in the plane that faces the viewer when seen from the side. */
      const inPlane = (length: number, a: number): Vec3 => [length * Math.cos(a), length * Math.sin(a) * Math.cos(pitch), -length * Math.sin(a) * Math.sin(pitch)];
      for (const side of [-1, 1]) view.line([[0, 0, 0], inPlane(CONE / Math.cos(angle), side * angle)], COLORS.cone, 2.4, { bias: 300 });
      view.line([[0, 0, 0], [CONE, 0, 0]], '#94a3b8', 1, { dash: '3 3', bias: 300 });
      view.line(Array.from({ length: 13 }, (_, i) => inPlane(40, (-angle * i) / 12)), COLORS.cone, 1.4, { bias: 300 });
      view.label(inPlane(46, -angle / 2), 'mc-strong', `α = ${fixed(machAngle(mach), 2)}°`, { dx: 4, dy: 4, anchor: 'start', fill: COLORS.cone });
    }
    view.arrow([-9, 0, 0], [-47, 0, 0], COLORS.source, 3, { bias: 400 });
    view.ball([0, 0, 0], 6, COLORS.source, { bias: 401 });
    view.label([-14, 0, 0], 'mc-muted', 'arah gerak', { dy: -10, anchor: 'end', fill: COLORS.source });
    view.label([-8, 0, 0], 'mc-muted', 'sumber', { dy: 18, anchor: 'end', fill: COLORS.source });
  }, 'mc-halo', { yaw: 0.5, pitch: [0.1, 0.8] });
  picture.layer.setAttribute('clip-path', `url(#${clipId})`);

  function drawStatic(): void {
    overlay.replaceChildren();
    const machText = fixed(mach, 1);
    const regime = mach < 1 ? 'subsonik (lebih lambat dari bunyi)' : mach > 1 ? 'supersonik (lebih cepat dari bunyi)' : 'tepat di laju bunyi';
    rich(overlay, 'mc-strong', 8, 15, `M = ${machText}: ${regime}`);

    if (mach >= 1) {
      rich(overlay, 'mc-small', 8, 74, 'belum ada');
      rich(overlay, 'mc-small', 8, 86, 'gelombang di sini');
    }

    if (mach < 1) {
      rich(overlay, 'mc-strong', 8, 258, `← depan: ${fixed(wavelengthAhead(mach), 1)} λ₀`, 'start', COLORS.front);
      rich(overlay, 'mc-strong', 392, 258, `belakang: ${fixed(wavelengthBehind(mach), 1)} λ₀ →`, 'end', COLORS.front);
    } else if (mach > 1) {
      rich(overlay, 'mc-strong', 200, 258, 'Garis kuning: kerucut Mach, menyinggung semua bola', 'middle', COLORS.cone);
    } else {
      rich(overlay, 'mc-strong', 200, 258, 'Semua bola bersinggungan di sumber', 'middle', COLORS.cone);
    }
    rich(overlay, 'mc-small', 200, 275, 'Digambar mengikuti sumber. Titik abu-abu: pusat bola, tempat muka gelombang', 'middle');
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
      note = 'λ₀ adalah panjang gelombang bila sumber diam. Bola bersarang: rapat di depan sumber dan renggang di belakangnya. Tidak ada kerucut Mach karena bunyi selalu mendahului sumber.';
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
    return { formulaHtml, items, note: `${note} Gambar ini skematis: bunyi dianggap merambat sebagai bola di udara diam.` };
  }

  return {
    update(values: WavefrontsValues) {
      mach = cleanMach(values.mach);
      drawStatic();
      picture.redraw();
      readout = makeReadout();
      return readout;
    },
    tick(dt: number) {
      phase = (phase + dt / PERIOD_ON_SCREEN) % 1;
      picture.redraw();
      return readout;
    },
    reset() {
      phase = 0;
      picture.resetView();
      picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
