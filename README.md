# Guitar Chord-Scale Studio

A local, offline webapp for exploring guitar scales, chord shapes and chord-scale
relationships on a 6-string neck in standard tuning (E A D G B E).

## Run it

Double-click `index.html` (or right-click → Open with → your browser).
No install, no server, no internet needed.

## Tabs

**Scales**
- Pick a root and one of 21 scales (major modes, minor/exotic, pentatonic/blues, symmetric).
- Labels: intervals (R, 2, ♭3…), note names, or both.
- Toggle "Other notes" to show the remaining chromatic notes faintly.
- Toggle ♯/♭ for enharmonic spelling.
- Flip view reverses the string order (high E on top).
- Choose 12, 15, 17 or 20 frets.
- The info panel shows the scale's notes, degrees and a short description.

**Chords**
- 28 common open and barre chord shapes, filterable by root.
- Click a card for a large diagram, chord tones, and compatible scales.
- "Explore in Chord-Scale" jumps to that chord's scale options.

**Chord-Scale**
- Pick a root + chord type (major, minor, 7, maj7, m7, 6, 9, sus, dim, m7♭5, altered, …).
- See recommended scales for the chord and tap one to map it on the neck.
- Root notes are amber, chord tones pink, other scale tones blue.

## Files

```
index.html          page layout
css/styles.css      styling
js/theory.js        notes, scales, chord qualities, interval labels
js/fretboard.js     fretboard SVG renderer
js/chords.js        chord library + chord-diagram renderer
js/app.js           UI wiring and tab logic
```

## Customising

- Add a scale: append an object to `SCALES` in `js/theory.js`
  (`id`, `name`, `cat`, `intervals`, `desc`).
- Add a chord shape: append a row to `CHORDS` in `js/chords.js`
  (`name`, root, quality, frets low-E→high-E, optional `[fret, from, to]` barre).
- Change the default fret count / scale: edit `state` at the top of `js/app.js`.

## Notes

- Diagrams use standard tuning. `-1` = muted, `0` = open string.
- Fret numbers run 0 (open) through the selected fret count.
- Everything runs client-side; nothing is uploaded or stored.
