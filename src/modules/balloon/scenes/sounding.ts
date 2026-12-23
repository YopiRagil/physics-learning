// Lanjut level: a weather balloon grows while it rises into thin air and bursts at its largest diameter.
import { burstHeight, gasDiameter, gasLift, GASES, soundingFlight, standardAir, type GasKey, type RiseSample } from '../../../core/physics/balloon';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, skin, stage } from './view';

interface Values {
  diameter: number;
  mass: number;
  burst: number;
  gas: GasKey;
}

const PLAY = 11;
const POP = 0.5; // s on screen in which the burst is shown
const PX = 13; // px per metre of balloon diameter
const GRAPH = { x: 268, y: 62, width: 116, height: 54 };
const SIZE = { x: 268, y: 178, width: 116, height: 44 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 142, scale: 1, yaw: 0.3, pitch: 0.12 };
  const { kit, view, svg } = stage(host, 'Balon cuaca yang mengembang saat naik lalu pecah, dan grafik ketinggian serta garis tengahnya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { diameter: 1.5, mass: 1, burst: 7, gas: 'helium' };
  let run: RiseSample[] = [];
  let played = 0;

  const flies = () => run.length > 1;

  const draw = (): Readout => {
    const last = run[run.length - 1];
    const rising = Math.min(1, played / (PLAY - POP));
    // equal steps of real time on screen
    const target = rising * last.time;
    const now = run.find((p) => p.time >= target - 1e-6) ?? last;
    const popped = flies() && played > PLAY - POP;
    const here = standardAir(now.height);
    const size = gasDiameter(v.diameter, now.height);
    const lift = gasLift(v.diameter, v.gas);
    const top = burstHeight(v.diameter, v.burst);

    kit.clear();
    // the sky darkens with the air above
    const light = (here.pressure / 101325) ** 0.5;
    kit.rect(4, 42, 226, 212, `rgb(${Math.round(8 + 40 * light)},${Math.round(14 + 88 * light)},${Math.round(34 + 130 * light)})`, 'none', 4);
    const radius = (size * PX) / 2;
    const box: Vec3 = [0, -78, 0];
    if (popped) {
      const spread = 1 + 0.5 * ((played - (PLAY - POP)) / POP);
      for (let i = 0; i < 14; i += 1) {
        const a = i * 2.39996;
        const u = 1 - (2 * (i + 0.5)) / 14;
        const r = Math.sqrt(1 - u * u);
        const p = (k: number): Vec3 => [radius * k * r * Math.cos(a), 12 + radius * k * u, radius * k * r * Math.sin(a)];
        view.line([p(0.8 * spread), p(spread)], '#f8fafc', 3);
      }
    } else {
      skin(view, [0, 12, 0], radius, 0.35, ['#e2e8f0', '#cbd5e1'], 0.9);
      view.line([[0, 12 - radius * 1.1, 0], [0, -72, 0]], '#e2e8f0', 1, { bias: 2 });
    }
    view.box(box, [13, 12, 13], '#f59e0b', { bias: 6 });
    if (!popped) view.label(box, 'k-text', 'alat ukur', { dx: 14, dy: 4, anchor: 'start' });
    view.paint(kit.layer);

    if (flies()) {
      const minutes = niceMax(last.time / 60);
      const high = niceMax(top / 1000);
      const g1 = axes(kit, GRAPH, minutes, high, 'waktu (menit)', 'ketinggian (km)');
      const shown = run.filter((p) => p.time <= now.time);
      const every = shown.filter((_, i) => i % 4 === 0 || i === shown.length - 1);
      if (every.length > 1) kit.path(`M ${every.map((p) => `${g1.X(p.time / 60).toFixed(1)} ${g1.Y(p.height / 1000).toFixed(1)}`).join(' L ')}`, COLORS.air, 2);
      kit.circle(g1.X(now.time / 60), g1.Y(now.height / 1000), 3.5, '#ffffff', '#0f172a');
      const g2 = axes(kit, SIZE, high, niceMax(v.burst), 'ketinggian (km)', 'garis tengah (m)');
      const grow = Array.from({ length: 51 }, (_, i) => (top * i) / 50).map((h) => `${g2.X(h / 1000).toFixed(1)} ${g2.Y(gasDiameter(v.diameter, h)).toFixed(1)}`);
      kit.path(`M ${grow.join(' L ')}`, COLORS.hot, 2);
      kit.circle(g2.X(now.height / 1000), g2.Y(size), 3.5, '#ffffff', '#0f172a');
    }

    kit.text(12, 18, `${formatFixed(now.height / 1000, 1)} km, garis tengah ${formatFixed(size, 2)} m`, 'k-strong');
    kit.text(388, 18, `${formatNumber(now.time / 60, 0)} menit`, 'k-text', 'end');
    kit.text(12, 34, `${formatNumber(here.temperature - 273.15, 0)} °C, ${formatNumber(here.pressure / 100, here.pressure < 10000 ? 1 : 0)} hPa, naik ${formatFixed(now.speed, 1)} m/s`, 'k-text');
    const status = !flies() ? 'Daya angkat kurang dari beban: tidak terbang' : popped ? `Pecah di ${formatFixed(top / 1000, 1)} km` : `Akan pecah di ${formatFixed(top / 1000, 1)} km`;
    kit.text(200, 272, status, 'k-strong', 'middle', flies() ? COLORS.hot : COLORS.load);
    kit.text(200, 288, 'Ukuran balon berskala satu sama lain. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `d = d₀ (ρ₀ / ρ)<sup>1/3</sup>; pecah saat ρ = ρ₀ (d₀ / d<sub>pecah</sub>)³ = <b>${formatNumber(standardAir(top).density, 4)} kg/m³</b>`,
      items: [
        { label: `Daya angkat ${GASES[v.gas].name.toLowerCase()}`, value: formatFixed(lift, 2), unit: 'kg' },
        { label: 'Ketinggian pecah', value: flies() ? formatFixed(top / 1000, 1) : 'tidak terbang', unit: flies() ? 'km' : '' },
        { label: 'Lama naik', value: flies() ? formatNumber(last.time / 60, 0) : '–', unit: flies() ? 'menit' : '' },
        { label: 'Kelajuan naik: awal; akhir', value: flies() ? `${formatFixed(run[0].speed, 1)}; ${formatFixed(last.speed, 1)}` : '–', unit: flies() ? 'm/s' : '' },
        { label: 'Volume menjadi', value: flies() ? formatNumber((v.burst / v.diameter) ** 3, 0) : '–', unit: flies() ? 'kali' : '' },
      ],
      note: 'Suhu gas dianggap sama dengan udara di sekitarnya, karet tidak menambah tekanan, dan balon bulat dengan koefisien hambat 0,47. Atmosfer standar internasional, tanpa angin.',
      done: played >= PLAY || !flies(),
    };
  };

  return {
    update(values) {
      v = values;
      run = soundingFlight(v.diameter, v.gas, v.mass, v.burst);
      played = 0;
      return draw();
    },
    tick(dt) {
      if (played >= PLAY) played = 0;
      played = Math.min(PLAY, played + dt);
      return draw();
    },
    reset() {
      played = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
