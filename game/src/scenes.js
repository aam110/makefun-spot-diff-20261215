"use strict";
/* Twin Postcards scenes: three procedural flat-vector postcards, each painted
   twice — variant 0 is the original, variant 1 carries the differences.
   Panel space is 560 x 480. Every difference is a static, clearly visible
   change: a colour swap, a missing or extra object, or a moved detail. */
window.TwinScenes = (() => {
  const W = 560, H = 480;

  /* ---- little shape helpers, one job each ---- */
  function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
  function circ(c, x, y, r, fill) {
    c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  }
  function tri(c, x1, y1, x2, y2, x3, y3, fill) {
    c.fillStyle = fill; c.beginPath();
    c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill();
  }
  function rrect(c, x, y, w, h, r, fill) {
    c.fillStyle = fill; c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r); c.closePath(); c.fill();
  }
  function line(c, x1, y1, x2, y2, stroke, width) {
    c.strokeStyle = stroke; c.lineWidth = width || 3; c.lineCap = "round";
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }
  function sky(c, top, bottom) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, top); g.addColorStop(1, bottom);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  function cloud(c, x, y, s) {
    c.fillStyle = "#ffffff";
    circ(c, x, y, 22 * s, "#ffffff"); circ(c, x + 26 * s, y + 4 * s, 17 * s, "#ffffff");
    circ(c, x - 27 * s, y + 5 * s, 16 * s, "#ffffff");
    rrect(c, x - 42 * s, y, 88 * s, 16 * s, 8 * s, "#ffffff");
  }
  function gull(c, x, y, s) {
    c.strokeStyle = "#2b5d66"; c.lineWidth = 3.4 * s; c.lineCap = "round";
    c.beginPath(); c.arc(x - 11 * s, y, 11 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
    c.beginPath(); c.arc(x + 11 * s, y, 11 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
  }
  function pine(c, x, y, s, dark) {
    rect(c, x - 4 * s, y - 16 * s, 8 * s, 18 * s, "#7a4a26");
    tri(c, x - 26 * s, y - 12 * s, x + 26 * s, y - 12 * s, x, y - 58 * s, dark || "#1e7a5a");
    tri(c, x - 20 * s, y - 38 * s, x + 20 * s, y - 38 * s, x, y - 82 * s, dark || "#23916b");
    tri(c, x - 13 * s, y - 62 * s, x + 13 * s, y - 62 * s, x, y - 100 * s, dark || "#2aa87c");
  }
  function windowPane(c, x, y, lit) {
    rect(c, x - 9, y - 11, 18, 22, lit ? "#ffd166" : "#33565e");
    c.strokeStyle = "#fff7e3"; c.lineWidth = 2.4; c.strokeRect(x - 9, y - 11, 18, 22);
    line(c, x, y - 11, x, y + 11, "#fff7e3", 2);
  }
  function waves(c, y, color, seed) {
    c.strokeStyle = color; c.lineWidth = 3; c.lineCap = "round";
    for (let x = 14 + seed; x < W - 20; x += 52) {
      c.beginPath(); c.arc(x, y, 13, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    }
  }

  /* ================= Level 1 · Harbour Morning (7) ================= */
  function paintHarbour(c, alt) {
    sky(c, "#8fd8ef", "#e8f9ff");
    // sun — difference: golden vs coral
    circ(c, 472, 68, 34, alt("sun") ? "#ff6b4a" : "#ffb703");
    circ(c, 472, 68, 25, alt("sun") ? "#ff8a66" : "#ffc93c");
    cloud(c, 120, 58, 0.9);
    if (!alt("cloud")) cloud(c, 262, 72, 1.05);        // difference: cloud gone
    cloud(c, 392, 44, 0.7);
    gull(c, 180, 118, 1); gull(c, 330, 96, 0.8);
    if (alt("gull")) gull(c, 402, 132, 1.05);           // difference: extra gull
    // far hill + harbour houses
    c.fillStyle = "#7fc8a9"; c.beginPath();
    c.moveTo(0, 300); c.quadraticCurveTo(180, 205, 360, 272);
    c.quadraticCurveTo(470, 308, 560, 282); c.lineTo(560, 340); c.lineTo(0, 340);
    c.closePath(); c.fill();
    const houses = [
      { x: 128, wall: "#fff3d6", roof: "#12907f" },
      { x: 196, wall: "#ffe3d3", roof: alt("roof") ? "#7b5ea7" : "#ff6b4a" }, // diff: roof
      { x: 264, wall: "#e3f2ff", roof: "#e9a13b" },
      { x: 332, wall: "#ffeef2", roof: "#12907f" },
      { x: 400, wall: "#fff3d6", roof: "#c24b2e" },
    ];
    for (const hse of houses) {
      rect(c, hse.x, 252, 56, 66, hse.wall);
      tri(c, hse.x - 6, 254, hse.x + 62, 254, hse.x + 28, 218, hse.roof);
      rect(c, hse.x + 21, 284, 15, 34, "#7a4a26");
      windowPane(c, hse.x + 13, 272, true); windowPane(c, hse.x + 44, 272, false);
    }
    // lighthouse on rocks — difference: stripe colour
    const stripe = alt("lighthouse") ? "#12907f" : "#ff6b4a";
    tri(c, 8, 348, 140, 348, 96, 292, "#8d99a6");
    tri(c, 30, 348, 150, 348, 118, 306, "#74828f");
    for (let i = 0; i < 4; i++) {
      const y = 318 - i * 34, wdt = 44 - i * 4;
      c.fillStyle = i % 2 ? "#ffffff" : stripe;
      c.beginPath();
      c.moveTo(74 - wdt / 2, y); c.lineTo(74 + wdt / 2, y);
      c.lineTo(74 + (wdt - 4) / 2, y - 34); c.lineTo(74 - (wdt - 4) / 2, y - 34);
      c.closePath(); c.fill();
    }
    rect(c, 58, 158, 32, 26, "#33565e"); circ(c, 74, 171, 9, "#ffd166");
    tri(c, 52, 160, 96, 160, 74, 134, "#c24b2e");
    rect(c, 66, 292, 16, 26, "#33565e");
    // sea
    rect(c, 0, 340, W, 140, "#1b9aaa");
    rect(c, 0, 340, W, 12, "#35c4b5");
    waves(c, 392, "rgba(255,255,255,.55)", 0);
    waves(c, 438, "rgba(255,255,255,.4)", 26);
    // big sailboat — difference: sail colour
    const sail = alt("sail") ? "#12907f" : "#ffffff";
    line(c, 300, 292, 300, 392, "#7a4a26", 5);
    tri(c, 306, 300, 306, 384, 362, 384, sail);
    tri(c, 294, 312, 294, 384, 252, 384, alt("sail") ? "#ffb703" : "#ffd9c9");
    if (!alt("sail")) tri(c, 306, 300, 306, 330, 332, 330, "#ff6b4a");
    tri(c, 300, 292, 300, 306, 322, 299, "#ff6b4a");
    c.fillStyle = "#c24b2e"; c.beginPath();
    c.moveTo(238, 392); c.lineTo(368, 392); c.lineTo(344, 420); c.lineTo(260, 420);
    c.closePath(); c.fill();
    rect(c, 238, 386, 130, 8, "#8a3a20");
    // little boat
    line(c, 140, 372, 140, 420, "#7a4a26", 4);
    tri(c, 145, 378, 145, 416, 176, 416, "#ffd166");
    c.fillStyle = "#12907f"; c.beginPath();
    c.moveTo(112, 422); c.lineTo(182, 422); c.lineTo(168, 440); c.lineTo(126, 440);
    c.closePath(); c.fill();
    // buoy — difference: present vs missing
    if (!alt("buoy")) {
      circ(c, 462, 418, 17, "#ff6b4a");
      rect(c, 445, 412, 34, 9, "#ffffff");
      circ(c, 462, 396, 6, "#ffd166");
      line(c, 462, 402, 462, 410, "#33565e", 3);
    }
    // dock foreground
    rect(c, 0, 452, W, 28, "#a9743f");
    for (let x = 8; x < W; x += 46) rect(c, x, 452, 4, 28, "#8a5a2e");
    rect(c, 492, 420, 34, 32, "#c98d4e"); rect(c, 492, 420, 34, 7, "#a9743f");
    rect(c, 500, 394, 26, 26, "#e0aa63"); rect(c, 500, 394, 26, 6, "#c98d4e");
    line(c, 36, 452, 36, 402, "#33565e", 5); circ(c, 36, 396, 9, "#ffd166");
  }

  /* ================= Level 2 · Garden Market (8) ================= */
  function stall(c, x, w, top, awningA, awningB, counter) {
    rect(c, x, top + 44, w, 360 - top - 44, "#fff3d6");
    rect(c, x, 316, w, 44, counter);
    const seg = (w + 16) / 6;
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? awningB : awningA;
      c.beginPath();
      c.moveTo(x - 8 + i * seg, top + 46); c.lineTo(x - 8 + (i + 1) * seg, top + 46);
      c.lineTo(x + (i + 1) * seg - 12, top); c.lineTo(x + i * seg - 4, top);
      c.closePath(); c.fill();
      circ(c, x - 8 + (i + 0.5) * seg, top + 48, seg / 2, i % 2 ? awningB : awningA);
    }
    line(c, x + 8, top + 48, x + 8, 360, "#7a4a26", 6);
    line(c, x + w - 8, top + 48, x + w - 8, 360, "#7a4a26", 6);
  }
  function crate(c, x, y, fruit) {
    rect(c, x, y, 62, 34, "#c98d4e"); rect(c, x, y, 62, 8, "#a9743f");
    for (let i = 0; i < 4; i++) {
      circ(c, x + 11 + i * 14, y - 3, 8, fruit);
      circ(c, x + 18 + i * 14, y - 13, 8, fruit);
    }
  }
  function paintMarket(c, alt) {
    sky(c, "#a5e3f5", "#fff6da");
    circ(c, 64, 62, 30, "#ffb703"); circ(c, 64, 62, 22, "#ffc93c");
    cloud(c, 210, 52, 0.8); cloud(c, 452, 66, 0.65);
    // bunting — difference: one flag changes colour
    c.strokeStyle = "#7a4a26"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 26); c.quadraticCurveTo(280, 96, 560, 22); c.stroke();
    const flagCols = ["#ff6b4a", "#ffb703", "#12907f", "#ff8fab", "#4dabf7"];
    for (let i = 0; i < 11; i++) {
      const t = i / 10, x = 18 + t * 524;
      const y = 26 + (96 - 26) * 2 * t * (1 - t) + (22 - 26) * t * t + 4;
      let col = flagCols[i % flagCols.length];
      if (i === 7 && alt("bunting")) col = "#ffb703";  // was teal
      if (i === 7 && !alt("bunting")) col = "#12907f";
      tri(c, x - 13, y, x + 13, y, x, y + 30, col);
    }
    // orange tree — difference: fruit vs bare
    rect(c, 58, 268, 14, 92, "#7a4a26");
    circ(c, 65, 216, 56, "#2aa87c"); circ(c, 30, 248, 36, "#23916b");
    circ(c, 102, 248, 36, "#23916b"); circ(c, 65, 176, 38, "#35bd8a");
    if (!alt("oranges")) {
      for (const [ox, oy] of [[40, 200], [88, 190], [65, 232], [34, 252], [98, 252], [70, 160]]) {
        circ(c, ox, oy, 9, "#ff922b");
      }
    }
    pine(c, 528, 366, 0.9);
    // ground
    rect(c, 0, 360, W, 120, "#8fd07a"); rect(c, 0, 360, W, 14, "#a5dd8f");
    for (let x = 20; x < W; x += 64) { circ(c, x, 452, 4, "#ffffff"); circ(c, x + 30, 466, 4, "#ffd166"); }
    // stalls — difference: middle awning colour
    stall(c, 116, 118, 178, "#4dabf7", "#ffffff", "#7a4a26");
    stall(c, 216, 128, 158, alt("awning") ? "#12907f" : "#ff6b4a", "#ffffff", "#8a5a2e");
    stall(c, 356, 124, 178, "#ffb703", "#ffffff", "#7a4a26");
    // goods on counters
    crate(c, 128, 300, "#e64980"); crate(c, 364, 300, "#fab005");
    for (let i = 0; i < 3; i++) { // bread loaves, right stall
      rrect(c, 428 + i * 4, 292 - i * 13, 44, 15, 7, "#e0aa63");
    }
    // sign — difference: the word on the board
    rrect(c, 228, 248, 104, 40, 8, "#0e5a63");
    c.fillStyle = "#fff7e3"; c.font = "bold 26px Georgia, serif";
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(alt("sign") ? "BREAD" : "FRUIT", 280, 269);
    crate(c, 216, 308, "#ff6b4a"); crate(c, 282, 308, "#ffd43b");
    // balloons — difference: one balloon missing
    const balloons = [[478, 108, "#4dabf7"], [516, 88, "#ffb703"]];
    if (!alt("balloon")) balloons.push([496, 138, "#ff6b4a"]);
    for (const [bx, by, col] of balloons) {
      c.strokeStyle = "#7a6a45"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(bx, by + 26);
      c.quadraticCurveTo(bx - 8, by + 70, 492, 300); c.stroke();
      c.fillStyle = col; c.beginPath();
      c.ellipse(bx, by, 21, 27, 0, 0, Math.PI * 2); c.fill();
      circ(c, bx - 7, by - 9, 6, "rgba(255,255,255,.55)");
    }
    rect(c, 478, 300, 30, 34, "#c98d4e");
    // apple crate — difference: red vs green apples
    crate(c, 384, 416, alt("apples") ? "#69db7c" : "#fa5252");
    crate(c, 300, 424, "#ff922b");
    // flower pots — difference: one pot missing
    function pot(x, bloom) {
      tri(c, x - 15, 424, x + 15, 424, x + 10, 452, "#c24b2e");
      tri(c, x - 15, 424, x - 10, 452, x + 10, 452, "#c24b2e");
      rect(c, x - 16, 416, 32, 9, "#a83e22");
      circ(c, x, 402, 13, "#2aa87c");
      circ(c, x - 9, 396, 7, bloom); circ(c, x + 9, 394, 7, bloom); circ(c, x, 388, 7, bloom);
    }
    pot(150, "#ff8fab");
    if (!alt("pot")) pot(212, "#ffd43b");
    pot(520, "#b197fc");
    // cat — difference: orange vs grey
    const fur = alt("cat") ? "#868e96" : "#ff922b";
    c.fillStyle = fur; c.beginPath();
    c.ellipse(96, 428, 30, 17, 0, 0, Math.PI * 2); c.fill();
    circ(c, 124, 414, 15, fur);
    tri(c, 114, 404, 118, 388, 126, 402, fur);
    tri(c, 128, 402, 136, 388, 138, 404, fur);
    c.strokeStyle = fur; c.lineWidth = 7; c.lineCap = "round";
    c.beginPath(); c.moveTo(68, 424); c.quadraticCurveTo(46, 410, 52, 388); c.stroke();
    circ(c, 120, 412, 2.6, "#173f45"); circ(c, 130, 412, 2.6, "#173f45");
    line(c, 122, 420, 128, 420, "#173f45", 2);
  }

  /* ================= Level 3 · Mountain Station (9) ================= */
  function paintStation(c, alt) {
    sky(c, "#9fdcf2", "#fdf3d8");
    circ(c, 508, 56, 27, "#ffb703"); circ(c, 508, 56, 20, "#ffc93c");
    cloud(c, 120, 48, 0.75); cloud(c, 330, 40, 0.6);
    gull(c, 240, 84, 0.85);
    if (alt("bird")) gull(c, 452, 96, 1);               // difference: extra bird
    // mountains — difference: big snow cap shrinks away
    tri(c, -30, 320, 190, 320, 80, 120, "#7fb3c8");
    tri(c, 44, 188, 116, 188, 80, 120, "#ffffff");
    tri(c, 150, 330, 470, 330, 310, 60, "#5e97b5");
    if (!alt("snow")) {
      tri(c, 252, 158, 368, 158, 310, 60, "#ffffff");
      tri(c, 282, 122, 310, 158, 338, 122, "#e8f6ff");
    } else {
      tri(c, 288, 96, 332, 96, 310, 60, "#ffffff");
    }
    tri(c, 400, 330, 590, 330, 495, 150, "#7fb3c8");
    tri(c, 464, 206, 526, 206, 495, 150, "#ffffff");
    rect(c, 0, 318, W, 162, "#79c48d");
    // station building — differences: roof colour, one dark window
    rect(c, 62, 252, 176, 118, "#fff3d6");
    tri(c, 48, 256, 252, 256, 150, 196, alt("station-roof") ? "#12907f" : "#ff6b4a");
    rect(c, 196, 206, 22, 34, "#b08968");
    // clock tower — difference: the time
    rect(c, 126, 118, 48, 92, "#ffe3d3");
    tri(c, 118, 122, 182, 122, 150, 84, "#0e5a63");
    circ(c, 150, 150, 27, "#ffffff");
    c.strokeStyle = "#0e5a63"; c.lineWidth = 4;
    c.beginPath(); c.arc(150, 150, 27, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      circ(c, 150 + Math.sin(a) * 21, 150 - Math.cos(a) * 21, 2.2, "#0e5a63");
    }
    const hands = alt("clock") ? [4.66, 8] : [10.17, 2]; // 4:40 vs 10:10
    for (const [h, len] of [[hands[0], 14], [hands[1], 20]]) {
      const a = (h % 12) * Math.PI / 6;
      line(c, 150, 150, 150 + Math.sin(a) * len, 150 - Math.cos(a) * len, "#173f45", 4);
    }
    circ(c, 150, 150, 3.4, "#ff6b4a");
    windowPane(c, 92, 302, true);
    windowPane(c, 150, 302, !alt("window"));            // difference: light out
    windowPane(c, 208, 302, true);
    rect(c, 134, 326, 32, 44, "#7a4a26"); circ(c, 158, 350, 3.4, "#ffd166");
    rrect(c, 86, 258, 128, 24, 6, "#0e5a63");
    c.fillStyle = "#fff7e3"; c.font = "bold 17px Georgia, serif";
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("STATION", 150, 271);
    // pines — difference: one pine missing
    pine(c, 36, 392, 1.05); pine(c, 272, 380, 0.8); pine(c, 300, 396, 0.62);
    if (!alt("pine")) pine(c, 522, 372, 1.0);
    // platform + track
    rect(c, 0, 396, W, 34, "#d9c48c"); rect(c, 0, 396, W, 7, "#c9ae6d");
    rect(c, 0, 444, W, 36, "#8d99a6");
    for (let x = 6; x < W; x += 34) rect(c, x, 450, 20, 24, "#7a4a26");
    rect(c, 0, 446, W, 6, "#5c6a75"); rect(c, 0, 468, W, 6, "#5c6a75");
    // signal — difference: green vs red light
    line(c, 332, 396, 332, 286, "#33565e", 6);
    rrect(c, 318, 238, 28, 56, 8, "#22333a");
    circ(c, 332, 254, 9, alt("signal") ? "#ff5252" : "#5c2e2e");
    circ(c, 332, 278, 9, alt("signal") ? "#2e4a3a" : "#51cf66");
    // train — difference: engine colour
    const engine = alt("train") ? "#ff6b4a" : "#12907f";
    rect(c, 356, 330, 128, 62, engine);
    rect(c, 440, 296, 58, 96, engine);
    rect(c, 450, 308, 38, 32, "#cfeeff");
    rect(c, 366, 304, 20, 30, "#33565e");               // chimney
    circ(c, 376, 292, 11, "rgba(255,255,255,.9)");
    circ(c, 392, 276, 14, "rgba(255,255,255,.8)");
    circ(c, 412, 258, 17, "rgba(255,255,255,.65)");
    rect(c, 356, 366, 142, 10, "#ffd166");
    windowPane(c, 402, 348, true); windowPane(c, 434, 348, true);
    circ(c, 498, 360, 10, "#ffd166");
    for (const wx of [382, 430, 472]) {
      circ(c, wx, 404, 17, "#22333a"); circ(c, wx, 404, 7, "#8d99a6");
    }
    // carriage peeking left of engine
    rect(c, 252, 332, 96, 60, "#4dabf7");
    rect(c, 252, 332, 96, 12, "#2f7fc4");
    windowPane(c, 276, 362, true); windowPane(c, 308, 362, true);
    circ(c, 276, 404, 15, "#22333a"); circ(c, 322, 404, 15, "#22333a");
    // suitcases — difference: yellow vs purple
    rrect(c, 196, 404, 46, 32, 6, alt("suitcase") ? "#9775fa" : "#ffd43b");
    line(c, 208, 404, 208, 436, "#7a4a26", 4); line(c, 230, 404, 230, 436, "#7a4a26", 4);
    rrect(c, 248, 412, 36, 24, 5, "#ff8fab");
    // bench + lamp
    rect(c, 66, 404, 74, 9, "#a9743f"); rect(c, 66, 388, 74, 8, "#c98d4e");
    rect(c, 72, 413, 8, 18, "#7a4a26"); rect(c, 126, 413, 8, 18, "#7a4a26");
    line(c, 24, 430, 24, 356, "#33565e", 5); circ(c, 24, 348, 10, "#ffd166");
  }

  const LEVELS = [
    {
      name: "Harbour Morning", time: 180, paint: paintHarbour,
      diffs: [
        { id: "sun", label: "sun changed colour", x: 472, y: 68, r: 44 },
        { id: "cloud", label: "a cloud vanished", x: 262, y: 72, r: 48 },
        { id: "gull", label: "an extra seagull", x: 402, y: 132, r: 38 },
        { id: "lighthouse", label: "lighthouse stripes", x: 74, y: 240, r: 52 },
        { id: "roof", label: "the middle roof", x: 224, y: 238, r: 46 },
        { id: "sail", label: "the big sail", x: 322, y: 344, r: 56 },
        { id: "buoy", label: "the buoy is gone", x: 462, y: 410, r: 40 },
      ],
    },
    {
      name: "Garden Market", time: 210, paint: paintMarket,
      diffs: [
        { id: "bunting", label: "a bunting flag", x: 386, y: 66, r: 38 },
        { id: "oranges", label: "oranges on the tree", x: 65, y: 216, r: 58 },
        { id: "balloon", label: "a missing balloon", x: 496, y: 122, r: 48 },
        { id: "awning", label: "the middle awning", x: 280, y: 192, r: 56 },
        { id: "sign", label: "the stall sign", x: 280, y: 268, r: 50 },
        { id: "cat", label: "the cat changed colour", x: 100, y: 418, r: 42 },
        { id: "pot", label: "a flower pot vanished", x: 212, y: 418, r: 40 },
        { id: "apples", label: "red apples turned green", x: 415, y: 412, r: 44 },
      ],
    },
    {
      name: "Mountain Station", time: 240, paint: paintStation,
      diffs: [
        { id: "snow", label: "the snow cap shrank", x: 310, y: 112, r: 56 },
        { id: "bird", label: "an extra bird", x: 452, y: 96, r: 38 },
        { id: "clock", label: "the station clock", x: 150, y: 150, r: 42 },
        { id: "station-roof", label: "the station roof", x: 150, y: 228, r: 52 },
        { id: "signal", label: "the signal light", x: 332, y: 266, r: 40 },
        { id: "window", label: "a window went dark", x: 150, y: 302, r: 38 },
        { id: "pine", label: "a pine tree is gone", x: 522, y: 330, r: 50 },
        { id: "train", label: "the engine colour", x: 428, y: 348, r: 62 },
        { id: "suitcase", label: "the yellow suitcase", x: 219, y: 420, r: 42 },
      ],
    },
  ];

  return { LEVELS, PANEL_W: W, PANEL_H: H };
})();
