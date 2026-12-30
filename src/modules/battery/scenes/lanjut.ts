// Lanjut level: a lithium-ion cell emptied, charged in two steps, or built from other solids.
import { createScene as hosts } from './hosts';
import { createScene as lithium } from './lithium';
import { createScene as steps } from './steps';
import { byTopic } from './view';

export const createScene = byTopic({ lithium, steps, hosts });
