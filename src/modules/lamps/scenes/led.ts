// Lanjut level: a white LED mixes blue light with the yellow and red light of its phosphor.
import { BLUE, measure, photon, screenColor, whiteLed } from '../../../core/physics/lamps';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, scatter, stage } from './view';

interface Values {
  share: number; // % of the blue photons that are absorbed
  red: number; // % of those that become red
  wall: number; // % of the electric power that becomes blue light
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 206, scale: 1, yaw: 0.35, pitch: 0.26 };
  const { kit, view, svg } = stage(host, 'Keping LED biru di bawah lapisan fosfor yang mengubah sebagian foton, dan grafik spektrum cahayanya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { share: 91, red: 40, wall: 60 };
  let time = 0;

  const draw = (): Readout => {
    const [share, red, wall] = [v.share / 100, v.red / 100, v.wall / 100];
    const now = whiteLed(share, red, wall);
    const color = screenColor(now.light);
    const white = Math.abs(now.tint) < 0.012;
    const kelvin = now.light.cct;

    kit.clear();
    view.box([0, -12, 0], [150, 10, 96], '#e2e8f0', { bias: -400 });
    for (const x of [-60, 60]) view.box([x, -6, 0], [20, 3, 40], COLORS.metal, { bias: -350 });
    view.box([0, -2, 0], [38, 9, 34], COLORS.blue, { bias: -200 });
    view.cylinder([0, -6, 0], 52, 42, '#fbbf24', { opacity: 0.22 + 0.2 * share, bias: 60 });
    // each photon leaves the chip as blue; most change colour on the way through the phosphor
    for (let i = 0; i < 44; i += 1) {
      const part = (i / 44 + time * 0.3) % 1;
      const pick = ((i * 13) % 44) / 44;
      const kind = scatter(i, 3);
      const a = 2 * Math.PI * scatter(i, 4);
      const lean = 0.2 + 0.7 * scatter(i, 5);
      const turn = 8 + 26 * scatter(i, 6); // height at which it is absorbed
      const h = 4 + 112 * part;
      const changed = pick < share && h > turn;
      const r = 12 * scatter(i, 7) + (h - 4) * lean * 0.75;
      view.ball([r * Math.cos(a), h, r * Math.sin(a)], 3, changed ? (kind < red ? COLORS.red : COLORS.yellow) : COLORS.blue, { opacity: part > 0.85 ? (1 - part) / 0.15 : 1, bias: 80 });
    }
    view.label([0, -12, 48], 'k-text', 'keping biru', { dy: 20 });
    view.label([-52, 36, 0], 'k-text', 'fosfor', { dx: -3, dy: 0, anchor: 'end', fill: COLORS.yellow });
    view.paint(kit.layer);

    const list = Array.from({ length: 101 }, (_, i) => 400 + i * 3.6);
    const peak = Math.max(...list.map(now.spectrum));
    const X = (nm: number) => 276 + ((nm - 400) / 360) * 108;
    const Y = (part: number) => 196 - part * 130;
    kit.text(256, 54, 'spektrum', 'k-muted');
    kit.path('M 276 66 V 196 H 384', 'var(--c-stage-muted)', 1);
    for (let i = 0; i < 100; i += 1) {
      const nm = list[i];
      kit.line(X(nm), 196, X(nm), Y(now.spectrum(nm) / peak), `${screenColor(measure((x) => (Math.abs(x - nm) < 6 ? 1 : 0)))}aa`, 1.4);
    }
    kit.path(`M ${list.map((nm) => `${X(nm).toFixed(1)} ${Y(now.spectrum(nm) / peak).toFixed(1)}`).join(' L ')}`, '#f8fafc', 1.8);
    for (const nm of [450, 550, 650, 750]) kit.text(X(nm), 210, String(nm), 'k-muted', 'middle');
    kit.text(330, 224, 'panjang gelombang (nm)', 'k-muted', 'middle');
    kit.circle(262, 238, 6, color, '#f8fafc');
    kit.text(274, 242, 'warna cahaya', 'k-muted');

    kit.text(12, 18, white ? `Putih ${formatNumber(Math.round(kelvin / 100) * 100, 0)} K` : now.tint > 0 ? 'Kekuningan' : 'Kebiruan atau merah muda', 'k-strong', 'start', color);
    kit.text(388, 18, `${formatNumber(now.efficacy, 0)} lumen per watt`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, `keping ${formatNumber(v.wall, 0)}% efisien`, 'k-text');
    kit.text(200, 272, !white ? 'Belum putih: ubah banyaknya fosfor atau bagian merahnya' : kelvin < 3700 ? 'Putih hangat, cocok untuk ruang santai' : kelvin < 5200 ? 'Putih netral, cocok untuk bekerja' : 'Putih dingin seperti siang hari', 'k-strong', 'middle', white ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Foton biru, kuning, dan merah dilihat mata sebagai putih.', 'k-muted', 'middle');
    return {
      formulaHtml: `E = hc / λ: biru ${formatNumber(photon(BLUE.peak), 2)} eV → kuning 555 nm ${formatNumber(photon(555), 2)} eV, sisanya <b>${formatNumber(photon(BLUE.peak) - photon(555), 2)} eV</b> menjadi panas`,
      items: [
        { label: 'Daya menjadi cahaya', value: formatNumber(100 * now.out, 0), unit: '%' },
        { label: 'Panas di keping', value: formatNumber(100 * now.chip, 0), unit: '%' },
        { label: 'Panas di fosfor', value: formatNumber(100 * now.phosphor, 0), unit: '%' },
        { label: 'Lumen per watt cahaya', value: formatNumber(now.light.lumens, 0), unit: 'lm/W' },
      ],
      note: 'Spektrum fosfor adalah bentuk contoh, bukan data satu produk. Rugi rangkaian penggerak dan rumah lampu tidak dihitung, jadi lampu jadi memberi lumen per watt yang lebih kecil. Suhu warna dihitung dengan rumus McCamy.',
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
