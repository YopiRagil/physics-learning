// Dasar level: pulling a bow or a slingshot stores energy; after the release it becomes motion and the arrow falls a little on its way.
import { flight, LAUNCH_HEIGHT, SIMPLE_EFFICIENCY, speedOf, springEnergy, TARGET_DISTANCE } from '../../../core/physics/archery';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, drawArrow, drawBow, drawTarget, stage } from './view';

interface Values {
  tool: string;
  draw: number; // cm
  stiffness: number; // N/m
  mass: number; // g
}

const PLAY = 6;
const [PULLED, LOOSE, GONE, LANDED] = [2, 2.6, 3, 4.6]; // s: full draw, release, off the string, at the target
const GROUND = -62;
const M = 70; // px per metre for heights and people
const BOW = -18;
const AIM = GROUND + LAUNCH_HEIGHT * M;
const TARGET = 80;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 176, scale: 1, yaw: 0.3, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Pemanah menarik busur atau ketapel ke arah papan sasaran, dengan batang energi tersimpan, energi gerak, dan energi yang hilang', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { tool: 'bow', draw: 50, stiffness: 250, mass: 25 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? LOOSE;
    const bow = v.tool === 'bow';
    const full = v.draw / 100;
    const total = springEnergy(v.stiffness, full);
    const speed = speedOf(total * SIMPLE_EFFICIENCY, v.mass / 1000);
    const path = flight(speed);
    // part of the string's way back, 0 at full draw and 1 at rest; a spring moves like a cosine
    const back = time <= LOOSE ? 0 : Math.min(1, (time - LOOSE) / (GONE - LOOSE));
    const pulled = time < PULLED ? full * (time / PULLED) : full * Math.cos((back * Math.PI) / 2);
    const stored = springEnergy(v.stiffness, pulled);
    const spent = time > LOOSE ? total - stored : 0;
    const flown = Math.min(1, Math.max(0, (time - GONE) / (LANDED - GONE)));
    const reach = path.arrives ? TARGET_DISTANCE : path.landing;

    kit.clear();
    view.face([[-98, GROUND, -46], [100, GROUND, -46], [100, GROUND, 46], [-98, GROUND, 46]], '#1e3a2f', { bias: -900 });
    drawTarget(view, TARGET, AIM, 0.61 * M, GROUND);

    // the archer stands sideways: one arm at the grip, the other pulls the string
    const body = -62;
    let nock: Vec3;
    if (bow) nock = drawBow(view, { kind: 'long', x: BOW, y: AIM, scale: M, draw: pulled, full });
    else {
      nock = [BOW - 6 - pulled * M, AIM, 0];
      view.line([[BOW, AIM - 24, 0], [BOW, AIM - 9, 0]], COLORS.wood, 7, { bias: 20 });
      for (const z of [-13, 13]) {
        view.line([[BOW, AIM - 10, 0], [BOW, AIM - 3, z], [BOW, AIM + 9, z]], COLORS.wood, 5, { bias: 20 + z / 4 });
        view.line([[BOW, AIM + 5, z], nock], '#f87171', 1.4 + 1.8 * (1 - pulled), { bias: 40 + z });
      }
      view.ball(nock, 4, '#7c2d12', { bias: 60 });
    }
    const grip: Vec3 = [BOW, bow ? AIM - 5 : AIM - 17, 0];
    for (const z of [-9, 9]) view.line([[body + z * 0.5, GROUND, z], [body, GROUND + 56, z * 0.5]], COLORS.trousers, 8, { bias: -60 });
    view.line([[body, GROUND + 56, 0], [body, AIM - 1, 0]], COLORS.shirt, 16, { bias: -55 });
    view.ball([body + 1, AIM + 16, 0], 9, COLORS.skin, { bias: -50 });
    view.line([[body + 4, AIM - 6, -4], grip], COLORS.skin, 6, { bias: 5 });
    const hand: Vec3 = time > LOOSE ? [BOW - 14 - full * M, AIM, 3] : [nock[0] - 2, nock[1], 3];
    view.line([[body - 3, AIM - 4, 5], [Math.min(body - 10, hand[0] - 10), AIM - 3, 16], hand], COLORS.skin, 5, { bias: 100 });

    // flight: heights keep their scale, the way to the target is drawn much shorter
    const start = bow ? BOW - 0.18 * M : BOW - 6;
    const length = bow ? 0.72 * M : 0;
    const along = (part: number): Vec3 => [start + (TARGET - length - start) * ((part * reach) / TARGET_DISTANCE), AIM - 0.5 * STANDARD_GRAVITY * ((part * reach) / speed) ** 2 * M, 0];
    const dots = Array.from({ length: 25 }, (_, i) => along(i / 24)).map(([x, y, z]): Vec3 => [x + length, y, z]);
    view.line(dots, '#f8fafc', 1.2, { dash: '3 4', bias: 150, opacity: 0.8 });
    const place: Vec3 = time <= GONE ? nock : along(flown);
    if (bow) drawArrow(view, place, length, 0, 160);
    else view.ball(place, 5, COLORS.arrow, { bias: 160 });
    view.label([TARGET, AIM + 0.61 * M, 0], 'k-muted', '10 m', { dy: -8, dx: 4 });
    view.paint(kit.layer);

    kit.text(388, 48, 'energi (J)', 'k-muted', 'end');
    const bars: [string, number, string][] = [['tersimpan', stored, COLORS.stored], ['gerak', spent * SIMPLE_EFFICIENCY, COLORS.motion], ['hilang', spent * (1 - SIMPLE_EFFICIENCY), COLORS.lost]];
    bars.forEach(([name, energy, color], i) => {
      const x = 262 + i * 46;
      const size = (130 * energy) / total;
      kit.rect(x, 76, 30, 130, 'rgba(148,163,184,0.14)', 'none', 2);
      kit.rect(x, 206 - size, 30, size, color, 'none', 2);
      kit.text(x + 15, 70, formatNumber(energy, 1), 'k-muted', 'middle');
      kit.text(x + 15, 220, name, 'k-muted', 'middle');
    });
    kit.text(323, 240, `kerja tarikan: ${formatNumber(total, 1)} J`, 'k-muted', 'middle');

    const thing = bow ? 'Anak panah' : 'Bola';
    const end = !path.arrives ? `${thing} jatuh ke tanah sebelum sampai` : path.drop < 0.61 ? `Kena, ${formatNumber(path.drop * 100, 0)} cm di bawah titik tengah` : `Lewat di bawah papan: turun ${formatNumber(path.drop * 100, 0)} cm`;
    const status = time < PULLED ? 'Menarik: energi dari otot disimpan' : time <= LOOSE ? 'Tarikan penuh: energinya siap dilepas' : time <= GONE ? 'Dilepas: energi tersimpan menjadi energi gerak' : flown < 1 ? 'Melayang: gaya berat menariknya turun' : end;
    kit.text(12, 18, `Tarikan ${formatNumber(pulled * 100, 0)} cm`, 'k-strong');
    kit.text(388, 18, `laju ${formatNumber(speed, 1)} m/s`, 'k-strong', 'end', COLORS.motion);
    kit.text(12, 34, `gaya tangan ${formatNumber(time > LOOSE ? 0 : v.stiffness * pulled, 0)} N`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', flown === 1 && (!path.arrives || path.drop >= 0.61) ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Jarak ke sasaran digambar lebih pendek. Gerak sangat diperlambat.', 'k-muted', 'middle');
    return {
      formulaHtml: `E = ½ k x² = ½ × ${formatNumber(v.stiffness, 0)} × ${formatNumber(full, 2)}² = <b>${formatNumber(total, 1)} J</b>`,
      items: [
        { label: 'Gaya pada tarikan penuh', value: formatNumber(v.stiffness * full, 0), unit: 'N' },
        { label: 'Energi gerak saat lepas', value: formatNumber(total * SIMPLE_EFFICIENCY, 1), unit: 'J' },
        path.arrives ? { label: 'Turun saat sampai di sasaran', value: formatNumber(path.drop * 100, 0), unit: 'cm' } : { label: 'Jatuh pada jarak', value: formatNumber(path.landing, 1), unit: 'm' },
        path.arrives ? { label: 'Lama melayang', value: formatFixed(path.time, 2), unit: 's' } : { label: 'Jarak sasaran', value: '10', unit: 'm' },
      ],
      note: `Dianggap 70% energinya sampai ke anak panah atau bola; nilai ini contoh. Bidikannya mendatar tepat ke titik tengah, dan hambatan udara diabaikan.${bow ? '' : ' Ketapelnya digambar lebih besar.'}`,
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= PLAY) played = 0;
      played = Math.min(PLAY, played + dt);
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
