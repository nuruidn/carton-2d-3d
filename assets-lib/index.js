// index.js — Pintu masuk utama pustaka aset mandiri (terpisah rapi Indonesia & Luar Negeri)
export { drawCharacter, basePose, INK } from './characters/rig.js';
export { CLIPS, ease, hash, blinkAt, blend, evalTrack, visemeFromRms } from './characters/anim.js';
export { CHARACTERS, CHARACTERS_INDO, CHARACTERS_LUAR, PACKS, PACKS_INDO, PACKS_LUAR, REGIONS } from './characters/characters.js';
export { CharacterBillboard } from './world/billboard.js';
export { MOODS, createRenderer, createComposer, applyMood } from './world/lighting.js';
export { createLocation, LOCATION_DEFS, LOCATION_IDS, LOCATION_IDS_INDO, LOCATION_IDS_LUAR } from './world/locations/locations.js';
export { createProp, PROP_DEFS, PROP_IDS, PROP_IDS_INDO, PROP_IDS_LUAR, makeLowPolyTree } from './world/props/props.js';
export { createVFX, VFX_DEFS, VFX_IDS } from './world/vfx/vfx.js';
export { drawCaption } from './world/caption.js';
export { SUPPORTED_LANGS, VOICE_PRESETS, WORLD_TEXT, getVoicePreset, worldText, chunkWordsToCues } from './tools/i18n.js';
export * as TEXTURES from './world/textures.js';
