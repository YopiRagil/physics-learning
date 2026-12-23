// Menengah level: the orbit loses energy and shrinks, so the wave gets faster and stronger until the bodies meet: a chirp.
import { angleLeft, chirpMass, frequencyBefore, lastFrequency, lastSeparation, separationAt, strain, timeLeft } from '../../../core/physics/gravitational-wave';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { bodySize, COLORS, pair, spiralSheet, stage } from './view';

interface Values {
  m1: number;
  m2: number;
  start: number; // Hz
}

const PLAY = 9;
const MERGE = 1.2; // s on screen after the last orbit
const DISTANCE = 440; // Mpc
const MOST_TURNS = 14; // orbits that the eye can follow
const PICTURE = { x: 250, y: 62, width: 136, height: 62 };
const TONE = { x: 262, y: 156, width: 124, height: 60 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 150, scale: 1, yaw: 0.2, pitch: 0.62 };
  const { kit, view, svg } = stage(host, 'Dua benda berpilin makin dekat sampai bergabung, dengan grafik gelombang dan frekuensinya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { m1: 36, m2: 29, start: 35 };
  let played = 0;

  const draw = (): Readout => {
    const total = timeLeft(v.m1, v.m2, v.start);
    const top = lastFrequency(v.m1, v.m2);
    const end = timeLeft(v.m1, v.m2, top);
    const span = total - end; // until the last stable orbit
    const spin = PLAY - MERGE;
    const merged = played > spin;
    const at = (s: number) => {
      const left = total - (span * Math.min(s, spin)) / spin;
      const f = frequencyBefore(v.m1, v.m2, left);
      return { left, f, separation: separationAt(v.m1, v.m2, f), angle: angleLeft(v.m1, v.m2, total) - angleLeft(v.m1, v.m2, left) };
    };
    const now = at(played);
    const turns = at(spin).angle / (2 * Math.PI);
    const thin = Math.min(1, MOST_TURNS / turns);
    const far = separationAt(v.m1, v.m2, v.start);
    const size = (s: number) => strain(v.m1, v.m2, at(s).separation, DISTANCE);
    const strongest = size(spin);

    kit.clear();
    const fade = merged ? Math.exp(-3.5 * (played - spin)) : 1;
    const angle = now.angle * thin + (merged ? 9 * (played - spin) : 0);
    spiralSheet(view, 104, 14, 44, angle, 11 * Math.max(0.25, size(played) / strongest) * fade, 16);
    if (merged) view.ball([0, 6, 0], bodySize(v.m1 + v.m2) + 1, '#a855f7', { bias: 60 });
    else {
      const [a, b] = pair(v.m1, v.m2, 12 + 34 * (now.separation / far), angle, 6);
      view.ball(a, bodySize(v.m1), COLORS.first, { bias: 60 });
      view.ball(b, bodySize(v.m2), COLORS.second, { bias: 60 });
    }
    view.paint(kit.layer);

    // wave form
    const mid = PICTURE.y + PICTURE.height / 2;
    kit.text(PICTURE.x, PICTURE.y - 8, 'gelombang yang diterima', 'k-muted');
    kit.line(PICTURE.x, mid, PICTURE.x + PICTURE.width, mid, 'var(--c-stage-muted)', 1);
    const steps = 700;
    const wave: string[] = [];
    for (let i = 0; i <= (steps * played) / PLAY; i += 1) {
      const s = (PLAY * i) / steps;
      const late = Math.max(0, s - spin);
      const y = (size(s) / strongest) * Math.exp(-3.5 * late) * Math.cos(2 * (at(s).angle * thin + 9 * late));
      wave.push(`${(PICTURE.x + (i / steps) * PICTURE.width).toFixed(1)} ${(mid - (y * PICTURE.height) / 2).toFixed(1)}`);
    }
    if (wave.length > 1) kit.path(`M ${wave.join(' L ')}`, COLORS.ring, 1.3);

    // frequency
    const X = (s: number) => TONE.x + (s / PLAY) * TONE.width;
    const Y = (f: number) => TONE.y + TONE.height * (1 - f / top);
    kit.path(`M ${TONE.x} ${TONE.y} V ${TONE.y + TONE.height} H ${TONE.x + TONE.width}`, 'var(--c-stage-muted)', 1);
    kit.text(TONE.x - 12, TONE.y - 10, 'frekuensi (Hz)', 'k-muted');
    kit.text(TONE.x - 4, TONE.y + 4, formatNumber(top, 0), 'k-muted', 'end');
    kit.text(TONE.x + TONE.width / 2, TONE.y + TONE.height + 14, `waktu, ${duration(span)}`, 'k-muted', 'middle');
    kit.path(`M ${Array.from({ length: 121 }, (_, i) => (spin * i) / 120).map((s) => `${X(s).toFixed(1)} ${Y(at(s).f).toFixed(1)}`).join(' L ')}`, COLORS.ripple, 2);
    kit.circle(X(Math.min(played, spin)), Y(now.f), 4, '#ffffff', '#0f172a');

    kit.text(12, 18, merged ? 'Bergabung' : `Jarak ${formatNumber(now.separation / 1000, 0)} km`, 'k-strong');
    kit.text(388, 18, `gelombang ${formatNumber(now.f, 0)} Hz`, 'k-strong', 'end', COLORS.ripple);
    const factor = span / spin;
    kit.text(12, 34, factor < 1 ? `diperlambat ${formatNumber(1 / factor, 0)}×` : `dipercepat ${formatNumber(factor, factor < 10 ? 1 : 0)}×`, 'k-text');
    kit.text(200, 272, merged ? 'Menjadi satu benda, lalu getarannya mereda' : `Sisa ${duration(Math.max(0, now.left))} sampai bertemu`, 'k-strong', 'middle', merged ? COLORS.good : undefined);
    kit.text(200, 288, thin < 1 ? `Digambar ${MOST_TURNS} putaran dari ${formatNumber(turns, 0)}. Geser untuk memutar.` : 'Riak tidak berskala. Geser gambar untuk memutar.', 'k-muted', 'middle');
    const mc = chirpMass(v.m1, v.m2);
    return {
      formulaHtml: `ℳ = (m₁ m₂)<sup>3/5</sup> / (m₁ + m₂)<sup>1/5</sup> = <b>${formatFixed(mc, mc < 10 ? 2 : 1)} massa Matahari</b>`,
      items: [
        { label: `Lama dari ${formatNumber(v.start, 0)} Hz sampai bertemu`, value: duration(total), unit: '' },
        { label: 'Jumlah putaran sampai orbit stabil terakhir', value: formatNumber(turns, 1), unit: '' },
        { label: 'Orbit stabil terakhir', value: `${formatNumber(lastSeparation(v.m1, v.m2) / 1000, 0)} km; ${formatNumber(top, 0)}`, unit: 'Hz' },
        { label: `Regangan terbesar dari ${DISTANCE} Mpc`, value: formatSci(strongest, 1), unit: '' },
      ],
      note: 'Rumus pilinan berlaku selama kedua benda masih cukup jauh. Saat bergabung dibutuhkan relativitas umum penuh, jadi bagian akhir hanya ilustrasi. Massa adalah massa menurut detektor (pergeseran merah diabaikan).',
      done: played >= PLAY,
    };
  };
  const duration = (s: number) => (s < 1 ? `${formatNumber(s * 1000, 0)} ms` : s < 120 ? `${formatNumber(s, 1)} s` : `${formatNumber(s / 60, 1)} menit`);

  return {
    update(values) {
      v = values;
      played = 0;
      return draw();
    },
    tick(dt) {
      if (played >= PLAY) played = 0;
      played = Math.min(PLAY, played + dt);
      return draw();
    },
    reset() {
      played = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
