/* UI wiring */
(function () {
  "use strict";

  const $ = function (s, r) { return (r || document).querySelector(s); };
  const $$ = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };

  const state = {
    scale: { root: 0, scaleId: "ionian", displayMode: "interval", flats: false, fretCount: 15, ghost: false, flip: false },
    chordFilter: "all",
    selectedChord: 0,
    cs: { root: 0, quality: "7", scaleId: "mixolydian" }
  };

  function fillSelect(sel, items) {
    sel.innerHTML = items.map(function (it) {
      return '<option value="' + it.value + '">' + it.label + '</option>';
    }).join("");
  }

  function fillRoots(sel, selected) {
    fillSelect(sel, Theory.NOTES_SHARP.map(function (n, i) { return { value: i, label: n }; }));
    sel.value = String(selected);
  }

  function fillScales(sel, selected) {
    sel.innerHTML = Theory.SCALE_CATEGORIES.map(function (cat) {
      const opts = Theory.SCALES.filter(function (s) { return s.cat === cat; })
        .map(function (s) { return '<option value="' + s.id + '">' + s.name + '</option>'; }).join("");
      return '<optgroup label="' + cat + '">' + opts + '</optgroup>';
    }).join("");
    sel.value = selected;
  }

  function fillQualities(sel, selected) {
    fillSelect(sel, Theory.QUALITY_ORDER.map(function (k) {
      return { value: k, label: Theory.CHORD_QUALITIES[k].label };
    }));
    sel.value = selected;
  }

  function pills(names, firstAccent) {
    return '<span class="pills">' + names.map(function (n, i) {
      return '<span class="pill' + (firstAccent && i === 0 ? ' deg' : '') + '">' + n + '</span>';
    }).join("") + '</span>';
  }

  function renderScale() {
    const s = state.scale;
    const scale = Theory.getScale(s.scaleId);

    renderFretboard($("#scale-fretboard"), {
      rootPC: s.root,
      intervals: scale.intervals,
      chordTones: [],
      displayMode: s.displayMode,
      preferFlats: s.flats,
      fretCount: s.fretCount,
      showGhost: s.ghost,
      flip: s.flip
    });

    const rootName = Theory.noteName(s.root, s.flats);
    const notes = Theory.noteNames(s.root, scale.intervals, s.flats);

    $("#scale-info").innerHTML =
      '<div class="info-head">' + rootName + " " + scale.name + '</div>' +
      '<div class="info-row"><span class="info-label">Notes</span>' + pills(notes) + '</div>' +
      '<div class="info-row"><span class="info-label">Degrees</span>' +
        '<span class="pills">' + scale.intervals.map(function (iv) {
          return '<span class="pill deg">' + Theory.intervalLabel(iv) + '</span>';
        }).join("") + '</span></div>' +
      '<p class="desc">' + scale.desc + '</p>';

    $$("#scale-display button").forEach(function (b) {
      b.classList.toggle("active", b.dataset.mode === s.displayMode);
    });
    $("#scale-ghost").setAttribute("aria-pressed", String(s.ghost));
    $("#scale-flip").setAttribute("aria-pressed", String(s.flip));
    $("#scale-accidental").setAttribute("aria-pressed", String(s.flats));
  }

  function renderChords() {
    const grid = $("#chord-grid");
    let list = CHORDS.map(function (c, i) { return { c: c, i: i }; });
    if (state.chordFilter !== "all") {
      list = list.filter(function (o) { return o.c.root === state.chordFilter || o.c.name === state.chordFilter; });
    }
    if (list.length && !list.some(function (o) { return o.i === state.selectedChord; })) {
      state.selectedChord = list[0].i;
    }

    grid.innerHTML = list.map(function (o) {
      const rootPC = Theory.NOTES_SHARP.indexOf(o.c.root);
      const q = Theory.getQuality(o.c.quality);
      const tones = q.intervals.map(function (iv) { return Theory.chordToneName(rootPC, iv); }).join(" ");
      return '<button class="chord-card' + (o.i === state.selectedChord ? " active" : "") + '" data-index="' + o.i + '">' +
        '<span class="chord-name">' + o.c.name + '</span>' +
        '<span class="chord-slot" data-slot="' + o.i + '"></span>' +
        '<span class="chord-tones">' + tones + '</span>' +
      '</button>';
    }).join("");

    list.forEach(function (o) {
      const slot = grid.querySelector('[data-slot="' + o.i + '"]');
      if (slot) renderChordDiagram(slot, o.c, { big: false });
    });

    $$(".chord-card", grid).forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.selectedChord = parseInt(btn.dataset.index, 10);
        renderChords();
      });
    });

    renderChordDetail();
  }

  function renderChordDetail() {
    const detail = $("#chord-detail");
    const c = CHORDS[state.selectedChord];
    if (!c) { detail.innerHTML = '<p class="desc">No chord selected.</p>'; return; }

    const rootPC = Theory.NOTES_SHARP.indexOf(c.root);
    const q = Theory.getQuality(c.quality);
    const tones = q.intervals.map(function (iv) { return Theory.chordToneName(rootPC, iv); });
    const scales = Theory.recommendedScales(c.quality);

    detail.innerHTML =
      '<div class="detail-head"><h3>' + c.name + '</h3><span class="badge">' + q.label + '</span></div>' +
      '<div class="detail-diagram" id="detail-diagram"></div>' +
      '<div class="info-row"><span class="info-label">Notes</span>' + pills(tones, true) + '</div>' +
      '<div class="detail-block"><span class="info-label">Compatible scales</span>' +
        '<div class="chips">' + scales.map(function (sc) {
          return '<button class="chip" data-scale="' + sc.id + '">' + sc.name + '</button>';
        }).join("") + '</div></div>' +
      '<button class="btn primary" id="open-cs">Explore in Chord-Scale →</button>';

    renderChordDiagram($("#detail-diagram"), c, { big: true });

    $$(".chip", detail).forEach(function (chip) {
      chip.addEventListener("click", function () {
        state.cs = { root: rootPC, quality: c.quality, scaleId: chip.dataset.scale };
        syncCSControls();
        switchTab("chordscale");
      });
    });
    $("#open-cs").addEventListener("click", function () {
      state.cs = { root: rootPC, quality: c.quality, scaleId: scales[0] ? scales[0].id : "ionian" };
      syncCSControls();
      switchTab("chordscale");
    });
  }

  function renderChordScale() {
    const cs = state.cs;
    const q = Theory.getQuality(cs.quality);
    const scales = Theory.recommendedScales(cs.quality);
    if (!scales.some(function (s) { return s.id === cs.scaleId; })) {
      cs.scaleId = scales[0] ? scales[0].id : "ionian";
    }
    const scale = Theory.getScale(cs.scaleId);
    const rootPC = cs.root;
    const chordName = Theory.chordName(rootPC, cs.quality);
    const tones = q.intervals.map(function (iv) { return Theory.chordToneName(rootPC, iv); });

    $("#cs-chord-notes").innerHTML =
      '<div class="detail-head"><h3>' + chordName + '</h3><span class="badge">' + q.label + '</span></div>' +
      '<div class="info-row"><span class="info-label">Chord tones</span>' + pills(tones, true) + '</div>';

    $("#cs-scale-list").innerHTML =
      '<span class="info-label">Scales to play over it</span>' +
      '<div class="chips vertical">' + scales.map(function (sc) {
        return '<button class="chip' + (sc.id === cs.scaleId ? " active" : "") + '" data-scale="' + sc.id + '">' +
          '<span class="chip-name">' + sc.name + '</span>' +
          '<span class="chip-deg">' + sc.intervals.map(function (iv) { return Theory.intervalLabel(iv); }).join(" ") + '</span>' +
        '</button>';
      }).join("") + '</div>';

    $$(".chip", $("#cs-scale-list")).forEach(function (chip) {
      chip.addEventListener("click", function () {
        state.cs.scaleId = chip.dataset.scale;
        renderChordScale();
      });
    });

    renderFretboard($("#cs-fretboard"), {
      rootPC: rootPC,
      intervals: scale.intervals,
      chordTones: q.intervals,
      displayMode: "interval",
      preferFlats: false,
      fretCount: 15,
      showGhost: false,
      flip: false
    });

    $("#cs-info").innerHTML =
      '<div class="info-head">' + Theory.noteName(rootPC, false) + " " + scale.name + '</div>' +
      '<p class="desc">' + scale.desc + '</p>' +
      '<div class="legend">' +
        '<span class="legend-item"><span class="swatch root"></span>Root</span>' +
        '<span class="legend-item"><span class="swatch chord"></span>Chord tone</span>' +
        '<span class="legend-item"><span class="swatch scale"></span>Scale tone</span>' +
      '</div>';
  }

  function syncCSControls() {
    $("#cs-root").value = String(state.cs.root);
    $("#cs-quality").value = state.cs.quality;
  }

  function switchTab(name) {
    $$(".tab").forEach(function (t) { t.classList.toggle("active", t.dataset.tab === name); });
    $$(".tab-panel").forEach(function (p) { p.classList.toggle("active", p.id === "tab-" + name); });
    if (name === "scales") renderScale();
    else if (name === "chords") renderChords();
    else renderChordScale();
  }

  function init() {
    fillRoots($("#scale-root"), state.scale.root);
    fillScales($("#scale-select"), state.scale.scaleId);
    fillRoots($("#cs-root"), state.cs.root);
    fillQualities($("#cs-quality"), state.cs.quality);
    fillSelect($("#chord-root-filter"),
      [{ value: "all", label: "All roots" }].concat(
        Theory.NOTES_SHARP.map(function (n) { return { value: n, label: n }; })
      )
    );

    $("#scale-root").addEventListener("change", function (e) {
      state.scale.root = parseInt(e.target.value, 10); renderScale();
    });
    $("#scale-select").addEventListener("change", function (e) {
      state.scale.scaleId = e.target.value; renderScale();
    });
    $("#scale-frets").addEventListener("change", function (e) {
      state.scale.fretCount = parseInt(e.target.value, 10); renderScale();
    });
    $$("#scale-display button").forEach(function (b) {
      b.addEventListener("click", function () { state.scale.displayMode = b.dataset.mode; renderScale(); });
    });
    $("#scale-ghost").addEventListener("click", function () { state.scale.ghost = !state.scale.ghost; renderScale(); });
    $("#scale-flip").addEventListener("click", function () { state.scale.flip = !state.scale.flip; renderScale(); });
    $("#scale-accidental").addEventListener("click", function () { state.scale.flats = !state.scale.flats; renderScale(); });

    $("#chord-root-filter").addEventListener("change", function (e) {
      state.chordFilter = e.target.value; renderChords();
    });
    $("#cs-root").addEventListener("change", function (e) {
      state.cs.root = parseInt(e.target.value, 10); renderChordScale();
    });
    $("#cs-quality").addEventListener("change", function (e) {
      state.cs.quality = e.target.value;
      const rec = Theory.recommendedScales(state.cs.quality);
      state.cs.scaleId = rec[0] ? rec[0].id : "ionian";
      renderChordScale();
    });

    $$(".tab").forEach(function (t) {
      t.addEventListener("click", function () { switchTab(t.dataset.tab); });
    });

    renderScale();
    renderChords();
    renderChordScale();
  }

  init();

})();

