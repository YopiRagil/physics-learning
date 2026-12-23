// Menengah level: two mirrors at an angle repeat the object around a circle, as in a kaleidoscope.
import { kaleidoscope, pictures } from '../../../core/physics/mirror';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  angle: 'a180' | 'a90' | 'a60' | 'a45' | 'a30';
  place: number; // percent of the angle
  distance: number; // cm
}

const LONG = 84;
const DEG = Math.PI / 180;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 112, cy: 146, scale: 1, yaw: 0.25, pitch: 0.85 };
  const { kit, view, svg } = stage(host, 'Dua cermin yang membentuk sudut dengan sebuah benda dan semua bayangannya, serta gambar dari atas', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { angle: 'a60', place: 40, distance: 12 };
  let time = 0;

  const draw = (): Readout => {
    const degrees = Number(v.angle.slice(1));
    const all = kaleidoscope(degrees, (degrees * v.place) / 100);
    const r = v.distance * 4;
    const heading = time * 1.4;

    kit.clear();
    const at = (angle: number, radius: number, y = 0): Vec3 => [radius * Math.cos(angle * DEG), y, -radius * Math.sin(angle * DEG)];
    view.face(Array.from({ length: 40 }, (_, i) => at(i * 9, 92, -14)), '#111c30', { bias: -400 });
    for (let i = 1; i < all.length; i += 1) if (i !== 1) view.line([at(i * degrees, 0, -14), at(i * degrees, LONG, -14)], '#334155', 1.2, { bias: -300, dash: '4 4' });
    view.face([at(0, 0, -14), at(0, LONG, -14), at(0, LONG, 26), at(0, 0, 26)], COLORS.glass, { opacity: 0.5, stroke: '#e0f2fe' });
    view.face([at(degrees, 0, -14), at(degrees, LONG, -14), at(degrees, LONG, 26), at(degrees, 0, 26)], COLORS.glass, { opacity: 0.5, stroke: '#e0f2fe' });
    all.forEach(({ angle, turned }, i) => {
      const p = at(angle, r);
      // a picture seen once in a mirror turns the other way round
      const h = turned ? (i + 1) * degrees * DEG - heading : i * degrees * DEG + heading;
      const color = i === 0 ? COLORS.object : turned ? COLORS.picture : '#f472b6';
      view.ball(p, i === 0 ? 8 : 7, color, { bias: 20, opacity: i === 0 ? 1 : 0.85 });
      view.arrow(p, [p[0] + 19 * Math.cos(h), 0, p[2] - 19 * Math.sin(h)], color, 4, { bias: 25 });
    });
    view.label(at(all[0].angle, r), 'k-text', 'benda', { dy: -14, fill: COLORS.object });
    view.paint(kit.layer);

    // plan from above
    const [ox, oy, k] = [330, 130, 0.62];
    kit.text(ox, 52, 'dilihat dari atas', 'k-muted', 'middle');
    kit.circle(ox, oy, 60, 'none', '#334155');
    for (const a of [0, degrees]) kit.line(ox, oy, ox + 56 * Math.cos(a * DEG), oy - 56 * Math.sin(a * DEG), COLORS.glass, 3);
    kit.circle(ox, oy, r * k, 'none', '#475569');
    all.forEach(({ angle, turned }, i) => kit.circle(ox + r * k * Math.cos(angle * DEG), oy - r * k * Math.sin(angle * DEG), i === 0 ? 5 : 4, i === 0 ? COLORS.object : turned ? COLORS.picture : '#f472b6', '#0f172a'));

    const n = pictures(degrees);
    kit.text(12, 18, `${formatNumber(n, 0)} bayangan`, 'k-strong', 'start', COLORS.picture);
    kit.text(388, 18, `sudut cermin ${formatNumber(degrees, 0)}°`, 'k-strong', 'end', COLORS.glass);
    kit.text(200, 272, degrees === 180 ? 'Dua cermin sejajar garis: sama dengan satu cermin' : degrees === 90 ? 'Bayangan di tengah tidak tertukar kiri dan kanan' : 'Bayangan dipantulkan lagi oleh cermin yang lain', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Ungu: tertukar kiri-kanan. Merah muda: arah putarnya sama.', 'k-muted', 'middle');
    return {
      formulaHtml: `banyak bayangan = 360° / θ − 1 = 360 / ${formatNumber(degrees, 0)} − 1 = <b>${formatNumber(n, 0)}</b>`,
      items: [
        { label: 'Banyak bayangan', value: formatNumber(n, 0), unit: '' },
        { label: 'Yang tertukar kiri-kanan', value: formatNumber(all.filter((p) => p.turned).length, 0), unit: '' },
        { label: 'Jarak benda dari sudut cermin', value: formatNumber(v.distance, 0), unit: 'cm' },
        { label: 'Jarak bayangan dari sudut cermin', value: formatNumber(v.distance, 0), unit: 'cm' },
      ],
      note: 'Rumus ini berlaku bila 360° dibagi sudutnya menghasilkan bilangan genap. Cermin dianggap memantulkan semua cahaya; di cermin sungguhan, bayangan yang dipantulkan berkali-kali makin redup.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
