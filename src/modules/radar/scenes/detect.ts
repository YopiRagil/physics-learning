// Lanjut level: echo power falls with the fourth power of distance, and the curved Earth hides low targets.
import { EARTH, echoPower, horizon, NOISE, RADAR, reach, TARGETS } from '../../../core/physics/radar';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, shade, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, plane, ring, stage } from './view';

interface Values {
  target: string;
  power: number; // kW
  distance: number; // km
  height: number; // m
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 172, scale: 1, yaw: 0.14, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Radar di permukaan Bumi yang melengkung, pesawat yang jauh, dan grafik kuat gema terhadap jarak', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { target: 'fighter', power: 1300, distance: 100, height: 3000 };
  let time = 0;

  const draw = (): Readout => {
    const target = TARGETS[v.target];
    const far = reach(v.power * 1000, target.area);
    const line = horizon(RADAR.mast, v.height);
    const R = v.distance * 1000;
    const above = 10 * Math.log10(echoPower(v.power * 1000, target.area, R) / NOISE);
    const loud = R <= far;
    const clear = R <= line;

    // parabolic dish that looks along +x
    const bowl = (x: number, y: number, radius: number, deep: number, bias: number) => {
      for (let k = 0; k < 4; k += 1) {
        const [a, b] = [k / 4, (k + 1) / 4];
        const inner = ring(x + deep * a * a, y, 0, radius * a, 16);
        const outer = ring(x + deep * b * b, y, 0, radius * b, 16);
        for (let i = 0; i < 16; i += 1) view.face([inner[i], inner[i + 1], outer[i + 1], outer[i]], shade(COLORS.dish, 0.55 + 0.35 * b * (0.6 + 0.4 * Math.cos((i * Math.PI) / 8))), { bias });
      }
    };

    kit.clear();
    // ground of a 4/3 Earth; the height is stretched
    const px = (m: number) => -78 + (m / 300000) * 160;
    const up = (m: number) => -20 + m * 0.0062;
    const sink = (m: number) => -(m * m) / (2 * EARTH);
    const steps = Array.from({ length: 31 }, (_, i) => (i * 310000) / 30);
    const ground = [-12000, ...steps];
    for (let i = 0; i < ground.length - 1; i += 1) {
      const [a, b] = [ground[i], ground[i + 1]];
      const [ya, yb] = [up(sink(a)), up(sink(b))];
      view.face([[px(a), ya, -30], [px(b), yb, -30], [px(b), yb, 30], [px(a), ya, 30]], COLORS.ground, { bias: -400 });
      view.face([[px(a), ya, 30], [px(b), yb, 30], [px(b), -64, 30], [px(a), -64, 30]], '#14532d', { bias: -390 });
    }
    view.cylinder([px(0) - 3, up(0), 0], 3, 12, COLORS.mast, { bias: 0 });
    bowl(px(0) - 4, up(0) + 18, 9, 4, 20);
    const mouth: Vec3 = [px(0), up(0) + 18, 0];
    const spot: Vec3 = [px(R), up(sink(R) + v.height), 0];
    const toward = (p: number): Vec3 => [mouth[0] + (spot[0] - mouth[0]) * p, mouth[1] + (spot[1] - mouth[1]) * p, 0];
    const stop = clear ? 1 : Math.min(0.97, Math.sqrt(2 * EARTH * RADAR.mast) / R + 0.12);
    view.line([mouth, toward(stop)], clear ? COLORS.wave : COLORS.warn, 1.4, { opacity: 0.7, dash: clear ? '' : '4 3', bias: 40 });
    const strong = Math.max(0.12, Math.min(1, above / 40));
    for (let i = 0; i < 5; i += 1) {
      const p = (time * 0.4 + i / 5) % 1;
      if (p < stop) view.ball(toward(p), 2.4, COLORS.wave, { opacity: 1 - 0.6 * p, bias: 60 });
      if (clear) { const q = toward(1 - p); view.ball([q[0], q[1] - 4, q[2]], 2, COLORS.echo, { opacity: strong * (1 - 0.6 * p), bias: 61 }); }
    }
    if (v.target === 'bird') {
      view.ball(spot, 2.4, '#e2e8f0', { bias: 80 });
      for (const side of [-1, 1]) view.line([spot, [spot[0] + 1, spot[1] + 3 + 2 * Math.sin(time * 9), side * 8]], '#e2e8f0', 2, { bias: 79 });
    } else plane(view, spot, v.target === 'cargo' ? 13 : 9, v.target === 'stealth' ? '#64748b' : COLORS.plane, 80);
    view.label(spot, 'k-text', `${formatNumber(v.height, 0)} m`, { dy: -14 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 300, 80, 'jarak (km)', 'gema di atas derau (dB)');
    const db = (km: number) => 10 * Math.log10(echoPower(v.power * 1000, target.area, km * 1000) / NOISE);
    kit.path(`M ${Array.from({ length: 75 }, (_, i) => 4 + i * 4).map((km) => `${X(km).toFixed(1)} ${Y(Math.max(0, Math.min(80, db(km)))).toFixed(1)}`).join(' L ')}`, COLORS.echo, 2);
    kit.line(276, Y(13), 384, Y(13), COLORS.warn, 1, '4 3');
    if (line < 300000) kit.line(X(line / 1000), 66, X(line / 1000), 196, '#7dd3fc', 1, '3 3');
    kit.circle(X(v.distance), Y(Math.max(0, Math.min(80, above))), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'jingga: batas, biru: cakrawala', 'k-muted', 'middle');

    kit.text(12, 18, `${target.name}, ${formatNumber(v.distance, 0)} km`, 'k-strong');
    kit.text(388, 18, clear && loud ? 'terdeteksi' : 'tidak terdeteksi', 'k-strong', 'end', clear && loud ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `daya puncak ${formatNumber(v.power, 0)} kW`, 'k-text');
    kit.text(200, 272, !clear ? 'Tersembunyi di balik lengkung Bumi' : loud ? 'Gemanya cukup kuat dan tidak terhalang' : 'Gemanya tenggelam di dalam derau penerima', 'k-strong', 'middle', clear && loud ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Tinggi dan lengkung Bumi digambar jauh lebih besar.', 'k-muted', 'middle');
    return {
      formulaHtml: `P = P<sub>t</sub> G² λ² σ / [(4π)³ R⁴] = <b>${formatNumber(echoPower(v.power * 1000, target.area, R) * 1e15, 3)} × 10<sup>−15</sup> W</b>`,
      items: [
        { label: 'Jangkauan karena kuat gema', value: formatNumber(far / 1000, 0), unit: 'km' },
        { label: 'Batas karena lengkung Bumi', value: formatNumber(line / 1000, 0), unit: 'km' },
        { label: 'Luas pantul radar', value: formatNumber(target.area, 3), unit: 'm²' },
      ],
      note: 'Radar 2,8 GHz dengan antena 34 dB di menara 20 m. Lebar pita 1 MHz, derau penerima, dan batas 13 dB adalah nilai contoh. Radar sebenarnya menjumlahkan banyak pulsa sehingga jangkauannya lebih jauh. Cuaca dan pantulan tanah tidak dihitung.',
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
