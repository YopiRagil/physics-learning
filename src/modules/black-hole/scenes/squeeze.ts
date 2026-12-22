// Dasar level: a body is squeezed to a chosen multiple of its Schwarzschild radius and its escape speed is compared with an
// imaginary rocket (0.01 c) and with light. The drawn radius is logarithmic, because the real range spans nine powers of ten.
import { formatFixed } from '../../../core/format';
import { SOLAR_MASS, escapeSpeed, schwarzschildRadius } from '../../../core/physics/blackhole';
import { SPEED_OF_LIGHT } from '../../../core/physics/constants';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, createStage, lengthParts, lengthText, sig4 } from './view';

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
const CX = 95;
const CY = 130;
const HORIZON_PX = 12;
const DECADE_PX = 6.4;
const BAR_X = 35;
const BAR_DECADE = 66; // px per power of ten of v/c, from 10^-5 to 1
const BAR_Y = 258;

const drawnRadius = (x: number): number => HORIZON_PX + DECADE_PX * Math.log10(x);
const barX = (beta: number): number => BAR_X + BAR_DECADE * (Math.log10(beta) + 5);

export function createScene(host: HTMLElement): Scene<SqueezeValues> {
  const stage = createStage(host, 'Benda yang dimampatkan, dengan panah roket dan cahaya yang lolos atau tidak, serta batang laju lepas');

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
    const top = CY - r;
    const right = CX + r;

    stage.clear();
    stage.label(200, 17, `${b.name}: radius ${lengthText(radius)}`, 'bh-strong', 'middle');
    if (!original) stage.ring(CX, CY, drawnRadius(b.radius / rs), '#64748b', '3 4', 1);
    stage.circle(CX, CY, r, isHole ? COLORS.hole : b.color);
    stage.ring(CX, CY, HORIZON_PX, isHole ? COLORS.horizon : '#c2410c', undefined, 2);

    if (rocketEscapes) {
      stage.arrow(CX, top - 2, CX, top - 34, COLORS.rocket);
    } else {
      stage.path(`M ${CX - 7} ${top + 1} C ${CX - 7} ${top - 32}, ${CX + 7} ${top - 32}, ${CX + 7} ${top - 8}`, COLORS.trapped, 2);
      stage.arrow(CX + 7, top - 11, CX + 7, top, COLORS.trapped, 2);
    }
    stage.label(CX + 14, top - 17, 'roket', 'bh-muted', 'start', rocketEscapes ? COLORS.rocket : COLORS.trapped);
    if (isHole) {
      stage.line(right + 5, CY - 9, right + 5, CY + 9, COLORS.trapped, 3);
      stage.label(right + 11, CY + 4, 'cahaya tertahan', 'bh-muted', 'start', COLORS.trapped);
    } else {
      stage.arrow(right + 2, CY, right + 42, CY, COLORS.light);
      stage.label(right + 22, CY - 8, 'cahaya', 'bh-muted', 'middle', COLORS.light);
    }
    stage.label(CX, 217, 'Jingga: r_{s}. Putus-putus: ukuran asli.', 'bh-muted', 'middle');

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
    reset() {},
    destroy: stage.destroy,
  };
}
