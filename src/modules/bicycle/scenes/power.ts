// Lanjut level: where the power goes. Air drag wins on flat roads, weight wins uphill.
import { BIKE, powers, steadySpeed } from '../../../core/physics/bicycle';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { bike } from '../../../core/figures3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  power: number; // W
  slope: number; // percent
  wind: number; // m/s, against the rider
}

const RIDER = 65; // kg
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 164, scale: 1, yaw: 0.2, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Sepeda melaju dengan aliran udara di sekitarnya, serta grafik daya terhadap laju', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { power: 150, slope: 0, wind: 0 };
  let time = 0;

  const draw = (): Readout => {
    const mass = RIDER + BIKE;
    const angle = Math.atan(v.slope / 100);
    const speed = steadySpeed(v.power, mass, Math.sin(angle), v.wind);
    const now = powers(speed, mass, Math.sin(angle), v.wind);

    kit.clear();
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    const on = (x: number, up: number, z: number): Vec3 => [x * c - up * s, x * s + up * c, z];
    view.face([on(-106, 0, -30), on(106, 0, -30), on(106, 0, 30), on(-106, 0, 30)], '#475569', { bias: -300 });
    view.face([on(-106, 0, 30), on(106, 0, 30), [106, -34, 30], [-106, -34, 30]], '#4d7c0f', { bias: -280 });
    const way = time * speed;
    for (let i = 0; i < 7; i += 1) {
      const x = 104 - ((way * 13 + i * 30) % 208);
      view.line([on(x, 0.4, 0), on(Math.max(-104, x - 13), 0.4, 0)], '#f1f5f9', 2, { bias: -270 });
    }
    bike(view, [0, 0, 0], 16, way / 0.334, time * 6, angle, 50);
    // air as the rider feels it
    const felt = speed + v.wind;
    for (let i = 0; i < 9; i += 1) {
      const height = 12 + ((i * 0.618) % 1) * 78;
      const x = Math.sign(felt || 1) * (102 - ((time * Math.abs(felt) * 11 + i * 47) % 204));
      const long = Math.min(34, 3 + 2.4 * Math.abs(felt));
      const lift = (q: number) => 9 * Math.exp(-(((q + 6) / 30) ** 2));
      const tail = Math.max(-104, Math.min(104, x + Math.sign(felt || 1) * long));
      if (Math.abs(felt) > 0.4) view.line([on(x, height + lift(x), 20), on((x + tail) / 2, height + lift((x + tail) / 2), 20), on(tail, height + lift(tail), 20)], COLORS.air, 1.8, { bias: 200, opacity: 0.75 });
    }
    view.paint(kit.layer);

    // shares of the power
    const parts: [string, number, string][] = [['udara', now.air, COLORS.air], ['ban', now.rolling, COLORS.roll], ['tanjakan', now.climb, COLORS.climb]];
    const spent = parts.reduce((sum, [, p]) => sum + Math.max(0, p), 0);
    let x = 12;
    for (const [, p, color] of parts) {
      const w = (222 * Math.max(0, p)) / spent;
      kit.rect(x, 226, w, 10, color);
      x += w;
    }
    parts.forEach(([name, , color], i) => {
      kit.circle(18 + i * 66, 247, 3.5, color);
      kit.text(25 + i * 66, 251, name, 'k-muted');
    });

    const reach = niceMax(Math.max(20, speed * 3.6 * 1.25));
    const at = (kmh: number) => powers(kmh / 3.6, mass, Math.sin(angle), v.wind).total;
    const most = niceMax(v.power * 1.4);
    const { X, Y } = axes(kit, GRAPH, reach, most, 'laju (km/jam)', 'daya kayuh (W)');
    kit.path(`M ${Array.from({ length: 101 }, (_, i) => i / 100).map((q) => reach * q).filter((u) => at(u) >= 0 && at(u) <= most).map((u) => `${X(u).toFixed(1)} ${Y(at(u)).toFixed(1)}`).join(' L ')}`, COLORS.good, 2.2);
    kit.line(X(0), Y(v.power), X(reach), Y(v.power), COLORS.chain, 1, '4 4');
    kit.circle(X(speed * 3.6), Y(v.power), 4.5, '#ffffff', '#0f172a');

    const biggest = parts.reduce((a, b) => (b[1] > a[1] ? b : a));
    kit.text(12, 18, `Laju ${formatFixed(speed * 3.6, 1)} km/jam`, 'k-strong', 'start', COLORS.good);
    kit.text(388, 18, `daya ${formatNumber(v.power, 0)} W`, 'k-strong', 'end', COLORS.chain);
    kit.text(12, 34, v.wind === 0 ? 'tanpa angin' : `angin ${v.wind > 0 ? 'dari depan' : 'dari belakang'} ${formatNumber(Math.abs(v.wind), 0)} m/s`, 'k-text');
    kit.text(200, 272, now.climb < 0 ? 'Turunan ikut mendorong sepeda' : biggest[0] === 'udara' ? 'Sebagian besar tenaga habis untuk mendorong udara' : biggest[0] === 'tanjakan' ? 'Sebagian besar tenaga habis untuk naik' : 'Sebagian besar tenaga habis di ban', 'k-strong', 'middle', biggest[2]);
    kit.text(200, 288, 'Biru muda: udara yang dirasakan pengendara.', 'k-muted', 'middle');
    return {
      formulaHtml: `P<sub>udara</sub> = ½ ρ C<sub>d</sub>A (v + w)² v / 0,97 = ½ × 1,225 × 0,6 × ${formatFixed(felt, 1)}² × ${formatFixed(speed, 1)} / 0,97 = <b>${formatFixed(now.air, 0)} W</b>`,
      items: [
        { label: 'Laju tetap', value: formatFixed(speed * 3.6, 1), unit: 'km/jam' },
        { label: 'Melawan udara', value: formatFixed(now.air, 0), unit: 'W' },
        { label: 'Melawan gesekan ban', value: formatFixed(now.rolling, 0), unit: 'W' },
        { label: now.climb < 0 ? 'Didorong turunan' : 'Menaikkan badan dan sepeda', value: formatFixed(Math.abs(now.climb), 0), unit: 'W' },
      ],
      note: 'Pengendara contoh 65 kg dengan sepeda 12 kg, luas hambat 0,6 m² (duduk tegak), dan gesekan guling 0,005. Dayanya diukur di pedal; rantai meneruskan 97%.',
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
