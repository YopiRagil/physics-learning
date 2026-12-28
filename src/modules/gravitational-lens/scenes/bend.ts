// Dasar level: a star next to the Sun that seems to be somewhere else, and one far galaxy seen twice or as a ring.
import { ARCSEC, DEFLECTORS, deflection, imagePlaces, outlines, R_SUN, SUN_ANGLE } from '../../../core/physics/gravitational-lens';
import { formatNumber } from '../../../core/format';
import { litBall } from '../../../core/globe3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, dashedCircle, fillShapes, headline, onPath, outlinePath, SKY, skyFrame, stage } from './view';

interface Values {
  topic: 'sun' | 'galaxy';
  pass: number; // solar radii from the centre of the Sun
  miss: number; // percent of the ring radius
}

const [LEFT, RIGHT] = [-104, 104];
const DISC = 17; // px of the solar radius in both pictures
const JUMP = 16; // px at the Sun that the light at the edge is shifted by
const REACH = 18; // px of one ring radius at the lens
const SIZE = 0.15; // radius of the far galaxy in ring radii
const SPAN = 1.5; // the far galaxy drifts from -SPAN to SPAN ring radii
const TIME = 12; // s of the drift
const COIN = 0.025; // m
export const ENLARGED = Math.round(((JUMP / DISC) * SUN_ANGLE) / (deflection(DEFLECTORS.sun.gm, R_SUN) / ARCSEC) / 100) * 100;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 166, scale: 1, yaw: 0.2, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Cahaya bintang atau galaksi jauh dibelokkan oleh massa di depannya, dan yang terlihat dari Bumi', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.55, pitch: [0.1, 0.9] });
  let v: Values = { topic: 'sun', pass: 1, miss: 40 };
  let played: number | null = null;
  const EARTH: Vec3 = [RIGHT, 0, 0];

  const pulses = (path: Vec3[], count = 3) => {
    for (let k = 0; k < count; k += 1) {
      const s = (((played ?? 0) / 5 + (k + 0.4) / count) % 1 + 1) % 1;
      view.ball(onPath(path, s), 2.4, '#fef9c3', { bias: 260 });
    }
  };

  const drawSun = (): Omit<Readout, 'done'> => {
    const angle = deflection(DEFLECTORS.sun.gm, v.pass * R_SUN);
    const arc = formatNumber(angle / ARCSEC, 2);
    const [seen, real] = [v.pass * DISC, v.pass * DISC - JUMP / v.pass];
    const [star, ghost, turn]: Vec3[] = [[LEFT, 2 * real, 0], [LEFT, 2 * seen, 0], [0, seen, 0]];
    kit.clear();
    view.line([star, EARTH], COLORS.dim, 1, { dash: '3 4', bias: -300 });
    view.line([turn, ghost], COLORS.image, 1.4, { dash: '5 4', bias: 100 });
    view.line([star, turn, EARTH], COLORS.ray, 1.8, { bias: 150 });
    pulses([star, turn, EARTH]);
    litBall(view, camera, [0, 0, 0], DISC, 'glow', COLORS.lens);
    view.ball(star, 5, COLORS.true, { bias: 200 });
    view.ball(ghost, 5, COLORS.image, { bias: 200, opacity: 0.8 });
    view.ball(EARTH, 6, COLORS.earth, { bias: 200 });
    view.label(ghost, 'k-text', 'terlihat di sini', { dx: -6, dy: -11, anchor: 'start', fill: COLORS.image });
    view.label(star, 'k-text', 'bintang asli', { dx: -6, dy: 18, anchor: 'start', fill: COLORS.true });
    view.label([0, -DISC, 0], 'k-text', 'Matahari', { dy: 14, fill: COLORS.lens });
    view.label(EARTH, 'k-text', 'Bumi', { dy: 20 });
    view.paint(kit.layer);

    skyFrame(kit);
    const base = SKY.y + 34;
    kit.circle(SKY.x, base, DISC, COLORS.lens);
    dashedCircle(kit, SKY.x, base - real, 4, '#be185d', '2 2');
    kit.circle(SKY.x, base - seen, 3.6, COLORS.image, '#0f172a');
    kit.text(SKY.x, 202, 'biru: yang terlihat', 'k-text', 'middle', COLORS.image);
    kit.text(SKY.x, 217, 'putus-putus: letak', 'k-text', 'middle', COLORS.true);
    kit.text(SKY.x, 230, 'sebenarnya', 'k-text', 'middle', COLORS.true);
    headline(kit, 'Bintang di dekat Matahari', `bergeser ${arc}″`, `cahayanya lewat ${formatNumber(v.pass, 1)} jari-jari Matahari dari pusatnya`,
      v.pass === 1 ? 'Menyerempet tepi: bintang di baliknya jadi terlihat' : 'Makin jauh dari Matahari, geserannya makin kecil', COLORS.good, `Belokannya digambar sekitar ${formatNumber(ENLARGED, 0)} kali lebih besar.`);
    return {
      formulaHtml: `geseran = 1,75″ ÷ ${formatNumber(v.pass, 1)} = <b>${arc}″</b>`,
      items: [
        { label: 'Sekecil koin 2,5 cm dilihat dari', value: formatNumber(COIN / angle / 1000, 1), unit: 'km' },
        { label: 'Lebar Matahari di langit', value: formatNumber(2 * Math.round(SUN_ANGLE), 0), unit: '″' },
      ],
      note: 'Tanda ″ dibaca detik busur: 1 derajat dibagi 3.600. Bintang di dekat Matahari hanya bisa difoto saat gerhana total. Jangan melihat Matahari secara langsung.',
    };
  };

  const drawGalaxy = (): Omit<Readout, 'done'> => {
    const y = v.miss / 100;
    const z = played === null ? 0 : -SPAN + (2 * SPAN * Math.min(played, TIME)) / TIME;
    const u = Math.hypot(y, z);
    const ring = u < SIZE;
    const dir: [number, number] = u < 1e-6 ? [1, 0] : [y / u, z / u];
    const source: Vec3 = [LEFT, 2 * y * REACH, 2 * z * REACH];
    const [far, near] = imagePlaces(u);
    const turns: [number, number][] = ring ? Array.from({ length: 8 }, (_, i): [number, number] => [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)]) : [[dir[0] * far, dir[1] * far], [dir[0] * near, dir[1] * near]];
    kit.clear();
    view.line([source, EARTH], COLORS.dim, 1, { dash: '3 4', bias: -300 });
    for (const [a, b] of turns) {
      const turn: Vec3 = [0, a * REACH, b * REACH];
      const ghost: Vec3 = [LEFT, 2 * a * REACH, 2 * b * REACH];
      view.line([turn, ghost], COLORS.image, 1.1, { dash: '5 4', bias: 100, opacity: 0.8 });
      view.line([source, turn, EARTH], COLORS.ray, 1.5, { bias: 150 });
      if (!ring) view.ball(ghost, 4, COLORS.image, { bias: 180, opacity: 0.8 });
      pulses([source, turn, EARTH], ring ? 1 : 3);
    }
    view.ball([0, 0, 0], 8, COLORS.lens, { bias: 100 });
    view.ball(source, 5, COLORS.true, { bias: 200 });
    view.ball(EARTH, 6, COLORS.earth, { bias: 200 });
    view.label(EARTH, 'k-text', 'Bumi', { dy: 20 });
    view.paint(kit.layer);

    kit.text(12, 238, 'merah muda: galaksi jauh', 'k-text', 'start', COLORS.true);
    kit.text(12, 252, 'kuning: galaksi lensa', 'k-text', 'start', COLORS.lens);
    skyFrame(kit);
    const px = SKY.half / 2.75;
    dashedCircle(kit, SKY.x, SKY.y, px, '#475569', '2 3');
    const shapes = outlines(y, z, SIZE).map((shape) => shape.map(([a, b]) => ({ x: SKY.x + b * px, y: SKY.y - a * px })));
    fillShapes(kit, outlinePath(shapes), COLORS.image);
    kit.circle(SKY.x, SKY.y, 3.5, COLORS.lens, '#0f172a');
    dashedCircle(kit, SKY.x + z * px, SKY.y - y * px, SIZE * px + 0.8, COLORS.true, '2 2');
    kit.text(SKY.x, 202, 'biru: gambar galaksi', 'k-text', 'middle', COLORS.image);
    kit.text(SKY.x, 217, 'putus-putus: letak', 'k-text', 'middle', COLORS.true);
    kit.text(SKY.x, 230, 'sebenarnya', 'k-text', 'middle', COLORS.true);
    headline(kit, 'Galaksi di balik galaksi', ring ? 'cincin' : '2 gambar', `melenceng ${formatNumber(100 * u, 0)}% dari jari-jari cincin`,
      ring ? 'Tepat segaris: cahayanya membentuk cincin' : u < 1 ? 'Satu galaksi terlihat dua kali, di dua sisi lensa' : 'Gambar yang dekat lensa mengecil dan meredup', ring || u < 1 ? COLORS.good : COLORS.warn, 'Belokan cahaya digambar jauh lebih besar.');
    return {
      formulaHtml: ring ? 'segaris → <b>cincin Einstein</b>' : 'tidak segaris → <b>dua gambar</b>',
      items: [
        { label: 'Gambar luar, dari pusat lensa', value: formatNumber(100 * far, 0), unit: '% jari-jari cincin' },
        { label: 'Gambar dalam, dari pusat lensa', value: formatNumber(-100 * near, 0), unit: '% jari-jari cincin' },
      ],
      note: 'Massa lensa dianggap terkumpul di satu titik. Galaksi sungguhan lebar dan lonjong, sehingga bisa muncul empat gambar atau busur. Gerak galaksi jauh di sini hanya untuk peragaan; aslinya letaknya tidak tampak berubah selama hidup kita.',
    };
  };

  const draw = (): Readout => ({ ...(v.topic === 'sun' ? drawSun() : drawGalaxy()), done: v.topic === 'galaxy' && played !== null && played >= TIME });

  return {
    update(next) {
      v = next;
      played = null;
      return draw();
    },
    tick(dt) {
      played = (played ?? 0) + dt;
      return draw();
    },
    reset() {
      played = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
