// Menengah level: Hertzsprung-Russell diagram with the rough main sequence, the chosen star and the stages of its life.
import { formatNumber } from '../../../core/format';
import { fate, mainSequence, SUN_TEMPERATURE, type Fate } from '../../../core/physics/stars';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, createStarKit, sig, starColor, type StarKit } from './view';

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

function drawStage(kit: StarKit, shape: Shape, x: number, y: number, color: string) {
  if (shape === 'star') kit.star(x, y, 9, color, 4);
  else if (shape === 'giant') kit.star(x, y, 16, '#fb923c', 2);
  else if (shape === 'dwarf') kit.star(x, y, 4, '#dbeafe', 3);
  else if (shape === 'neutron') kit.star(x, y, 2.5, '#a5b4fc', 3);
  else if (shape === 'hole') kit.circle(x, y, 7, '#000000', '#fb923c');
  else if (shape === 'nebula') {
    kit.circle(x, y, 15, 'none', '#2dd4bf');
    kit.circle(x, y, 11, 'none', '#f472b6');
    kit.circle(x, y, 2.5, '#dbeafe');
  } else {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const outer = i % 2 ? 11 : 17;
      kit.line(x + 4 * Math.cos(a), y + 4 * Math.sin(a), x + outer * Math.cos(a), y + outer * Math.sin(a), '#facc15', 2);
    }
    kit.circle(x, y, 5, '#fef9c3');
  }
}

function drawDiagram(kit: StarKit) {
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
  kit.region(262, 34, 108, 13);
  kit.text(262, 38, 'Maharaksasa', 'k-muted', 'middle');
  kit.region(344, 84, 36, 16);
  kit.text(344, 88, 'Raksasa', 'k-muted', 'middle');
  kit.region(136, 176, 56, 14);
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
  const kit = createStarKit(host, 'Diagram Hertzsprung-Russell dengan deret utama, bintang pilihan, dan tahapan hidupnya');
  let mass = 1;

  const draw = (): Readout => {
    const star = mainSequence(mass);
    const life = STAGES[fate(mass)];
    const color = starColor(star.temperature);
    const inMillions = star.lifetimeGyr < 1;
    const age = sig(inMillions ? star.lifetimeGyr * 1000 : star.lifetimeGyr);
    const ageUnit = inMillions ? 'juta tahun' : 'miliar tahun';

    kit.clear();
    drawDiagram(kit);
    const x = plotX(star.temperature);
    const y = plotY(star.luminosity);
    kit.circle(x, y, 5, color);
    kit.ring(x, y, 7.5);
    // The main sequence falls to the right, so upper right and lower left of the point stay clear.
    const label = `${formatNumber(mass, 1)} M☉`;
    if (x > 330) kit.text(x - 9, y + 17, label, 'k-strong', 'end', COLORS.marker);
    else kit.text(x + 10, y - 7, label, 'k-strong', 'start', COLORS.marker);

    const gap = 100;
    const first = 200 - ((life.stages.length - 1) * gap) / 2;
    life.stages.forEach(([shape, name], i) => {
      const cx = first + i * gap;
      if (i > 0) kit.text(cx - gap / 2, 252, '→', 'k-strong', 'middle');
      drawStage(kit, shape, cx, 248, color);
      kit.text(cx, 278, name, 'k-muted', 'middle');
    });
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
    reset: () => void draw(),
    destroy: kit.destroy,
  };
}
