// Menengah level: cells together, a charger against a battery, or metals compared.
import { createScene as charger } from './charger';
import { createScene as metals } from './metals';
import { createScene as pack } from './pack';
import { byTopic } from './view';

export const createScene = byTopic({ pack, charger, metals });
