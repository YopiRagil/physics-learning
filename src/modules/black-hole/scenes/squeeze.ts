// Dasar level: a body is squeezed to a chosen multiple of its Schwarzschild radius and its escape speed is compared with an
// imaginary rocket (0.01 c) and with light. The drawn radius is logarithmic, because the real range spans nine powers of ten.
import { formatFixed } from '../../../core/format';
import { SOLAR_MASS, escapeSpeed, schwarzschildRadius } from '../../../core/physics/blackhole';
import { SPEED_OF_LIGHT } from '../../../core/physics/constants';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, ballCircles, createStage, drawHole, facing, lengthParts, lengthText, sig4 } from './view';

interface SqueezeValues {
  body: string;
  shrink: string;
}

interface SqueezeBody {
  name: string;
  mass: number; // kg
  radius: number; // m
  color: string;
}

const BODIES: Record<string, SqueezeBody> = {
  earth: { name: 'Bumi', mass: 5.972e24, radius: 6371e3, color: '#3b82f6' },
  sun: { name: 'Matahari', mass: SOLAR_MASS, radius: 696000e3, color: '#eab308' },
  star10: { name: 'Bintang 10 massa Matahari', mass: 10 * SOLAR_MASS, radius: 4e9, color: '#93c5fd' },
};

const ROCKET_SPEED = 0.01 * SPEED_OF_LIGHT; // imaginary rocket, launched once without further thrust
const HORIZON_PX = 12;
const DECADE_PX = 6.4;
const BAR_X = 35;
const BAR_DECADE = 66; // px per power of ten of v/c, from 10^-5 to 1
const BAR_Y = 258;

const drawnRadius = (x: number): number => HORIZON_PX + DECADE_PX * Math.log10(x);
const barX = (beta: number): number => BAR_X + BAR_DECADE * (Math.log10(beta) + 5);

export function createScene(host: HTMLElement): Scene<SqueezeValues> {
  // World origin: the centre of the body.
  const camera: Camera = { cx: 95, cy: 130, scale: 1, yaw: 0, pitch: 0.24 };
  const stage = createStage(host, 'Benda yang dimampatkan, dengan panah roket dan cahaya yang lolos atau tidak, serta batang laju lepas', camera);
  const { view } = stage;
  const orbit = attachOrbit(stage.svg, camera, () => void draw(values), { yaw: 0.7, pitch: [0.1, 0.7] });

  function draw({ body, shrink }: SqueezeValues): Readout {
    const b = BODIES[body] ?? BODIES.sun;
    const rs = schwarzschildRadius(b.mass);
    const original = shrink === 'asli';
    const radius = original ? b.radius : Number(shrink) * rs;
    const x = radius / rs;
    const isHole = shrink === '1';
    const speed = escapeSpeed(b.mass, radius);
    const beta = speed / SPEED_OF_LIGHT;
    const rocketEscapes = ROCKET_SPEED > speed;
    const r = drawnRadius(x);

    stage.clear();
    stage.label(200, 17, `${b.name}: radius ${lengthText(radius)}`, 'bh-strong', 'middle');
    const center = [0, 0, 0] as const;
    if (!original) {
      const real = drawnRadius(b.radius / rs);
      ballCircles(view, center, real, '#64748b', -1, { dash: '3 4', bias: -500 });
      ballCircles(view, center, real, '#64748b', 1, { dash: '3 4', bias: 100 });
    }
    if (isHole) drawHole(view, camera, center, r);
    else {
      view.ball(center, r, b.color);
      ballCircles(view, center, r, '#0f172a', 1, { opacity: 0.35, bias: 10 });
      // the Schwarzschild radius, seen through the body
      view.face(facing(camera, center, HORIZON_PX), '#0f172a', { opacity: 0.35, stroke: 'none', bias: 200 });
      view.line(facing(camera, center, HORIZON_PX), '#c2410c', 2, { bias: 210 });
    }

    if (rocketEscapes) {
      view.arrow([0, r + 2, 0], [0, r + 34, 0], COLORS.rocket, 3, { bias: 300 });
    } else {
      // up on one side, back down on the other
      view.line(Array.from({ length: 17 }, (_, i) => {
        const a = Math.PI - (Math.PI * i) / 16;
        return [7 * Math.cos(a), r + 1 + 25 * Math.sin(a), 0] as const;
      }), COLORS.trapped, 2, { bias: 300 });
      view.arrow([7, r + 11, 0], [7, r, 0], COLORS.trapped, 2, { bias: 301 });
    }
    view.label([0, r, 0], 'bh-muted', 'roket', { dx: 14, dy: -17, anchor: 'start', fill: rocketEscapes ? COLORS.rocket : COLORS.trapped });
    if (isHole) {
      view.line([[r + 5, -9, 0], [r + 5, 9, 0]], COLORS.trapped, 3, { bias: 300 });
      view.label([r, 0, 0], 'bh-muted', 'cahaya tertahan', { dx: 11, dy: 4, anchor: 'start', fill: COLORS.trapped });
    } else {
      view.arrow([r + 2, 0, 0], [r + 42, 0, 0], COLORS.light, 3, { bias: 300 });
      view.label([r + 22, 0, 0], 'bh-muted', 'cahaya', { dy: -8, fill: COLORS.light });
    }
    view.paint(stage.layer);
    stage.label(95, 217, 'Jingga: r_{s}. Putus-putus: ukuran asli.', 'bh-muted', 'middle');

    const rows: [string, string, string?][] = [
      ['Laju lepas', `${sig4(speed / 1000)} km/s`],
      ['Dibanding laju cahaya', `${sig4(beta * 100)} % c`],
      ['Roket khayal 0,01 c', rocketEscapes ? 'lolos' : 'jatuh kembali', rocketEscapes ? COLORS.rocket : COLORS.trapped],
      ['Cahaya', isHole ? 'tidak lolos' : 'lolos', isHole ? COLORS.trapped : COLORS.light],
    ];
    rows.forEach(([name, value, color], i) => {
      stage.label(240, 52 + i * 41, name, 'bh-muted');
      stage.label(240, 67 + i * 41, value, 'bh-strong', 'start', color);
    });

    stage.label(BAR_X, BAR_Y - 9, 'Laju lepas (skala logaritmik)', 'bh-muted');
    stage.rect(BAR_X, BAR_Y, 5 * BAR_DECADE, 10, '#1e293b', '#475569', 2);
    stage.rect(BAR_X, BAR_Y, barX(beta) - BAR_X, 10, isHole ? COLORS.trapped : COLORS.near, 'none', 2);
    ['10⁻⁵ c', '10⁻⁴ c', '10⁻³ c', '0,01 c', '0,1 c', 'c'].forEach((tick, i) => {
      const tx = BAR_X + i * BAR_DECADE;
      stage.line(tx, BAR_Y + 10, tx, BAR_Y + 15, '#94a3b8', 1);
      stage.label(tx, BAR_Y + 27, tick, 'bh-muted', 'middle');
    });
    stage.line(barX(0.01), BAR_Y - 5, barX(0.01), BAR_Y + 10, COLORS.rocket, 2);
    stage.label(barX(0.01), BAR_Y - 9, 'roket', 'bh-muted', 'middle', COLORS.rocket);
    stage.label(barX(1), BAR_Y - 9, 'cahaya', 'bh-muted', 'middle', COLORS.light);

    const size = lengthParts(radius);
    const horizon = lengthParts(rs);
    let note: string;
    if (isHole) {
      note = 'Radiusnya sama dengan radius Schwarzschild: laju lepas mencapai c, dan menurut relativitas umum cahaya pun tidak lolos. Tidak ada benda yang bisa bertahan diam pada ukuran ini; semuanya runtuh ke dalam dan menjadi lubang hitam.';
    } else if (original) {
      note = `Pada ukuran aslinya ${b.name} jauh lebih besar daripada radius Schwarzschild-nya, jadi laju lepasnya jauh di bawah c.`;
    } else {
      note = 'Massanya tetap, hanya radiusnya yang mengecil. Laju lepas naik, tetapi masih di bawah c sehingga cahaya tetap lolos.';
    }
    return {
      formulaHtml:
        'v<sub>lepas</sub> = √(2GM / R),  r<sub>s</sub> = 2GM / c²<br>' +
        `R = ${size.value} ${size.unit} → v<sub>lepas</sub> = <b>${sig4(speed / 1000)} km/s</b>`,
      items: [
        { label: 'Massa (M)', value: sig4(b.mass), unit: 'kg' },
        { label: 'Radius sekarang (R)', ...size },
        { label: 'Radius Schwarzschild (rₛ)', ...horizon },
        { label: 'R / rₛ', value: sig4(x) },
        { label: 'Laju lepas', value: sig4(speed / 1000), unit: 'km/s' },
        { label: 'Laju lepas dibanding c', value: sig4(beta * 100), unit: '%' },
        { label: 'Laju roket khayal (0,01 c)', value: formatFixed(ROCKET_SPEED / 1000, 0), unit: 'km/s' },
      ],
      note: `${note} Ukuran benda di gambar memakai skala logaritmik.`,
    };
  }

  let values: SqueezeValues = { body: 'sun', shrink: 'asli' };
  return {
    update(next) {
      values = next;
      return draw(values);
    },
    tick: () => draw(values),
    reset() {
      orbit.reset();
      draw(values);
    },
    destroy: stage.destroy,
  };
}
