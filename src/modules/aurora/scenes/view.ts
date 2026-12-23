// Shared colours for the aurora scenes.
export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { green: '#4ade80', red: '#f43f5e', purple: '#a78bfa', electron: '#fde047', field: '#60a5fa', wind: '#fb923c', earth: '#2563eb', good: '#4ade80', warn: '#fb923c', bad: '#f87171' };

/** Colour of the light at an altitude in km: nitrogen low, green oxygen in the middle, red oxygen high. */
export const lightAt = (km: number) => (km < 100 ? COLORS.purple : km < 190 ? COLORS.green : COLORS.red);
