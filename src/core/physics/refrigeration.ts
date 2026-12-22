// Refrigerator energy balance and the Carnot limit of its coefficient of performance.
export const heatRemoved = (work: number, cop: number): number => work * cop;
export const carnotCop = (coldCelsius: number, hotCelsius: number): number => (coldCelsius + 273.15) / (hotCelsius - coldCelsius);
