// characters/characters.js — Gabungan + pemisahan rapi karakter Indonesia (46) & Luar Negeri (64) = 110 tokoh
import { CHARACTERS_INDO, PACKS_INDO } from './indonesia.js';
import { CHARACTERS_LUAR, PACKS_LUAR } from './luar_negeri.js';

export { CHARACTERS_INDO, PACKS_INDO, CHARACTERS_LUAR, PACKS_LUAR };

export const CHARACTERS = {
  ...CHARACTERS_INDO,
  ...CHARACTERS_LUAR,
};

export const PACKS = {
  ...PACKS_INDO,
  ...PACKS_LUAR,
};

export const REGIONS = {
  indonesia: { name: 'Karakter Indonesia (46)', characters: CHARACTERS_INDO, packs: PACKS_INDO },
  luar_negeri: { name: 'Karakter Luar Negeri (64)', characters: CHARACTERS_LUAR, packs: PACKS_LUAR },
};
