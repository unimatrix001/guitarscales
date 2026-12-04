/* Fretboard renderer. Depends on Theory. Creates global svgEl + renderFretboard. */
function svgEl(name, attrs) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", name);
  if (attrs) { for (const k in attrs) el.setAttribute(k, attrs[k]); }
  return el;
}

function renderFretboard(container, opts) {
  const o = Object.assign({
    rootPC: 0, intervals: [], chordTones: [], displayMode: "interval",
    preferFlats: false, fretCount: 15, showGhost: false, flip: false
  }, opts || {});

  container.innerHTML = "";
  const pc = Theory.pc;

  const baseStrings = [
    { pc: 4, gauge: 3.4 }, { pc: 9, gauge: 2.9 }, { pc: 2, gauge: 2.4 },
    { pc: 7, gauge: 1.9 }, { pc: 11, gauge: 1.4 }, { pc: 4, gauge: 1.0 }
  ];
  const strings = o.flip ? baseStrings.slice().reverse() : baseStrings;

  const leftPad = 52, fretW = 56, topPad = 54, stringGap = 34, bottomPad = 34;
  const boardL = leftPad, boardR = leftPad + o.fretCount * fretW;
  const W = boardR + 30, H = topPad + 5 * stringGap + bottomPad;

  const svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, class: "fretboard-svg", xmlns: "http://www.w3.org/2000/svg" });
  svg.style.width = "100%";
  svg.style.minWidth = Math.max(720, o.fretCount * 48) + "px";

  const defs = svgEl("defs");
  const grad = svgEl("linearGradient", { id: "boardGrad", x1: "0", y1: "0", x2: "0", y2: "1" });
  grad.appendChild(svgEl("stop", { offset: "0", "stop-color": "#1b2438" }));
  grad.appendChild(svgEl("stop", { offset: "1", "stop-color": "#141b2b" }));
  defs.appendChild(grad);
  svg.appendChild(defs);

  svg.appendChild(svgEl("rect", { x: boardL, y: topPad, width: boardR - boardL, height: 5 * stringGap, rx: 6, fill: "url(#boardGrad)" }));

  for (let f = 0; f <= o.fretCount; f++) {
    const x = boardL + f * fretW;
    svg.appendChild(svgEl("line", { x1: x, y1: topPad, x2: x, y2: topPad + 5 * stringGap, class: f === 0 ? "nut" : "fret-line" }));
  }

  for (let f = 1; f <= o.fretCount; f++) {
    const t = svgEl("text", { x: boardL + (f - 0.5) * fretW, y: 22, class: "fret-num", "text-anchor": "middle" });
    t.textContent = f;
    svg.appendChild(t);
  }
  const openNum = svgEl("text", { x: boardL - 28, y: 22, class: "fret-num", "text-anchor": "middle" });
  openNum.textContent = "0";
  svg.appendChild(openNum);

  const single = [3, 5, 7, 9, 15, 17, 19, 21], double = [12, 24];
  single.forEach(function (f) {
    if (f <= o.fretCount) svg.appendChild(svgEl("circle", { cx: boardL + (f - 0.5) * fretW, cy: topPad + 2.5 * stringGap, r: 4, class: "marker" }));
  });
  double.forEach(function (f) {
    if (f <= o.fretCount) {
      const x = boardL + (f - 0.5) * fretW;
      svg.appendChild(svgEl("circle", { cx: x, cy: topPad + 1.6 * stringGap, r: 4, class: "marker" }));
      svg.appendChild(svgEl("circle", { cx: x, cy: topPad + 3.4 * stringGap, r: 4, class: "marker" }));
    }
  });

  strings.forEach(function (s, i) {
    const y = topPad + i * stringGap;
    svg.appendChild(svgEl("line", { x1: boardL, y1: y, x2: boardR, y2: y, class: "string-line", "stroke-width": s.gauge }));
  });

  const scaleSet = new Set(o.intervals.map(pc));
  const chordSet = new Set(o.chordTones.map(pc));

  strings.forEach(function (s, i) {
    const y = topPad + i * stringGap;
    for (let f = 0; f <= o.fretCount; f++) {
      const notePC = pc(s.pc + f);
      const off = pc(notePC - o.rootPC);
      const inScale = scaleSet.has(off);
      const isChord = inScale && chordSet.has(off);
      if (!inScale && !o.showGhost) continue;

      const x = f === 0 ? boardL - 28 : boardL + (f - 0.5) * fretW;
      let cls = "note", label = "", sub = "", r = 15;

      if (!inScale) {
        cls += " ghost"; r = 8;
      } else {
        if (off === 0) cls += " root";
        else if (isChord) cls += " chord";
        else cls += " scale";
        const iv = Theory.intervalLabel(off);
        const nn = Theory.noteName(notePC, o.preferFlats);
        if (o.displayMode === "note") label = nn;
        else if (o.displayMode === "both") { label = nn; sub = iv; r = 18; }
        else label = iv;
      }

      const g = svgEl("g", { class: cls });
      g.appendChild(svgEl("circle", { cx: x, cy: y, r: r, class: "note-circle" }));

      if (inScale) {
        if (o.displayMode === "both") {
          const t1 = svgEl("text", { x: x, y: y - 2, class: "note-text main", "text-anchor": "middle", "dominant-baseline": "middle" });
          t1.textContent = label;
          const t2 = svgEl("text", { x: x, y: y + 9, class: "note-text sub", "text-anchor": "middle", "dominant-baseline": "middle" });
          t2.textContent = sub;
          g.appendChild(t1); g.appendChild(t2);
        } else {
          const t = svgEl("text", { x: x, y: y, class: "note-text", "text-anchor": "middle", "dominant-baseline": "middle" });
          t.textContent = label;
          g.appendChild(t);
        }
        const title = svgEl("title");
        title.textContent = Theory.noteName(notePC, o.preferFlats) + " — " + Theory.intervalLabel(off) + (isChord ? " (chord tone)" : "");
        g.appendChild(title);
      }
      svg.appendChild(g);
    }
  });

  container.appendChild(svg);
}
