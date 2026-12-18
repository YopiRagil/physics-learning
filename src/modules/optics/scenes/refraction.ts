// Dasar level: reflection and refraction of a light ray going from air into water, glass or diamond.
import type { Scene } from '../../../core/types';
import { createInterfaceScene } from './interface';
import type { InterfaceValues } from './interface';

export function createScene(host: HTMLElement): Scene<InterfaceValues> {
  return createInterfaceScene(host, 'refraction');
}
