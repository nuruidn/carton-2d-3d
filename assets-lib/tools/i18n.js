// tools/i18n.js — Dukungan dwibahasa penuh ('id' Indonesia & 'en' English) untuk teks 3D, preset suara VO, dan auto-caption
export const SUPPORTED_LANGS = ['id', 'en'];

export const VOICE_PRESETS = {
  id: {
    story:    { voice: 'id-ID-ArdiNeural',  rate: '+0%',  pitch: '+0Hz', label: 'Ardi (Narator Cerita)' },
    comedy:   { voice: 'id-ID-ArdiNeural',  rate: '+6%',  pitch: '+2Hz', label: 'Ardi (Cepat / Komedi)' },
    horror:   { voice: 'id-ID-ArdiNeural',  rate: '-6%',  pitch: '-4Hz', label: 'Ardi (Horor Tegang)' },
    thriller: { voice: 'id-ID-ArdiNeural',  rate: '-4%',  pitch: '-2Hz', label: 'Ardi (Thriller)' },
    female:   { voice: 'id-ID-GadisNeural', rate: '+0%',  pitch: '+0Hz', label: 'Gadis (Narator Wanita)' },
  },
  en: {
    story:    { voice: 'en-US-BrianMultilingualNeural',  rate: '+0%',  pitch: '+0Hz', label: 'Brian US (Storyteller)' },
    comedy:   { voice: 'en-US-AndrewMultilingualNeural', rate: '+6%',  pitch: '+1Hz', label: 'Andrew US (Energetic / Comedy)' },
    horror:   { voice: 'en-US-BrianMultilingualNeural',  rate: '-8%',  pitch: '-4Hz', label: 'Brian US (Dark Horror)' },
    thriller: { voice: 'en-US-BrianMultilingualNeural',  rate: '-4%',  pitch: '-2Hz', label: 'Brian US (Tense Thriller)' },
    gothic:   { voice: 'en-GB-RyanNeural',               rate: '-6%',  pitch: '-3Hz', label: 'Ryan UK (Gothic Horror)' },
    female:   { voice: 'en-US-AvaMultilingualNeural',    rate: '+0%',  pitch: '+0Hz', label: 'Ava US (Female Narrator / 911)' },
    whisper:  { voice: 'en-US-EmmaMultilingualNeural',   rate: '-10%', pitch: '-2Hz', label: 'Emma US (Soft / Eerie)' },
  },
};

export function getVoicePreset(lang = 'id', preset = 'story') {
  const L = VOICE_PRESETS[lang] || VOICE_PRESETS.id;
  return L[preset] || L.story;
}

export const WORLD_TEXT = {
  id: {
    policeTape: 'GARIS POLISI • DILARANG MELINTAS • ',
    signWarn: 'AWAS!',
    chalkHorror: 'JANGAN\nMENOLEH...',
    villageGate: 'DESA TUA',
    cemeteryGate: 'T.P.U',
    warungBanner: 'WARKOP\n24 JAM',
    workshopSign: 'BENGKEL\nMOTOR',
    mountainPost: 'POS 3\n2400M',
    dangerAnomaly: 'AWAS\nANOMALI',
    missingTitle: 'HILANG',
    missingSub: 'TERAKHIR 02:17 WIB',
    motelSign: 'MOTEL\nTERSEDIA',
    rangerPost: 'MENARA\nPENGAWAS 4',
    campSign: 'AREA KEMAH\nIKUTI JALUR',
    evidence: ['TKP #1', 'TERSANGKA?', '02:17 WIB', 'ALIBI X', 'SIDIK JARI', 'PETA'],
  },
  en: {
    policeTape: 'POLICE LINE • DO NOT CROSS • ',
    signWarn: 'DANGER!',
    chalkHorror: "DON'T LOOK\nBACK...",
    villageGate: 'OLD TOWN',
    cemeteryGate: 'CEMETERY',
    warungBanner: 'DINER\nOPEN 24H',
    workshopSign: 'AUTO\nREPAIR',
    mountainPost: 'TRAIL 3\n8000 FT',
    dangerAnomaly: 'DANGER\nANOMALY',
    missingTitle: 'MISSING',
    missingSub: 'LAST SEEN 02:17 AM',
    motelSign: 'MOTEL\nVACANCY',
    rangerPost: 'WATCH\nTOWER 4',
    campSign: 'CAMPGROUND\nSTAY ON TRAIL',
    evidence: ['CASE #1', 'SUSPECT?', '02:17 AM', 'ALIBI X', 'PRINTS', 'MAP'],
  },
};

export function worldText(key, lang = 'id') {
  const dict = WORLD_TEXT[lang] || WORLD_TEXT.id;
  return dict[key] ?? WORLD_TEXT.id[key] ?? '';
}

/**
 * Gabungkan daftar word timestamps [{word, start, end}] menjadi cue auto-caption 1–2 kata
 * sesuai standar SKILL.md (maks 3 kata jika sangat pendek).
 */
export function chunkWordsToCues(words = [], { maxWords = 2, maxChars = 15 } = {}) {
  const cues = [];
  let buf = [];
  const flush = () => {
    if (!buf.length) return;
    cues.push({
      start: Number(buf[0].start.toFixed(3)),
      end: Number(buf[buf.length - 1].end.toFixed(3)),
      text: buf.map((w) => w.word).join(' '),
    });
    buf = [];
  };
  for (const w of words) {
    const nextText = [...buf, w].map((x) => x.word).join(' ');
    const endsSentence = /[.!?…]$/.test(w.word);
    const shortTriple = buf.length === 2 && nextText.length <= 12 && w.word.length <= 3;
    if (buf.length > 0 && ((buf.length >= maxWords && !shortTriple) || nextText.length > maxChars)) {
      flush();
    }
    buf.push(w);
    if (endsSentence) flush();
  }
  flush();
  return cues;
}
