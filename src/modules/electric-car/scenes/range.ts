// Menengah level: what eats the battery at a constant speed, and how far the car can go.
import { batteryPower, CAR, rangeKm, resistance, thriftySpeed, usePer100Km } from '../../../core/physics/electric-car';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, car, COLORS, niceMax, road, scatter, stage } from './view';

interface Values {
  speed: number; // km/h
  slope: number; // %
  cabin: number; // kW
  capacity: number; // kWh
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 153, scale: 1, yaw: 0.28, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Mobil listrik melaju tetap dengan panah hambatan udara, ban, dan tanjakan, serta grafik pemakaian energi terhadap laju', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { speed: 90, slope: 0, cabin: 1, capacity: 60 };
  let time = 0;

  const draw = (): Readout => {
    const speed = v.speed / 3.6;
    const slope = v.slope / 100;
    const force = resistance(CAR.mass, speed, slope);
    const power = batteryPower(speed, slope, v.cabin * 1000);
    const use = usePer100Km(speed, slope, v.cabin * 1000);
    const range = rangeKm(v.capacity, use);
    const signed = (value: number, digits: number) => formatNumber(value, digits).replace('-', '−');

    kit.clear();
    const run = time * (20 + v.speed * 1.2);
    const tilt = Math.atan(slope * 2);
    const place = road(view, -46, run, tilt);
    car(view, place, -run / 12, tilt);
    for (let i = 0; i < 12; i += 1) {
      const x = 96 - (((scatter(i, 3) * 192 + run * 1.3) % 192) + 192) % 192;
      const y = 58 + scatter(i, 4) * 10;
      const long = 5 + v.speed * 0.1;
      if (x - long > -96) view.line([[...place(x, y), scatter(i, 5) * 40 - 20], [...place(x - long, y), scatter(i, 5) * 40 - 20]], COLORS.air, 1.2, { opacity: 0.55, bias: 100 });
    }
    const rows: [string, number, string][] = [['udara', force.air, COLORS.air], ['ban', force.tyres, COLORS.tyres], [slope < 0 ? 'turunan' : 'tanjakan', force.hill, COLORS.hill]];
    rows.forEach(([name, size, color], i) => {
      const y = 88 + i * 15;
      const way = -size * 0.085;
      if (Math.abs(way) > 2) view.arrow([...place(0, y), 0], [...place(way, y), 0], color, 4, { bias: 300 });
      view.label([...place(Math.max(0, way), y), 0], 'k-text', `${name} ${formatNumber(Math.abs(size), 0)} N`, { dx: 6, dy: 4, anchor: 'start', fill: color });
    });
    view.paint(kit.layer);

    // battery power by use, drawn as one bar
    const parts: [string, number, string][] = [['udara', power.air, COLORS.air], ['ban', power.tyres, COLORS.tyres], [slope < 0 ? 'turunan' : 'tanjakan', power.hill, COLORS.hill], ['kabin', power.cabin, COLORS.cabin]];
    const sum = parts.reduce((a, [, p]) => a + Math.max(0, p), 0);
    let left = 12;
    for (const [, p, color] of parts) {
      const wide = (224 * Math.max(0, p)) / sum;
      if (wide > 0.3) kit.rect(left, 228, wide, 9, color);
      left += wide;
    }
    parts.forEach(([name, p, color], i) => {
      kit.text([12, 72, 122, 194][i], 250, `${name} ${signed(p / 1000, 1)}`, 'k-muted', 'start', color);
    });

    const at = (kmh: number) => Math.max(0, usePer100Km(kmh / 3.6, slope, v.cabin * 1000));
    const yMax = Math.max(20, niceMax(Math.max(at(20), at(130))));
    const { X, Y } = axes(kit, GRAPH, 140, yMax, 'laju (km/jam)', 'kWh per 100 km');
    kit.path(`M ${Array.from({ length: 111 }, (_, i) => 20 + i).map((s) => `${X(s).toFixed(1)} ${Y(at(s)).toFixed(1)}`).join(' L ')}`, COLORS.drive, 2.2);
    kit.circle(X(v.speed), Y(at(v.speed)), 4.5, '#ffffff', '#0f172a');
    const best = Math.max(20, thriftySpeed(slope, v.cabin * 1000) * 3.6);
    kit.text(326, 240, slope < 0 && at(20) * at(130) === 0 ? 'di garis 0: tidak memakai' : best <= 20 ? 'makin pelan makin hemat' : `paling hemat ${formatNumber(best, 0)} km/jam`, 'k-muted', 'middle');

    const largest = [...parts].sort((a, b) => b[1] - a[1])[0][0];
    const words: Record<string, string> = { udara: 'Hambatan udara paling banyak memakan baterai', ban: 'Hambatan gelinding ban paling banyak memakan baterai', tanjakan: 'Menaikkan mobil paling banyak memakan baterai', turunan: '', kabin: 'Pendingin dan lampu kabin memakan paling banyak' };
    kit.text(12, 18, range === null ? 'Baterai terisi' : `Jangkauan ${formatNumber(range, 0)} km`, 'k-strong', 'start', range === null ? COLORS.good : undefined);
    kit.text(388, 18, `${signed(use, 1)} kWh per 100 km`, 'k-strong', 'end', COLORS.drive);
    kit.text(12, 34, `${formatNumber(v.speed, 0)} km/jam, daya baterai ${signed(power.total / 1000, 1)} kW`, 'k-text');
    kit.text(200, 272, range === null ? 'Turunan ini cukup curam untuk mengisi baterai' : words[largest], 'k-strong', 'middle', range === null ? COLORS.good : COLORS.warn);
    kit.text(200, 288, `Batang: daya baterai (kW). ${slope === 0 ? 'Panah: gaya yang melawan mobil.' : 'Kemiringan digambar 2 kali.'}`, 'k-muted', 'middle');
    return {
      formulaHtml: `F = ½ ρ v² C<sub>d</sub> A + C<sub>rr</sub> m g cos θ + m g sin θ = <b>${signed(force.total, 0)} N</b>`,
      items: [
        { label: 'Daya dari baterai', value: signed(power.total / 1000, 1), unit: 'kW' },
        { label: 'Pemakaian', value: signed(use, 1), unit: 'kWh per 100 km' },
        ...(range === null ? [] : [{ label: 'Lama berkendara sampai baterai kosong', value: formatNumber(range / v.speed, 1), unit: 'jam' }]),
      ],
      note: 'Mobil contoh: 1.600 kg, koefisien hambatan 0,27, luas depan 2,2 m², koefisien gelinding 0,010, dan 85% energi baterai sampai ke roda. Massa mobil dianggap tetap walau baterainya lebih besar.',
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
