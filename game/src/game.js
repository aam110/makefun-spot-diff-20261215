"use strict";
/* Twin Postcards game loop: state, input, HUD, overlays and shot staging.
   Scenes live in scenes.js, bleeps in audio.js; this file runs the hunt. */
(() => {
  const { LEVELS, PANEL_W, PANEL_H } = window.TwinScenes;
  const audio = window.TwinAudio;
  const canvas = document.getElementById("board");
  const ctx = canvas.getContext("2d");
  const PANEL_X = [8, 612], PANEL_Y = 10;
  const HINT_COOLDOWN_MS = 5000, HINT_SHOW_MS = 2200;

  const el = {};
  for (const id of ["level-name", "counter", "found-count", "score", "mistakes",
    "hints", "clock", "timer-bar", "found-list", "overlay", "overlay-title",
    "overlay-text", "overlay-main", "btn-hint", "btn-pause", "btn-mute",
    "btn-restart"]) el[id] = document.getElementById(id);

  const shot = new URLSearchParams(location.search).get("shot");
  const state = {
    screen: "title", level: 0, found: new Set(), score: 0, totalScore: 0,
    mistakes: 0, hintsLeft: 3, timeLeft: LEVELS[0].time, hintReadyAt: 0,
    hintMark: null, wrongMarks: [], shakeUntil: 0, lastTickSecond: -1,
    frozen: Boolean(shot),
  };

  /* ---------- level flow ---------- */
  function startLevel(index, keepScore) {
    state.level = index;
    state.found = new Set();
    state.mistakes = 0;
    state.hintsLeft = 3;
    state.timeLeft = LEVELS[index].time;
    state.hintMark = null;
    state.wrongMarks = [];
    state.hintReadyAt = 0;
    state.lastTickSecond = -1;
    if (!keepScore) { state.score = 0; state.totalScore = 0; }
    state.screen = "playing";
    el.overlay.hidden = true;
    syncHud();
  }

  function showOverlay(title, text, mainLabel, onMain) {
    el["overlay-title"].textContent = title;
    el["overlay-text"].textContent = text;
    el["overlay-main"].textContent = mainLabel;
    el["overlay-main"].onclick = () => { audio.unlock(); onMain(); };
    el.overlay.hidden = false;
  }

  function showTitle() {
    state.screen = "title";
    showOverlay("Twin Postcards",
      "Two postcards, almost identical. Spot every difference — click it on " +
      "either card — before the timer runs out. Wrong clicks cost 25 points.",
      "Start · Harbour Morning", () => startLevel(0, false));
  }

  function winLevel() {
    const bonus = Math.ceil(state.timeLeft) * 2;
    state.score += bonus;
    state.totalScore = state.score;
    audio.win();
    const last = state.level === LEVELS.length - 1;
    state.screen = last ? "victory" : "win";
    if (last) {
      showOverlay("All postcards solved!",
        `Mountain Station cleared with ${fmtTime(state.timeLeft)} to spare ` +
        `(+${bonus} time bonus). Final score ${state.score} — every twin ` +
        "postcard matched. Play again from the harbour?",
        "Play again (N)", () => startLevel(0, false));
    } else {
      showOverlay(`${LEVELS[state.level].name} solved!`,
        `All ${LEVELS[state.level].diffs.length} differences found with ` +
        `${fmtTime(state.timeLeft)} left (+${bonus} time bonus). ` +
        `Score ${state.score}. Next postcard: ${LEVELS[state.level + 1].name}.`,
        "Next postcard (N)", () => startLevel(state.level + 1, true));
    }
    syncHud();
  }

  function failLevel() {
    state.screen = "fail";
    audio.lose();
    const left = LEVELS[state.level].diffs.length - state.found.size;
    showOverlay("Time's up!",
      `${left} difference${left === 1 ? "" : "s"} still hiding on ` +
      `${LEVELS[state.level].name}. The postcards keep their secrets… this time.`,
      "Try again (R)", () => startLevel(state.level, true));
    syncHud();
  }

  function togglePause() {
    if (state.screen === "playing") {
      state.screen = "paused";
      showOverlay("Paused", "The postcards wait. Take a breath, then keep hunting.",
        "Resume (Esc)", togglePause);
    } else if (state.screen === "paused") {
      state.screen = "playing";
      el.overlay.hidden = true;
    }
    syncHud();
  }

  /* ---------- hunting ---------- */
  function remaining() { return LEVELS[state.level].diffs.length - state.found.size; }

  function panelClick(px, py) {
    if (state.screen !== "playing") return;
    audio.unlock();
    let best = null, bestDist = Infinity;
    for (const d of LEVELS[state.level].diffs) {
      const dist = Math.hypot(px - d.x, py - d.y);
      if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
    }
    if (best && !state.found.has(best.id)) {
      state.found.add(best.id);
      state.score += 100;
      if (state.hintMark && state.hintMark.id === best.id) state.hintMark = null;
      audio.find();
      syncHud();
      if (remaining() === 0) winLevel();
    } else if (!best) {
      state.mistakes += 1;
      state.score = Math.max(0, state.score - 25);
      state.wrongMarks.push({ x: px, y: py, until: performance.now() + 700 });
      state.shakeUntil = performance.now() + 260;
      audio.wrong();
      syncHud();
    }
  }

  function useHint() {
    const now = performance.now();
    if (state.screen !== "playing" || state.hintsLeft <= 0 || now < state.hintReadyAt) return;
    const open = LEVELS[state.level].diffs.filter((d) => !state.found.has(d.id));
    if (!open.length) return;
    const pick = open[Math.floor(Math.random() * open.length)];
    state.hintsLeft -= 1;
    state.hintReadyAt = now + HINT_COOLDOWN_MS;
    state.hintMark = { id: pick.id, x: pick.x, y: pick.y, r: pick.r, until: now + HINT_SHOW_MS };
    audio.hint();
    syncHud();
  }

  /* ---------- HUD ---------- */
  function fmtTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  function syncHud() {
    const lvl = LEVELS[state.level];
    el["level-name"].textContent = `Postcard ${state.level + 1} · ${lvl.name}`;
    el.counter.textContent = remaining() === 0 ? "All found!" : `${remaining()} to find`;
    el["found-count"].textContent = `found ${state.found.size} / ${lvl.diffs.length}`;
    el.score.textContent = state.score;
    el.mistakes.textContent = state.mistakes;
    el.hints.textContent = state.hintsLeft;
    el.clock.textContent = fmtTime(state.timeLeft);
    el.clock.className = state.timeLeft <= 30 && state.screen === "playing" ? "low" : "";
    const frac = Math.max(0, Math.min(1, state.timeLeft / lvl.time));
    el["timer-bar"].style.width = `${frac * 100}%`;
    el["timer-bar"].className = state.timeLeft <= 30 ? "low" : "";
    // only touch the found-list DOM when the set of finds actually changes
    const chips = lvl.diffs.filter((d) => state.found.has(d.id))
      .map((d) => `<span class="chip">✓ ${d.label}</span>`).join("");
    const listHtml = chips ||
      "<em>nothing yet — the two postcards look identical… almost</em>";
    if (el["found-list"].innerHTML !== listHtml) el["found-list"].innerHTML = listHtml;
    const cooling = performance.now() < state.hintReadyAt;
    el["btn-hint"].disabled = state.screen !== "playing" || state.hintsLeft <= 0 || cooling;
    el["btn-hint"].textContent = cooling ? "Hint…" : "Hint (H)";
    el["btn-pause"].textContent = state.screen === "paused" ? "Resume" : "Pause";
  }

  /* ---------- painting ---------- */
  function paintPanel(variant, ox, now) {
    const lvl = LEVELS[state.level];
    ctx.save();
    ctx.translate(ox, PANEL_Y);
    ctx.beginPath(); ctx.rect(0, 0, PANEL_W, PANEL_H); ctx.clip();
    lvl.paint(ctx, (id) => variant === 1 &&
      lvl.diffs.some((d) => d.id === id));
    // hint ring on both panels
    if (state.hintMark && now < state.hintMark.until) {
      const m = state.hintMark, pulse = 1 + Math.sin(now / 130) * 0.12;
      ctx.strokeStyle = "#7b2ff7"; ctx.lineWidth = 5;
      ctx.setLineDash([12, 9]); ctx.lineDashOffset = -now / 40;
      ctx.beginPath(); ctx.arc(m.x, m.y, (m.r + 8) * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    // found rings + checks on both panels
    for (const d of lvl.diffs) {
      if (!state.found.has(d.id)) continue;
      const pulse = 1 + Math.sin(now / 300 + d.x) * 0.05;
      ctx.strokeStyle = "#0a7d4f"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82 * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82 * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#0a7d4f"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82 * pulse, 0, Math.PI * 2); ctx.stroke();
      const bx = d.x + d.r * 0.62, by = d.y - d.r * 0.62;
      ctx.fillStyle = "#0a7d4f"; ctx.beginPath(); ctx.arc(bx, by, 15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(bx - 7, by); ctx.lineTo(bx - 2, by + 6); ctx.lineTo(bx + 8, by - 6);
      ctx.stroke();
    }
    // wrong-click X marks
    for (const m of state.wrongMarks) {
      if (now > m.until) continue;
      ctx.strokeStyle = "#d93a22"; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(m.x - 13, m.y - 13); ctx.lineTo(m.x + 13, m.y + 13);
      ctx.moveTo(m.x + 13, m.y - 13); ctx.lineTo(m.x - 13, m.y + 13);
      ctx.stroke();
    }
    ctx.restore();
    // postcard frame
    ctx.strokeStyle = "#0e5a63"; ctx.lineWidth = 5;
    ctx.strokeRect(ox + 2, PANEL_Y + 2, PANEL_W - 4, PANEL_H - 4);
    ctx.strokeStyle = "rgba(255,107,74,.75)"; ctx.lineWidth = 2;
    ctx.strokeRect(ox + 9, PANEL_Y + 9, PANEL_W - 18, PANEL_H - 18);
  }

  function paint(now) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const shake = now < state.shakeUntil ? Math.sin(now / 18) * 4 : 0;
    ctx.save(); ctx.translate(shake, 0);
    paintPanel(0, PANEL_X[0], now);
    paintPanel(1, PANEL_X[1], now);
    ctx.restore();
    // centre divider badge
    ctx.fillStyle = "#ff6b4a";
    ctx.beginPath(); ctx.arc(590, 250, 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fff7e3"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(590, 250, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#fff7e3"; ctx.font = "bold 24px Georgia, serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("≠", 590, 251);
  }

  /* ---------- main loop ---------- */
  let lastFrame = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - lastFrame) / 1000);
    lastFrame = now;
    if (state.screen === "playing" && !state.frozen) {
      state.timeLeft -= dt;
      const sec = Math.ceil(state.timeLeft);
      if (sec <= 10 && sec > 0 && sec !== state.lastTickSecond) {
        state.lastTickSecond = sec; audio.tick();
      }
      if (state.timeLeft <= 0) { state.timeLeft = 0; failLevel(); }
      syncHud();
    }
    state.wrongMarks = state.wrongMarks.filter((m) => now < m.until);
    paint(now);
    requestAnimationFrame(frame);
  }

  /* ---------- input ---------- */
  canvas.addEventListener("click", (ev) => {
    const r = canvas.getBoundingClientRect();
    const x = (ev.clientX - r.left) * (canvas.width / r.width);
    const y = (ev.clientY - r.top) * (canvas.height / r.height);
    for (const ox of PANEL_X) {
      if (x >= ox && x <= ox + PANEL_W && y >= PANEL_Y && y <= PANEL_Y + PANEL_H) {
        panelClick(x - ox, y - PANEL_Y);
        return;
      }
    }
  });
  el["btn-hint"].addEventListener("click", useHint);
  el["btn-pause"].addEventListener("click", togglePause);
  el["btn-restart"].addEventListener("click", () => startLevel(state.level, true));
  el["btn-mute"].addEventListener("click", () => {
    el["btn-mute"].textContent = audio.toggleMute() ? "Sound: off" : "Sound: on";
  });
  document.querySelectorAll("#level-pick button").forEach((b) => {
    b.addEventListener("click", () => { audio.unlock(); startLevel(Number(b.dataset.level), false); });
  });
  window.addEventListener("keydown", (ev) => {
    const k = ev.key.toLowerCase();
    if (k === "h") useHint();
    else if (k === "r" && state.screen !== "title") startLevel(state.level, true);
    else if (k === "n" && (state.screen === "win" || state.screen === "victory")) {
      startLevel(state.screen === "victory" ? 0 : state.level + 1, state.screen !== "victory");
    } else if (k === "escape") togglePause();
    else if (k === "m") el["btn-mute"].click();
    else if (["1", "2", "3"].includes(k)) startLevel(Number(k) - 1, false);
  });

  /* ---------- screenshot staging (?shot=cover|start|level2|win) ---------- */
  function stageShot() {
    if (shot === "cover") {
      startLevel(0, false);
      for (const id of ["lighthouse", "sail", "roof"]) state.found.add(id);
      state.score = 300; state.timeLeft = 132; state.hintsLeft = 2;
    } else if (shot === "start") {
      startLevel(0, false);
      showTitle();
    } else if (shot === "level2") {
      startLevel(1, false);
      for (const id of ["awning", "sign", "cat", "balloon"]) state.found.add(id);
      state.score = 675; state.timeLeft = 148; state.mistakes = 1;
      state.hintMark = { id: "oranges", x: 65, y: 216, r: 58, until: Infinity };
    } else if (shot === "win") {
      startLevel(2, false);
      for (const d of LEVELS[2].diffs) state.found.add(d.id);
      state.score = 1450; state.timeLeft = 96;
      winLevel();
    }
    syncHud();
  }

  if (shot) stageShot(); else { startLevel(0, false); showTitle(); }
  syncHud();
  requestAnimationFrame(frame);

  // exposed for automated play-testing
  window.__twinPostcards = { state, startLevel, panelClick, useHint, LEVELS, PANEL_X, PANEL_Y };
})();
