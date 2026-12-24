// Dasar level: two beams in a ring get a small push every turn while the magnets grow stronger, then meet in a detector;
// or one collision seen by the four layers of a detector.
import { collision, fieldFor, LHC, ramp, type Kind } from '../../../core/physics/accelerator';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { arc, axes, COLORS, curvedBlock, energyText, GRAPH, onRing, stage } from './view';

interface Values {
  mode: 'ring' | 'detector';
  kick: number; // MeV per turn
  magnet: number; // T
  event: number;
}

const R = 80;
const MAGNETS = 10;
const RAMP = 9; // s on screen
const LAP = 2.4; // s on screen per drawn turn
const GROW = 2.6; // s for the particles to cross the detector
const LOOP = 6;
const DETECTOR = Math.PI / 2; // nearest to the viewer
const CAVITY = -Math.PI / 2;

const LAYERS: [number, string, string][] = [[88, '#1e3a5f', 'ruang muon'], [62, '#57534e', 'kalorimeter hadron'], [44, '#166534', 'kalorimeter elektromagnetik'], [32, '#1e293b', 'pelacak']];
const LOOK: Record<Kind, { color: string; stop: number; name: string }> = {
  electron: { color: '#4ade80', stop: 40, name: 'elektron' },
  photon: { color: '#fde047', stop: 40, name: 'foton' },
  charged: { color: '#38bdf8', stop: 56, name: 'hadron +/−' },
  neutral: { color: '#cbd5e1', stop: 56, name: 'hadron netral' },
  muon: { color: '#f472b6', stop: 92, name: 'muon' },
};

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 148, scale: 1, yaw: 0.25, pitch: 0.8 };
  const { kit, view, svg } = stage(host, 'Cincin pemercepat dengan dua berkas, atau satu tabrakan di dalam detektor berlapis', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.7, pitch: [0.35, 1.2] });
  let v: Values = { mode: 'ring', kick: 0.5, magnet: 8.3, event: 1 };
  let time: number | null = null;

  const ring = (): Readout => {
    const plan = ramp(v.kick, v.magnet);
    const part = time === null ? 1 : Math.min(1, time / RAMP);
    const energy = LHC.injection + (plan.final - LHC.injection) * part;
    const field = fieldFor(energy, LHC.radius);
    const step = (2 * Math.PI) / MAGNETS;
    for (let i = 0; i < MAGNETS; i += 1) {
      const middle = CAVITY + (i + 0.5) * step;
      curvedBlock(view, [R - 12, R + 12], [middle - step * 0.33, middle + step * 0.33], [-7, 7], COLORS.magnet, { opacity: 0.3 + 0.6 * (field / 8.3) });
    }
    for (const [r, color] of [[R - 4, COLORS.one], [R + 4, COLORS.two]] as const) view.line(arc(r, 0, 2 * Math.PI, 8), color, 1.2, { opacity: 0.55, bias: 14 });
    view.box(onRing(R, CAVITY, 2), [22, 18, 26], COLORS.cavity);
    view.box(onRing(R, DETECTOR, 4), [30, 26, 30], COLORS.detector, { bias: 4 });
    view.label(onRing(R, CAVITY, 12), 'k-text', 'pendorong', { dy: -6 });
    view.label(onRing(R, DETECTOR, -10), 'k-text', 'detektor', { dy: 16 });
    const turn = time === null ? 0 : (2 * Math.PI * time) / LAP;
    for (const [r, sign, color] of [[R - 4, 1, COLORS.one], [R + 4, -1, COLORS.two]] as const) {
      for (const shift of [0, Math.PI]) view.ball(onRing(r, DETECTOR + sign * turn + shift, 10), 4, color, { bias: 26 });
    }
    const nearest = Math.abs((((turn / Math.PI) % 1) + 1.5) % 1 - 0.5); // 0 when bunches meet in the detector
    if (part === 1 && (time === null || nearest < 0.16)) {
      const reach = time === null ? 1 : 1 - nearest / 0.2;
      for (let k = 0; k < 14; k += 1) {
        const a = k * 2.4;
        const from = onRing(R, DETECTOR, 18);
        const out: Vec3 = [from[0] + 30 * reach * Math.cos(a), from[1] + 14 * reach * (0.4 + Math.sin(k * 1.7)), from[2] + 24 * reach * Math.sin(a)];
        view.line([from, out], COLORS.light, 1.3, { bias: 60 });
      }
    }
    view.paint(kit.layer);

    const longest = Math.max(plan.minutes, 1);
    const top = [5, 10, 20, 40, 60, 80, 100].find((m) => m >= longest) ?? 100;
    const { X, Y } = axes(kit, GRAPH, top, 8, 'waktu (menit)', 'energi (TeV)');
    kit.line(X(0), Y(LHC.injection / 1000), X(plan.minutes * part), Y(energy / 1000), COLORS.good, 2.4);
    kit.circle(X(plan.minutes * part), Y(energy / 1000), 4, '#fff', '#0f172a');
    kit.text(326, 240, 'energi tiap proton', 'k-muted', 'middle', COLORS.good);
    kit.text(12, 18, `Energi ${energyText(energy)}`, 'k-strong');
    kit.text(388, 18, `magnet ${formatNumber(field, 1)} T`, 'k-strong', 'end', COLORS.one);
    kit.text(12, 34, `sudah ${formatNumber((plan.turns * part) / 1e6, 1)} juta putaran`, 'k-text');
    kit.text(200, 272, part < 1 ? 'Tiap putaran didorong sedikit, magnetnya ikut menguat' : 'Energi penuh: kedua berkas bertabrakan di detektor', 'k-strong', 'middle', part < 1 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Satu putaran di gambar mewakili ratusan ribu putaran atau lebih.', 'k-muted', 'middle');
    return {
      formulaHtml: `energi akhir = energi awal + banyak putaran × dorongan = <b>${energyText(plan.final)}</b>`,
      items: [
        { label: 'Lama mempercepat', value: formatNumber(plan.minutes, 1), unit: 'menit' },
        { label: 'Putaran yang diperlukan', value: formatNumber(plan.turns / 1e6, 1), unit: 'juta' },
        { label: 'Energi saat masuk cincin', value: '0,45', unit: 'TeV' },
      ],
      note: 'Ukuran cincin, energi masuk, dan banyak putaran tiap detik seperti rancangan LHC. Dorongan dianggap sama di setiap putaran.',
    };
  };

  const detector = (): Readout => {
    const tracks = collision(v.event);
    const age = time === null ? GROW : time % LOOP;
    const front = Math.min(96, (96 * age) / GROW);
    // the beam runs along z; the layers are drawn as rings standing upright
    const upright = (r: number, a: number, z: number): Vec3 => [r * Math.cos(a), r * Math.sin(a), z];
    const circle = (r: number, z: number) => Array.from({ length: 49 }, (_, i) => upright(r, (i * Math.PI) / 24, z));
    LAYERS.forEach(([r, color], i) => view.face(circle(r, -14), color, { opacity: 0.85, bias: -500 + i * 20, stroke: '#64748b' }));
    for (const [r] of LAYERS) view.line(circle(r, 14), '#94a3b8', 0.8, { opacity: 0.5, bias: -300 });
    view.line([[0, 0, -60], [0, 0, 60]], '#e2e8f0', 1.4, { opacity: 0.7, bias: -200 });
    for (const track of tracks) {
      const look = LOOK[track.kind];
      const end = Math.min(front, look.stop);
      const path = Array.from({ length: 21 }, (_, i) => {
        const r = (end * i) / 20;
        return upright(r, track.direction + (track.bend * r) / 92, track.slope * r * 0.3);
      });
      const hidden = track.kind === 'photon' || track.kind === 'neutral';
      view.line(path, look.color, hidden ? 1.2 : 2, { bias: 100, dash: hidden ? '2 4' : undefined, opacity: hidden ? 0.8 : 1 });
      if (track.kind !== 'muon' && front >= look.stop) view.ball(path[20], 5, look.color, { bias: 140, opacity: 0.9 });
    }
    view.ball([0, 0, 0], 3, '#ffffff', { bias: 160 });
    view.paint(kit.layer);

    const count = (kind: Kind) => tracks.filter((t) => t.kind === kind).length;
    const muons = count('muon');
    kit.text(262, 54, 'yang keluar dari tabrakan', 'k-muted');
    (Object.keys(LOOK) as Kind[]).forEach((kind, i) => {
      const y = 74 + i * 26;
      kit.text(262, y, LOOK[kind].name, 'k-text', 'start', LOOK[kind].color);
      for (let k = 0; k < count(kind); k += 1) kit.circle(266 + k * 9, y + 9, 3, LOOK[kind].color);
      if (!count(kind)) kit.text(262, y + 12, 'tidak ada', 'k-muted');
    });
    kit.text(262, 214, 'dari dalam ke luar:', 'k-muted');
    kit.text(262, 227, 'pelacak, kalorimeter', 'k-muted');
    kit.text(262, 240, 'hijau, kalorimeter', 'k-muted');
    kit.text(262, 253, 'cokelat, ruang muon', 'k-muted');
    kit.text(12, 18, `Tabrakan contoh nomor ${v.event}`, 'k-strong');
    kit.text(388, 18, `${tracks.length} partikel`, 'k-strong', 'end', COLORS.one);
    kit.text(12, 34, 'berkas menembus tengah detektor', 'k-text');
    const status = front < 96 ? 'Partikel baru terbang keluar menembus lapisan' : muons ? `Yang menembus semua lapisan: ${muons} muon` : 'Tidak ada muon: semua berhenti di dalam';
    kit.text(200, 272, status, 'k-strong', 'middle', front < 96 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Garis penuh: bermuatan. Putus-putus: netral, tidak tampak di pelacak.', 'k-muted', 'middle');
    return {
      formulaHtml: 'jejak melengkung = partikel bermuatan, tempat berhenti = jenis partikelnya',
      items: (Object.keys(LOOK) as Kind[]).map((kind) => ({ label: LOOK[kind].name, value: count(kind) })),
      note: 'Contoh buatan, bukan data percobaan. Tabrakan sebenarnya bisa menghasilkan jauh lebih banyak partikel, termasuk neutrino yang tidak terlihat sama sekali.',
    };
  };

  const aim = () => {
    orbit.reset();
    if (v.mode === 'detector') camera.pitch = 0.4;
  };

  const draw = (): Readout => {
    kit.clear();
    return v.mode === 'ring' ? ring() : detector();
  };

  return {
    update(values) {
      const changed = values.mode !== v.mode;
      v = values;
      if (changed) aim();
      time = null;
      return draw();
    },
    tick(dt) {
      time = (time ?? 0) + dt;
      return draw();
    },
    reset() {
      time = null;
      aim();
      draw();
    },
    destroy: kit.destroy,
  };
}
