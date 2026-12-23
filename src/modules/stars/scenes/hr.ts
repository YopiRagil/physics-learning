// Menengah level: Hertzsprung-Russell diagram with the rough main sequence, the chosen star and, in 3D, the stages of its life.
import { formatNumber } from '../../../core/format';
import { fate, mainSequence, SUN_TEMPERATURE, type Fate } from '../../../core/physics/stars';
import { floor } from '../../../core/picture3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, createStarStage, facing, sig, starColor, type StarStage } from './view';

const LEFT = 48;
const RIGHT = 388;
const TOP = 18;
const BOTTOM = 198;
/** Age of the universe, billion years (rounded). */
const UNIVERSE_AGE_GYR = 13.8;

const plotX = (temperature: number) => LEFT + (Math.log10(30000 / temperature) / Math.log10(30000 / 2500)) * (RIGHT - LEFT);
const plotY = (solarLum: number) => TOP + ((6 - Math.log10(solarLum)) / 10) * (BOTTOM - TOP);

type Shape = 'star' | 'giant' | 'nebula' | 'supernova' | 'dwarf' | 'neutron' | 'hole';

const STAGES: Record<Fate, { end: string; stages: [Shape, string][]; note: string }> = {
  'red-dwarf': {
    end: 'katai putih (perkiraan teori)',
    stages: [['star', 'Katai merah'], ['dwarf', 'Katai putih']],
    note: 'Belum ada katai merah yang sempat mati: umurnya lebih panjang daripada umur alam semesta (sekitar 13,8 miliar tahun). Akhir hidupnya baru perkiraan teori.',
  },
  'white-dwarf': {
    end: 'katai putih',
    stages: [['star', 'Deret utama'], ['giant', 'Raksasa merah'], ['nebula', 'Nebula planeter'], ['dwarf', 'Katai putih']],
    note: 'Bintang ini mengembang menjadi raksasa merah, melepas lapisan luarnya, lalu menyisakan katai putih.',
  },
  'neutron-star': {
    end: 'bintang neutron',
    stages: [['star', 'Deret utama'], ['giant', 'Maharaksasa'], ['supernova', 'Supernova'], ['neutron', 'Bintang neutron']],
    note: 'Inti bintang bermassa besar runtuh dan memicu supernova. Batas massa 8 dan 20 M☉ tidak pasti.',
  },
  'black-hole': {
    end: 'lubang hitam',
    stages: [['star', 'Deret utama'], ['giant', 'Maharaksasa'], ['supernova', 'Supernova'], ['hole', 'Lubang hitam']],
    note: 'Inti bintang yang massanya sangat besar dapat runtuh menjadi lubang hitam, kadang mungkin tanpa supernova terang. Batas massa 20 M☉ tidak pasti.',
  },
};

/** Directions spread evenly around a point. */
const DIRECTIONS: Vec3[] = Array.from({ length: 18 }, (_, i) => {
  const up = 1 - (2 * i + 1) / 18;
  const flat = Math.sqrt(1 - up * up);
  return [flat * Math.cos(i * 2.4), up, flat * Math.sin(i * 2.4)];
});

function drawStage({ view, star }: StarStage, camera: Camera, shape: Shape, x: number, color: string) {
  const at: Vec3 = [x, 0, 0];
  if (shape === 'star') star(at, 9, color, 4);
  else if (shape === 'giant') star(at, 17, '#fb923c', 2);
  else if (shape === 'dwarf') star(at, 4, '#dbeafe', 3);
  else if (shape === 'neutron') star(at, 2.5, '#a5b4fc', 3);
  else if (shape === 'hole') {
    // black ball with a ring of hot gas: the near half of the ring passes in front
    const ring = (from: number) => Array.from({ length: 25 }, (_, i): Vec3 => [x + 14 * Math.cos(from + (Math.PI * i) / 24), 0, 14 * Math.sin(from + (Math.PI * i) / 24)]);
    view.line(ring(Math.PI), '#fb923c', 3, { bias: -5 });
    const edge = facing(camera, at, 8);
    view.face(edge, '#000000', { stroke: '#fb923c' });
    view.line(ring(0), '#fb923c', 3, { bias: 5 });
  } else if (shape === 'nebula') {
    // two clear shells of gas around the bare core
    view.face(facing(camera, at, 16), '#2dd4bf', { opacity: 0.25, stroke: '#2dd4bf', bias: -20 });
    view.face(facing(camera, at, 11), '#f472b6', { opacity: 0.3, stroke: '#f472b6', bias: -10 });
    star(at, 2.5, '#dbeafe', 2);
  } else {
    DIRECTIONS.forEach(([dx, dy, dz], i) => {
      const outer = i % 2 ? 12 : 18;
      view.line([[x + 4 * dx, 4 * dy, 4 * dz], [x + outer * dx, outer * dy, outer * dz]], '#facc15', 2);
    });
    star(at, 5, '#fef9c3', 2);
  }
}

function drawDiagram({ kit, region }: StarStage) {
  for (const [power, label] of [[6, '10⁶'], [4, '10⁴'], [2, '10²'], [0, '1'], [-2, '10⁻²'], [-4, '10⁻⁴']] as const) {
    const y = plotY(10 ** power);
    kit.line(LEFT, y, RIGHT, y, 'var(--c-stage-muted)', 0.3);
    kit.text(LEFT - 5, y + 4, label, 'k-muted', 'end');
  }
  for (const t of [30000, 10000, 5000, 3000]) {
    const x = plotX(t);
    kit.line(x, BOTTOM, x, BOTTOM + 4, 'var(--c-stage-muted)', 1);
    kit.text(x, BOTTOM + 14, formatNumber(t, 0), 'k-muted', 'middle');
  }
  kit.line(LEFT, TOP, LEFT, BOTTOM, 'var(--c-stage-muted)', 1);
  kit.line(LEFT, BOTTOM, RIGHT, BOTTOM, 'var(--c-stage-muted)', 1);
  kit.text(4, 10, 'Luminositas (L☉)', 'k-muted');
  kit.text((LEFT + RIGHT) / 2, BOTTOM + 25, 'Suhu permukaan (K), makin panas ke kiri', 'k-muted', 'middle');
  // Rough positions of the other groups of stars.
  region(262, 34, 108, 13);
  kit.text(262, 38, 'Maharaksasa', 'k-muted', 'middle');
  region(344, 84, 36, 16);
  kit.text(344, 88, 'Raksasa', 'k-muted', 'middle');
  region(136, 176, 56, 14);
  kit.text(136, 180, 'Katai putih', 'k-muted', 'middle');
  const points: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const s = mainSequence(0.2 * 100 ** (i / 40));
    points.push(`${i ? 'L' : 'M'} ${plotX(s.temperature).toFixed(1)} ${plotY(s.luminosity).toFixed(1)}`);
  }
  kit.path(points.join(' '), COLORS.line, 3);
  kit.text(152, 104, 'Deret utama', 'k-text', 'end', COLORS.line);
  const sunX = plotX(SUN_TEMPERATURE);
  const sunY = plotY(1);
  kit.circle(sunX, sunY, 3, '#facc15');
  kit.text(sunX - 8, sunY + 15, 'Matahari', 'k-muted', 'end');
}

export function createScene(host: HTMLElement): Scene<{ mass: number }> {
  const camera: Camera = { cx: 200, cy: 246, scale: 1, yaw: 0, pitch: 0.24 };
  const stage = createStarStage(host, 'Diagram Hertzsprung-Russell dengan deret utama, bintang pilihan, dan tahapan hidupnya', camera);
  const { kit, view, svg, ring } = stage;
  const orbit = attachOrbit(svg, camera, () => void draw(), { yaw: 0.12, pitch: [0.14, 0.3] });
  let mass = 1;

  const draw = (): Readout => {
    const star = mainSequence(mass);
    const life = STAGES[fate(mass)];
    const color = starColor(star.temperature);
    const inMillions = star.lifetimeGyr < 1;
    const age = sig(inMillions ? star.lifetimeGyr * 1000 : star.lifetimeGyr);
    const ageUnit = inMillions ? 'juta tahun' : 'miliar tahun';

    kit.clear();
    const gap = 100;
    const first = -((life.stages.length - 1) * gap) / 2;
    floor(view, first - 40, -first + 40, -19, 34, '#1e293b', 0, 4);
    life.stages.forEach(([shape, name], i) => {
      const at = first + i * gap;
      if (i > 0) view.arrow([at - gap / 2 - 9, 0, 0], [at - gap / 2 + 9, 0, 0], '#e2e8f0', 2);
      drawStage(stage, camera, shape, at, color);
      view.label([at, -19, 17], 'k-muted', name, { dy: 10 });
    });
    view.paint(kit.layer);
    drawDiagram(stage);
    const x = plotX(star.temperature);
    const y = plotY(star.luminosity);
    kit.circle(x, y, 5, color);
    ring(x, y, 7.5);
    // The main sequence falls to the right, so upper right and lower left of the point stay clear.
    const label = `${formatNumber(mass, 1)} M☉`;
    if (x > 330) kit.text(x - 9, y + 17, label, 'k-strong', 'end', COLORS.marker);
    else kit.text(x + 10, y - 7, label, 'k-strong', 'start', COLORS.marker);

    kit.text(200, 294, 'Tahapan hidup (ukuran tidak sesuai skala)', 'k-muted', 'middle');

    const long = star.lifetimeGyr > UNIVERSE_AGE_GYR && fate(mass) !== 'red-dwarf';
    return {
      formulaHtml: `L ≈ M<sup>3,5</sup> = <b>${sig(star.luminosity)} L☉</b>, R ≈ M<sup>0,8</sup> = <b>${sig(star.radius)} R☉</b>, umur ≈ 10 miliar tahun × M / L = <b>${age} ${ageUnit}</b>`,
      items: [
        { label: 'Massa awal', value: formatNumber(mass, 1), unit: 'M☉' },
        { label: 'Luminositas', value: sig(star.luminosity), unit: 'L☉' },
        { label: 'Jari-jari', value: sig(star.radius), unit: 'R☉' },
        { label: 'Suhu permukaan', value: sig(star.temperature), unit: 'K' },
        { label: 'Umur deret utama', value: age, unit: ageUnit },
        { label: 'Akhir hidup', value: life.end },
      ],
      note: long ? `${life.note} Umur deret utamanya lebih panjang daripada umur alam semesta (sekitar 13,8 miliar tahun).` : life.note,
    };
  };

  return {
    update(values) {
      mass = values.mass;
      return draw();
    },
    tick: draw,
    reset() {
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
