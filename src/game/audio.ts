import type { MusicEvent, PianistCue, TrackId } from './types';

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

const NOTE_MAP: Record<string, number> = {
  C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5,
  'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11,
};

function n(name: string): number {
  const m = /^([A-G][#b]?)(-?\d)$/.exec(name);
  if (!m) return 60;
  return (parseInt(m[2], 10) + 1) * 12 + NOTE_MAP[m[1]];
}

function shiftMidi(midi: number, semitones: number): number {
  return Math.max(21, Math.min(108, midi + semitones));
}

export interface TrackScore {
  id: TrackId;
  title: string;
  composer: string;
  bpm: number;
  totalBeats: number;
  events: MusicEvent[];
}

interface BarSpec {
  bass: string;
  chord: string[];
  mel: string[];
  voice?: MusicEvent['voice'];
  accentEvery?: number;
}

/**
 * Beethoven — Für Elise (WoO 59) — Full multi-section concert arrangement (≥ 128 beats).
 * Intro -> Theme A -> C Major B -> Minor Reprise -> F Major / D Minor Storm Bridge -> Descending Cadenza -> Grand Octave Finale -> Coda.
 */
function buildFurElise(): TrackScore {
  const events: MusicEvent[] = [];
  const rh = (beat: number, note: string, dur: number, vel = 0.8, accent = false) =>
    events.push({ beat, midi: n(note), dur, vel, voice: 'rh', accent });
  const rhM = (beat: number, midi: number, dur: number, vel = 0.8, accent = false) =>
    events.push({ beat, midi: Math.max(24, Math.min(104, midi)), dur, vel, voice: 'rh', accent });
  const lh = (beat: number, note: string, dur: number, vel = 0.72, accent = false) =>
    events.push({ beat, midi: n(note), dur, vel, voice: 'lh', accent });
  const str = (beat: number, notes: string[], dur: number, vel = 0.24) =>
    notes.forEach((nt) => events.push({ beat, midi: n(nt), dur, vel, voice: 'string' }));
  const bassHit = (beat: number, note: string, dur = 1.6, vel = 0.72) => {
    lh(beat, note, dur, vel, true);
    events.push({ beat, midi: n(note) - 12, dur: dur * 0.9, vel: vel * 0.7, voice: 'timpani', accent: true });
  };

  const addMainA = (o: number, intensity = 1, octaveDouble = false, repeatFirst = true) => {
    const v = Math.min(1, 0.78 * intensity);
    const playPhrase = (start: number, resolve: boolean) => {
      const pickup: [string, number][] = [
        ['E5', 0.56], ['D#5', 0.54], ['E5', 0.56], ['D#5', 0.54],
        ['E5', 0.56], ['B4', 0.56], ['D5', 0.56], ['C5', 0.56],
      ];
      pickup.forEach(([nt, d], i) => {
        const midi = n(nt) + (octaveDouble ? 12 : 0);
        rhM(start + i * 0.5, midi, d * 1.15, v * (i % 2 === 0 ? 1.0 : 0.86), i === 0);
        if (octaveDouble && i % 2 === 0) {
          rhM(start + i * 0.5, midi - 12, d * 1.1, v * 0.55);
        }
      });

      rhM(start + 4.0, n('A4') + (octaveDouble ? 12 : 0), 1.65, v * 1.06, true);
      if (octaveDouble) rh(start + 4.0, 'A4', 1.65, v * 0.65);
      bassHit(start + 4.0, 'A2', 2.4, 0.7 * intensity);
      lh(start + 4.5, 'E3', 1.7, 0.48 * intensity);
      lh(start + 5.0, 'A3', 1.4, 0.48 * intensity);
      rh(start + 5.5, 'C4', 0.58, v * 0.78);
      rh(start + 6.0, 'E4', 0.58, v * 0.86);
      rh(start + 6.5, 'A4', 0.58, v * 0.94);

      rhM(start + 7.0, n('B4') + (octaveDouble ? 12 : 0), 1.65, v * 1.06, true);
      if (octaveDouble) rh(start + 7.0, 'B4', 1.65, v * 0.65);
      bassHit(start + 7.0, 'E2', 2.4, 0.7 * intensity);
      lh(start + 7.5, 'E3', 1.7, 0.48 * intensity);
      lh(start + 8.0, 'G#3', 1.4, 0.48 * intensity);

      if (!resolve) {
        rh(start + 8.5, 'E4', 0.58, v * 0.8);
        rh(start + 9.0, 'G#4', 0.58, v * 0.86);
        rh(start + 9.5, 'B4', 0.58, v * 0.94);
        rhM(start + 10.0, n('C5') + (octaveDouble ? 12 : 0), 1.65, v * 1.08, true);
        bassHit(start + 10.0, 'A2', 2.2, 0.72 * intensity);
        lh(start + 10.5, 'E3', 1.6, 0.48 * intensity);
        lh(start + 11.0, 'A3', 1.4, 0.5 * intensity);
        rh(start + 11.5, 'E4', 0.56, v * 0.82);
      } else {
        rh(start + 8.5, 'E4', 0.56, v * 0.84);
        rhM(start + 9.0, n('C5') + (octaveDouble ? 12 : 0), 0.56, v * 0.98);
        rhM(start + 9.5, n('B4') + (octaveDouble ? 12 : 0), 0.56, v * 0.92);
        rhM(start + 10.0, n('A4') + (octaveDouble ? 12 : 0), 2.2, v * 1.1, true);
        bassHit(start + 10.0, 'A2', 2.6, 0.76 * intensity);
        lh(start + 10.5, 'E3', 2.0, 0.5 * intensity);
        lh(start + 11.0, 'A3', 1.6, 0.52 * intensity);
      }
    };

    playPhrase(o, false);
    if (repeatFirst) playPhrase(o + 12, true);
  };

  // 1. Intimate opening statement
  str(0, ['A2', 'E3', 'A3'], 12, 0.14);
  addMainA(0, 0.92, false, true);

  // 2. Radiant C-major B-section
  const b = 24;
  str(b, ['C3', 'E3', 'G3'], 12, 0.22);
  const bNotes: [string, number, string?, string[]?][] = [
    ['B4', 0.5], ['C5', 0.5], ['D5', 0.5],
    ['E5', 1.5, 'C3', ['G3', 'C4']],
    ['G4', 0.5], ['F5', 0.5], ['E5', 0.5],
    ['D5', 1.5, 'G2', ['G3', 'B3']],
    ['F4', 0.5], ['E5', 0.5], ['D5', 0.5],
    ['C5', 1.5, 'A2', ['E3', 'A3']],
    ['E4', 0.5], ['D5', 0.5], ['C5', 0.5],
    ['B4', 1.5, 'E2', ['E3', 'G#3']],
  ];
  let cur = b;
  bNotes.forEach(([nt, d, bass, arp]) => {
    rh(cur, nt, d * 1.08, bass ? 0.94 : 0.8, Boolean(bass));
    if (bass) bassHit(cur, bass, 2.0, 0.72);
    if (arp) arp.forEach((a, i) => lh(cur + 0.5 + i * 0.5, a, 1.2, 0.48));
    cur += d;
  });
  // Playful alternating E4/E5 bridge leading home
  ['E4', 'E5', 'D#5', 'E5', 'E4', 'E5', 'D#5', 'E5', 'B4', 'D5', 'C5', 'A4'].forEach((nt, i) => {
    rh(cur + i * 0.45, nt, 0.5, 0.68 + (i % 2) * 0.14, i % 4 === 0);
    if (i === 8) bassHit(cur + i * 0.45, 'E2', 1.4, 0.68);
  });
  cur += 5.4;

  // 3. Reprise A (warmer, fuller orchestration)
  str(cur, ['A2', 'C3', 'E3', 'A3'], 12, 0.24);
  addMainA(cur, 1.05, false, false);
  cur += 12;

  // 4. Dramatic F-major / D-minor Episode (authentic Beethoven agitato!)
  str(cur, ['F2', 'C3', 'F3', 'A3'], 16, 0.3);
  const fMel: [string, number, string][] = [
    ['A4', 0.75, 'F2'], ['C5', 0.5, 'F2'], ['F5', 0.75, 'F2'], ['E5', 0.5, 'C2'],
    ['D5', 0.75, 'Bb1'], ['C5', 0.5, 'Bb1'], ['Bb4', 0.75, 'G2'], ['A4', 0.5, 'F2'],
    ['G4', 0.75, 'C2'], ['A4', 0.5, 'C2'], ['Bb4', 0.75, 'C2'], ['C5', 0.5, 'C2'],
    ['D5', 0.75, 'D2'], ['F5', 0.5, 'D2'], ['E5', 0.75, 'E2'], ['D5', 0.5, 'E2'],
    ['C5', 0.75, 'A2'], ['B4', 0.5, 'E2'], ['A4', 0.75, 'F2'], ['G#4', 0.5, 'E2'],
  ];
  fMel.forEach(([nt, d, bass], i) => {
    rh(cur, nt, d * 1.12, 0.84 + (i % 4 === 0 ? 0.1 : 0), i % 4 === 0);
    // Repeated low bass murmur (signature Beethoven tension)
    lh(cur, bass, 0.48, 0.62, i % 4 === 0);
    if (i % 4 === 0) bassHit(cur, bass, 1.2, 0.76);
    cur += d;
  });

  // 5. Rising A minor arpeggio + chromatic descent cadenza
  const cadenza = [
    'A3', 'C4', 'E4', 'A4', 'C5', 'E5', 'A5', 'C6',
    'B5', 'Bb5', 'A5', 'Ab5', 'G5', 'Gb5', 'F5', 'E5',
    'Eb5', 'D5', 'Db5', 'C5', 'B4', 'C5', 'D5', 'E5',
    'F5', 'E5', 'D#5', 'E5', 'B4', 'D5', 'C5', 'B4',
  ];
  str(cur, ['A1', 'E2', 'A2', 'C3', 'E3'], 14, 0.34);
  cadenza.forEach((nt, i) => {
    rh(cur + i * 0.42, nt, 0.55, 0.78 + (i < 8 ? i * 0.025 : 0.06), i % 8 === 0);
    if (i % 8 === 0) bassHit(cur + i * 0.42, i < 16 ? 'A2' : i < 24 ? 'F2' : 'E2', 1.4, 0.8);
  });
  cur += cadenza.length * 0.42;

  // 6. Grand Octave Theme A (soaring climax!)
  str(cur, ['A1', 'A2', 'C3', 'E3', 'A3', 'C4'], 24, 0.34);
  addMainA(cur, 1.18, true, true);
  cur += 24;

  // 7. Gentle twilight Epilogue (high delicate music-box whisper then lush Am chord)
  ['E6', 'D#6', 'E6', 'D#6', 'E6', 'B5', 'D6', 'C6', 'A5'].forEach((nt, i) => {
    events.push({ beat: cur + i * 0.65, midi: n(nt), dur: 0.9, vel: 0.64 - i * 0.02, voice: 'bell', accent: i === 0 });
    if (i === 8) bassHit(cur + i * 0.65, 'A2', 3.4, 0.72);
  });
  cur += 6.2;

  ['A1', 'A2', 'E3', 'A3', 'C4', 'E4', 'A4', 'C5', 'E5', 'A5'].forEach((nt, idx) => {
    rh(cur + idx * 0.22, nt, 5.2, 0.76 + idx * 0.02, idx === 0 || idx === 9);
  });
  bassHit(cur, 'A2', 5.0, 0.82);

  return {
    id: 'elise',
    title: 'Lettre à Élise',
    composer: 'Ludwig van Beethoven · WoO 59',
    bpm: 132,
    totalBeats: Math.ceil(cur + 7),
    events: events.sort((a, b) => a.beat - b.beat),
  };
}

/**
 * Mozart — Rondo Alla Turca (K. 331, 3rd movement) — Complete multi-section rondo (≥ 135 beats).
 * Minor A -> F# minor Trio -> A Major Janissary Chorus -> C# minor Flash -> Grand Octave A Major Finale.
 */
function buildAllaTurca(): TrackScore {
  const events: MusicEvent[] = [];
  const rh = (beat: number, note: string, dur: number, vel = 0.82, accent = false) =>
    events.push({ beat, midi: n(note), dur, vel, voice: 'rh', accent });
  const lh = (beat: number, note: string, dur: number, vel = 0.68, accent = false) =>
    events.push({ beat, midi: n(note), dur, vel, voice: 'lh', accent });
  const perc = (beat: number, isSnare: boolean, vel = 0.45) =>
    events.push({
      beat,
      midi: isSnare ? 62 : n('A1'),
      dur: 0.3,
      vel,
      voice: isSnare ? 'snare' : 'timpani',
      accent: !isSnare,
    });
  const str = (beat: number, notes: string[], dur: number, vel = 0.26) =>
    notes.forEach((nt) => events.push({ beat, midi: n(nt), dur, vel, voice: 'string' }));

  const addSectionA = (o: number, intensity = 1, upperOct = false) => {
    const seq: [string, number, string?][] = [
      ['B4', 0.48], ['A4', 0.48], ['G#4', 0.48], ['A4', 0.48],
      ['C5', 0.96, 'A2'],
      ['D5', 0.48], ['C5', 0.48], ['B4', 0.48], ['C5', 0.48],
      ['E5', 0.96, 'A2'],
      ['F5', 0.48], ['E5', 0.48], ['D#5', 0.48], ['E5', 0.48],
      ['B5', 0.48, 'E2'], ['A5', 0.48], ['G#5', 0.48], ['A5', 0.48],
      ['B5', 0.48, 'E2'], ['A5', 0.48], ['G#5', 0.48], ['A5', 0.48],
      ['C6', 0.96, 'A2'],
      ['A5', 0.48], ['C6', 0.48],
      ['B5', 0.48, 'E2'], ['A5', 0.48], ['G5', 0.48], ['A5', 0.48],
      ['B5', 0.48, 'G2'], ['A5', 0.48], ['G5', 0.48], ['F#5', 0.48],
      ['E5', 0.96, 'E2'],
    ];
    let t = o;
    seq.forEach(([nt, d, bass], i) => {
      rh(t, nt, d * 1.06, (0.76 + (bass ? 0.14 : 0)) * intensity, Boolean(bass));
      if (upperOct && bass) {
        events.push({ beat: t, midi: n(nt) - 12, dur: d, vel: 0.6 * intensity, voice: 'rh' });
      }
      if (bass) {
        lh(t, bass, 0.85, 0.72 * intensity, true);
        lh(t + 0.48, bass === 'A2' ? 'C3' : bass === 'E2' ? 'G#2' : 'D3', 0.48, 0.48 * intensity);
        lh(t + 0.48, bass === 'A2' ? 'E3' : bass === 'E2' ? 'B2' : 'G3', 0.48, 0.46 * intensity);
        perc(t, false, 0.62 * intensity);
      } else if (i % 4 === 2) {
        perc(t, true, 0.34 * intensity);
      }
      t += d;
    });
    return t;
  };

  const addMajorChorus = (o: number, intensity = 1, transpose = 0) => {
    str(o, ['A2', 'E3', 'A3', 'C#4', 'E4'], 14, 0.3 * intensity);
    const pairs: [string, string, string?][] = [
      ['A5', 'A4', 'A2'], ['B5', 'B4'], ['C#6', 'C#5', 'A2'], ['C#6', 'C#5'],
      ['A5', 'A4', 'A2'], ['B5', 'B4'], ['C#6', 'C#5', 'E2'], ['B5', 'B4'],
      ['A5', 'A4', 'A2'], ['G#5', 'G#4'], ['F#5', 'F#4', 'D2'], ['E5', 'E4'],
      ['F#5', 'F#4', 'D2'], ['G#5', 'G#4'], ['A5', 'A4', 'A2'], ['B5', 'B4'],
      ['C#6', 'C#5', 'A2'], ['B5', 'B4'], ['A5', 'A4', 'E2'], ['G#5', 'G#4'],
      ['F#5', 'F#4', 'D2'], ['E5', 'E4'], ['D5', 'D4', 'E2'], ['C#5', 'C#4'],
      ['B4', 'B3', 'E2'], ['E5', 'E4'], ['A5', 'A4', 'A2'], ['A5', 'A4'],
    ];
    let t = o;
    pairs.forEach(([hi, lo, bass], i) => {
      events.push({ beat: t, midi: shiftMidi(n(hi), transpose), dur: 0.5, vel: 0.86 * intensity, voice: 'rh', accent: Boolean(bass) });
      events.push({ beat: t, midi: shiftMidi(n(lo), transpose), dur: 0.48, vel: 0.72 * intensity, voice: 'rh' });
      if (bass) {
        events.push({ beat: t, midi: shiftMidi(n(bass), transpose), dur: 0.72, vel: 0.82 * intensity, voice: 'lh', accent: true });
        events.push({ beat: t + 0.48, midi: shiftMidi(n('E3'), transpose), dur: 0.42, vel: 0.52 * intensity, voice: 'lh' });
        perc(t, i % 4 === 2, 0.72 * intensity);
      }
      t += 0.48;
    });
    return t;
  };

  // Authentic F# minor rapid sixteenth-note Episode!
  const addFSharpMinorEpisode = (o: number) => {
    str(o, ['F#2', 'C#3', 'F#3', 'A3'], 16, 0.28);
    const run = [
      'C#5', 'D5', 'C#5', 'B4', 'A4', 'B4', 'C#5', 'F#5',
      'E5', 'D5', 'C#5', 'B4', 'A4', 'G#4', 'F#4', 'A4',
      'B4', 'C#5', 'D5', 'E5', 'F#5', 'G#5', 'A5', 'G#5',
      'F#5', 'E5', 'D5', 'C#5', 'B4', 'C#5', 'D5', 'B4',
      'G#4', 'B4', 'E5', 'G#5', 'F#5', 'E5', 'D#5', 'E5',
      'C#5', 'E5', 'A5', 'C#6', 'B5', 'A5', 'G#5', 'F#5',
    ];
    let t = o;
    run.forEach((nt, i) => {
      rh(t, nt, 0.36, 0.78 + (i % 8 === 0 ? 0.14 : 0), i % 8 === 0);
      if (i % 4 === 0) {
        const b = i < 16 ? 'F#2' : i < 32 ? 'D2' : i < 40 ? 'E2' : 'A2';
        lh(t, b, 0.75, 0.78, true);
        perc(t, i % 8 === 4, 0.58);
      }
      t += 0.36;
    });
    return t;
  };

  let cur = 0;
  cur = addSectionA(cur, 0.94, false);
  cur = addMajorChorus(cur, 1.04, 0);
  cur = addFSharpMinorEpisode(cur);
  cur = addSectionA(cur, 1.08, true);
  // Bright modulation to B Major for high-energy climax contrast!
  cur = addMajorChorus(cur, 1.12, 2);
  // Second contrasting C# minor variation (soaring sixteenth-note Mozart passage)
  cur = addFSharpMinorEpisode(cur);
  // Urgent G minor/A minor dramatic return!
  cur = addSectionA(cur, 1.16, true);
  // Grand A Major Janissary finale!
  cur = addMajorChorus(cur, 1.24, 0);

  // Extended Turkish brass/piano fanfare coda
  const fanfare = ['A4', 'C#5', 'E5', 'A5', 'E5', 'A5', 'C#6', 'A5'];
  fanfare.forEach((nt, i) => {
    rh(cur + i * 0.44, nt, 0.5, 0.88, i % 2 === 0);
    if (i % 2 === 0) {
      lh(cur + i * 0.44, i < 4 ? 'A1' : 'E1', 0.8, 0.84, true);
      perc(cur + i * 0.44, false, 0.82);
    }
  });
  cur += fanfare.length * 0.44;

  [0, 0.95, 1.9, 2.85].forEach((dt, idx) => {
    ['A1', 'A2', 'E3', 'A3', 'C#4', 'E4', 'A4', 'C#5'].forEach((nt) => {
      rh(cur + dt, nt, idx === 3 ? 4.4 : 0.65, 0.84 + idx * 0.04, true);
    });
    perc(cur + dt, false, 0.94);
  });

  return {
    id: 'turca',
    title: 'Rondo Alla Turca',
    composer: 'Wolfgang Amadeus Mozart · K. 331',
    bpm: 120,
    totalBeats: Math.ceil(cur + 7),
    events: events.sort((a, b) => a.beat - b.beat),
  };
}

/**
 * Beethoven — Sonata No. 14 "Moonlight" 3rd Movement (Presto Agitato, Op. 27 No. 2) — Full form (≥ 148 beats).
 * Tempestuous C# minor arpeggios -> Lyric G# minor 2nd theme -> Dramatic F# minor storm -> Neapolitan D major tension -> Cadenza -> Finale.
 */
function buildMoonlight3(): TrackScore {
  const events: MusicEvent[] = [];
  const rh = (beat: number, note: string, dur: number, vel = 0.82, accent = false) =>
    events.push({ beat, midi: n(note), dur, vel, voice: 'rh', accent });
  const lh = (beat: number, note: string, dur: number, vel = 0.78, accent = false) =>
    events.push({ beat, midi: n(note), dur, vel, voice: 'lh', accent });
  const perc = (beat: number, isSnare: boolean, vel = 0.68) =>
    events.push({
      beat,
      midi: isSnare ? 62 : n('C#2'),
      dur: 0.34,
      vel,
      voice: isSnare ? 'snare' : 'timpani',
      accent: !isSnare,
    });
  const str = (beat: number, notes: string[], dur: number, vel = 0.3) =>
    notes.forEach((nt) => events.push({ beat, midi: n(nt), dur, vel, voice: 'string' }));

  const addPrestoBar = (o: number, arp: string[], punch: string[] | null, bass: string, intensity = 1) => {
    lh(o, bass, 1.35, 0.88 * intensity, true);
    lh(o + 2.0, bass, 1.35, 0.8 * intensity, true);
    perc(o, false, 0.78 * intensity);
    perc(o + 2.0, false, 0.6 * intensity);

    const total = punch ? 10 : 12;
    for (let i = 0; i < total; i++) {
      const nt = arp[i % arp.length];
      rh(o + i * 0.33, nt, 0.38, (0.64 + i * 0.022) * intensity, i === total - 1 && Boolean(punch));
    }
    if (punch) {
      punch.forEach((nt) => {
        rh(o + 3.3, nt, 0.42, 0.92 * intensity, true);
        rh(o + 3.66, nt, 0.42, 0.88 * intensity, true);
      });
      perc(o + 3.3, false, 0.84 * intensity);
    }
    return o + 4.0;
  };

  let cur = 0;
  // Act 1: Iconic rising C# minor arpeggio tempest
  str(0, ['C#2', 'G#2', 'C#3', 'E3'], 24, 0.26);
  cur = addPrestoBar(cur, ['G#3', 'C#4', 'E4', 'G#3', 'C#4', 'E4', 'G#4', 'C#5', 'E5', 'G#4', 'C#5', 'E5'], ['G#4', 'C#5', 'E5'], 'C#2', 1.0);
  cur = addPrestoBar(cur, ['G#3', 'D#4', 'F#4', 'G#3', 'D#4', 'F#4', 'G#4', 'D#5', 'F#5', 'G#4', 'D#5', 'F#5'], ['G#4', 'D#5', 'F#5'], 'C#2', 1.04);
  cur = addPrestoBar(cur, ['A3', 'C#4', 'E4', 'A3', 'C#4', 'E4', 'A4', 'C#5', 'E5', 'A4', 'C#5', 'E5'], ['A4', 'C#5', 'E5'], 'F#1', 1.08);
  cur = addPrestoBar(cur, ['G#3', 'C4', 'D#4', 'G#3', 'C4', 'D#4', 'G#4', 'C5', 'D#5', 'G#4', 'C5', 'D#5'], ['G#4', 'C5', 'D#5'], 'G#1', 1.1);
  cur = addPrestoBar(cur, ['G#3', 'C#4', 'E4', 'C#4', 'E4', 'G#4', 'E4', 'G#4', 'C#5', 'G#4', 'C#5', 'E5'], ['G#4', 'C#5', 'E5'], 'C#2', 1.14);
  cur = addPrestoBar(cur, ['F#3', 'A3', 'C#4', 'A3', 'C#4', 'F#4', 'C#4', 'F#4', 'A4', 'F#4', 'A4', 'C#5'], ['F#4', 'A4', 'C#5'], 'F#1', 1.14);

  // Act 2: Second theme — sweeping lyrical G# minor song over pulsing bass
  const theme2 = [
    ['G#5', 'E5', 'D#5', 'C#5', 'D#5', 'E5', 'F#5', 'D#5'],
    ['E5', 'C#5', 'B4', 'A4', 'B4', 'C#5', 'D#5', 'B4'],
    ['C#5', 'A4', 'G#4', 'F#4', 'G#4', 'A4', 'B4', 'G#4'],
    ['A4', 'C#5', 'E5', 'G#5', 'F#5', 'D#5', 'C5', 'G#4'],
    ['B4', 'D#5', 'F#5', 'B5', 'A5', 'G#5', 'F#5', 'E5'],
    ['G#5', 'F#5', 'E5', 'D#5', 'C#5', 'D#5', 'E5', 'G#5'],
    ['A5', 'G#5', 'F#5', 'E5', 'D#5', 'C#5', 'B4', 'A4'],
    ['G#4', 'C#5', 'E5', 'G#5', 'D#5', 'C5', 'G#4', 'D#5'],
  ];
  str(cur, ['G#2', 'C#3', 'G#3'], 32, 0.32);
  theme2.forEach((bar, bi) => {
    const basses = ['G#1', 'E1', 'A1', 'G#1', 'B1', 'E1', 'F#1', 'G#1'];
    const bass = basses[bi % basses.length];
    bar.forEach((nt, i) => {
      rh(cur + i * 0.5, nt, 0.54, 0.86 + (i === 0 ? 0.1 : 0), i % 4 === 0);
      if (i % 2 === 0) {
        lh(cur + i * 0.5, bass, 0.72, 0.82, i === 0);
        perc(cur + i * 0.5, i % 4 === 2, 0.6);
      } else {
        lh(cur + i * 0.5, 'C#3', 0.45, 0.52);
      }
    });
    cur += 4.0;
  });

  // Act 3: Development — stormy Neapolitan D Major & E minor modulations!
  str(cur, ['D2', 'A2', 'D3', 'F#3'], 24, 0.34);
  cur = addPrestoBar(cur, ['A3', 'D4', 'F#4', 'D4', 'F#4', 'A4', 'F#4', 'A4', 'D5', 'A4', 'D5', 'F#5'], ['A4', 'D5', 'F#5'], 'D2', 1.18);
  cur = addPrestoBar(cur, ['G3', 'B3', 'E4', 'B3', 'E4', 'G4', 'E4', 'G4', 'B4', 'G4', 'B4', 'E5'], ['G4', 'B4', 'E5'], 'E1', 1.2);
  cur = addPrestoBar(cur, ['F#3', 'A3', 'C#4', 'A3', 'C#4', 'F#4', 'C#4', 'F#4', 'A4', 'F#4', 'A4', 'C#5'], ['F#4', 'A4', 'C#5'], 'F#1', 1.22);
  cur = addPrestoBar(cur, ['G#3', 'C4', 'D#4', 'C4', 'D#4', 'G#4', 'D#4', 'G#4', 'C5', 'D#5', 'G#5', 'D#5'], ['G#4', 'C5', 'D#5'], 'G#1', 1.26);

  // Act 4: Left-hand roaring melody + right-hand descending storm cascades
  const cascades = [
    ['C#6', 'B5', 'A5', 'G#5', 'F#5', 'E5', 'D#5', 'C#5', 'B4', 'A4', 'G#4', 'F#4'],
    ['E6', 'D#6', 'C#6', 'B5', 'A5', 'G#5', 'F#5', 'E5', 'D#5', 'C#5', 'B4', 'A4'],
    ['F#6', 'E6', 'D#6', 'C#6', 'B5', 'A5', 'G#5', 'F#5', 'E5', 'D#5', 'C#5', 'B4'],
    ['G#6', 'F#6', 'E6', 'D#6', 'C#6', 'B5', 'A5', 'G#5', 'F#5', 'D#5', 'C5', 'G#4'],
  ];
  str(cur, ['C#1', 'G#1', 'C#2', 'E2', 'G#2'], 16, 0.36);
  cascades.forEach((line, li) => {
    const bassSeq = ['C#2', 'A1', 'F#1', 'G#1'];
    line.forEach((nt, i) => {
      rh(cur + i * 0.33, nt, 0.38, 0.78 + (i === 0 ? 0.14 : 0), i % 4 === 0);
      if (i % 4 === 0) {
        lh(cur + i * 0.33, bassSeq[li], 1.15, 0.88, true);
        perc(cur + i * 0.33, false, 0.78);
      }
    });
    cur += 4.0;
  });

  // Act 4b: Rising pedal-point storm (Beethoven dominant G# pedal building relentless tension!)
  str(cur, ['G#1', 'D#2', 'G#2', 'B2', 'D#3'], 20, 0.36);
  const pedalBars: [string[], string[] | null, string][] = [
    [['D#3', 'G#3', 'C4', 'D#4', 'G#4', 'C5', 'D#5', 'C5', 'G#4', 'D#4', 'C4', 'G#3'], ['D#4', 'G#4', 'C5'], 'G#1'],
    [['E3', 'G#3', 'C#4', 'E4', 'G#4', 'C#5', 'E5', 'C#5', 'G#4', 'E4', 'C#4', 'G#3'], ['E4', 'G#4', 'C#5'], 'G#1'],
    [['F#3', 'A3', 'D#4', 'F#4', 'A4', 'D#5', 'F#5', 'D#5', 'A4', 'F#4', 'D#4', 'A3'], ['F#4', 'A4', 'D#5'], 'G#1'],
    [['G#3', 'C4', 'D#4', 'G#4', 'C5', 'D#5', 'G#5', 'D#5', 'C5', 'G#4', 'D#4', 'C4'], ['G#4', 'C5', 'D#5'], 'G#1'],
  ];
  pedalBars.forEach(([arp, punch, bass]) => {
    cur = addPrestoBar(cur, arp, punch, bass, 1.24);
  });

  // Act 4c: Heroic broken-octave counter-theme in E Major / C# minor
  const heroic = [
    ['E5', 'B4', 'E5', 'G#5', 'B5', 'G#5', 'F#5', 'E5'],
    ['D#5', 'B4', 'D#5', 'F#5', 'A5', 'F#5', 'E5', 'D#5'],
    ['C#5', 'G#4', 'C#5', 'E5', 'G#5', 'E5', 'D#5', 'C#5'],
    ['C5', 'G#4', 'C5', 'D#5', 'G#5', 'F#5', 'E5', 'D#5'],
  ];
  str(cur, ['E2', 'G#2', 'B2', 'E3'], 16, 0.34);
  heroic.forEach((bar, bi) => {
    const basses = ['E1', 'B1', 'C#2', 'G#1'];
    bar.forEach((nt, i) => {
      rh(cur + i * 0.5, nt, 0.52, 0.9 + (i === 0 ? 0.08 : 0), i % 4 === 0);
      if (i % 2 === 0) {
        lh(cur + i * 0.5, basses[bi], 0.72, 0.86, i === 0);
        perc(cur + i * 0.5, i % 4 === 2, 0.68);
      } else {
        rh(cur + i * 0.5, nt.replace(/[0-9]/, (d) => String(Math.max(2, Number(d) - 1))), 0.42, 0.58);
      }
    });
    cur += 4.0;
  });

  // Act 5: Grand Recapitulation & Massive Finale Chords
  str(cur, ['C#2', 'E2', 'G#2', 'C#3', 'E3'], 24, 0.38);
  cur = addPrestoBar(cur, ['G#3', 'C#4', 'E4', 'G#4', 'C#5', 'E5', 'G#4', 'C#5', 'E5', 'C#5', 'G#4', 'E4'], ['G#4', 'C#5', 'E5'], 'C#2', 1.24);
  cur = addPrestoBar(cur, ['A3', 'C#4', 'F#4', 'A4', 'C#5', 'F#5', 'A4', 'C#5', 'F#5', 'C#5', 'A4', 'F#4'], ['A4', 'C#5', 'F#5'], 'F#1', 1.26);
  cur = addPrestoBar(cur, ['B3', 'D#4', 'G#4', 'B4', 'D#5', 'G#5', 'B4', 'D#5', 'G#5', 'D#5', 'B4', 'G#4'], ['B4', 'D#5', 'G#5'], 'G#1', 1.28);
  cur = addPrestoBar(cur, ['G#3', 'C4', 'D#4', 'G#4', 'C5', 'D#5', 'G#4', 'C5', 'D#5', 'C5', 'G#4', 'D#4'], ['G#4', 'C5', 'D#5'], 'G#1', 1.3);

  // Thunderous final Beethoven chords
  [0, 1.0, 2.0, 3.0].forEach((dt, i) => {
    ['C#1', 'C#2', 'G#2', 'C#3', 'E3', 'G#3', 'C#4', 'E4'].forEach((nt) => {
      rh(cur + dt, nt, i === 3 ? 5.0 : 0.85, 0.9, true);
    });
    perc(cur + dt, false, 0.96);
  });

  return {
    id: 'moonlight',
    title: 'Clair de Lune — 3e Mvt',
    composer: 'Beethoven · Tommee Profitt',
    bpm: 158,
    totalBeats: Math.ceil(cur + 9),
    events: events.sort((a, b) => a.beat - b.beat),
  };
}

/**
 * Liszt / Paganini — La Campanella (S. 141 No. 3, faithful G# minor 6/8 bell leaps!) — Full concert etude (≥ 168 beats).
 * Bell Call -> Statement 1 -> Brilliant Octave Bell Variation -> Chromatic Cascades -> B Major Lyric Song -> Rapid Trill Etude -> Virtuoso Finale.
 */
function buildLaCampanella(): TrackScore {
  const events: MusicEvent[] = [];
  const bell = (beat: number, note: string, dur: number, vel = 0.78, accent = false) =>
    events.push({ beat, midi: n(note), dur, vel, voice: 'bell', accent });
  const rh = (beat: number, note: string, dur: number, vel = 0.84, accent = false) =>
    events.push({ beat, midi: n(note), dur, vel, voice: 'rh', accent });
  const lh = (beat: number, note: string, dur: number, vel = 0.8, accent = false) =>
    events.push({ beat, midi: n(note), dur, vel, voice: 'lh', accent });
  const perc = (beat: number, isSnare: boolean, vel = 0.62) =>
    events.push({
      beat,
      midi: isSnare ? 62 : n('G#1'),
      dur: 0.28,
      vel,
      voice: isSnare ? 'snare' : 'timpani',
      accent: !isSnare,
    });
  const str = (beat: number, notes: string[], dur: number, vel = 0.26) =>
    notes.forEach((nt) => events.push({ beat, midi: n(nt), dur, vel, voice: 'string' }));

  const addMainPhrase = (o: number, intensity = 1, upperBell = 'D#6', doubleOct = false) => {
    const mel: [string, string?][] = [
      ['D#5', 'G#2'], ['D#5'], ['E5'], ['F#5', 'D#2'],
      ['F#5'], ['E5'], ['D#5', 'G#2'], ['C#5'],
      ['B4', 'E2'], ['A#4'], ['B4'], ['C#5', 'D#2'],
      ['D#5', 'G#2'], ['B4'], ['G#4', 'G#2'], ['G#4'],
      ['B4', 'G#2'], ['C#5'], ['D#5', 'E2'], ['E5'],
      ['F#5', 'B2'], ['E5'], ['D#5', 'D#2'], ['C#5'],
      ['B4', 'E2'], ['A#4'], ['B4', 'C#2'], ['G#4'],
      ['A#4', 'D#2'], ['D#5'], ['G#4', 'G#2'], ['G#4'],
    ];
    let t = o;
    mel.forEach(([nt, bass], i) => {
      const bellTarget = i % 4 === 2 ? 'E6' : upperBell;
      bell(t, bellTarget, 0.36, 0.62 * intensity, i % 4 === 0);
      rh(t + 0.28, nt, 0.44, 0.9 * intensity, i % 4 === 0);
      if (doubleOct && i % 2 === 0) {
        events.push({ beat: t + 0.28, midi: n(nt) + 12, dur: 0.38, vel: 0.62 * intensity, voice: 'bell' });
      }
      if (bass) {
        lh(t, bass, 0.9, 0.86 * intensity, true);
        lh(t + 0.28, bass === 'G#2' ? 'D#3' : bass === 'E2' ? 'B2' : 'F#3', 0.4, 0.52 * intensity);
        perc(t, i % 8 === 4, 0.64 * intensity);
      }
      t += 0.56;
    });
    return t;
  };

  let cur = 0;
  // 1. Iconic solitary bell summons
  [0, 0.55, 1.1, 1.65, 2.2, 2.75].forEach((dt, i) => bell(dt, 'D#6', 0.68, 0.72 + i * 0.02, i === 0));
  lh(0, 'G#1', 2.4, 0.7, true);
  cur = 3.4;

  // 2. Statement 1: Delicate glistening Campanella bell theme
  str(cur, ['G#2', 'D#3', 'G#3', 'B3'], 18, 0.24);
  cur = addMainPhrase(cur, 0.96, 'D#6', false);

  // 3. Variation 2: High crystalline B Major relative theme (soaring contrast!)
  str(cur, ['B2', 'D#3', 'F#3', 'B3'], 20, 0.28);
  const bMaj: [string, string?][] = [
    ['F#5', 'B2'], ['G#5'], ['A#5'], ['B5', 'F#2'],
    ['A#5'], ['G#5'], ['F#5', 'B2'], ['E5'],
    ['D#5', 'E2'], ['C#5'], ['D#5'], ['E5', 'F#2'],
    ['F#5', 'B2'], ['D#5'], ['B4', 'B2'], ['B4'],
    ['G#5', 'E2'], ['F#5'], ['E5', 'C#2'], ['D#5'],
    ['E5', 'F#2'], ['D#5'], ['C#5', 'F#2'], ['B4'],
    ['A#4', 'D#2'], ['C#5'], ['D#5', 'G#2'], ['F#5'],
    ['D#5', 'D#2'], ['C#5'], ['D#5', 'G#2'], ['D#5'],
  ];
  bMaj.forEach(([nt, bass], i) => {
    bell(cur, 'F#6', 0.34, 0.54, i % 4 === 0);
    rh(cur + 0.28, nt, 0.44, 0.88, i % 4 === 0);
    if (bass) {
      lh(cur, bass, 0.9, 0.82, true);
      lh(cur + 0.28, 'B3', 0.38, 0.48);
      perc(cur, i % 8 === 4, 0.58);
    }
    cur += 0.56;
  });

  // 4. Variation 3: Chromatic lightning cascades (famous middle etude!)
  str(cur, ['G#2', 'B2', 'D#3', 'G#3'], 22, 0.3);
  const chromatic = [
    'G#4', 'A4', 'A#4', 'B4', 'C5', 'C#5', 'D5', 'D#5',
    'E5', 'D#5', 'D5', 'C#5', 'C5', 'B4', 'A#4', 'A4',
    'B4', 'D#5', 'F#5', 'D#5', 'E5', 'D#5', 'C#5', 'D#5',
    'G#4', 'B4', 'D#5', 'G#5', 'F#5', 'E5', 'D#5', 'C#5',
    'D#5', 'E5', 'F5', 'F#5', 'G5', 'G#5', 'A5', 'A#5',
    'B5', 'A#5', 'A5', 'G#5', 'G5', 'F#5', 'F5', 'E5',
    'D#5', 'B4', 'G#4', 'B4', 'D#5', 'G#5', 'B5', 'D#6',
  ];
  chromatic.forEach((nt, i) => {
    const t = cur + i * 0.38;
    bell(t, nt, 0.42, 0.84, i % 4 === 0);
    if (i % 4 === 0) {
      lh(t, i < 16 ? 'G#2' : i < 32 ? 'E2' : i < 48 ? 'C#2' : 'D#2', 0.85, 0.84, true);
      perc(t, false, 0.68);
    } else if (i % 4 === 2) {
      bell(t + 0.19, 'D#6', 0.3, 0.56);
    }
  });
  cur += chromatic.length * 0.38;

  // 5. Variation 4: Sparkling wide-leap bell trill etude (D#5 / D#6 / G#6!)
  str(cur, ['G#1', 'D#2', 'G#2', 'B2'], 18, 0.32);
  const leaps = [
    'D#5', 'D#6', 'E5', 'E6', 'F#5', 'F#6', 'E5', 'E6',
    'D#5', 'D#6', 'C#5', 'C#6', 'B4', 'B5', 'A#4', 'A#5',
    'B4', 'B5', 'C#5', 'C#6', 'D#5', 'D#6', 'E5', 'E6',
    'F#5', 'F#6', 'D#5', 'D#6', 'G#4', 'G#5', 'D#5', 'D#6',
    'A#4', 'A#5', 'D#5', 'D#6', 'B4', 'B5', 'D#5', 'D#6',
    'C#5', 'C#6', 'D#5', 'D#6', 'G#5', 'G#6', 'D#5', 'D#6',
  ];
  leaps.forEach((nt, i) => {
    bell(cur, nt, 0.34, 0.78 + (i % 2) * 0.14, i % 4 === 0);
    if (i % 4 === 0) {
      lh(cur, i % 8 === 0 ? 'G#1' : 'D#2', 0.9, 0.86, true);
      perc(cur, i % 8 === 4, 0.72);
    }
    cur += 0.36;
  });

  // 6. Variation 5: Virtuoso Octave Theme A (maximum concert power!)
  str(cur, ['G#1', 'G#2', 'B2', 'D#3', 'G#3'], 22, 0.38);
  cur = addMainPhrase(cur, 1.14, 'D#6', true);

  // 7. Variation 6: Sparkling G# minor arpeggio cascade + tolling D#6/G#6 bell ostinato
  str(cur, ['G#1', 'D#2', 'G#2', 'B2', 'D#3'], 22, 0.34);
  const arpStorm = [
    ['G#4', 'B4', 'D#5', 'G#5', 'D#6', 'G#5', 'D#5', 'B4'],
    ['E4', 'G#4', 'B4', 'E5', 'E6', 'E5', 'B4', 'G#4'],
    ['C#4', 'E4', 'G#4', 'C#5', 'D#6', 'C#5', 'G#4', 'E4'],
    ['D#4', 'G4', 'A#4', 'D#5', 'D#6', 'D#5', 'A#4', 'G4'],
    ['G#4', 'B4', 'D#5', 'G#5', 'G#6', 'G#5', 'D#5', 'B4'],
    ['F#4', 'A#4', 'C#5', 'F#5', 'F#6', 'F#5', 'C#5', 'A#4'],
    ['E4', 'G#4', 'B4', 'E5', 'E6', 'E5', 'B4', 'G#4'],
    ['D#4', 'F#4', 'A#4', 'D#5', 'D#6', 'D#5', 'A#4', 'F#4'],
  ];
  arpStorm.forEach((bar, bi) => {
    const basses = ['G#1', 'E1', 'C#2', 'D#2', 'G#1', 'F#1', 'E1', 'D#2'];
    bar.forEach((nt, i) => {
      bell(cur, nt, 0.38, i === 4 ? 0.94 : 0.78, i === 0 || i === 4);
      if (i === 0 || i === 4) {
        lh(cur, basses[bi], 0.95, 0.86, i === 0);
        perc(cur, i === 4, 0.7);
      }
      cur += 0.38;
    });
  });

  // 8. Variation 7: Lisztian grand rapid-fire Theme A reprise (with soaring E6/D#6 bells)
  str(cur, ['G#1', 'G#2', 'B2', 'D#3', 'G#3'], 22, 0.38);
  cur = addMainPhrase(cur, 1.2, 'E6', true);

  // 9. Dramatic alternating double-octave cadenza climb!
  const climb = [
    'G#3', 'B3', 'D#4', 'G#4', 'B4', 'D#5', 'G#5', 'B5', 'D#6',
    'G#6', 'F#6', 'E6', 'D#6', 'C#6', 'B5', 'A#5', 'G#5', 'F#5',
    'E5', 'D#5', 'C#5', 'B4', 'C#5', 'D#5', 'E5', 'F#5', 'G#5',
    'A#5', 'B5', 'C#6', 'D#6', 'E6', 'F#6', 'G#6',
  ];
  climb.forEach((nt, i) => {
    bell(cur, nt, 0.34, 0.8 + Math.min(0.18, i * 0.006), i % 6 === 0);
    if (i % 6 === 0) {
      lh(cur, i < 12 ? 'G#1' : i < 24 ? 'E1' : 'D#1', 0.9, 0.88, true);
      perc(cur, false, 0.78);
    }
    cur += 0.34;
  });

  // 10. Rising G# minor finale arpeggio & tolling cathedral bells
  for (let rep = 0; rep < 3; rep++) {
    ['G#1', 'G#2', 'D#3', 'G#3', 'B3', 'D#4', 'G#4', 'B4', 'D#5', 'D#6'].forEach((nt, i) => {
      bell(cur + i * 0.22, nt, rep === 2 ? 5.2 : 1.6, 0.82 + i * 0.015, i === 0 || i === 9);
      if (i < 8) rh(cur + i * 0.22, nt, 3.0, 0.72);
    });
    lh(cur, 'G#1', rep === 2 ? 5.0 : 2.0, 0.94, true);
    perc(cur, false, 0.94);
    cur += rep < 2 ? 2.8 : 0;
  }

  return {
    id: 'campanella',
    title: 'La Campanella',
    composer: 'Franz Liszt · Paganini',
    bpm: 178,
    totalBeats: Math.ceil(cur + 10),
    events: events.sort((a, b) => a.beat - b.beat),
  };
}

/**
 * Full-length multi-section symphonic arranger!
 * Builds a complete, evolving, non-repeating classical journey across 6 distinct movements:
 *   1. Delicate Intro (solo motif preview)
 *   2. Theme A (full harmonic bass & flowing voice)
 *   3. Theme B (contrasting melody / progression)
 *   4. Development (octave elevation + sparkling counter-notes)
 *   5. Dramatic Bridge (tension modulation + deep pulsing octaves)
 *   6. Grand Octave Finale & Coda (full piano compass + soaring ending chord)
 * Target beats ensure ZERO mid-run looping on every single level!
 */
interface MultiMovementConfig {
  id: TrackId;
  title: string;
  composer: string;
  bpm: number;
  stepBeat: number;
  themeA: BarSpec[];
  themeB: BarSpec[];
  bridge: BarSpec[];
  minBeats: number;
  defaultVoice?: MusicEvent['voice'];
  brightVoice?: MusicEvent['voice'];
  modulationSemitones?: number;
}

function buildFullClassicalWork(cfg: MultiMovementConfig): TrackScore {
  const events: MusicEvent[] = [];
  let cur = 0;

  const appendBar = (
    bar: BarSpec,
    step: number,
    opts: {
      transpose?: number;
      intensity?: number;
      withStrings?: boolean;
      withPerc?: boolean;
      octaveTop?: boolean;
      counterVoice?: boolean;
      voiceOverride?: MusicEvent['voice'];
      arpeggiatedBass?: boolean;
      soloIntro?: boolean;
    } = {}
  ) => {
    const tr = opts.transpose ?? 0;
    const inten = opts.intensity ?? 1;
    const barLen = bar.mel.length * step;
    const bassMidi = shiftMidi(n(bar.bass), tr);
    const voice = opts.voiceOverride ?? bar.voice ?? cfg.defaultVoice ?? 'rh';

    // Left-hand bass foundation
    if (!opts.soloIntro) {
      events.push({
        beat: cur,
        midi: bassMidi,
        dur: Math.max(0.85, barLen * 0.88),
        vel: Math.min(1, 0.78 * inten),
        voice: 'lh',
        accent: true,
      });
      if (opts.arpeggiatedBass && bar.chord.length >= 2) {
        const half = barLen * 0.5;
        events.push({
          beat: cur + half * 0.5,
          midi: shiftMidi(n(bar.chord[0]), tr),
          dur: Math.max(0.5, half * 0.9),
          vel: Math.min(1, 0.52 * inten),
          voice: 'lh',
        });
        events.push({
          beat: cur + half,
          midi: shiftMidi(n(bar.chord[Math.min(1, bar.chord.length - 1)]), tr),
          dur: Math.max(0.5, half * 0.9),
          vel: Math.min(1, 0.56 * inten),
          voice: 'lh',
        });
        events.push({
          beat: cur + half * 1.5,
          midi: shiftMidi(n(bar.chord[Math.min(2, bar.chord.length - 1)]), tr),
          dur: Math.max(0.45, half * 0.75),
          vel: Math.min(1, 0.5 * inten),
          voice: 'lh',
        });
      }
    }

    // Lush string bed
    if (opts.withStrings) {
      bar.chord.forEach((nt) =>
        events.push({
          beat: cur,
          midi: shiftMidi(n(nt), tr),
          dur: barLen * 1.9,
          vel: Math.min(0.42, 0.22 * inten),
          voice: 'string',
        })
      );
    }

    // Melody + octave doubling + harmonic sparkle counter-notes
    const accentEvery = bar.accentEvery ?? 4;
    bar.mel.forEach((nt, i) => {
      const t = cur + i * step;
      if (nt !== '.') {
        const m = shiftMidi(n(nt), tr);
        const isAcc = i % accentEvery === 0;
        events.push({
          beat: t,
          midi: m,
          dur: step * (isAcc ? 1.4 : 1.24),
          vel: Math.min(1, (isAcc ? 0.86 : 0.72) * inten),
          voice,
          accent: isAcc,
        });
        if (opts.octaveTop && (i % 2 === 0 || isAcc)) {
          events.push({
            beat: t,
            midi: shiftMidi(m, 12),
            dur: step * 1.18,
            vel: Math.min(1, 0.54 * inten),
            voice: cfg.brightVoice ?? voice,
          });
        }
        if (opts.counterVoice && i % 4 === 2 && bar.chord.length > 0) {
          const chNote = bar.chord[i % bar.chord.length];
          events.push({
            beat: t + step * 0.5,
            midi: shiftMidi(n(chNote), tr + 12),
            dur: step * 0.9,
            vel: Math.min(0.68, 0.44 * inten),
            voice: 'bell',
          });
        }
      }
      if (opts.withPerc && i % 4 === 0) {
        events.push({
          beat: t,
          midi: shiftMidi(bassMidi, -12),
          dur: 0.34,
          vel: Math.min(0.88, 0.56 * inten),
          voice: i === 0 ? 'timpani' : 'snare',
          accent: i === 0,
        });
      }
    });
    cur += barLen;
  };

  // Movement 1: Delicate opening phrase (first half of Theme A, intimate)
  cfg.themeA.slice(0, Math.max(3, Math.ceil(cfg.themeA.length / 2))).forEach((bar, i) => {
    appendBar(bar, cfg.stepBeat * 1.05, {
      intensity: 0.86,
      soloIntro: i === 0,
      withStrings: i === 0,
    });
  });

  // Movement 2: Full Theme A with rich arpeggiated left hand
  cfg.themeA.forEach((bar, i) => {
    appendBar(bar, cfg.stepBeat, {
      intensity: 1.0,
      withStrings: i % 2 === 0,
      arpeggiatedBass: true,
      withPerc: i % 2 === 1,
    });
  });

  // Movement 3: Distinct Theme B (contrasting melody & mood)
  cfg.themeB.forEach((bar, i) => {
    appendBar(bar, cfg.stepBeat, {
      intensity: 1.06,
      withStrings: i % 2 === 0,
      arpeggiatedBass: true,
      counterVoice: true,
      withPerc: i % 2 === 0,
    });
  });

  // Movement 4: Modulated Development (elevated harmony & brighter bell sparkle)
  const mod = cfg.modulationSemitones ?? 2;
  cfg.themeA.forEach((bar, i) => {
    appendBar(bar, cfg.stepBeat * 0.96, {
      transpose: mod,
      intensity: 1.1,
      withStrings: i % 2 === 0,
      counterVoice: true,
      arpeggiatedBass: true,
      withPerc: true,
    });
  });

  // Movement 5: Dramatic Bridge (driving tension & low octaves)
  cfg.bridge.forEach((bar, i) => {
    appendBar(bar, cfg.stepBeat * 0.94, {
      intensity: 1.16,
      withStrings: i % 2 === 0,
      arpeggiatedBass: true,
      octaveTop: i % 2 === 1,
      withPerc: true,
    });
  });

  // Movement 6: Grand Octave Finale (full concert Theme A -> soaring Theme B ending if more beats needed)
  let safety = 0;
  const finaleSeq = [...cfg.themeA, ...cfg.themeB];
  while (cur < cfg.minBeats && safety < 24) {
    const bar = finaleSeq[safety % finaleSeq.length];
    const isPeak = cur > cfg.minBeats * 0.78;
    appendBar(bar, cfg.stepBeat, {
      intensity: isPeak ? 1.22 : 1.14,
      withStrings: safety % 2 === 0,
      arpeggiatedBass: true,
      octaveTop: isPeak,
      counterVoice: safety % 2 === 1,
      withPerc: true,
    });
    safety++;
  }

  // Lush arpeggiated closing concert chord
  const closing = cfg.themeA[cfg.themeA.length - 1];
  const finalNotes = [closing.bass, ...closing.chord, closing.chord[0].replace(/[0-9]/, (d) => String(Math.min(6, Number(d) + 1)))];
  finalNotes.forEach((nt, i) => {
    events.push({
      beat: cur + i * 0.16,
      midi: n(nt),
      dur: 4.8,
      vel: i === 0 ? 0.86 : 0.78,
      voice: i === 0 ? 'lh' : i === finalNotes.length - 1 ? 'bell' : 'rh',
      accent: i === 0 || i === finalNotes.length - 1,
    });
  });
  events.push({
    beat: cur,
    midi: shiftMidi(n(closing.bass), -12),
    dur: 0.45,
    vel: 0.88,
    voice: 'timpani',
    accent: true,
  });

  return {
    id: cfg.id,
    title: cfg.title,
    composer: cfg.composer,
    bpm: cfg.bpm,
    totalBeats: Math.ceil(cur + 7),
    events: events.sort((a, b) => a.beat - b.beat),
  };
}

function buildPreludeC(): TrackScore {
  const bar = (bass: string, a: string, b: string, c: string, d: string): BarSpec => ({
    bass, chord: [a, b, c], mel: [a, b, c, d, c, d, c, b],
  });
  return buildFullClassicalWork({
    id: 'prelude_c',
    title: 'Prélude en Do Majeur',
    composer: 'Jean-Sébastien Bach · BWV 846',
    bpm: 133,
    stepBeat: 0.5,
    minBeats: 112,
    modulationSemitones: 5, // F major radiant uplift
    themeA: [
      bar('C3', 'G3', 'C4', 'E4', 'G4'), bar('C3', 'A3', 'D4', 'F4', 'A4'),
      bar('B2', 'G3', 'D4', 'F4', 'G4'), bar('C3', 'G3', 'C4', 'E4', 'G4'),
      bar('C3', 'A3', 'E4', 'A4', 'C5'), bar('C3', 'F#3', 'D4', 'A4', 'C5'),
      bar('B2', 'G3', 'D4', 'G4', 'B4'), bar('B2', 'E3', 'C4', 'G4', 'C5'),
    ],
    themeB: [
      bar('A2', 'E3', 'A3', 'C4', 'G4'), bar('D2', 'D3', 'A3', 'C4', 'F#4'),
      bar('G2', 'D3', 'G3', 'B3', 'G4'), bar('G2', 'D3', 'F3', 'B3', 'G4'),
      bar('E2', 'E3', 'G3', 'C4', 'G4'), bar('F2', 'F3', 'A3', 'C4', 'A4'),
      bar('G2', 'D3', 'G3', 'B3', 'F4'), bar('C3', 'G3', 'C4', 'E4', 'G4'),
    ],
    bridge: [
      bar('F2', 'A3', 'C4', 'F4', 'A4'), bar('D2', 'F3', 'A3', 'D4', 'F4'),
      bar('G1', 'G3', 'B3', 'D4', 'F4'), bar('C2', 'G3', 'Bb3', 'C4', 'E4'),
      bar('F2', 'F3', 'A3', 'C4', 'F4'), bar('G2', 'F3', 'B3', 'D4', 'G4'),
    ],
  });
}

function buildFunebre(): TrackScore {
  return buildFullClassicalWork({
    id: 'funebre',
    title: 'Marche Funèbre',
    composer: 'Frédéric Chopin · Op. 35',
    bpm: 122,
    stepBeat: 0.62,
    minBeats: 102,
    modulationSemitones: 3, // Db major solemn glow
    themeA: [
      { bass: 'Bb1', chord: ['Bb2', 'Db3', 'F3'], mel: ['Bb3', 'Bb3', 'Bb3', 'Bb3', 'Db4', 'C4', 'C4', 'Bb3'] },
      { bass: 'Gb1', chord: ['Gb2', 'Bb2', 'Db3'], mel: ['Bb3', 'Bb3', 'Bb3', 'Bb3', 'Db4', 'C4', 'C4', 'Bb3'] },
      { bass: 'Bb1', chord: ['Bb2', 'Db3', 'F3'], mel: ['F4', 'F4', 'F4', 'F4', 'Ab4', 'Gb4', 'F4', 'Eb4'] },
      { bass: 'F1', chord: ['F2', 'A2', 'C3'], mel: ['Db4', 'Db4', 'Eb4', 'Db4', 'C4', 'Bb3', 'Bb3', 'Bb3'] },
    ],
    themeB: [
      // Famous serene Db major Trio!
      { bass: 'Db2', chord: ['Db3', 'F3', 'Ab3'], mel: ['F4', 'Ab4', 'Gb4', 'F4', 'Eb4', 'F4', 'Gb4', 'Ab4'] },
      { bass: 'Ab1', chord: ['Ab2', 'C3', 'Eb3'], mel: ['C5', 'Bb4', 'Ab4', 'Gb4', 'F4', 'Eb4', 'F4', 'Ab4'] },
      { bass: 'Gb1', chord: ['Gb2', 'Bb2', 'Db3'], mel: ['Bb4', 'Ab4', 'Gb4', 'F4', 'Eb4', 'Db4', 'Eb4', 'F4'] },
      { bass: 'Db2', chord: ['Db3', 'F3', 'Ab3'], mel: ['F4', 'Db4', 'F4', 'Ab4', 'Db5', 'C5', 'Bb4', 'Ab4'] },
    ],
    bridge: [
      { bass: 'Eb1', chord: ['Eb2', 'Gb2', 'Bb2'], mel: ['Gb4', 'Bb4', 'Gb4', 'F4', 'Eb4', 'Db4', 'C4', 'Db4'] },
      { bass: 'F1', chord: ['F2', 'A2', 'C3'], mel: ['F4', 'A4', 'C5', 'Bb4', 'A4', 'G4', 'F4', 'Eb4'] },
      { bass: 'Bb1', chord: ['Bb2', 'Db3', 'F3'], mel: ['Db4', 'F4', 'Bb4', 'Ab4', 'Gb4', 'F4', 'Eb4', 'Db4'] },
      { bass: 'F1', chord: ['F2', 'A2', 'C3'], mel: ['C4', 'Eb4', 'F4', 'A4', 'F4', 'Eb4', 'C4', 'Bb3'] },
    ],
  });
}

function buildMinuetG(): TrackScore {
  return buildFullClassicalWork({
    id: 'minuet',
    title: 'Menuet en Sol Majeur',
    composer: 'Bach · Petzold · BWV Anh. 114',
    bpm: 120,
    stepBeat: 0.48,
    minBeats: 118,
    modulationSemitones: 7, // D major courtly brightness
    themeA: [
      { bass: 'G2', chord: ['G3', 'B3', 'D4'], mel: ['D5', 'G4', 'A4', 'B4', 'C5', 'D5', 'G4', 'G4'] },
      { bass: 'C3', chord: ['C3', 'E3', 'G3'], mel: ['E5', 'C5', 'D5', 'E5', 'F#5', 'G5', 'G4', 'G4'] },
      { bass: 'D3', chord: ['D3', 'F#3', 'A3'], mel: ['C5', 'D5', 'C5', 'B4', 'A4', 'B4', 'C5', 'B4'] },
      { bass: 'A2', chord: ['A3', 'C4', 'E4'], mel: ['A4', 'G4', 'F#4', 'G4', 'A4', 'B4', 'G4', 'F#4'] },
    ],
    themeB: [
      // Authentic second half of the Minuet!
      { bass: 'G2', chord: ['G3', 'B3', 'D4'], mel: ['B5', 'G5', 'A5', 'B5', 'G5', 'A5', 'D5', 'E5'] },
      { bass: 'E2', chord: ['E3', 'G3', 'B3'], mel: ['F#5', 'G5', 'D5', 'E5', 'F#5', 'G5', 'D5', 'B4'] },
      { bass: 'C3', chord: ['C3', 'E3', 'G3'], mel: ['G5', 'F#5', 'E5', 'F#5', 'G5', 'A5', 'E5', 'C5'] },
      { bass: 'D3', chord: ['D3', 'F#3', 'A3'], mel: ['D5', 'E5', 'F#5', 'G5', 'A5', 'D5', 'F#4', 'G4'] },
    ],
    bridge: [
      { bass: 'B2', chord: ['B3', 'D4', 'G4'], mel: ['G5', 'D5', 'B4', 'G4', 'E5', 'C5', 'A4', 'F#4'] },
      { bass: 'C3', chord: ['C3', 'E3', 'G3'], mel: ['E5', 'C5', 'D5', 'B4', 'C5', 'A4', 'B4', 'G4'] },
      { bass: 'D3', chord: ['D3', 'F#3', 'A3'], mel: ['A4', 'D5', 'F#5', 'A5', 'G5', 'F#5', 'E5', 'D5'] },
      { bass: 'G2', chord: ['G3', 'B3', 'D4'], mel: ['B4', 'G4', 'D5', 'B4', 'G5', 'D5', 'B4', 'G4'] },
    ],
  });
}

function buildK545(): TrackScore {
  return buildFullClassicalWork({
    id: 'k545',
    title: 'Sonate Facile K. 545',
    composer: 'Wolfgang Amadeus Mozart',
    bpm: 140,
    stepBeat: 0.44,
    minBeats: 122,
    modulationSemitones: 7, // G major exposition repeat
    themeA: [
      { bass: 'C3', chord: ['C3', 'E3', 'G3'], mel: ['C5', 'E5', 'G5', 'E5', 'B4', 'C5', 'D5', 'C5'] },
      { bass: 'G2', chord: ['G3', 'B3', 'D4'], mel: ['A5', 'G5', 'F5', 'E5', 'D5', 'E5', 'F5', 'D5'] },
      { bass: 'C3', chord: ['C3', 'E3', 'G3'], mel: ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'G5', 'E5'] },
      { bass: 'F2', chord: ['F3', 'A3', 'C4'], mel: ['F5', 'D5', 'B4', 'G4', 'C5', 'E5', 'G5', 'C5'] },
    ],
    themeB: [
      { bass: 'G2', chord: ['G3', 'B3', 'D4'], mel: ['G5', 'F#5', 'G5', 'D5', 'B4', 'D5', 'G5', 'B5'] },
      { bass: 'D3', chord: ['D3', 'F#3', 'A3'], mel: ['A5', 'G5', 'F#5', 'E5', 'D5', 'E5', 'F#5', 'A5'] },
      { bass: 'C3', chord: ['C3', 'E3', 'G3'], mel: ['E5', 'F5', 'G5', 'E5', 'A5', 'G5', 'F5', 'E5'] },
      { bass: 'G2', chord: ['G3', 'B3', 'D4'], mel: ['D5', 'B4', 'G4', 'B4', 'D5', 'F5', 'E5', 'D5'] },
    ],
    bridge: [
      { bass: 'A2', chord: ['A3', 'C4', 'E4'], mel: ['A5', 'G5', 'F5', 'E5', 'D5', 'C5', 'B4', 'A4'] },
      { bass: 'F2', chord: ['F3', 'A3', 'C4'], mel: ['F5', 'A5', 'C6', 'A5', 'G5', 'F5', 'E5', 'D5'] },
      { bass: 'G2', chord: ['G3', 'B3', 'D4'], mel: ['D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6', 'B5'] },
      { bass: 'C3', chord: ['C3', 'E3', 'G3'], mel: ['C6', 'G5', 'E5', 'C5', 'G5', 'E5', 'C5', 'C5'] },
    ],
  });
}

function buildSwanLake(): TrackScore {
  return buildFullClassicalWork({
    id: 'swan',
    title: 'Lac des Cygnes',
    composer: 'Piotr Ilitch Tchaïkovski',
    bpm: 120,
    stepBeat: 0.5,
    minBeats: 142,
    modulationSemitones: 3, // G minor / Bb tragic lift
    themeA: [
      { bass: 'E2', chord: ['E3', 'G3', 'B3'], mel: ['B4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'G4', 'B4'] },
      { bass: 'E2', chord: ['E3', 'G3', 'B3'], mel: ['G4', 'B4', 'E4', 'C5', 'A4', 'F#4', 'B4', 'B4'] },
      { bass: 'A2', chord: ['A3', 'C4', 'E4'], mel: ['C5', 'B4', 'A4', 'G4', 'F#4', 'E4', 'D#4', 'B4'] },
      { bass: 'B2', chord: ['B3', 'D#4', 'F#4'], mel: ['F#5', 'E5', 'D#5', 'B4', 'A4', 'G4', 'F#4', 'B4'] },
    ],
    themeB: [
      { bass: 'C3', chord: ['C3', 'E3', 'G3'], mel: ['E5', 'D5', 'C5', 'B4', 'C5', 'D5', 'E5', 'G5'] },
      { bass: 'G2', chord: ['G3', 'B3', 'D4'], mel: ['F#5', 'E5', 'D5', 'C5', 'B4', 'D5', 'G5', 'F#5'] },
      { bass: 'A2', chord: ['A3', 'C4', 'E4'], mel: ['E5', 'C5', 'A4', 'C5', 'F#5', 'D5', 'B4', 'D5'] },
      { bass: 'B2', chord: ['B3', 'D#4', 'F#4'], mel: ['G5', 'F#5', 'E5', 'D#5', 'B4', 'D#5', 'F#5', 'B5'] },
    ],
    bridge: [
      { bass: 'E2', chord: ['E3', 'G3', 'B3'], mel: ['B5', 'A5', 'G5', 'F#5', 'E5', 'G5', 'B5', 'E6'] },
      { bass: 'C2', chord: ['C3', 'E3', 'G3'], mel: ['C6', 'B5', 'A5', 'G5', 'F#5', 'E5', 'D5', 'C5'] },
      { bass: 'A2', chord: ['A3', 'C4', 'E4'], mel: ['A5', 'G5', 'F#5', 'E5', 'D#5', 'F#5', 'A5', 'C6'] },
      { bass: 'B1', chord: ['B2', 'D#3', 'F#3'], mel: ['B5', 'A5', 'G5', 'F#5', 'D#5', 'B4', 'F#4', 'B4'] },
    ],
  });
}

function buildSugarPlum(): TrackScore {
  return buildFullClassicalWork({
    id: 'sugarplum',
    title: 'Danse de la Fée Dragée',
    composer: 'Piotr Ilitch Tchaïkovski',
    bpm: 148,
    stepBeat: 0.44,
    minBeats: 146,
    defaultVoice: 'bell',
    brightVoice: 'bell',
    modulationSemitones: 5, // Celesta shimmer in A minor
    themeA: [
      { bass: 'E2', chord: ['E3', 'G3', 'B3'], mel: ['G5', 'E5', 'G5', 'F#5', 'D#5', 'E5', 'D5', 'D5'], voice: 'bell' },
      { bass: 'E2', chord: ['E3', 'G3', 'B3'], mel: ['C#5', 'C#5', 'C5', 'C5', 'B4', 'E5', 'G5', 'E5'], voice: 'bell' },
      { bass: 'A2', chord: ['A3', 'C4', 'E4'], mel: ['A5', 'F#5', 'A5', 'G5', 'E5', 'F#5', 'D#5', 'E5'], voice: 'bell' },
      { bass: 'B2', chord: ['B3', 'D#4', 'F#4'], mel: ['B5', 'A5', 'G5', 'F#5', 'E5', 'D#5', 'C#5', 'B4'], voice: 'bell' },
    ],
    themeB: [
      { bass: 'C3', chord: ['C3', 'E3', 'G3'], mel: ['C6', 'B5', 'A5', 'G5', 'F#5', 'G5', 'E5', 'G5'], voice: 'bell' },
      { bass: 'G2', chord: ['G3', 'B3', 'D4'], mel: ['B5', 'G5', 'D5', 'G5', 'A5', 'F#5', 'D5', 'F#5'], voice: 'bell' },
      { bass: 'E2', chord: ['E3', 'G3', 'B3'], mel: ['G5', 'E5', 'B4', 'E5', 'F#5', 'D#5', 'B4', 'D#5'], voice: 'bell' },
      { bass: 'B2', chord: ['B3', 'D#4', 'F#4'], mel: ['F#5', 'G5', 'A5', 'B5', 'C6', 'B5', 'A5', 'G5'], voice: 'bell' },
    ],
    bridge: [
      // Sparkling celesta cascade!
      { bass: 'E2', chord: ['E3', 'G3', 'B3'], mel: ['E6', 'D#6', 'D6', 'C#6', 'C6', 'B5', 'A#5', 'A5'], voice: 'bell' },
      { bass: 'A2', chord: ['A3', 'C4', 'E4'], mel: ['A5', 'G5', 'F#5', 'E5', 'D#5', 'E5', 'F#5', 'G5'], voice: 'bell' },
      { bass: 'C3', chord: ['C3', 'E3', 'G3'], mel: ['C6', 'B5', 'A5', 'G5', 'F#5', 'E5', 'D#5', 'E5'], voice: 'bell' },
      { bass: 'B2', chord: ['B3', 'D#4', 'F#4'], mel: ['B5', 'F#5', 'D#5', 'B4', 'E5', 'G5', 'B5', 'E6'], voice: 'bell' },
    ],
  });
}

function buildCanonD(): TrackScore {
  return buildFullClassicalWork({
    id: 'canon',
    title: 'Canon en Ré Majeur',
    composer: 'Johann Pachelbel',
    bpm: 150,
    stepBeat: 0.48,
    minBeats: 132,
    modulationSemitones: 2, // Radiant E major lift
    themeA: [
      { bass: 'D2', chord: ['D3', 'F#3', 'A3'], mel: ['F#5', 'E5', 'D5', 'C#5', 'B4', 'A4', 'B4', 'C#5'] },
      { bass: 'A1', chord: ['A2', 'C#3', 'E3'], mel: ['D5', 'F#5', 'A5', 'G5', 'F#5', 'D5', 'F#5', 'E5'] },
      { bass: 'B1', chord: ['B2', 'D3', 'F#3'], mel: ['D5', 'B4', 'D5', 'A5', 'G5', 'B5', 'A5', 'G5'] },
      { bass: 'F#1', chord: ['F#2', 'A2', 'C#3'], mel: ['F#5', 'D5', 'E5', 'F#5', 'G5', 'F#5', 'E5', 'D5'] },
    ],
    themeB: [
      { bass: 'G1', chord: ['G2', 'B2', 'D3'], mel: ['B4', 'D5', 'G5', 'F#5', 'E5', 'G5', 'F#5', 'E5'] },
      { bass: 'D2', chord: ['D3', 'F#3', 'A3'], mel: ['D5', 'E5', 'F#5', 'G5', 'A5', 'G5', 'F#5', 'E5'] },
      { bass: 'G1', chord: ['G2', 'B2', 'D3'], mel: ['D5', 'B4', 'G4', 'B4', 'D5', 'F#5', 'E5', 'D5'] },
      { bass: 'A1', chord: ['A2', 'C#3', 'E3'], mel: ['C#5', 'E5', 'A5', 'G5', 'F#5', 'E5', 'D5', 'C#5'] },
    ],
    bridge: [
      // Famous soaring 16th-note variation over the exact Pachelbel ground bass!
      { bass: 'D2', chord: ['D3', 'F#3', 'A3'], mel: ['F#5', 'A5', 'D6', 'A5', 'E5', 'A5', 'C#6', 'A5'] },
      { bass: 'B1', chord: ['B2', 'D3', 'F#3'], mel: ['D5', 'F#5', 'B5', 'F#5', 'C#5', 'F#5', 'A5', 'F#5'] },
      { bass: 'G1', chord: ['G2', 'B2', 'D3'], mel: ['B4', 'D5', 'G5', 'D5', 'A4', 'D5', 'F#5', 'D5'] },
      { bass: 'A1', chord: ['A2', 'C#3', 'E3'], mel: ['G5', 'B5', 'E6', 'B5', 'A5', 'E5', 'C#5', 'A4'] },
    ],
  });
}

function buildSymphony40(): TrackScore {
  return buildFullClassicalWork({
    id: 'sym40',
    title: 'Symphonie n° 40',
    composer: 'Wolfgang Amadeus Mozart · K. 550',
    bpm: 162,
    stepBeat: 0.4,
    minBeats: 148,
    modulationSemitones: 3, // Urgent Bb major / F minor contrast
    themeA: [
      { bass: 'G2', chord: ['G3', 'Bb3', 'D4'], mel: ['Eb5', 'D5', 'D5', 'Eb5', 'D5', 'D5', 'Eb5', 'D5', 'D5', 'Bb5'] },
      { bass: 'G2', chord: ['G3', 'Bb3', 'D4'], mel: ['Bb5', 'A5', 'G5', 'G5', 'F5', 'Eb5', 'Eb5', 'D5', 'C5', 'C5'] },
      { bass: 'F2', chord: ['F3', 'A3', 'C4'], mel: ['D5', 'C5', 'C5', 'D5', 'C5', 'C5', 'D5', 'C5', 'C5', 'A5'] },
      { bass: 'Eb2', chord: ['Eb3', 'G3', 'Bb3'], mel: ['A5', 'G5', 'F#5', 'F#5', 'E5', 'D5', 'D5', 'C5', 'Bb4', 'A4'] },
    ],
    themeB: [
      { bass: 'Bb1', chord: ['Bb2', 'D3', 'F3'], mel: ['F5', 'Eb5', 'D5', 'C5', 'Bb4', 'D5', 'F5', 'Bb5', 'A5', 'G5'] },
      { bass: 'Eb2', chord: ['Eb3', 'G3', 'Bb3'], mel: ['G5', 'F5', 'Eb5', 'D5', 'C5', 'Eb5', 'G5', 'C6', 'Bb5', 'A5'] },
      { bass: 'D2', chord: ['D3', 'F#3', 'A3'], mel: ['D5', 'F#5', 'A5', 'C6', 'Bb5', 'A5', 'G5', 'F#5', 'E5', 'D5'] },
      { bass: 'G2', chord: ['G3', 'Bb3', 'D4'], mel: ['G5', 'Bb5', 'D6', 'Bb5', 'A5', 'G5', 'F#5', 'G5', 'D5', 'Bb4'] },
    ],
    bridge: [
      { bass: 'C2', chord: ['C3', 'Eb3', 'G3'], mel: ['C6', 'Bb5', 'A5', 'G5', 'F5', 'Eb5', 'D5', 'C5', 'Eb5', 'G5'] },
      { bass: 'D2', chord: ['D3', 'F#3', 'A3'], mel: ['A5', 'G5', 'F#5', 'E5', 'D5', 'F#5', 'A5', 'D6', 'C6', 'Bb5'] },
      { bass: 'Eb2', chord: ['Eb3', 'G3', 'Bb3'], mel: ['Bb5', 'A5', 'G5', 'F5', 'Eb5', 'G5', 'Bb5', 'Eb6', 'D6', 'C6'] },
      { bass: 'D2', chord: ['D3', 'F#3', 'A3'], mel: ['D6', 'C6', 'Bb5', 'A5', 'G5', 'F#5', 'Eb5', 'D5', 'C5', 'A4'] },
    ],
  });
}

function buildNocturneOp9(): TrackScore {
  return buildFullClassicalWork({
    id: 'nocturne',
    title: 'Nocturne Op. 9 n° 2',
    composer: 'Frédéric Chopin',
    bpm: 166,
    stepBeat: 0.5,
    minBeats: 152,
    modulationSemitones: 2, // Dreamy F major bloom
    themeA: [
      { bass: 'Eb2', chord: ['Eb3', 'G3', 'Bb3'], mel: ['Bb4', 'G5', 'F5', 'G5', 'F5', 'Eb5', 'Bb4', 'G5'] },
      { bass: 'Ab2', chord: ['Ab3', 'C4', 'Eb4'], mel: ['C5', 'A5', 'Bb5', 'Ab5', 'G5', 'F5', 'G5', 'D5'] },
      { bass: 'Bb1', chord: ['Bb2', 'D3', 'F3'], mel: ['Eb5', 'C5', 'D5', 'F5', 'Bb5', 'Ab5', 'G5', 'F5'] },
      { bass: 'Eb2', chord: ['Eb3', 'G3', 'Bb3'], mel: ['G5', 'F5', 'Eb5', 'D5', 'Eb5', 'G5', 'Bb5', 'Eb5'] },
    ],
    themeB: [
      // Romantic Chopin fioritura rising melody
      { bass: 'C2', chord: ['C3', 'Eb3', 'G3'], mel: ['G5', 'Bb5', 'Ab5', 'G5', 'F5', 'Eb5', 'D5', 'C5'] },
      { bass: 'F1', chord: ['F2', 'A2', 'C3'], mel: ['C5', 'Eb5', 'F5', 'Ab5', 'G5', 'F5', 'Eb5', 'D5'] },
      { bass: 'Bb1', chord: ['Bb2', 'D3', 'F3'], mel: ['F5', 'Ab5', 'Bb5', 'C6', 'Bb5', 'Ab5', 'G5', 'F5'] },
      { bass: 'Eb2', chord: ['Eb3', 'G3', 'Bb3'], mel: ['G5', 'Eb5', 'Bb4', 'Eb5', 'G5', 'Bb5', 'Eb6', 'Bb5'] },
    ],
    bridge: [
      { bass: 'Ab1', chord: ['Ab2', 'C3', 'Eb3'], mel: ['C6', 'Bb5', 'Ab5', 'G5', 'F5', 'Eb5', 'Db5', 'C5'] },
      { bass: 'Bb1', chord: ['Bb2', 'D3', 'F3'], mel: ['Bb5', 'Ab5', 'G5', 'F5', 'Eb5', 'D5', 'C5', 'Bb4'] },
      { bass: 'G1', chord: ['G2', 'B2', 'D3'], mel: ['D5', 'F5', 'G5', 'Bb5', 'C6', 'Bb5', 'A5', 'G5'] },
      { bass: 'C2', chord: ['C3', 'Eb3', 'G3'], mel: ['Eb5', 'G5', 'Bb5', 'Eb6', 'D6', 'C6', 'Bb5', 'Ab5'] },
    ],
  });
}

function buildBumblebee(): TrackScore {
  return buildFullClassicalWork({
    id: 'bumblebee',
    title: 'Vol du Bourdon',
    composer: 'Nikolaï Rimski-Korsakov',
    bpm: 150,
    stepBeat: 0.3,
    minBeats: 162,
    modulationSemitones: 5, // D minor frantic buzz surge
    themeA: [
      { bass: 'A1', chord: ['A2', 'C3', 'E3'], mel: ['E5', 'Eb5', 'D5', 'Db5', 'C5', 'B4', 'Bb4', 'A4', 'Bb4', 'B4', 'C5', 'Db5'], accentEvery: 6 },
      { bass: 'A1', chord: ['A2', 'C3', 'E3'], mel: ['E5', 'Eb5', 'D5', 'Db5', 'C5', 'B4', 'Bb4', 'A4', 'Ab4', 'A4', 'Bb4', 'B4'], accentEvery: 6 },
      { bass: 'D2', chord: ['D3', 'F3', 'A3'], mel: ['A5', 'Ab5', 'G5', 'Gb5', 'F5', 'E5', 'Eb5', 'D5', 'Eb5', 'E5', 'F5', 'Gb5'], accentEvery: 6 },
      { bass: 'E2', chord: ['E3', 'G#3', 'B3'], mel: ['B5', 'Bb5', 'A5', 'Ab5', 'G5', 'Gb5', 'F5', 'E5', 'F5', 'Gb5', 'G5', 'Ab5'], accentEvery: 6 },
    ],
    themeB: [
      { bass: 'C2', chord: ['C3', 'E3', 'G3'], mel: ['G5', 'Gb5', 'F5', 'E5', 'Eb5', 'D5', 'Db5', 'C5', 'Db5', 'D5', 'Eb5', 'E5'], accentEvery: 6 },
      { bass: 'F1', chord: ['F2', 'A2', 'C3'], mel: ['C6', 'B5', 'Bb5', 'A5', 'Ab5', 'G5', 'Gb5', 'F5', 'Gb5', 'G5', 'Ab5', 'A5'], accentEvery: 6 },
      { bass: 'B1', chord: ['B2', 'D3', 'F#3'], mel: ['B5', 'C6', 'Db6', 'D6', 'Db6', 'C6', 'B5', 'Bb5', 'A5', 'Ab5', 'G5', 'Gb5'], accentEvery: 6 },
      { bass: 'E2', chord: ['E3', 'G#3', 'B3'], mel: ['E5', 'F5', 'Gb5', 'G5', 'Ab5', 'A5', 'Bb5', 'B5', 'C6', 'B5', 'Bb5', 'A5'], accentEvery: 6 },
    ],
    bridge: [
      { bass: 'A1', chord: ['A2', 'C3', 'E3'], mel: ['A4', 'Bb4', 'B4', 'C5', 'Db5', 'D5', 'Eb5', 'E5', 'F5', 'Gb5', 'G5', 'Ab5'], accentEvery: 6 },
      { bass: 'A1', chord: ['A2', 'C3', 'E3'], mel: ['A5', 'Bb5', 'B5', 'C6', 'B5', 'Bb5', 'A5', 'Ab5', 'G5', 'Gb5', 'F5', 'E5'], accentEvery: 6 },
      { bass: 'D2', chord: ['D3', 'F3', 'A3'], mel: ['D5', 'Eb5', 'E5', 'F5', 'Gb5', 'G5', 'Ab5', 'A5', 'Bb5', 'B5', 'C6', 'Db6'], accentEvery: 6 },
      { bass: 'E2', chord: ['E3', 'G#3', 'B3'], mel: ['D6', 'Db6', 'C6', 'B5', 'Bb5', 'A5', 'Ab5', 'G5', 'Gb5', 'F5', 'E5', 'E4'], accentEvery: 4 },
    ],
  });
}

export const TRACK_SCORES: Record<TrackId, TrackScore> = {
  elise: buildFurElise(),
  prelude_c: buildPreludeC(),
  funebre: buildFunebre(),
  minuet: buildMinuetG(),
  turca: buildAllaTurca(),
  k545: buildK545(),
  swan: buildSwanLake(),
  sugarplum: buildSugarPlum(),
  canon: buildCanonD(),
  moonlight: buildMoonlight3(),
  sym40: buildSymphony40(),
  nocturne: buildNocturneOp9(),
  campanella: buildLaCampanella(),
  bumblebee: buildBumblebee(),
  dark_castle: {
    id: 'dark_castle',
    title: 'The Dark Castle',
    composer: 'GVN (Giovanni) · arr. mdbs',
    bpm: 136,
    totalBeats: 146,
    events: [],
  },
  dark_castle_pt2: {
    id: 'dark_castle_pt2',
    title: 'The Dark Castle Pt. 2',
    composer: 'GVN (Giovanni) · arr. mdbs',
    bpm: 142,
    totalBeats: 200,
    events: [],
  },
  elise_nightmare: {
    id: 'elise_nightmare',
    title: 'Lettre à Élise — Nightmare',
    composer: 'Beethoven · Version Nightmare',
    bpm: 152,
    totalBeats: 218,
    events: [],
  },
  winter_wind: {
    id: 'winter_wind',
    title: 'Winter Wind',
    composer: 'Frédéric Chopin · Étude Op. 25 No. 11',
    bpm: 160,
    totalBeats: 224,
    events: [],
  },
  fantaisie_impromptu: {
    id: 'fantaisie_impromptu',
    title: 'Fantaisie-Impromptu',
    composer: 'Frédéric Chopin · Op. 66',
    bpm: 168,
    totalBeats: 175,
    events: [],
  },
  rush_e: {
    id: 'rush_e',
    title: 'Rush E',
    composer: 'Sheet Music Boss · Virtuoso Cover',
    bpm: 162,
    totalBeats: 348,
    events: [],
  },
};

const EXTERNAL_TRACK_URLS: Partial<Record<TrackId, string>> = {
  elise: '/assets/audio/fur-elise.mp3',
  prelude_c: '/assets/audio/prelude-c.mp3',
  funebre: '/assets/audio/marche-funebre.mp3',
  minuet: '/assets/audio/minuet-g.mp3',
  turca: '/assets/audio/rondo-alla-turca.mp3',
  swan: '/assets/audio/swan-lake.mp3',
  sugarplum: '/assets/audio/sugar-plum-fairy.mp3',
  canon: '/assets/audio/canon-in-d.mp3',
  moonlight: '/assets/audio/moonlight-sonata.mp3',
  sym40: '/assets/audio/symphony-40.mp3',
  nocturne: '/assets/audio/nocturne-op9.mp3',
  campanella: '/assets/audio/la-campanella.mp3',
  bumblebee: '/assets/audio/bumblebee.mp3',
  dark_castle: '/assets/audio/the-dark-castle.mp3',
  dark_castle_pt2: '/assets/audio/the-dark-castle-pt2.mp3',
  elise_nightmare: '/assets/audio/fur-elise-nightmare.mp3',
  winter_wind: '/assets/audio/winter-wind.mp3',
  fantaisie_impromptu: '/assets/audio/fantaisie-impromptu.mp3',
  rush_e: '/assets/audio/rush-e.mp3',
};

// Measured 2-second RMS intensity curves of real uploaded audio tracks
const EXTERNAL_TRACK_ENERGY: Partial<Record<TrackId, number[]>> = {
  elise: [
    0.60, 0.95, 0.73, 0.90, 0.53, 1.00, 0.64, 0.93,
    0.87, 0.93, 0.87, 0.36, 0.74, 0.93, 0.73, 0.90,
    0.91, 0.87, 0.70, 0.47, 0.97, 0.77, 0.92, 0.72,
    0.26,
  ],
  prelude_c: [
    0.47, 0.70, 0.67, 0.76, 0.88, 0.60, 0.57, 0.47,
    0.65, 0.91, 0.95, 0.91, 0.93, 0.88, 0.56, 0.61,
    0.88, 0.82, 0.72, 0.84, 0.81, 1.00, 0.89, 0.45,
  ],
  funebre: [
    0.58, 0.52, 0.75, 0.75, 0.57, 0.73, 0.74, 0.60,
    1.00, 0.40, 0.21, 0.27, 0.26, 0.25, 0.91, 0.77,
    0.67, 0.47, 0.38, 0.47, 0.71, 0.58, 0.46, 0.82,
    0.28,
  ],
  minuet: [
    0.65, 0.47, 0.58, 0.64, 0.81, 0.63, 0.65, 0.59,
    0.81, 0.83, 0.90, 0.59, 0.58, 0.59, 0.56, 0.69,
    0.93, 0.56, 0.66, 0.58, 0.80, 1.00, 0.71, 0.14,
  ],
  turca: [
    0.36, 0.42, 0.45, 0.41, 0.35, 0.41, 0.44, 0.40,
    0.42, 0.32, 0.44, 0.35, 0.37, 0.53, 0.48, 0.68,
    0.84, 0.96, 0.82, 0.82, 0.91, 0.85, 1.00, 0.40,
    0.08,
  ],
  swan: [
    0.45, 0.52, 0.54, 0.54, 0.62, 0.62, 0.74, 0.70,
    0.67, 0.68, 0.74, 0.63, 0.68, 0.61, 0.72, 0.63,
    0.79, 0.77, 1.00, 0.92, 0.74, 0.83, 0.84, 0.69,
    0.42,
  ],
  sugarplum: [
    0.56, 0.41, 0.56, 0.74, 0.83, 0.82, 0.73, 0.79,
    0.59, 0.61, 0.75, 0.79, 0.50, 0.54, 0.79, 0.82,
    1.00, 0.94, 0.79, 0.56, 0.62, 0.64, 0.55, 0.11,
  ],
  canon: [
    0.65, 0.43, 0.70, 0.46, 0.59, 0.73, 0.58, 0.70,
    0.51, 0.66, 0.86, 0.83, 0.86, 0.66, 0.63, 0.59,
    0.83, 0.82, 0.83, 0.71, 0.53, 0.49, 0.64, 1.00,
    0.26,
  ],
  moonlight: [
    0.50, 0.48, 0.58, 0.59, 0.81, 0.94, 0.93, 0.96,
    0.95, 0.94, 0.96, 0.93, 0.78, 0.53, 0.41, 0.23,
    0.21, 0.13, 0.10, 0.06, 0.02, 0.40, 0.58, 0.71,
    0.77, 0.88, 0.94, 1.00, 0.98, 0.97, 0.89, 0.44,
  ],
  sym40: [
    0.54, 0.61, 0.64, 0.68, 0.89, 0.82, 0.62, 0.65,
    0.86, 1.00, 0.32, 0.43, 0.53, 0.60, 0.97, 0.89,
    0.78, 0.76, 0.84, 0.87, 0.85, 0.96, 0.44, 0.10,
  ],
  nocturne: [
    0.56, 0.69, 0.71, 0.41, 0.61, 0.74, 0.65, 0.50,
    0.55, 0.62, 0.60, 0.59, 0.48, 0.45, 0.47, 0.80,
    0.87, 0.61, 0.81, 1.00, 0.75, 0.74, 0.78, 0.59,
    0.23,
  ],
  campanella: [
    0.61, 0.66, 0.60, 0.76, 0.88, 0.69, 0.50, 0.52,
    0.56, 0.55, 0.78, 0.71, 0.62, 0.72, 0.77, 0.94,
    1.00, 0.71, 0.75, 0.72, 0.74, 0.79, 0.74, 0.71,
    0.19,
  ],
  bumblebee: [
    0.49, 0.58, 0.56, 0.55, 0.62, 0.66, 0.48, 0.53,
    0.90, 0.80, 0.82, 1.00, 0.78, 0.69, 0.50, 0.61,
    0.55, 0.46, 0.80, 0.32, 0.44, 0.42, 0.15,
  ],
  dark_castle: [
    0.22, 0.42, 0.56, 0.52, 0.46, 0.20, 0.52, 0.64,
    0.76, 0.62, 0.78, 0.64, 0.72, 0.84, 0.76, 0.94,
    1.0, 0.98, 0.92, 0.95, 0.99, 1.0, 0.86, 0.56,
    0.44, 0.82, 0.96, 0.52, 0.28, 0.22, 0.14, 0.10,
  ],
  dark_castle_pt2: [
    0.1, 0.19, 0.29, 0.4, 0.4, 0.33, 0.15, 0.27,
    0.19, 0.33, 0.2, 0.52, 0.21, 0.26, 0.3, 0.47,
    0.55, 0.69, 0.57, 0.54, 0.48, 0.44, 1.0, 0.77,
    0.82, 0.84, 0.75, 0.74, 0.79, 0.59, 0.08, 0.08,
    0.08, 0.13, 0.11, 0.2, 0.24, 0.45, 0.42, 0.43,
    0.18, 0.08,
  ],
  elise_nightmare: [
    0.08, 0.08, 0.08, 0.12, 0.16, 0.16, 0.21, 0.28,
    0.39, 0.39, 0.46, 0.52, 0.78, 0.65, 0.83, 0.87,
    0.64, 0.73, 0.91, 0.93, 0.8, 0.8, 0.85, 0.81,
    0.76, 0.74, 0.51, 0.66, 0.98, 0.95, 0.93, 0.99,
    0.84, 0.87, 0.91, 0.89, 1.0, 0.86, 0.75, 0.8,
    0.87, 0.5, 0.08,
  ],
  winter_wind: [
    0.68, 0.54, 0.51, 0.59, 0.36, 0.52, 0.48, 0.64,
    0.90, 0.71, 0.71, 0.59, 0.59, 0.37, 0.51, 0.44,
    0.53, 0.68, 0.62, 0.49, 0.58, 0.62, 0.59, 0.90,
    0.43, 0.56, 0.54, 0.82, 1.00, 0.76, 0.77, 0.55,
  ],
  fantaisie_impromptu: [
    0.29, 0.41, 0.40, 0.63, 0.53, 0.48, 0.50, 0.72,
    0.82, 0.82, 0.66, 0.64, 0.60, 0.61, 0.56, 0.55,
    0.39, 0.42, 0.44, 0.59, 0.54, 0.63, 0.60, 0.61,
    0.63, 0.75, 0.57, 0.76, 1.00, 0.98, 0.73, 0.08,
  ],
  rush_e: [
    0.00, 0.00, 0.05, 0.04, 0.01, 0.07, 0.07, 0.08,
    0.10, 0.21, 0.41, 0.55, 0.40, 0.30, 0.34, 0.32,
    0.27, 0.25, 0.27, 0.24, 0.24, 0.24, 0.28, 0.32,
    0.33, 0.36, 0.32, 0.35, 0.21, 0.23, 0.37, 0.44,
    0.43, 0.27, 0.39, 0.55, 0.30, 0.59, 0.51, 0.39,
    0.37, 0.55, 0.39, 0.59, 0.53, 0.50, 0.45, 0.53,
    0.37, 0.46, 0.55, 0.34, 0.36, 0.42, 0.84, 1.00,
    0.84, 0.61, 0.67, 0.87, 0.86, 0.55, 0.07, 0.00,
    0.00, 0.00,
  ],
};

class ClassicalAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bassShelfNode: BiquadFilterNode | null = null;
  private reverbSend: GainNode | null = null;
  private snareBuffer: AudioBuffer | null = null;
  private muted = false;
  private volumeLevel = 0.44;
  private bassBoostDb = 3.2;
  private activeScore: TrackScore | null = null;
  private isPlaying = false;
  private startCtxTime = 0;
  private startOffsetSec = 0;
  private nextEventIdx = 0;
  private timerId: number | null = null;
  private cueListeners = new Set<(cue: PianistCue) => void>();
  private activeKeys = new Map<number, number>();
  private activeVoices = 0;
  private readonly maxVoices = 30;
  private mediaEl: HTMLAudioElement | null = null;
  private mediaBeatTimer: number | null = null;
  private lastMediaBeat = -1;
  private fadeInSec = 1.4;
  private fadeOutSec = 2.8;
  private fadeGain = 1.0;
  private fadeRafId: number | null = null;
  private outroFading = false;
  private allowTrackLoop = true;
  private activeCustomUrl: string | null = null;
  private customAudioUrls = new Map<string, string>();

  public setFadeDurations(fadeInSec: number, fadeOutSec: number): void {
    this.fadeInSec = Math.max(0.1, Math.min(6.0, fadeInSec));
    this.fadeOutSec = Math.max(0.2, Math.min(8.0, fadeOutSec));
  }

  public setCustomAudioUrl(levelId: string, url: string | null): void {
    if (url) {
      this.customAudioUrls.set(levelId, url);
    } else {
      this.customAudioUrls.delete(levelId);
    }
  }

  public getCustomAudioUrl(levelId: string): string | null {
    return this.customAudioUrls.get(levelId) ?? null;
  }

  private cancelFadeRamp(): void {
    if (this.fadeRafId !== null) {
      cancelAnimationFrame(this.fadeRafId);
      this.fadeRafId = null;
    }
  }

  private applyEffectiveVolume(): void {
    const targetMedia = Math.min(1, Math.max(0, this.volumeLevel * 1.9 * this.fadeGain));
    if (this.mediaEl) {
      this.mediaEl.volume = this.muted ? 0 : targetMedia;
      this.mediaEl.muted = this.muted;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.volumeLevel * this.fadeGain,
        this.ctx.currentTime,
        0.025
      );
    }
  }

  private runFadeRamp(from: number, to: number, durationSec: number, onDone?: () => void): void {
    this.cancelFadeRamp();
    this.fadeGain = from;
    this.applyEffectiveVolume();
    if (durationSec <= 0.02) {
      this.fadeGain = to;
      this.applyEffectiveVolume();
      onDone?.();
      return;
    }
    const startMs = performance.now();
    const durMs = durationSec * 1000;
    const tick = (nowMs: number) => {
      const t = Math.min(1, Math.max(0, (nowMs - startMs) / durMs));
      // Smooth cosine S-curve for musical fade-in / fade-out
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * t);
      this.fadeGain = from + (to - from) * eased;
      this.applyEffectiveVolume();
      if (t < 1) {
        this.fadeRafId = requestAnimationFrame(tick);
      } else {
        this.fadeRafId = null;
        onDone?.();
      }
    };
    this.fadeRafId = requestAnimationFrame(tick);
  }

  public beginOutroFade(durationSec?: number): void {
    if (!this.isPlaying || this.outroFading) return;
    this.outroFading = true;
    this.allowTrackLoop = false;
    if (this.mediaEl) {
      this.mediaEl.loop = false;
    }
    const fadeSec = Math.max(0.4, durationSec ?? this.fadeOutSec);
    this.runFadeRamp(this.fadeGain, 0, fadeSec, () => {
      if (this.outroFading) {
        this.stop();
      }
    });
  }

  public fadeOutAndStop(durationSec = 0.35): void {
    if (!this.isPlaying) {
      this.stop();
      return;
    }
    this.allowTrackLoop = false;
    if (this.mediaEl) this.mediaEl.loop = false;
    const cur = this.fadeGain;
    this.runFadeRamp(cur, 0, Math.max(0.08, durationSec), () => {
      this.stop();
    });
  }

  public setAllowTrackLoop(allow: boolean): void {
    this.allowTrackLoop = allow;
    if (this.mediaEl) {
      this.mediaEl.loop = allow && !this.outroFading;
    }
  }

  public ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volumeLevel;

      const bassShelf = this.ctx.createBiquadFilter();
      bassShelf.type = 'lowshelf';
      bassShelf.frequency.value = 115;
      bassShelf.gain.value = this.bassBoostDb;
      this.bassShelfNode = bassShelf;

      const highSoft = this.ctx.createBiquadFilter();
      highSoft.type = 'lowpass';
      highSoft.frequency.value = 4800;

      const limiter = this.ctx.createDynamicsCompressor();
      limiter.threshold.value = -8;
      limiter.knee.value = 8;
      limiter.ratio.value = 14;
      limiter.attack.value = 0.002;
      limiter.release.value = 0.12;

      this.masterGain.connect(bassShelf);
      bassShelf.connect(highSoft);
      highSoft.connect(limiter);
      limiter.connect(this.ctx.destination);

      // Lightweight warm concert hall feedback delay (zero ConvolverNode crackling!)
      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.22;

      const delayA = this.ctx.createDelay(1.0);
      delayA.delayTime.value = 0.19;
      const delayB = this.ctx.createDelay(1.0);
      delayB.delayTime.value = 0.31;

      const dampA = this.ctx.createBiquadFilter();
      dampA.type = 'lowpass';
      dampA.frequency.value = 2150;
      const fbA = this.ctx.createGain();
      fbA.gain.value = 0.32;

      const fbB = this.ctx.createGain();
      fbB.gain.value = 0.26;

      this.reverbSend.connect(delayA);
      delayA.connect(dampA);
      dampA.connect(fbA);
      fbA.connect(delayB);
      delayB.connect(fbB);
      fbB.connect(delayA);

      dampA.connect(bassShelf);
      delayB.connect(bassShelf);

      const bufSize = Math.floor(this.ctx.sampleRate * 0.09);
      this.snareBuffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const sData = this.snareBuffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        sData[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyEffectiveVolume();
  }

  public setMasterVolume(vol: number): void {
    this.volumeLevel = Math.max(0.05, Math.min(0.65, vol));
    this.applyEffectiveVolume();
  }

  public setBassBoostDb(db: number): void {
    this.bassBoostDb = Math.max(0, Math.min(6, db));
    if (this.bassShelfNode && this.ctx) {
      this.bassShelfNode.gain.setTargetAtTime(this.bassBoostDb, this.ctx.currentTime, 0.04);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public onCue(listener: (cue: PianistCue) => void): () => void {
    this.cueListeners.add(listener);
    return () => this.cueListeners.delete(listener);
  }

  public getActiveKeys(): Map<number, number> {
    const now = performance.now();
    for (const [k, exp] of this.activeKeys.entries()) {
      if (exp < now) this.activeKeys.delete(k);
    }
    return this.activeKeys;
  }

  public isTrackPlaying(trackId: TrackId, customUrl?: string | null): boolean {
    if (!this.isPlaying || this.outroFading || !this.activeScore || this.activeScore.id !== trackId) return false;
    if ((customUrl ?? null) !== this.activeCustomUrl) return false;
    if (this.mediaEl) return !this.mediaEl.paused;
    return true;
  }

  public getTrackEnergyAt(trackId: TrackId, timeSec: number): number {
    const curve = EXTERNAL_TRACK_ENERGY[trackId];
    if (!curve || curve.length === 0) return 0.6;
    const dur = curve.length * 2;
    const wrapped = ((timeSec % dur) + dur) % dur;
    const idx = Math.min(curve.length - 1, Math.floor(wrapped / 2));
    return curve[idx] ?? 0.6;
  }

  public startTrack(
    trackId: TrackId,
    offsetSec = 0,
    opts?: { levelId?: string; fadeInSec?: number; allowLoop?: boolean }
  ): void {
    const ctx = this.ensureContext();
    this.stop();
    const score = TRACK_SCORES[trackId];
    this.activeScore = score;
    this.isPlaying = true;
    this.outroFading = false;
    this.allowTrackLoop = opts?.allowLoop ?? true;
    this.startOffsetSec = Math.max(0, offsetSec);
    this.startCtxTime = ctx ? ctx.currentTime : performance.now() / 1000;

    const fadeSec = opts?.fadeInSec ?? this.fadeInSec;
    const customUrl = opts?.levelId ? (this.customAudioUrls.get(opts.levelId) ?? null) : null;
    this.activeCustomUrl = customUrl;

    // Stream custom imported audio or built-in classical MP3 track
    const extUrl = customUrl || EXTERNAL_TRACK_URLS[trackId];
    if (extUrl && typeof window !== 'undefined') {
      if (!this.mediaEl || this.mediaEl.dataset.trackUrl !== extUrl) {
        if (this.mediaEl) {
          this.mediaEl.pause();
          this.mediaEl.onended = null;
        }
        this.mediaEl = new Audio(extUrl);
        this.mediaEl.dataset.trackUrl = extUrl;
        this.mediaEl.preload = 'auto';
        if (!extUrl.startsWith('blob:')) {
          this.mediaEl.crossOrigin = 'anonymous';
        }
      }
      this.mediaEl.muted = this.muted;
      this.fadeGain = 0;
      this.mediaEl.volume = 0;
      this.mediaEl.loop = this.allowTrackLoop;
      // Only wrap while actively playing BEFORE victory/outro — never restart after boss defeat!
      this.mediaEl.onended = () => {
        if (!this.isPlaying || !this.mediaEl || this.outroFading || !this.allowTrackLoop) {
          return;
        }
        try {
          this.mediaEl.currentTime = 0;
          this.fadeGain = 0;
          this.applyEffectiveVolume();
          void this.mediaEl.play().catch(() => {});
          this.runFadeRamp(0, 1, Math.min(1.0, this.fadeInSec));
        } catch {
          // ignore
        }
      };
      const maxKnownDur = Number.isFinite(this.mediaEl.duration) && this.mediaEl.duration > 1
        ? this.mediaEl.duration
        : 0;
      const seekTo = maxKnownDur > 1
        ? (this.allowTrackLoop ? ((offsetSec % maxKnownDur) + maxKnownDur) % maxKnownDur : Math.min(offsetSec, Math.max(0, maxKnownDur - 1)))
        : Math.max(0, offsetSec);
      try {
        this.mediaEl.currentTime = seekTo;
      } catch {
        const onReady = () => {
          if (this.mediaEl && this.isPlaying) {
            try {
              const dur = Number.isFinite(this.mediaEl.duration) && this.mediaEl.duration > 1
                ? this.mediaEl.duration
                : 0;
              this.mediaEl.currentTime = dur > 1 ? seekTo % dur : seekTo;
            } catch {
              // ignore
            }
          }
        };
        this.mediaEl.addEventListener('loadedmetadata', onReady, { once: true });
      }
      void this.mediaEl.play().catch(() => {});
      this.runFadeRamp(0, 1, fadeSec);

      const energyCurve = EXTERNAL_TRACK_ENERGY[trackId] ?? [0.55];
      this.lastMediaBeat = -1;
      const bSec = 60 / score.bpm;
      this.mediaBeatTimer = window.setInterval(() => {
        if (!this.isPlaying || !this.mediaEl) return;
        // Never force-restart during outro fade or after song naturally ended
        if (this.mediaEl.paused && !this.muted && !this.outroFading && this.allowTrackLoop && !this.mediaEl.ended) {
          void this.mediaEl.play().catch(() => {});
        }
        const t = this.mediaEl.currentTime;
        const idx = Math.min(energyCurve.length - 1, Math.floor(t / 2));
        const energy = energyCurve[idx] ?? 0.55;
        const beatNum = Math.floor(t / bSec);
        if (beatNum !== this.lastMediaBeat) {
          this.lastMediaBeat = beatNum;
          const isAccent = beatNum % 2 === 0 || energy > 0.85;
          const synthMidi = 40 + ((beatNum * 5) % 36);
          const cue: PianistCue = {
            time: t,
            midi: synthMidi,
            vel: Math.min(1, energy * (isAccent ? 1.0 : 0.72)),
            voice: beatNum % 2 === 0 ? 'lh' : 'rh',
            accent: isAccent,
            intensity: energy,
          };
          this.activeKeys.set(synthMidi, performance.now() + 260);
          for (const cb of this.cueListeners) cb(cue);
        }
      }, 40);
      return;
    }

    const beatSec = 60 / score.bpm;
    const startBeat = this.startOffsetSec / beatSec;
    this.runFadeRamp(0, 1, fadeSec);
    this.nextEventIdx = score.events.findIndex((ev) => ev.beat >= startBeat - 0.05);
    if (this.nextEventIdx === -1) this.nextEventIdx = score.events.length;

    const lookahead = 0.2;
    this.timerId = window.setInterval(() => {
      if (!this.isPlaying || !this.activeScore) return;
      const nowTime = this.getSongTimeSec();
      const s = this.activeScore;
      const bSec = 60 / s.bpm;

      let scheduledThisTick = 0;
      while (this.nextEventIdx < s.events.length) {
        const ev = s.events[this.nextEventIdx];
        const evSongSec = ev.beat * bSec;
        if (evSongSec < nowTime - 0.08) {
          this.nextEventIdx++;
          continue;
        }
        if (evSongSec <= nowTime + lookahead) {
          // Generous chord polyphony so dense chords, bass octaves & Liszt bell leaps never drop!
          if (scheduledThisTick < 14) {
            const delaySec = Math.max(0.005, evSongSec - nowTime);
            this.scheduleEvent(ev, delaySec, bSec);
            scheduledThisTick++;
          }
          const intensity = Math.min(1, Math.max(0.24, evSongSec / Math.max(1, s.totalBeats * bSec * 0.8)));
          const cue: PianistCue = {
            time: nowTime + Math.max(0, evSongSec - nowTime),
            midi: ev.midi,
            vel: ev.vel,
            voice: ev.voice,
            accent: Boolean(ev.accent),
            intensity,
          };
          this.activeKeys.set(ev.midi, performance.now() + Math.min(420, ev.dur * bSec * 1000));
          for (const cb of this.cueListeners) cb(cue);
          this.nextEventIdx++;
        } else {
          break;
        }
      }

      const trackDuration = s.totalBeats * bSec;
      if (nowTime > trackDuration + 1.0 && this.allowTrackLoop && !this.outroFading) {
        this.startTrack(s.id, 0, { allowLoop: true, fadeInSec: Math.min(1.0, this.fadeInSec) });
      }
    }, 40);
  }

  public stop(): void {
    this.cancelFadeRamp();
    this.isPlaying = false;
    this.outroFading = false;
    this.fadeGain = 1.0;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.mediaBeatTimer !== null) {
      window.clearInterval(this.mediaBeatTimer);
      this.mediaBeatTimer = null;
    }
    if (this.mediaEl) {
      this.mediaEl.pause();
      this.mediaEl.loop = false;
    }
    this.activeKeys.clear();
  }

  public getSongTimeSec(): number {
    if (!this.isPlaying) return this.startOffsetSec;
    if (this.mediaEl && !this.mediaEl.paused) {
      return this.mediaEl.currentTime;
    }
    if (this.ctx) {
      return this.startOffsetSec + Math.max(0, this.ctx.currentTime - this.startCtxTime);
    }
    return this.startOffsetSec + Math.max(0, performance.now() / 1000 - this.startCtxTime);
  }

  private scheduleEvent(ev: MusicEvent, delaySec: number, beatSec: number): void {
    if (!this.ctx || !this.masterGain || !this.reverbSend) return;
    const t = this.ctx.currentTime + delaySec;
    const dur = Math.max(0.12, Math.min(1.8, ev.dur * beatSec));
    const freq = midiToFreq(ev.midi);

    if (ev.voice === 'timpani') {
      this.playDeepBassDrum(t, freq, ev.vel);
      return;
    }
    if (ev.voice === 'snare') {
      this.playBrushSnare(t, ev.vel);
      return;
    }
    if (ev.voice === 'string') {
      this.playWarmStringPad(t, freq, dur, ev.vel);
      return;
    }
    const isBassKey = ev.voice === 'lh' || ev.midi < 52;
    this.playConcertGrandNote(t, freq, dur, ev.vel, ev.voice === 'bell', isBassKey);
  }

  /**
   * Expressive Concert Grand Piano voice:
   * - Warm wooden hammer attack + subtle stretched harmonic partial -> rich Steinway tone
   * - Smooth 10ms envelope attack + clean voice cap -> ZERO crackling on phones
   */
  private playConcertGrandNote(
    t: number,
    freq: number,
    dur: number,
    vel: number,
    bellLike: boolean,
    isBassKey: boolean
  ): void {
    if (this.activeVoices >= this.maxVoices) return;
    const ctx = this.ctx!;
    this.activeVoices++;

    const out = ctx.createGain();
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const g2 = ctx.createGain();

    // Gentle felt-hammer pitch settle for organic grand piano attack
    o1.type = 'sine';
    o1.frequency.setValueAtTime(freq * (isBassKey ? 1.006 : 1.003), t);
    o1.frequency.exponentialRampToValueAtTime(freq, t + 0.024);

    // Rich harmonic overtone (stretched octave/fifth warmth, zero harsh sawtooth)
    o2.type = isBassKey ? 'triangle' : 'sine';
    o2.frequency.setValueAtTime(freq * (bellLike ? 2.004 : isBassKey ? 0.5 : 2.002), t);
    const overtonePeak = bellLike ? 0.28 : isBassKey ? 0.36 : 0.21;
    g2.gain.setValueAtTime(overtonePeak, t);
    g2.gain.exponentialRampToValueAtTime(Math.max(0.02, overtonePeak * 0.28), t + Math.min(0.45, dur + 0.2));

    const sustain = Math.min(1.6, dur + (isBassKey ? 0.68 : 0.44));
    const peak = (bellLike ? 0.22 : isBassKey ? 0.34 : 0.26) * Math.min(1, vel);

    out.gain.setValueAtTime(0.0001, t);
    out.gain.linearRampToValueAtTime(peak, t + 0.01);
    out.gain.exponentialRampToValueAtTime(Math.max(0.001, peak * 0.46), t + Math.min(0.24, sustain * 0.42));
    out.gain.exponentialRampToValueAtTime(0.0001, t + sustain);

    o1.connect(out);
    o2.connect(g2);
    g2.connect(out);
    out.connect(this.masterGain!);
    if (!isBassKey) out.connect(this.reverbSend!);

    o1.start(t);
    o2.start(t);
    const stopAt = t + sustain + 0.04;
    o1.stop(stopAt);
    o2.stop(stopAt);
    o1.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
    };
  }

  private playWarmStringPad(t: number, freq: number, dur: number, vel: number): void {
    if (this.activeVoices >= this.maxVoices - 4) return;
    const ctx = this.ctx!;
    this.activeVoices++;
    const out = ctx.createGain();
    const o1 = ctx.createOscillator();
    o1.type = 'triangle';
    o1.frequency.setValueAtTime(freq, t);

    const safeDur = Math.min(3.0, Math.max(0.5, dur));
    const peak = 0.08 * Math.min(1, vel);
    out.gain.setValueAtTime(0.0001, t);
    out.gain.linearRampToValueAtTime(peak, t + Math.min(0.35, safeDur * 0.3));
    out.gain.exponentialRampToValueAtTime(0.0001, t + safeDur + 0.3);

    o1.connect(out);
    out.connect(this.masterGain!);
    o1.start(t);
    o1.stop(t + safeDur + 0.35);
    o1.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
    };
  }

  private playDeepBassDrum(t: number, freq: number, vel: number): void {
    if (this.activeVoices >= this.maxVoices) return;
    const ctx = this.ctx!;
    this.activeVoices++;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    const base = Math.max(48, Math.min(78, freq));
    osc.frequency.setValueAtTime(base * 2.0, t);
    osc.frequency.exponentialRampToValueAtTime(base, t + 0.08);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.4 * Math.min(1, vel), t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);

    osc.connect(g);
    g.connect(this.masterGain!);
    osc.start(t);
    osc.stop(t + 0.4);
    osc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
    };
  }

  private playBrushSnare(t: number, vel: number): void {
    if (!this.snareBuffer || this.activeVoices >= this.maxVoices) return;
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.snareBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.085 * Math.min(1, vel), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain!);
    src.start(t);
  }

  public playJumpSfx(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(165, t);
    o.frequency.exponentialRampToValueAtTime(92, t + 0.055);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.08, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);
    o.connect(g);
    g.connect(this.masterGain);
    o.start(t);
    o.stop(t + 0.075);
  }

  public playOrbSfx(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    this.playConcertGrandNote(ctx.currentTime, midiToFreq(n('E5')), 0.22, 0.35, true, false);
  }

  public playPianoNoteSfx(midi: number, vel = 0.42): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    this.playConcertGrandNote(ctx.currentTime, midiToFreq(midi), 0.34, vel, true, midi < 55);
  }

  public playPortalSfx(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const t = ctx.currentTime;
    this.playConcertGrandNote(t, midiToFreq(n('A3')), 0.35, 0.38, false, true);
    this.playConcertGrandNote(t + 0.04, midiToFreq(n('E4')), 0.35, 0.34, true, false);
  }

  public playDeathSfx(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const t = ctx.currentTime;
    this.playDeepBassDrum(t, 48, 0.78);
    this.playConcertGrandNote(t, midiToFreq(n('A1')), 0.5, 0.7, false, true);
  }

  public playVictorySfx(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const t = ctx.currentTime;
    ['A2', 'E3', 'A3', 'C#4', 'E4', 'A4'].forEach((nt, idx) => {
      this.playConcertGrandNote(t + idx * 0.085, midiToFreq(n(nt)), 1.4, 0.65, idx > 3, idx < 2);
    });
  }

  public playClickSfx(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(420, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.035, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);
    o.connect(g);
    g.connect(this.masterGain);
    o.start(t);
    o.stop(t + 0.045);
  }
}

export const audioEngine = new ClassicalAudioEngine();
