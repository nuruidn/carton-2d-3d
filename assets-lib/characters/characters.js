// characters/characters.js — Gabungan + pemisahan rapi karakter Indonesia (46) & Luar Negeri (77) = 123 tokoh (+ alias EN)
import { CHARACTERS_INDO, PACKS_INDO } from './indonesia.js';
import { CHARACTERS_LUAR, PACKS_LUAR } from './luar_negeri.js';

export { CHARACTERS_INDO, PACKS_INDO, CHARACTERS_LUAR, PACKS_LUAR };

const BASE_CHARS = {
  ...CHARACTERS_INDO,
  ...CHARACTERS_LUAR,
};

// Alias ID berbahasa Inggris agar skrip/shots.json mode EN dapat memakai nama tokoh natural
export const CHARACTER_ALIASES_EN = {
  detective: BASE_CHARS.detektif,
  cop: BASE_CHARS.polisi,
  agent: BASE_CHARS.agen,
  fbi_agent: BASE_CHARS.agen,
  witness: BASE_CHARS.saksi,
  journalist: BASE_CHARS.jurnalis,
  night_guard: BASE_CHARS.penjaga_malam,
  hazmat_scientist: BASE_CHARS.ilmuwan_hazmat,
  inmate: BASE_CHARS.tahanan,
  taxi_driver: BASE_CHARS.supir_taksi,
  cult_leader: BASE_CHARS.pemimpin_sekte,
  lighthouse_keeper: BASE_CHARS.penjaga_mercusuar,
  anomaly_researcher: BASE_CHARS.peneliti_anomali,
  masked_killer: BASE_CHARS.pembunuh_topeng,
  mad_doctor: BASE_CHARS.dokter_gila,
  hooded_figure: BASE_CHARS.sosok_hoodie,
  cabin_survivor: BASE_CHARS.petualang_kabin,
  astronaut: BASE_CHARS.astronot,
  scientist: BASE_CHARS.ilmuwan,
  soldier: BASE_CHARS.prajurit,
  king: BASE_CHARS.raja,
  chef: BASE_CHARS.koki,
  doctor: BASE_CHARS.dokter,
  pirate: BASE_CHARS.bajak_laut,
  teacher: BASE_CHARS.guru,
  firefighter: BASE_CHARS.pemadam,
  vampire: BASE_CHARS.vampir,
  werewolf: BASE_CHARS.serigala,
  mummy: BASE_CHARS.mumi,
  witch: BASE_CHARS.penyihir,
  clown: BASE_CHARS.badut,
  doll: BASE_CHARS.boneka,
  priest: BASE_CHARS.pastor,
  dark_nun: BASE_CHARS.biarawati_gelap,
  plague_doctor: BASE_CHARS.dokter_wabah,
  scarecrow: BASE_CHARS.orang_sawah,
  ghost_sailor: BASE_CHARS.hantu_pelaut,
  smiling_entity: BASE_CHARS.sosok_senyum,
  ghost_bride: BASE_CHARS.hantu_pengantin_barat,
  man: BASE_CHARS.warga,
  woman: BASE_CHARS.saksi,
  ghost: BASE_CHARS.hantu_sprei,
  counselor: BASE_CHARS.camp_counselor,
  nurse: BASE_CHARS.night_nurse,
  shogun: BASE_CHARS.warlord,
  gold_miner: BASE_CHARS.miner,
  businessman: BASE_CHARS.tycoon,
};

export const CHARACTERS = {
  ...BASE_CHARS,
  ...CHARACTER_ALIASES_EN,
};

export const PACKS = {
  ...PACKS_INDO,
  ...PACKS_LUAR,
};

export const REGIONS = {
  indonesia: { name: 'Karakter Indonesia (46)', characters: CHARACTERS_INDO, packs: PACKS_INDO },
  luar_negeri: { name: 'Karakter Luar Negeri (77)', characters: CHARACTERS_LUAR, packs: PACKS_LUAR },
};
