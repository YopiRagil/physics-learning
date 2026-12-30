// Dasar level: a battery made of two metals, or one battery that is used and then charged again.
import { createScene as cell } from './cell';
import { createScene as recharge } from './recharge';
import { byTopic } from './view';

export const createScene = byTopic({ cell, recharge });
