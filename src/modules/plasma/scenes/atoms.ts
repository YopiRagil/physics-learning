// Dasar level: hot hydrogen between two plates or two magnet poles. Only the torn atoms react to the fields.
import { freeElectrons, ionizedShare } from '../../../core/physics/plasma';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, bounce, COLORS, fraction, scattered, stage } from './view';

interface Values {
  temperature: number; // K
  field: 'none' | 'electric' | 'magnet';
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const ATOMS = 40;
const HALF = [74, 38, 34] as const;
const T_MAX = 24000;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 146, scale: 1, yaw: 0.42, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Kotak berisi hidrogen panas, sebagian atomnya terurai menjadi ion dan elektron, dan grafik bagian yang terurai', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.8, pitch: [0.1, 0.8] });
  let v: Values = { temperature: 14000, field: 'none' };
  let time = 0;

  const draw = (): Readout => {
    const share = ionizedShare(v.temperature);
    const torn = Math.round(share * ATOMS);
    const pace = 0.16 * Math.sqrt(v.temperature / 14000);
    const free = (k: number, speed: number, room: number): [number, number, number] => {
      const [a, b, c] = scattered(k);
      const wander = (start: number, i: number) => HALF[i] * room * bounce(start / 2 + time * speed * (0.6 + 0.8 * scattered(k + 57)[i]) * (k % 2 ? 1 : -1));
      return [wander(a, 0), wander(b, 1), wander(c, 2)];
    };
    /** Free charge number k; sign -1 is an electron. */
    const charge = (k: number, sign: 1 | -1): [number, number, number] => {
      const speed = sign < 0 ? pace * 2.4 : pace;
      const p = free(sign < 0 ? k + 100 : k, speed, 0.94);
      if (v.field === 'electric') return [-sign * HALF[0] * (2 * fraction(scattered(k)[0] + time * (sign < 0 ? 0.34 : 0.06)) - 1), p[1], p[2]];
      if (v.field === 'magnet') {
        const [a, , c] = scattered(sign < 0 ? k + 100 : k);
        const r = sign < 0 ? 5 : 10;
        const turn = time * (sign < 0 ? 7 : 2) + k;
        return [(2 * a - 1) * 62 + r * Math.cos(turn), p[1], (2 * c - 1) * 23 + sign * r * Math.sin(turn)];
      }
      return p;
    };

    kit.clear();
    view.box([0, 0, 0], [2 * HALF[0], 2 * HALF[1], 2 * HALF[2]], share > 0.001 ? COLORS.glow : '#475569', { opacity: 0.12 + 0.24 * Math.sqrt(share), bias: -300 });
    if (v.field === 'electric') {
      view.box([-HALF[0] - 6, 0, 0], [6, 76, 68], '#2563eb', { bias: -150 });
      view.box([HALF[0] + 6, 0, 0], [6, 76, 68], '#dc2626', { bias: -150 });
      view.label([-HALF[0] - 6, HALF[1], 0], 'k-strong', 'pelat −', { dy: -14, fill: COLORS.electron });
      view.label([HALF[0] + 6, HALF[1], 0], 'k-strong', 'pelat +', { dy: -14, fill: COLORS.ion });
    }
    if (v.field === 'magnet') {
      view.box([0, -HALF[1] - 9, 0], [120, 12, 50], '#dc2626', { bias: -350 });
      view.box([0, HALF[1] + 9, 0], [120, 12, 50], '#2563eb', { bias: -200 });
      for (const x of [-48, 0, 48]) view.arrow([x, -HALF[1] + 2, 0], [x, HALF[1] - 2, 0], COLORS.field, 1.2, { opacity: 0.55, bias: -100 });
      view.label([0, HALF[1] + 9, 25], 'k-text', 'magnet', { dy: 4 });
    }
    for (let k = 0; k < ATOMS; k += 1) {
      if (k >= torn) view.ball(free(k, pace, 0.94), 4.6, COLORS.atom);
      else {
        view.ball(charge(k, 1), 4, COLORS.ion);
        view.ball(charge(k, -1), 2.3, COLORS.electron, { bias: 5 });
      }
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, T_MAX / 1000, 100, 'suhu (ribu K)', 'atom terurai (%)');
    kit.path(`M ${Array.from({ length: 61 }, (_, i) => 1000 + (i * (T_MAX - 1000)) / 60).map((t) => `${X(t / 1000).toFixed(1)} ${Y(100 * ionizedShare(t)).toFixed(1)}`).join(' L ')}`, COLORS.plasma, 2.2);
    kit.circle(X(v.temperature / 1000), Y(100 * share), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'hidrogen, 1 atm', 'k-muted', 'middle');

    const percent = share < 0.001 ? 'kurang dari 0,1%' : `${formatNumber(100 * share, share < 0.1 ? 1 : 0)}%`;
    kit.text(12, 18, `Suhu ${formatNumber(v.temperature, 0)} K`, 'k-strong');
    kit.text(388, 18, `terurai ${percent}`, 'k-strong', 'end', share < 0.001 ? COLORS.atom : COLORS.plasma);
    kit.text(12, 34, `${torn} dari ${ATOMS} atom yang digambar sudah terurai`, 'k-text');
    const status = torn === 0
      ? { none: 'Terlalu sedikit atom yang terurai untuk digambar', electric: 'Atom netral tidak ditarik pelat: arusnya sangat kecil', magnet: 'Atom netral lewat begitu saja, tidak dibelokkan magnet' }[v.field]
      : v.field === 'electric' ? 'Elektron ke pelat +, ion ke pelat −: arus mengalir'
      : v.field === 'magnet' ? 'Muatan bebas berputar mengelilingi garis medan'
      : share < 0.9 ? 'Atom, ion, dan elektron bercampur: ini plasma' : 'Hampir semua atom terurai: plasma penuh';
    kit.text(200, 272, status, 'k-strong', 'middle', torn === 0 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Abu-abu: atom. Merah: ion. Biru: elektron. Ukuran dan laju tidak sesuai skala.', 'k-muted', 'middle');
    return {
      formulaHtml: `atom + energi → ion<sup>+</sup> + elektron<sup>−</sup>; terurai <b>${percent}</b> pada ${formatNumber(v.temperature, 0)} K`,
      items: [
        { label: 'Atom yang terurai', value: share < 0.001 ? formatSci(100 * share, 1) : formatNumber(100 * share, 1), unit: '%' },
        { label: 'Elektron bebas tiap cm³', value: formatSci(freeElectrons(v.temperature) / 1e6, 1) },
      ],
      note: 'Dihitung untuk hidrogen bertekanan 1 atm yang suhunya merata. Molekul hidrogen, yang masih ada pada suhu lebih rendah, tidak digambar.',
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
