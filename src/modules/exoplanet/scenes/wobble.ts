// Menengah level: the planet pulls its star around a common centre. The light of the star turns a little bluer and redder.
import { AU, DAY, JUPITER, periodOf, STARS, type StarKey, starRadius, wobble } from '../../../core/physics/exoplanet';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, niceMax, ring, star, stage } from './view';

interface Values {
  star: StarKey;
  mass: number; // Jupiter masses
  orbit: number; // AU
  tilt: number; // degrees, 90 = edge on
}

const ORBIT = 88; // px
const GRAPH = { x: 276, y: 66, width: 108, height: 108 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 114, cy: 138, scale: 1, yaw: 0, pitch: 0.12 };
  const { kit, view, svg } = stage(host, 'Bintang dan planet mengitari titik pusat bersama, dan grafik laju bintang terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { star: 'sun', mass: 1, orbit: 5.2, tilt: 90 };
  let time = 0;

  const draw = (): Readout => {
    const host = STARS[v.star];
    const now = wobble(v.star, v.mass * JUPITER, v.orbit * AU, (v.tilt * Math.PI) / 180);
    const period = periodOf(v.star, v.orbit * AU);
    const turn = (time / 6) % 1; // one orbit takes 6 s on the screen
    const a = 2 * Math.PI * turn;
    /** Speed along our line of sight, positive when the star comes nearer. */
    const coming = now.seen * Math.cos(a);
    const share = now.seen > 0 ? coming / now.seen : 0;

    kit.clear();
    // 0 degrees shows the orbit from above, 90 degrees from the side
    const lean = Math.PI / 2 - (v.tilt * Math.PI) / 180;
    const place = (r: number, q: number): Vec3 => [r * Math.cos(q), r * Math.sin(q) * Math.sin(lean), r * Math.sin(q) * Math.cos(lean)];
    const small = 16; // px, exaggerated
    view.line(ring(ORBIT, lean), '#475569', 1.2, { dash: '4 5', bias: -100 });
    view.line(ring(small, lean), host.color, 1.2, { dash: '2 3', bias: 60, opacity: 0.8 });
    star(view, place(small, a + Math.PI), 20, host.color);
    view.ball(place(ORBIT, a), 5 + 2.5 * Math.min(2, v.mass) ** 0.4, COLORS.planet, { bias: 10 });
    view.ball([0, 0, 0], 2.6, '#ffffff', { bias: 200 });
    view.paint(kit.layer);

    // spectrum with dark lines that slide to blue or red
    const box = { x: 20, y: 232, width: 190, height: 14 };
    ['#7c3aed', '#3b82f6', '#22c55e', '#facc15', '#f97316', '#ef4444'].forEach((color, i) => kit.rect(box.x + (i * box.width) / 6, box.y, box.width / 6 + 0.5, box.height, color, 'none'));
    for (const q of [0.2, 0.42, 0.66, 0.86]) kit.line(box.x + q * box.width - 9 * share, box.y, box.x + q * box.width - 9 * share, box.y + box.height, '#0f172a', 2.4);
    kit.text(box.x + box.width + 6, box.y + 11, 'spektrum', 'k-muted');

    const yMax = niceMax(Math.max(now.speed, 0.001) * 1.05);
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 34, GRAPH.y - 12, 'laju mendekat (m/s)', 'k-muted');
    const X = (part: number) => GRAPH.x + part * GRAPH.width;
    const Y = (u: number) => GRAPH.y + GRAPH.height * (0.5 - u / yMax / 2);
    kit.line(X(0), Y(0), X(1), Y(0), 'var(--c-stage-muted)', 1, '3 3');
    kit.path(`M ${Array.from({ length: 61 }, (_, i) => i / 60).map((q) => `${X(q).toFixed(1)} ${Y(now.seen * Math.cos(2 * Math.PI * q)).toFixed(1)}`).join(' L ')}`, COLORS.light, 2.2);
    kit.circle(X(turn), Y(coming), 4.5, '#ffffff', '#0f172a');
    kit.text(GRAPH.x - 4, Y(yMax) + 3.5, formatNumber(yMax, 3), 'k-muted', 'end');
    kit.text(GRAPH.x - 4, Y(0) + 3.5, '0', 'k-muted', 'end');
    kit.text(GRAPH.x - 4, Y(-yMax) + 3.5, `−${formatNumber(yMax, 3)}`, 'k-muted', 'end');
    kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 16, 'satu kali mengorbit', 'k-muted', 'middle');

    const digits = now.speed < 0.1 ? 3 : now.speed < 10 ? 2 : 1;
    kit.text(12, 18, `Goyangan ${formatFixed(now.seen, digits)} m/s`, 'k-strong', 'start', COLORS.light);
    kit.text(388, 18, host.name, 'k-strong', 'end', host.color);
    kit.text(12, 34, v.tilt === 0 ? 'orbit dilihat dari atas' : v.tilt === 90 ? 'orbit dilihat dari samping' : `kemiringan orbit ${formatNumber(v.tilt, 0)}°`, 'k-text');
    kit.text(200, 272, now.seen < 1e-9 ? 'Dari atas: bintang tidak mendekat atau menjauh' : share > 0.2 ? 'Bintang mendekat: garis bergeser ke biru' : share < -0.2 ? 'Bintang menjauh: garis bergeser ke merah' : 'Bintang bergerak menyamping: garis di tempatnya', 'k-strong', 'middle', share > 0.2 ? '#93c5fd' : share < -0.2 ? '#fca5a5' : COLORS.good);
    kit.text(200, 288, 'Titik putih: pusat massa. Goyangan dan geseran dilebihkan.', 'k-muted', 'middle');
    return {
      formulaHtml: `K = v<sub>bintang</sub> sin i = ${formatFixed(now.speed, digits)} × ${formatFixed(Math.sin((v.tilt * Math.PI) / 180), 2)} = <b>${formatFixed(now.seen, digits)} m/s</b>`,
      items: [
        { label: 'Laju bintang', value: formatFixed(now.speed, digits), unit: 'm/s' },
        { label: 'Lama satu putaran', value: period / DAY > 1000 ? formatFixed(period / DAY / 365.25, 1) : formatFixed(period / DAY, 1), unit: period / DAY > 1000 ? 'tahun' : 'hari' },
        { label: 'Jarak bintang ke pusat massa', value: formatFixed(now.centre / starRadius(v.star), now.centre / starRadius(v.star) < 0.1 ? 4 : 2), unit: 'jari-jari bintang' },
        { label: 'Geseran panjang gelombang', value: formatFixed((now.seen / 299792458) * 1e9, now.seen < 1 ? 2 : 1), unit: 'per semiliar' },
      ],
      note: 'Orbit dianggap lingkaran dengan satu planet. Jarak planet dan bintang tidak berskala. Dari goyangan saja hanya diperoleh massa terkecil planet, karena kemiringan orbitnya biasanya tidak diketahui.',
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
