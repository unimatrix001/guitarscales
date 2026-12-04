/* Music theory data + helpers (global: Theory) */
const Theory = (function () {
  "use strict";

  const NOTES_SHARP = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
  const NOTES_FLAT = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];
  const INTERVAL_LABELS = ["R", "♭2", "2", "♭3", "3", "4", "♭5", "5", "♭6", "6", "♭7", "7"];

  const SCALE_CATEGORIES = ["Major Modes", "Minor & Exotic", "Pentatonic & Blues", "Symmetric"];

  const SCALES = [
    { id: "ionian", name: "Major (Ionian)", cat: "Major Modes", intervals: [0, 2, 4, 5, 7, 9, 11], desc: "The foundation scale: bright, happy and the home base of Western music." },
    { id: "dorian", name: "Dorian", cat: "Major Modes", intervals: [0, 2, 3, 5, 7, 9, 10], desc: "Minor with a raised 6th — smooth and jazzy. Great over minor 7 chords." },
    { id: "phrygian", name: "Phrygian", cat: "Major Modes", intervals: [0, 1, 3, 5, 7, 8, 10], desc: "Minor with a ♭2 — dark, Spanish and flamenco flavour." },
    { id: "lydian", name: "Lydian", cat: "Major Modes", intervals: [0, 2, 4, 6, 7, 9, 11], desc: "Major with a ♯4 — dreamy, floating and cinematic." },
    { id: "mixolydian", name: "Mixolydian", cat: "Major Modes", intervals: [0, 2, 4, 5, 7, 9, 10], desc: "Major with a ♭7 — the classic dominant and blues-rock sound." },
    { id: "aeolian", name: "Natural Minor (Aeolian)", cat: "Major Modes", intervals: [0, 2, 3, 5, 7, 8, 10], desc: "The natural minor scale — sad, serious and powerful." },
    { id: "locrian", name: "Locrian", cat: "Major Modes", intervals: [0, 1, 3, 5, 6, 8, 10], desc: "Diminished-flavoured minor with a ♭2 and ♭5; used over m7♭5." },
    { id: "harmonicMinor", name: "Harmonic Minor", cat: "Minor & Exotic", intervals: [0, 2, 3, 5, 7, 8, 11], desc: "Minor with a raised 7th — dramatic, classical and neoclassical metal." },
    { id: "melodicMinor", name: "Melodic Minor", cat: "Minor & Exotic", intervals: [0, 2, 3, 5, 7, 9, 11], desc: "Minor with raised 6th and 7th — smooth, bright and jazzy." },
    { id: "phrygianDominant", name: "Phrygian Dominant", cat: "Minor & Exotic", intervals: [0, 1, 4, 5, 7, 8, 10], desc: "5th mode of harmonic minor — exotic, Spanish-Moorish sound." },
    { id: "lydianDominant", name: "Lydian Dominant", cat: "Minor & Exotic", intervals: [0, 2, 4, 6, 7, 9, 10], desc: "Dominant with a ♯4 — jazzy and ideal over 7♯11 chords." },
    { id: "altered", name: "Altered (Super Locrian)", cat: "Minor & Exotic", intervals: [0, 1, 3, 4, 6, 8, 10], desc: "All the altered tensions — maximum jazz colour over altered dominants." },
    { id: "lydianAugmented", name: "Lydian Augmented", cat: "Minor & Exotic", intervals: [0, 2, 4, 6, 8, 9, 11], desc: "Lydian with a ♯5 — shimmering, modern jazz colour." },
    { id: "locrianNat2", name: "Locrian ♮2", cat: "Minor & Exotic", intervals: [0, 2, 3, 5, 6, 8, 10], desc: "Locrian with a natural 2 — the go-to over half-diminished chords." },
    { id: "majorPent", name: "Major Pentatonic", cat: "Pentatonic & Blues", intervals: [0, 2, 4, 7, 9], desc: "Five-note major scale — open, country and melodic." },
    { id: "minorPent", name: "Minor Pentatonic", cat: "Pentatonic & Blues", intervals: [0, 3, 5, 7, 10], desc: "The rock and blues staple — five notes that always sound good." },
    { id: "blues", name: "Blues", cat: "Pentatonic & Blues", intervals: [0, 3, 5, 6, 7, 10], desc: "Minor pentatonic plus the ♭5 blue note — gritty and expressive." },
    { id: "majorBlues", name: "Major Blues", cat: "Pentatonic & Blues", intervals: [0, 2, 3, 4, 7, 9], desc: "Major pentatonic with a ♭3 — sweet with a bluesy edge." },
    { id: "wholeTone", name: "Whole Tone", cat: "Symmetric", intervals: [0, 2, 4, 6, 8, 10], desc: "All whole steps — dreamlike and ambiguous; great over augmented chords." },
    { id: "diminishedWH", name: "Diminished (W–H)", cat: "Symmetric", intervals: [0, 2, 3, 5, 6, 8, 9, 11], desc: "Alternating whole/half steps — classic over diminished 7th chords." },
    { id: "diminishedHW", name: "Diminished (H–W)", cat: "Symmetric", intervals: [0, 1, 3, 4, 6, 7, 9, 10], desc: "Half/whole diminished — ideal over dominant 7♭9 chords." }
  ];

  const QUALITY_ORDER = ["maj", "m", "7", "maj7", "m7", "6", "m6", "9", "maj9", "m9", "13", "sus4", "sus2", "dim", "dim7", "m7b5", "aug", "7b9", "7#11", "7alt"];

  const CHORD_QUALITIES = {
    "maj":   { label: "Major",           suffix: "",      intervals: [0, 4, 7],           scales: ["ionian", "lydian", "mixolydian"] },
    "m":     { label: "Minor",           suffix: "m",     intervals: [0, 3, 7],           scales: ["aeolian", "dorian", "phrygian"] },
    "7":     { label: "Dominant 7",      suffix: "7",     intervals: [0, 4, 7, 10],       scales: ["mixolydian", "lydianDominant", "altered", "wholeTone", "blues", "minorPent"] },
    "maj7":  { label: "Major 7",         suffix: "maj7",  intervals: [0, 4, 7, 11],       scales: ["ionian", "lydian", "majorPent"] },
    "m7":    { label: "Minor 7",         suffix: "m7",    intervals: [0, 3, 7, 10],       scales: ["dorian", "aeolian", "phrygian", "minorPent", "blues"] },
    "6":     { label: "Major 6",         suffix: "6",     intervals: [0, 4, 7, 9],        scales: ["ionian", "mixolydian", "majorPent"] },
    "m6":    { label: "Minor 6",         suffix: "m6",    intervals: [0, 3, 7, 9],        scales: ["dorian", "melodicMinor"] },
    "9":     { label: "Dominant 9",      suffix: "9",     intervals: [0, 2, 4, 7, 10],    scales: ["mixolydian", "lydianDominant"] },
    "maj9":  { label: "Major 9",         suffix: "maj9",  intervals: [0, 2, 4, 7, 11],    scales: ["ionian", "lydian"] },
    "m9":    { label: "Minor 9",         suffix: "m9",    intervals: [0, 2, 3, 7, 10],    scales: ["dorian", "aeolian"] },
    "13":    { label: "Dominant 13",     suffix: "13",    intervals: [0, 2, 4, 7, 9, 10], scales: ["mixolydian", "lydianDominant"] },
    "sus4":  { label: "Sus4",            suffix: "sus4",  intervals: [0, 5, 7],           scales: ["mixolydian", "dorian", "aeolian"] },
    "sus2":  { label: "Sus2",            suffix: "sus2",  intervals: [0, 2, 7],           scales: ["ionian", "mixolydian", "majorPent"] },
    "dim":   { label: "Diminished",      suffix: "dim",   intervals: [0, 3, 6],           scales: ["diminishedWH", "locrian"] },
    "dim7":  { label: "Diminished 7",    suffix: "dim7",  intervals: [0, 3, 6, 9],        scales: ["diminishedWH", "diminishedHW"] },
    "m7b5":  { label: "Half-Diminished", suffix: "m7♭5",  intervals: [0, 3, 6, 10],       scales: ["locrian", "locrianNat2", "diminishedHW"] },
    "aug":   { label: "Augmented",       suffix: "aug",   intervals: [0, 4, 8],           scales: ["wholeTone", "lydianAugmented"] },
    "7b9":   { label: "Dominant 7♭9",    suffix: "7♭9",   intervals: [0, 1, 4, 7, 10],    scales: ["diminishedHW", "phrygianDominant", "altered"] },
    "7#11":  { label: "Dominant 7♯11",   suffix: "7♯11",  intervals: [0, 4, 6, 7, 10],    scales: ["lydianDominant", "wholeTone"] },
    "7alt":  { label: "Altered 7",       suffix: "7alt",  intervals: [0, 1, 3, 4, 6, 8, 10], scales: ["altered", "diminishedHW"] }
  };

  function pc(n) { return ((n % 12) + 12) % 12; }
  function noteName(p, flats) { return (flats ? NOTES_FLAT : NOTES_SHARP)[pc(p)]; }
  function intervalLabel(off) { return INTERVAL_LABELS[pc(off)]; }
  function getScale(id) { return SCALES.find(function (s) { return s.id === id; }) || SCALES[0]; }
  function getQuality(key) { return CHORD_QUALITIES[key] || CHORD_QUALITIES.maj; }
  function recommendedScales(key) {
    return getQuality(key).scales.map(getScale);
  }
  function chordName(rootPC, key) {
    return noteName(rootPC, false) + getQuality(key).suffix;
  }
  function noteNames(rootPC, intervals, flats) {
    return intervals.map(function (iv) { return noteName(rootPC + iv, flats); });
  }
  function chordToneName(rootPC, iv) {
    const off = pc(iv);
    const useFlat = off === 1 || off === 3 || off === 6 || off === 8 || off === 10;
    return noteName(rootPC + off, useFlat);
  }

  return {
    NOTES_SHARP: NOTES_SHARP,
    NOTES_FLAT: NOTES_FLAT,
    INTERVAL_LABELS: INTERVAL_LABELS,
    SCALE_CATEGORIES: SCALE_CATEGORIES,
    SCALES: SCALES,
    CHORD_QUALITIES: CHORD_QUALITIES,
    QUALITY_ORDER: QUALITY_ORDER,
    pc: pc,
    noteName: noteName,
    intervalLabel: intervalLabel,
    getScale: getScale,
    getQuality: getQuality,
    recommendedScales: recommendedScales,
    chordName: chordName,
    noteNames: noteNames,
    chordToneName: chordToneName
  };
})();


