// Lanjut level: a tropical cyclone. The pressure pulls air inward, the turning of the Earth gives it its direction.
import { AIR_DENSITY, coriolis, PEAKEDNESS, stormWind, windRadius } from '../../../core/physics/vortex';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  deficit: number; // hPa
  core: number; // km
  latitude: number; // degrees, south negative
}

const REACH = 300; // km
const PX = 0.33; // px per km
const GALE = 17.5; // m/s, about 63 km/h
const GRAPH = { x: 272, y: 66, width: 112, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 146, scale: 1, yaw: 0, pitch: 0.75 };
  const { kit, view, svg } = stage(host, 'Awan siklon tropis berputar mengelilingi matanya, dan grafik laju angin terhadap jarak', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { deficit: 50, core: 30, latitude: -12 };
  let time = 0;

  const draw = (): Readout => {
    const wind = (km: number) => stormWind(km * 1000, v.core * 1000, v.deficit * 100, v.latitude);
    let most = { km: v.core, wind: 0 };
    for (let km = 2; km <= REACH; km += 1) if (wind(km) > most.wind) most = { km, wind: wind(km) };
    const gale = windRadius(GALE, v.core * 1000, v.deficit * 100, v.latitude) / 1000;
    const weak = Math.abs(v.latitude) < 5;
    // seen from above, counter-clockwise north of the equator; with z toward the viewer that is a falling angle
    const way = v.latitude >= 0 ? 1 : -1;
    const spin = time * (0.35 + most.wind / 90);

    kit.clear();
    const sea = REACH * PX;
    view.face(Array.from({ length: 40 }, (_, i): Vec3 => [sea * 1.03 * Math.cos((Math.PI * i) / 20), -8, sea * 1.03 * Math.sin((Math.PI * i) / 20)]), '#0c4a6e', { bias: -500 });
    const eye = v.core * PX * 0.8;
    const spread = Math.log((sea * 0.98) / eye);
    for (let arm = 0; arm < 6; arm += 1) {
      const place = (s: number): Vec3 => {
        const r = eye * Math.exp(spread * s);
        const a = (arm * Math.PI) / 3 + way * (s * 4.2 - spin);
        // the wall of the eye is the highest part
        return [r * Math.cos(a), 20 * Math.exp(-3 * s), r * Math.sin(a)];
      };
      for (let i = 0; i < 26; i += 1) {
        const s = i / 26;
        view.ball(place(s), 3 + 9 * s + (i % 3), weak ? '#94a3b8' : COLORS.cloud, { opacity: (weak ? 0.16 : 0.34) * (1 - 0.55 * s) });
      }
    }
    for (let i = 0; i < 4; i += 1) {
      const a = (i * Math.PI) / 2 + 0.5 - way * spin * 0.35;
      const r = most.km * PX + 22;
      const long = way * Math.min(46, most.wind * 0.75);
      const at: Vec3 = [r * Math.cos(a), 24, r * Math.sin(a)];
      if (Math.abs(long) > 5) view.arrow(at, [at[0] + long * Math.sin(a), 24, at[2] - long * Math.cos(a)], COLORS.wind, 4, { bias: 200 });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, REACH, niceMax(most.wind * 3.6), 'jarak dari mata (km)', 'laju angin (km/jam)');
    kit.line(X(0), Y(GALE * 3.6), X(REACH), Y(GALE * 3.6), COLORS.warn, 1, '4 4');
    kit.path(`M ${Array.from({ length: 101 }, (_, i) => i * 3).map((km) => `${X(km).toFixed(1)} ${Y(wind(km) * 3.6).toFixed(1)}`).join(' L ')}`, COLORS.curve, 2.2);
    kit.circle(X(most.km), Y(most.wind * 3.6), 4.5, '#ffffff', '#0f172a');

    const where = v.latitude === 0 ? 'khatulistiwa' : `${formatNumber(Math.abs(v.latitude), 0)}° ${v.latitude > 0 ? 'LU' : 'LS'}`;
    kit.text(12, 18, `Angin terkencang ${formatFixed(most.wind * 3.6, 0)} km/jam`, 'k-strong', 'start', COLORS.wind);
    kit.text(388, 18, where, 'k-strong', 'end');
    const status = weak ? 'Terlalu dekat khatulistiwa: siklon jarang bisa terbentuk' : v.latitude > 0 ? 'Belahan utara: berlawanan arah jarum jam' : 'Belahan selatan: searah jarum jam';
    kit.text(200, 272, status, 'k-strong', 'middle', weak ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Garis jingga: 63 km/jam. Awan tidak berskala. Geser untuk memutar.', 'k-muted', 'middle');
    const f = Math.abs(coriolis(v.latitude));
    return {
      formulaHtml: `v²/r + f v = (1/ρ) dp/dr → v<sub>maks</sub> = <b>${formatFixed(most.wind, 0)} m/s</b> pada r = <b>${formatNumber(most.km, 0)} km</b>`,
      items: [
        { label: 'Angin terkencang', value: formatFixed(most.wind * 3.6, 0), unit: 'km/jam' },
        { label: 'Angin 63 km/jam terasa sampai', value: formatNumber(gale, 0), unit: 'km' },
        { label: 'Gaya Coriolis dibanding tarikan ke pusat, di angin terkencang', value: formatFixed((100 * f * most.wind) / (f * most.wind + most.wind ** 2 / (most.km * 1000)), 1), unit: '%' },
        { label: 'Sama, pada 300 km', value: formatFixed((100 * f * wind(REACH)) / (f * wind(REACH) + wind(REACH) ** 2 / (REACH * 1000)), 0), unit: '%' },
      ],
      note: `Profil tekanan contoh (bentuk eksponensial dengan angka ${formatNumber(PEAKEDNESS, 1)}) dan kerapatan udara ${formatNumber(AIR_DENSITY, 2)} kg/m³. Gesekan dengan laut diabaikan, sehingga angin di permukaan lebih lemah dari hitungan ini.`,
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
