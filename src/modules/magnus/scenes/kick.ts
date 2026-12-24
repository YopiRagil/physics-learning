// Menengah level: side spin bends a free kick around the wall.
import { flight } from '../../../core/physics/magnus';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  speed: number; // m/s
  spin: number; // turns per second
  aim: number; // degrees
  rise: number; // degrees
}

const PLAY = 4;
const GOAL = 22; // m
const WALL = 9.15; // m

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 168, scale: 1, yaw: 0.42, pitch: 0.5 };
  const { kit, view, svg } = stage(host, 'Tendangan bebas melengkung melewati pagar pemain menuju gawang, dan pandangan dari atas', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { speed: 27, spin: 8, aim: -12, rise: 16 };
  let played: number | null = null;

  const draw = (): Readout => {
    const path = flight(v.speed, v.spin, v.rise, v.aim, GOAL);
    const plain = flight(v.speed, 0, v.rise, v.aim, GOAL);
    const crossing = path.find((p) => p.x >= WALL);
    const blocked = crossing !== undefined && crossing.y < 1.95 && Math.abs(crossing.z) < 1.4;
    const flown = blocked ? path.slice(0, path.indexOf(crossing) + 1) : path;
    const end = flown[flown.length - 1];
    const goal = !blocked && end.x >= GOAL && Math.abs(end.z) < 3.55 && end.y < 2.33;
    const shown = played === null ? flown.length - 1 : Math.min(flown.length - 1, Math.floor((played / (PLAY - 0.8)) * (flown.length - 1)));

    kit.clear();
    const M = 7.9;
    const at = (x: number, y: number, z: number): Vec3 => [-88 + x * M, y * M, z * M];
    view.face([at(-1, 0, -6.4), at(24, 0, -6.4), at(24, 0, 6.4), at(-1, 0, 6.4)], COLORS.grass, { bias: -500 });
    for (let i = 0; i < 6; i += 2) view.face([at(i * 4, 0.02, -6.4), at(i * 4 + 4, 0.02, -6.4), at(i * 4 + 4, 0.02, 6.4), at(i * 4, 0.02, 6.4)], '#15803d', { bias: -490 });
    view.line([at(GOAL, 0.03, -6.4), at(GOAL, 0.03, 6.4)], '#f8fafc', 1.4, { bias: -480 });
    const frame = [at(GOAL, 0, -3.66), at(GOAL, 2.44, -3.66), at(GOAL, 2.44, 3.66), at(GOAL, 0, 3.66)];
    view.face([...frame], '#e2e8f0', { opacity: 0.16, bias: -100 });
    view.line(frame, COLORS.goal, 3, { bias: -90 });
    for (let i = 0; i < 5; i += 1) {
      const z = (i - 2) * 0.56;
      view.cylinder(at(WALL, 0, z), 2, 1.45 * M, COLORS.wall, { bias: 0 });
      view.ball(at(WALL, 1.65, z), 2.3, '#fcd9b6', { bias: 5 });
    }
    view.line(plain.map((p) => at(p.x, p.y, p.z)), '#94a3b8', 1.2, { dash: '4 3', bias: 40 });
    view.line(flown.map((p) => at(p.x, 0.05, p.z)), '#052e16', 1.4, { opacity: 0.7, bias: -470 });
    view.line(flown.slice(0, shown + 1).map((p) => at(p.x, p.y, p.z)), COLORS.path, 2.2, { bias: 60 });
    const ball = flown[shown];
    view.ball(at(ball.x, ball.y, ball.z), 3.6, COLORS.ball, { bias: 80 });
    view.paint(kit.layer);

    // the same flight from above
    const [x0, y0, w, h] = [278, 66, 100, 146];
    const X = (z: number) => x0 + w / 2 + z * (w / 11);
    const Y = (x: number) => y0 + h - 6 - x * ((h - 12) / GOAL);
    kit.text(x0 + w / 2, 58, 'dari atas', 'k-muted', 'middle');
    kit.rect(x0, y0, w, h, COLORS.grass, 'none', 2);
    kit.line(X(-3.66), Y(GOAL), X(3.66), Y(GOAL), '#f8fafc', 3);
    kit.line(X(-1.4), Y(WALL), X(1.4), Y(WALL), COLORS.wall, 5);
    const inside = (list: typeof path) => list.filter((p) => Math.abs(p.z) < 5.4).map((p) => `${X(p.z).toFixed(1)} ${Y(p.x).toFixed(1)}`).join(' L ');
    kit.path(`M ${inside(plain)}`, '#cbd5e1', 1);
    kit.path(`M ${inside(flown.slice(0, Math.max(2, shown + 1)))}`, COLORS.path, 2.2);
    if (Math.abs(ball.z) < 5.4) kit.circle(X(ball.z), Y(ball.x), 3.4, '#ffffff', '#0f172a');
    kit.text(x0 + w / 2, 226, 'tipis: tanpa putaran', 'k-muted', 'middle');

    const last = path[path.length - 1];
    const bend = last.z - (plain.find((p) => p.x >= last.x) ?? plain[plain.length - 1]).z;
    kit.text(12, 18, `${formatNumber(v.speed * 3.6, 0)} km/jam, ${formatNumber(Math.abs(v.spin), 0)} putaran/s`, 'k-strong');
    kit.text(388, 18, `belok ${formatNumber(Math.abs(bend), 1)} m`, 'k-strong', 'end', COLORS.path);
    kit.text(12, 34, `gawang 22 m, pagar 9,15 m`, 'k-text');
    kit.text(200, 272, blocked ? 'Bolanya mengenai pagar pemain' : goal ? 'Gol! Bolanya melewati pagar dan masuk' : end.x < GOAL ? 'Bolanya jatuh sebelum sampai gawang' : end.y >= 2.33 ? 'Bolanya melambung di atas gawang' : 'Bolanya melebar di samping gawang', 'k-strong', 'middle', goal ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Garis putus-putus: tendangan yang sama tanpa putaran.', 'k-muted', 'middle');
    return {
      formulaHtml: `belokan ≈ ½ (F / m) t² → setelah ${formatNumber(last.t, 2)} s bolanya bergeser <b>${formatNumber(Math.abs(bend), 2)} m</b>`,
      items: [
        { label: 'Waktu terbang', value: formatNumber(end.t, 2), unit: 's' },
        { label: 'Tinggi di tempat pagar', value: crossing ? formatNumber(crossing.y, 1) : 'tidak sampai', unit: crossing ? 'm' : '' },
        { label: 'Tinggi di akhir lintasan', value: formatNumber(end.y, 1), unit: 'm' },
      ],
      note: 'Bola 430 g, jari-jari 11 cm, koefisien hambatan 0,25 (contoh), dan putarannya dianggap tetap. Pagarnya setinggi 1,8 m dan tidak melompat; penjaga gawang tidak digambar.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= PLAY) played = 0;
      played = Math.min(PLAY, played + dt);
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
