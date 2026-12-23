// Dasar level: three spotlights shine on a dark wall and their round patches drift and overlap. The patches lie on the wall and
// are added with the screen blend mode over pure black, so every overlap has the exact additive colour.
import { animatedScene } from '../../../core/scene-kit';
import { stage } from '../../../core/stage3d';
import { svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { disc, spotlight } from './view';

type V = { red: number; green: number; blue: number };

const WALL = { width: 300, bottom: -96, top: 116 };
const LAMP = { y: -70, z: 120 };
const PATCH = 58; // px, radius of each light patch

export function createScene(host: HTMLElement): Scene<V> {
  const camera: Camera = { cx: 178, cy: 130, scale: 1, yaw: 0.14, pitch: 0.22 };
  const { kit, view, svg } = stage(host, 'Tiga lampu sorot merah, hijau, dan biru menyinari dinding gelap dan cahayanya saling menimpa', camera);
  const scene = animatedScene<V>(kit, { red: 255, green: 255, blue: 255 }, ({ red, green, blue }, time) => {
    const spread = 33 + 11 * Math.sin(time * 0.8);
    const lamps: { color: string; degrees: number; x: number }[] = [
      { color: `rgb(${red},0,0)`, degrees: 90, x: 0 },
      { color: `rgb(0,${green},0)`, degrees: -30, x: 125 },
      { color: `rgb(0,0,${blue})`, degrees: 210, x: -125 },
    ];
    kit.clear();
    view.box([0, (WALL.top + WALL.bottom) / 2, -9], [WALL.width + 12, WALL.top - WALL.bottom + 12, 10], '#64748b', { bias: -2000 });
    view.face([[-WALL.width / 2, WALL.bottom, 0], [WALL.width / 2, WALL.bottom, 0], [WALL.width / 2, WALL.top, 0], [-WALL.width / 2, WALL.top, 0]], '#000000', { bias: -1500 });
    view.box([0, WALL.bottom - 9, 68], [WALL.width + 12, 6, 156], '#334155', { bias: -1800 });
    const spots = lamps.map(({ color, degrees, x }) => {
      const a = (degrees * Math.PI) / 180;
      const center: Vec3 = [spread * Math.cos(a), spread * Math.sin(a), 0];
      const rim = disc(center, [0, 0, 1], PATCH, 48);
      const lamp: Vec3 = [x, LAMP.y, LAMP.z];
      // the beam: a faint cone from the lamp to the rim of its patch
      for (let i = 0; i < 48; i += 6) view.face([lamp, rim[i], rim[(i + 6) % 48]], color, { opacity: 0.1, bias: -1000, stroke: 'none' });
      return { color, center, lamp, points: rim.map((p) => view.at(p)).map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') };
    });
    view.paint(kit.layer);
    // black below the patches keeps the wall and the beams out of the mixed colours
    for (const { points } of spots) kit.layer.append(svgEl('polygon', { points, fill: '#000000' }));
    for (const { points, color } of spots) {
      const patch = svgEl('polygon', { points, fill: color });
      patch.style.mixBlendMode = 'screen';
      kit.layer.append(patch);
    }
    for (const { lamp, center, color } of spots) spotlight(view, camera, lamp, center, WALL.bottom - 6, color);
    view.paint(kit.layer);

    kit.rect(346, 16, 44, 44, `rgb(${red},${green},${blue})`, '#94a3b8');
    kit.text(368, 74, 'campuran', 'k-muted', 'middle');
    kit.text(200, 289, 'Merah + hijau = kuning, hijau + biru = sian, merah + biru = magenta.', 'k-text', 'middle');
    return {
      formulaHtml: `Campuran ketiganya: <b>rgb(${red}, ${green}, ${blue})</b>`,
      items: [
        { label: 'Merah', value: red },
        { label: 'Hijau', value: green },
        { label: 'Biru', value: blue },
      ],
      note: 'Ini pencampuran cahaya (aditif). Mencampur cat bekerja sebaliknya (subtraktif). Warna di layar tiap perangkat bisa sedikit berbeda.',
    };
  });
  // the wall is only seen from the front
  const orbit = attachOrbit(svg, camera, () => scene.tick(0), { yaw: 0.32, pitch: [0.1, 0.34] });
  return {
    ...scene,
    reset() {
      orbit.reset();
      scene.reset();
    },
  };
}
