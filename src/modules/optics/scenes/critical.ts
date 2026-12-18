// Menengah level: a light ray going from water, glass or diamond into air, with the critical angle and total internal reflection.
import type { Scene } from '../../../core/types';
import { createInterfaceScene } from './interface';
import type { InterfaceValues } from './interface';

export function createScene(host: HTMLElement): Scene<InterfaceValues> {
  return createInterfaceScene(host, 'critical');
}
