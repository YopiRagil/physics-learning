// Dasar level: a lamp above plain paper, highlighter ink and a glow-in-the-dark star. Then the lamp goes off.
import { LAMPS, NEEDED, photonEnergy, starLeft, starStore, works, type LampId } from '../../../core/physics/fluorescence';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, fraction, GRAPH, scattered, stage, waveColor } from './view';

interface Values {
  lamp: LampId;
  paper: 'plain' | 'bright';
  brightness: number;
  seconds: number;
}

const [ON, END] = [4, 11]; // s on screen: lamp on, then dark
const DARK_PACE = 60; // seconds of real time per second on screen after the lamp is off
const NAMES: Record<LampId, string> = { red: 'merah', green: 'hijau', blue: 'biru', uv: 'ultraviolet' };
type Rgb = [number, number, number];
const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const LIGHT: Record<LampId, Rgb> = { red: [255, 70, 70], green: [60, 230, 90], blue: [80, 110, 255], uv: [40, 20, 70] };
/** Share of the lamp light that each thing throws back. Yellow ink swallows blue. */
const BACK: Record<'paper' | 'marker' | 'star', Record<LampId, number>> = {
  paper: { red: 0.95, green: 0.95, blue: 0.95, uv: 0.8 },
  marker: { red: 0.9, green: 0.85, blue: 0.1, uv: 0.3 },
  star: { red: 0.7, green: 0.75, blue: 0.5, uv: 0.4 },
};
const GLOW: Record<'paper' | 'marker' | 'star', string> = { paper: '#7dd3fc', marker: '#d9f99d', star: '#4ade80' };
const DARK: Rgb = [38, 46, 62];
const mix = (light: Rgb, back: number, glow: Rgb, share: number): string =>
  `#${DARK.map((base, i) => Math.round(Math.min(255, base + light[i] * back * 0.8 + glow[i] * share)).toString(16).padStart(2, '0')).join('')}`;
const PLACE = { paper: -66, marker: 2, star: 70 } as const;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 176, scale: 1, yaw: 0.2, pitch: 0.5 };
  const { kit, view, svg } = stage(host, 'Lampu menyinari kertas, coretan stabilo, dan bintang tempel di ruang gelap, lalu lampunya mati', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.45, pitch: [0.3, 0.75] });
  let v: Values = { lamp: 'uv', paper: 'plain', brightness: 5, seconds: 20 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 2;
    const on = time < ON;
    const lit = (Math.min(time, ON) / ON) * v.seconds; // s of real time under the lamp
    const dark = Math.max(0, time - ON) * DARK_PACE;
    const filled = starStore(v.lamp, v.brightness, v.seconds);
    const store = on ? starStore(v.lamp, v.brightness, lit) : starLeft(filled, dark);
    const energy = photonEnergy(LAMPS[v.lamp]);
    const glows = { paper: v.paper === 'bright' && works(v.lamp, NEEDED.brightener), marker: works(v.lamp, NEEDED.marker), star: works(v.lamp, NEEDED.star) };
    const power = 0.4 + 0.045 * v.brightness;
    const shine = (id: keyof typeof PLACE): string => {
      const share = id === 'star' ? (on && glows.star ? 0.25 + 0.7 * store : 0.95 * Math.sqrt(store)) : on && glows[id] ? power : 0;
      return mix(LIGHT[v.lamp], on ? BACK[id][v.lamp] * power : 0, rgb(GLOW[id]), share);
    };

    kit.clear();
    view.box([2, -5, 0], [214, 8, 78], '#334155', { bias: -300 });
    // paper, a card with highlighter strokes, a star
    view.box([PLACE.paper, 0, 0], [50, 2, 54], shine('paper'), { bias: -50 });
    view.box([PLACE.marker, 0, 0], [50, 2, 54], mix(LIGHT[v.lamp], on ? BACK.paper[v.lamp] * power * 0.45 : 0, DARK, 0), { bias: -50 });
    for (const z of [-15, 0, 15]) view.box([PLACE.marker, 1.6, z], [40, 1.2, 9], shine('marker'), { bias: -20 });
    const tips = (y: number): Vec3[] => Array.from({ length: 10 }, (_, i): Vec3 => {
      const r = i % 2 ? 11 : 27;
      return [PLACE.star + r * Math.sin((i * Math.PI) / 5), y, -r * Math.cos((i * Math.PI) / 5)];
    });
    view.face(tips(0), '#1e293b', { bias: -50 });
    view.face(tips(5), shine('star'), { bias: -20, stroke: '#0f172a' });
    // lamp
    const lampColor = waveColor(LAMPS[v.lamp]);
    view.box([2, 100, 0], [150, 9, 16], COLORS.metal, { bias: 100 });
    view.box([2, 94, 0], [142, 4, 12], on ? lampColor : '#1e293b', { bias: 90 });

    // photons: down from the lamp, then up again with the colour that leaves each thing
    const things = ['paper', 'marker', 'star'] as const;
    const fly = (id: (typeof things)[number], k: number, u: number, color: string, up: boolean) => {
      const [a, b, c] = scattered(k * 7 + PLACE[id]);
      const x = PLACE[id] + (a - 0.5) * 32;
      const z = (b - 0.5) * 32;
      const y = up ? 6 + u * 74 : 90 - u * 84;
      view.ball([x + (up ? (c - 0.5) * 60 * u : 0), y, z], up ? 3.4 : 2.6, color, { bias: 60, opacity: up ? 1 - 0.35 * u : 1 });
    };
    if (on) {
      const n = 1 + Math.round(v.brightness / 2);
      for (const id of things) {
        for (let k = 0; k < n; k += 1) fly(id, k, fraction(time * 0.8 + k / n), lampColor, false);
        if (BACK[id][v.lamp] >= 0.3) for (let k = 0; k < Math.ceil(n / 2); k += 1) fly(id, k + 20, fraction(time * 0.8 + k / n + 0.3), lampColor, true);
        if (glows[id]) for (let k = 0; k < n; k += 1) fly(id, k + 40, fraction(time * 0.8 + k / n + 0.15), GLOW[id], true);
      }
    } else {
      const n = store > 0.01 ? Math.max(1, Math.round(store * 8)) : 0;
      for (let k = 0; k < n; k += 1) fly('star', k + 40, fraction(time * 0.8 + k / n), GLOW.star, true);
    }
    view.label([PLACE.paper, -9, 39], 'k-text', 'kertas', { dy: 13 });
    view.label([PLACE.marker, -9, 39], 'k-text', 'stabilo', { dy: 13 });
    view.label([PLACE.star, -9, 39], 'k-text', 'bintang', { dy: 13 });
    view.paint(kit.layer);

    // photon energies of the four lamps against what each thing needs
    const [low, high] = [1.5, 3.7];
    const Y = (e: number) => GRAPH.y + GRAPH.height * (1 - (e - low) / (high - low));
    kit.text(256, 54, 'energi satu foton (eV)', 'k-muted');
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height}`, 'var(--c-stage-muted)', 1);
    for (const e of [2, 3]) kit.text(GRAPH.x - 5, Y(e) + 3.5, String(e), 'k-muted', 'end');
    (Object.keys(LAMPS) as LampId[]).forEach((id) => {
      const mine = id === v.lamp;
      const e = photonEnergy(LAMPS[id]);
      kit.line(GRAPH.x + 4, Y(e), GRAPH.x + 30, Y(e), waveColor(LAMPS[id]), mine ? 6 : 2.5);
      if (mine) kit.circle(GRAPH.x + 17, Y(e), 4, '#ffffff', '#0f172a');
    });
    for (const [name, need, color] of [['stabilo', NEEDED.marker, GLOW.marker], ['bintang', NEEDED.star, GLOW.star], ...(v.paper === 'bright' ? [['pemutih', NEEDED.brightener, GLOW.paper] as const] : [])] as [string, number, string][]) {
      kit.line(GRAPH.x + 34, Y(need), GRAPH.x + 62, Y(need), color, 1.5, '4 2');
      kit.text(GRAPH.x + 65, Y(need) + 3.5, name, 'k-muted', 'start', color);
    }
    kit.text(326, 212, 'kiri: tiap warna lampu', 'k-muted', 'middle');
    kit.text(326, 226, 'kanan: energi yang perlu', 'k-muted', 'middle');

    const left = `${formatNumber(100 * store, store < 0.1 ? 1 : 0)}%`;
    const minutes = dark / 60;
    kit.text(12, 18, on ? `Lampu ${NAMES[v.lamp]} menyala` : 'Lampu mati', 'k-strong');
    kit.text(388, 18, `simpanan bintang ${left}`, 'k-strong', 'end', COLORS.glow);
    kit.text(12, 34, on ? `sudah ${formatNumber(lit, 0)} dari ${v.seconds} detik` : `sudah ${formatNumber(minutes, 1)} menit`, 'k-text');
    const list = [glows.marker && 'stabilo', glows.star && 'bintang', glows.paper && 'kertas'].filter(Boolean) as string[];
    const names = list.length > 1 ? `${list.slice(0, -1).join(', ')} dan ${list.at(-1)}` : list[0];
    const status = on
      ? list.length ? `Berpendar: ${names}` : `Hanya memantul: energi foton ${NAMES[v.lamp]} kurang`
      : store > 0.001 ? 'Stabilo langsung padam, bintang masih menyala' : 'Semuanya langsung gelap';
    kit.text(200, 272, status, 'k-strong', 'middle', (on ? list.length : store > 0.001) ? COLORS.good : COLORS.warn);
    kit.text(200, 288, on ? 'Bola ke bawah: cahaya lampu. Ke atas: pantulan dan pendaran.' : 'Setelah lampu mati, 1 detik di layar = 1 menit.', 'k-muted', 'middle');
    return {
      formulaHtml: `foton ${NAMES[v.lamp]} ${formatFixed(energy, 2)} eV; stabilo perlu ${formatFixed(NEEDED.marker, 1)} eV, bintang perlu ${formatFixed(NEEDED.star, 1)} eV: <b>${list.length ? `${names} berpendar` : 'tidak ada yang berpendar'}</b>`,
      items: [
        { label: 'Panjang gelombang lampu', value: LAMPS[v.lamp], unit: 'nm' },
        { label: 'Energi satu foton', value: formatFixed(energy, 2), unit: 'eV' },
        { label: 'Simpanan bintang saat lampu dimatikan', value: formatNumber(100 * filled, 0), unit: '%' },
      ],
      note: `Batas energi, daya serap, dan lama nyala bintang adalah nilai contoh.${v.lamp === 'uv' ? ' Mata tidak melihat cahaya ultraviolet; di gambar warnanya dibuat ungu. Jangan menatap lampu ultraviolet dan jangan mengarahkannya ke mata atau kulit.' : ''}`,
      done: played !== null && played >= END,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= END) played = 0;
      played = Math.min(END, played + dt);
      return draw();
    },
    reset() {
      played = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
