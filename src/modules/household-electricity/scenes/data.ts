// Example appliances; the powers are typical round numbers, not measurements of a particular product.
export const APPLIANCES: Record<string, { name: string; watts: number }> = {
  led: { name: 'Lampu LED', watts: 10 },
  fan: { name: 'Kipas angin', watts: 50 },
  tv: { name: 'TV', watts: 100 },
  fridge: { name: 'Kulkas', watts: 125 },
  pump: { name: 'Pompa air', watts: 250 },
  iron: { name: 'Setrika', watts: 350 },
  ac: { name: 'AC', watts: 750 },
};
