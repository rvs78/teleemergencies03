// Totes les estacions en ordre de recorregut.
import { E1, E2 } from './st-ud1.js';
import { E3, E4, E5 } from './st-ud2.js';
import { E6 } from './st-codi3.js';

export const STATIONS = [E1, E2, E3, E4, E5, E6];
export const STATION = Object.fromEntries(STATIONS.map(s => [s.id, s]));
export const LEVELS = [1, 2, 3];
export const LEVEL_NAMES = ['Recorda', 'Classifica', 'Aplica'];
/** Estats de l'EMBARCAT (UD2 P2, diap. 18) que fan d'anell de progrés: fitxes, N1, N2, N3 i estació completa. */
export const RING = ['Mobilitzat', 'Assistència', 'Transport', 'Arribada', 'Transferit'];
