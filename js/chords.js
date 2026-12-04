/* Chord library + chord-diagram renderer. Depends on Theory + svgEl. */
const CHORDS = [
  ["C", "C", "maj", [-1, 3, 2, 0, 1, 0]],
  ["Cmaj7", "C", "maj7", [-1, 3, 2, 0, 0, 0]],
  ["C7", "C", "7", [-1, 3, 2, 3, 1, 0]],
  ["D", "D", "maj", [-1, -1, 0, 2, 3, 2]],
  ["Dm", "D", "m", [-1, -1, 0, 2, 3, 1]],
  ["D7", "D", "7", [-1, -1, 0, 2, 1, 2]],
  ["Dmaj7", "D", "maj7", [-1, -1, 0, 2, 2, 2]],
  ["E", "E", "maj", [0, 2, 2, 1, 0, 0]],
  ["Em", "E", "m", [0, 2, 2, 0, 0, 0]],
  ["E7", "E", "7", [0, 2, 0, 1, 0, 0]],
  ["Em7", "E", "m7", [0, 2, 0, 0, 0, 0]],
  ["F", "F", "maj", [1, 3, 3, 2, 1, 1], [1, 0, 5]],
  ["Fm", "F", "m", [1, 3, 3, 1, 1, 1], [1, 0, 5]],
  ["Fmaj7", "F", "maj7", [-1, -1, 3, 2, 1, 0]],
  ["G", "G", "maj", [3, 2, 0, 0, 0, 3]],
  ["Gm", "G", "m", [3, 5, 5, 3, 3, 3], [3, 0, 5]],
  ["G7", "G", "7", [3, 2, 0, 0, 0, 1]],
  ["Gmaj7", "G", "maj7", [3, 2, 0, 0, 0, 2]],
  ["A", "A", "maj", [-1, 0, 2, 2, 2, 0]],
  ["Am", "A", "m", [-1, 0, 2, 2, 1, 0]],
  ["A7", "A", "7", [-1, 0, 2, 0, 2, 0]],
  ["Am7", "A", "m7", [-1, 0, 2, 0, 1, 0]],
  ["Amaj7", "A", "maj7", [-1, 0, 2, 1, 2, 0]],
  ["B7", "B", "7", [-1, 2, 1, 2, 0, 2]],
  ["Bm", "B", "m", [-1, 2, 4, 4, 3, 2], [2, 1, 5]],
  ["B", "B", "maj", [-1, 2, 4, 4, 4, 2], [2, 1, 5]],
  ["B♭", "A♯", "maj", [-1, 1, 3, 3, 3, 1], [1, 1, 5]],
  ["Cm", "C", "m", [-1, 3, 5, 5, 4, 3], [3, 1, 5]]
].map(function (row) {
  return {
    name: row[0],
    root: row[1],
    quality: row[2],
    frets: row[3],
    barre: row[4] ? { fret: row[4][0], from: row[4][1], to: row[4][2] } : null
  };
});

function renderChordDiagram(container, chord, opts) {
  const big = !!(opts && opts.big);
  container.innerHTML = "";

  const gap = big ? 26 : 20, fretH = big ? 30 : 22;
  const leftPad = big ? 34 : 26, topPad = big ? 44 : 34, botPad = big ? 26 : 18;
  const W = leftPad + 5 * gap + (big ? 30 : 22);
  const H = topPad + 5 * fretH + botPad;
  const base = chord.baseFret || 1;
  const dotR = big ? 9 : 7;

  const svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, class: "chord-svg", xmlns: "http://www.w3.org/2000/svg" });
  svg.setAttribute("width", W);
  svg.setAttribute("height", H);

  const X = function (i) { return leftPad + i * gap; };
  const yLine = function (k) { return topPad + k * fretH; };
  const yNote = function (f) { return topPad + (f - base + 0.5) * fretH; };

  for (let i = 0; i < 6; i++) {
    svg.appendChild(svgEl("line", { x1: X(i), y1: topPad - 6, x2: X(i), y2: topPad + 5 * fretH, class: "cd-string" }));
  }
  for (let k = 0; k <= 5; k++) {
    svg.appendChild(svgEl("line", {
      x1: X(0), y1: yLine(k), x2: X(5), y2: yLine(k),
      class: k === 0 && base === 1 ? "cd-nut" : "cd-fret"
    }));
  }
  if (base > 1) {
    const lbl = svgEl("text", { x: 6, y: topPad + fretH, class: "cd-fretnum" });
    lbl.textContent = base + "fr";
    svg.appendChild(lbl);
  }

  if (chord.barre) {
    const bx1 = X(chord.barre.from), bx2 = X(chord.barre.to);
    const by = yNote(chord.barre.fret);
    svg.appendChild(svgEl("rect", {
      x: bx1 - dotR, y: by - dotR * 0.82,
      width: (bx2 - bx1) + dotR * 2, height: dotR * 1.64,
      rx: dotR, class: "cd-barre"
    }));
  }

  chord.frets.forEach(function (f, i) {
    if (f === 0) {
      svg.appendChild(svgEl("circle", { cx: X(i), cy: topPad - 14, r: big ? 4.5 : 3.6, class: "cd-open" }));
    } else if (f === -1) {
      const t = svgEl("text", { x: X(i), y: topPad - 9, class: "cd-mute", "text-anchor": "middle" });
      t.textContent = "×";
      svg.appendChild(t);
    } else {
      svg.appendChild(svgEl("circle", { cx: X(i), cy: yNote(f), r: dotR, class: "cd-dot" }));
    }
  });

  container.appendChild(svg);
}

