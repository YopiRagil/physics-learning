// Dasar level: a spinning ball turns the air aside, and the air pushes the ball the other way.
import { BALL, magnusForce } from '../../../core/physics/magnus';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  speed: number; // m/s
  spin: number; // turns per second
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 146, scale: 1, yaw: 0.3, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Udara mengalir melewati bola yang berputar; alirannya berbelok dan bola terdorong ke arah sebaliknya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { speed: 25, spin: 8 };
  let time = 0;

  const draw = (): Readout => {
    const now = magnusForce(v.speed, v.spin);
    const weight = BALL.mass * 9.80665;
    const swirl = Math.sign(v.spin) * Math.min(1.3, now.ratio * 2.2); // strength of the drawn circulation

    kit.clear();
    const R = 26;
    // smooth flow around a turning cylinder, traced in small steps
    const flow = ([x, y]: [number, number]): [number, number] => {
      const r2 = x * x + y * y;
      const r4 = r2 * r2;
      return [1 - (x * x - y * y) / r4 + (swirl * y) / r2, (-2 * x * y) / r4 - (swirl * x) / r2];
    };
    for (let i = 0; i < 11; i += 1) {
      let p: [number, number] = [-3.7, -2.75 + i * 0.55];
      const path: [number, number][] = [p];
      for (let k = 0; k < 230 && p[0] < 3.7; k += 1) {
        const a = flow(p);
        const b = flow([p[0] + a[0] * 0.02, p[1] + a[1] * 0.02]);
        p = [p[0] + b[0] * 0.04, p[1] + b[1] * 0.04];
        if (Math.hypot(p[0], p[1]) < 1.02) break;
        path.push(p);
      }
      const points = path.filter(([, y]) => Math.abs(y) < 3.3).map(([x, y]): Vec3 => [x * R, y * R, 0]);
      view.line(points, COLORS.air, 1.1, { opacity: 0.55, bias: -60 });
      for (let k = 0; k < 3; k += 1) {
        const at = Math.floor(((time * (0.12 + v.speed / 90) + k / 3 + i * 0.09) % 1) * path.length);
        const q = path[Math.min(path.length - 1, at)];
        if (Math.abs(q[1]) < 3.3) view.ball([q[0] * R, q[1] * R, 0], 2.1, COLORS.air, { bias: 50 });
      }
    }
    view.ball([0, 0, 0], R - 1, COLORS.ball, { bias: 0 });
    const turn = -time * v.spin * 0.45;
    for (let i = 0; i < 5; i += 1) {
      const a = turn + (i * 2 * Math.PI) / 5;
      const spot = Array.from({ length: 6 }, (_, k): Vec3 => [14 * Math.cos(a) + 5 * Math.cos(a + (k * Math.PI) / 3), 14 * Math.sin(a) + 5 * Math.sin(a + (k * Math.PI) / 3), 20]);
      view.face(spot, '#1e293b', { bias: 30 });
    }
    if (v.spin !== 0) {
      const way = Math.sign(v.spin);
      const arc = Array.from({ length: 13 }, (_, i): Vec3 => { const a = Math.PI / 2 + way * (0.8 - i * 0.13); return [33 * Math.cos(a), 33 * Math.sin(a), 0]; });
      view.line(arc, COLORS.path, 2.4, { bias: 90 });
      view.arrow(arc[11], arc[12], COLORS.path, 4, { bias: 91 });
      view.ball(arc[12], 3, COLORS.path, { bias: 92 });
      const long = Math.max(8, Math.min(52, Math.abs(now.force) * 12));
      view.arrow([0, 0, 28], [0, way * (long + 24), 28], COLORS.force, 6, { bias: 120 });
    }
    view.paint(kit.layer);

    const top = niceMax(magnusForce(v.speed, 15).force);
    const { X, Y } = axes(kit, GRAPH, 15, top, 'putaran per detik', 'gaya Magnus (N)');
    kit.path(`M ${Array.from({ length: 31 }, (_, i) => i / 2).map((s) => `${X(s).toFixed(1)} ${Y(magnusForce(v.speed, s).force).toFixed(1)}`).join(' L ')}`, COLORS.force, 2);
    kit.circle(X(Math.abs(v.spin)), Y(Math.abs(now.force)), 4.5, '#ffffff', '#0f172a');
    kit.text(12, 18, `Bola ${formatNumber(v.speed, 0)} m/s ke kiri`, 'k-strong');
    kit.text(388, 18, `${formatNumber(Math.abs(now.force), 2)} N`, 'k-strong', 'end', COLORS.force);
    kit.text(12, 34, `${formatNumber(Math.abs(v.spin), 0)} putaran per detik`, 'k-text');
    kit.text(200, 272, v.spin === 0 ? 'Tanpa putaran, udara lewat atas dan bawah sama saja' : v.spin > 0 ? 'Udara dibelokkan ke bawah, bola terdorong ke atas' : 'Udara dibelokkan ke atas, bola terdorong ke bawah', 'k-strong', 'middle', v.spin === 0 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Dilihat bersama bola, jadi udaranya yang tampak bergerak.', 'k-muted', 'middle');
    return {
      formulaHtml: `F = ½ ρ v² A C = ½ × 1,225 × ${formatNumber(v.speed, 0)}² × 0,038 × ${formatNumber(now.coefficient, 3)} = <b>${formatNumber(Math.abs(now.force), 2)} N</b>`,
      items: [
        { label: 'Laju permukaan dibanding laju bola', value: formatNumber(now.ratio, 2), unit: '' },
        { label: 'Dibanding berat bola', value: formatNumber((100 * Math.abs(now.force)) / weight, 0), unit: '%' },
      ],
      note: 'Garis alirannya untuk udara ideal tanpa gesekan; di belakang bola sebenarnya ada olakan. C memakai rumus praktis bola olahraga. Pada bola yang sangat halus gayanya bisa berbalik arah.',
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
