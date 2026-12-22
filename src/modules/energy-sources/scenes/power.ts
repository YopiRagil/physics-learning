// Menengah level: electric power from a solar panel, a wind turbine or a water turbine, computed from its sliders,
// in 3D. Played, light, wind or water drives the plant and the energy E = P t adds up (1 s on screen is 1 minute). The turning speed of
// the wind turbine follows the usual tip-speed ratio, slowed down by a fixed factor; the water wheel is only a sketch.
import { hydroPower, solarPower, windPower } from '../../../core/physics/energy-sources';
import { formatFixed, formatNumber } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, createView3d, type Camera, type Vec3 } from '../../../core/view3d';

/** Assumed example average use of one house, W. */
const HOUSE_POWER = 450;
/** Tip speed over wind speed of a typical three-blade turbine, and the slow motion of the rotor on screen. */
const TIP_RATIO = 7;
const ROTOR_SLOWDOWN = 4;
const MAX_TURN = 4; // rad/s on screen, so that short blades do not flicker
const SPECKS = 26;

export interface PowerValues {
  source: string;
  area: number;
  irradiance: number;
  speed: number;
  radius: number;
  flow: number;
  head: number;
}

export function createScene(host: HTMLElement): Scene<PowerValues> {
  const kit = createKit(host, 'Daya listrik yang dihasilkan sumber terpilih dan perkiraan jumlah rumah yang bisa dipasok');
  const svg = kit.layer.ownerSVGElement as SVGSVGElement;
  const camera: Camera = { cx: 200, cy: 226, scale: 1, yaw: 0.75, pitch: 0.28 };
  const view = createView3d(camera, (_layer, cls, x, y, content, anchor = 'start', fill) => kit.text(x, y, content, cls, anchor, fill));
  const orbit = attachOrbit(svg, camera, () => render());

  /** Even spread of the numbers 0 to 1 for speck i. */
  const spread = (i: number, step: number) => (i * step) % 1;

  function drawSolar(area: number, irradiance: number): void {
    // the panel is drawn with its real proportions between small and large areas, tilted toward the sun on the left
    const side = 34 + 5 * Math.sqrt(area);
    const [cos, sin] = [Math.cos(0.85), Math.sin(0.85)];
    const middle: Vec3 = [66, 48, 0];
    const at = (a: number, b: number): Vec3 => [middle[0] + a * cos, middle[1] + a * sin, b];
    const h = side / 2;
    view.face([at(-h, -h), at(h, -h), at(h, h), at(-h, h)], '#1d4ed8', { stroke: '#93c5fd' });
    for (let i = 1; i < 4; i += 1) {
      const c = -h + (side * i) / 4;
      view.line([at(c, -h), at(c, h)], '#93c5fd', 1, { bias: 1 });
      view.line([at(-h, c), at(h, c)], '#93c5fd', 1, { bias: 1 });
    }
    view.line([[middle[0], 0, 0], middle], '#cbd5e1', 5, { bias: -60 });
    // rays arrive at right angles to the panel; their number follows the irradiance
    const rays = Math.round(irradiance / 50);
    for (let i = 0; i < rays; i += 1) {
      const [a, b] = [(spread(i, 0.618034) - 0.5) * side, (spread(i, 0.754878) - 0.5) * side];
      const way = 150 * (1 - ((time * 0.5 + spread(i, 0.56984)) % 1));
      const p = (r: number): Vec3 => [at(a, b)[0] - sin * r, at(a, b)[1] + cos * r, b];
      view.line([p(way), p(way + 12)], '#facc15', 2.2, { bias: 60 });
    }
    const sun: Vec3 = [middle[0] - sin * 185, middle[1] + cos * 185, 0]; // straight in front of the panel, not to scale
    view.ball(sun, 18, '#facc15');
    view.label(sun, 'k-muted', 'Matahari', { dy: 32 });
  }

  function drawWind(speed: number, radius: number): void {
    const blade = 18 + 0.95 * radius;
    const hub: Vec3 = [0, 112, 0];
    view.line([[-6, 0, 0], [-6, 112, 0]], '#cbd5e1', 6, { bias: -20 });
    view.box([-10, 112, 0], [22, 9, 9], '#e2e8f0');
    const pace = Math.min(MAX_TURN, (TIP_RATIO * speed) / radius / ROTOR_SLOWDOWN);
    for (let i = 0; i < 3; i += 1) {
      const turn = pace * time + (2 * Math.PI * i) / 3;
      const p = (r: number, off: number): Vec3 => [4, hub[1] + r * Math.cos(turn) - off * Math.sin(turn), r * Math.sin(turn) + off * Math.cos(turn)];
      view.face([p(0, -2.5), p(blade * 0.25, -4), p(blade, 0), p(blade * 0.25, 2), p(0, 2.5)], '#e2e8f0', { bias: 10, stroke: '#94a3b8' });
    }
    const ring = Array.from({ length: 41 }, (_, i): Vec3 => [4, hub[1] + blade * Math.cos((2 * Math.PI * i) / 40), blade * Math.sin((2 * Math.PI * i) / 40)]);
    view.line(ring, '#64748b', 1, { dash: '3 4', bias: 5 });
    view.ball([6, 112, 0], 5, '#f8fafc', { bias: 20 });
    // the wind blows from the front (+x) and is slower behind the rotor because the turbine took energy from it
    for (let i = 0; i < SPECKS; i += 1) {
      const angle = 2 * Math.PI * spread(i, 0.618034);
      const r = blade * Math.sqrt(spread(i, 0.754878));
      const way = (time * speed * 0.035 + spread(i, 0.56984)) % 1;
      const x = 165 - 330 * way;
      const length = 4 + speed * (x > 0 ? 2 : 1.3);
      view.line([[x, hub[1] + r * Math.cos(angle), r * Math.sin(angle)], [x + length, hub[1] + r * Math.cos(angle), r * Math.sin(angle)]], '#38bdf8', 1.8, { opacity: 0.8 });
    }
  }

  function drawHydro(flow: number, head: number): void {
    const top = 28 + 0.8 * head;
    const wide = 3 + flow / 7;
    view.box([-120, top / 2, 0], [100, top, 70], '#57534e', { bias: -100 });
    view.box([-122, top + 5, 0], [84, 10, 56], '#38bdf8', { bias: -40 });
    view.line([[-72, top, 0], [40, 16, 0]], '#475569', wide + 5, { bias: 10 });
    view.line([[-72, top, 0], [40, 16, 0]], '#0ea5e9', wide, { bias: 11 });
    for (let i = 0; i < 9; i += 1) {
      const s = ((time * 0.45 + i / 9) % 1) ** 1.5; // the water speeds up on the way down
      view.ball([-72 + 112 * s, top - (top - 16) * s, 0], Math.min(3.4, wide / 2), '#e0f2fe', { bias: 14 });
    }
    view.wheel([58, 22, 0], 20, 14, '#94a3b8', { turn: -time * 2.4, bias: 20 });
    view.box([58, 22, -26], [22, 24, 26], '#334155', { bias: 5 });
    for (let i = 0; i < 12; i += 1) {
      const s = (time * 0.35 + i / 12) % 1;
      view.ball([78 + 96 * s, 2, (spread(i, 0.618034) - 0.5) * 22], 2.2, '#38bdf8');
    }
    view.line([[-176, 16, 40], [-176, top + 10, 40]], '#e2e8f0', 1.2, { dash: '3 3', bias: 200 });
    view.label([-176, (top + 26) / 2, 40], 'k-text', `h = ${head} m`, { dx: 6, anchor: 'start' });
  }

  let readout: Readout;
  let v: PowerValues;
  let time: number = 0; // s since Mulai
  const render = (): Readout => {
    let power: number;
    let formula: string;
    let title: string;
    if (v.source === 'solar') {
      power = solarPower(v.irradiance, v.area);
      title = `Panel surya ${v.area} m², cahaya ${v.irradiance} W/m²`;
      formula = `P = η × G × A = 0,2 × ${v.irradiance} × ${v.area}`;
    } else if (v.source === 'wind') {
      power = windPower(v.speed, v.radius);
      title = `Turbin angin, jari-jari ${v.radius} m, angin ${formatNumber(v.speed, 1)} m/s`;
      formula = `P = ½ρπr²v³ × Cp = ½ × 1,225 × π × ${v.radius}² × ${formatNumber(v.speed, 1)}³ × 0,4`;
    } else {
      power = hydroPower(v.flow, v.head);
      title = `Turbin air, debit ${v.flow} m³/s, tinggi ${v.head} m`;
      formula = `P = η ρ g Q h = 0,9 × 1000 × 9,81 × ${v.flow} × ${v.head}`;
    }
    const kw = power / 1000;
    const houses = Math.floor(power / HOUSE_POWER);
    const shown = kw >= 1000 ? `${formatNumber(kw / 1000, 2)} MW` : `${formatNumber(kw, 1)} kW`;

    kit.clear();
    kit.text(8, 18, title, 'k-strong');
    view.face([[-190, 0, -60], [190, 0, -60], [190, 0, 60], [-190, 0, 60]], '#1e3a2f', { bias: -1000 });
    if (v.source === 'solar') drawSolar(v.area, v.irradiance);
    else if (v.source === 'wind') drawWind(v.speed, v.radius);
    else drawHydro(v.flow, v.head);
    view.paint(kit.layer);
    // energy so far: 1 s on screen stands for 1 minute
    const energy = (kw * time) / 60;
    kit.text(392, 36, time > 0 ? `${formatNumber(time, 0)} menit: E = P t = ${energy >= 1000 ? `${formatNumber(energy / 1000, 2)} MWh` : `${formatNumber(energy, 2)} kWh`}` : 'Geser gambar untuk memutar.', 'k-muted', 'end');
    kit.text(200, 262, `Daya: ${shown}`, 'k-strong', 'middle');
    kit.text(200, 282, `Setara sekitar ${formatNumber(houses, 0)} rumah (contoh: 450 W per rumah)`, 'k-muted', 'middle');
    readout = {
      formulaHtml: `${formula} = <b>${shown}</b>`,
      items: [
        { label: 'Daya keluaran (P)', value: formatFixed(kw, 1), unit: 'kW' },
        { label: 'Perkiraan jumlah rumah', value: formatNumber(houses, 0) },
      ],
      note:
        'Daya pada kondisi ini, bukan rata-rata setahun. Turbin angin asli punya kecepatan mulai dan batas daya maksimum. Slider sumber lain diabaikan. Ukuran dan laju putar pada gambar hanya ilustrasi; 1 detik di layar dihitung sebagai 1 menit untuk energi.',
    };
    return readout;
  };

  return {
    update(next: PowerValues) {
      v = next;
      time = 0;
      return render();
    },
    tick(dt) {
      time = time + dt;
      return render();
    },
    reset() {
      time = 0;
      orbit.reset();
      if (v) render();
    },
    destroy() {
      kit.destroy();
    },
  };
}
