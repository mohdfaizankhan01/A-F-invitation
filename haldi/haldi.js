/* ==========================================================================
   Haldi of Aawaiz · "Noor and Haldi"
   Vanilla JS, no dependencies. All geometry (khatam jaali, arches, jharokha,
   skyline) is generated here as SVG.
   ========================================================================== */
(function () {
  "use strict";

  var C = window.HALDI_CONFIG || {};
  var doc = document;
  var root = doc.documentElement;
  var $ = function (s, el) { return (el || doc).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(s)); };
  var mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var REDUCED = mqReduce.matches;
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var SVGNS = "http://www.w3.org/2000/svg";
  var uid = 0;

  function get(path) {
    return path.split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, C);
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function svgURL(svg) {
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
  }
  function f(n) { return Math.round(n * 100) / 100; }

  /* ------------------------------------------------------------------------
     1. Bind config text
     ------------------------------------------------------------------------ */
  $$("[data-bind]").forEach(function (el) {
    var v = get(el.getAttribute("data-bind"));
    if (typeof v === "string" && v) el.textContent = v;
  });
  $$("[data-sheen]").forEach(function (el) { el.setAttribute("data-text", el.textContent); });

  /* ------------------------------------------------------------------------
     2. Geometry: khatam (8-point star) and arches
     ------------------------------------------------------------------------ */
  // Khatam: two overlapping squares. 16 vertices, 90° tips. r = R·cos45°/cos22.5°
  function starPath(cx, cy, R) {
    var r = R * 0.76537, d = "";
    for (var i = 0; i < 16; i++) {
      var a = (Math.PI / 8) * i - Math.PI / 2;
      var rad = i % 2 ? r : R;
      d += (i ? "L" : "M") + f(cx + rad * Math.cos(a)) + " " + f(cy + rad * Math.sin(a));
    }
    return d + "Z";
  }
  // star outlines at every node of a square grid of pitch p, covering [x0,x1]×[y0,y1]
  function latticePath(p, x0, y0, x1, y1) {
    var d = "";
    for (var y = Math.floor(y0 / p) * p; y <= y1 + p; y += p)
      for (var x = Math.floor(x0 / p) * p; x <= x1 + p; x += p) d += starPath(x, y, p / 2);
    return d;
  }

  // Light tile: soft light passing through the jaali (bars are the shadows).
  function lightTileSVG(p, color, alpha, bar, blur) {
    var id = "l" + (++uid);
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + p + '" height="' + p + '" viewBox="0 0 ' + p + " " + p + '">' +
      "<defs><filter id=\"b" + id + '" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="' + blur + '"/></filter>' +
      '<mask id="m' + id + '" maskUnits="userSpaceOnUse" x="' + -p + '" y="' + -p + '" width="' + 3 * p + '" height="' + 3 * p + '">' +
      '<rect x="' + -p + '" y="' + -p + '" width="' + 3 * p + '" height="' + 3 * p + '" fill="#fff"/>' +
      '<path d="' + latticePath(p, -p, -p, 2 * p, 2 * p) + '" fill="none" stroke="#000" stroke-width="' + bar + '"/></mask></defs>' +
      '<g filter="url(#b' + id + ')"><rect x="' + -p + '" y="' + -p + '" width="' + 3 * p + '" height="' + 3 * p + '" fill="' + color + '" fill-opacity="' + alpha + '" mask="url(#m' + id + ')"/></g></svg>';
  }

  // Dappled light: only the star openings glow (crisper, used on ivory surfaces).
  function starLightTileSVG(p, color, alpha, blur) {
    var d = "";
    for (var y = -p; y <= 2 * p; y += p) for (var x = -p; x <= 2 * p; x += p) d += starPath(x, y, p * 0.4);
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + p + '" height="' + p + '" viewBox="0 0 ' + p + " " + p + '">' +
      '<filter id="sb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="' + blur + '"/></filter>' +
      '<path d="' + d + '" fill="' + color + '" fill-opacity="' + alpha + '" filter="url(#sb)"/></svg>';
  }

  function cubicAt(p0, p1, p2, p3, t) {
    var u = 1 - t;
    return [
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ];
  }

  /**
   * Arch outline. type: pointed | ogee | cusped | multifoil
   * Box: left x, apex y, width w, total height h, arch rise ah.
   * closed=true closes along the bottom (for fills / masks).
   */
  function archPath(type, x, y, w, h, ah, closed) {
    var L = x, R = x + w, cx = x + w / 2, T = y, S = y + ah, B = y + h;
    var d = "M" + f(L) + " " + f(B) + "L" + f(L) + " " + f(S);
    function mirror(pt) { return [2 * cx - pt[0], pt[1]]; }
    var lp0 = [L, S], lp1 = [L, S - ah * 0.56], lp2 = [cx - w * 0.17, T + ah * 0.14], lp3 = [cx, T];

    if (type === "ogee") {
      var m = [cx - w * 0.15, T + ah * 0.36];
      var a1 = [L, S - ah * 0.64], a2 = [cx - w * 0.34, T + ah * 0.47];
      var b1 = [cx - w * 0.06, T + ah * 0.29], b2 = [cx - w * 0.005, T + ah * 0.15];
      d += "C" + [a1, a2, m].map(pt).join(" ") + "C" + [b1, b2, [cx, T]].map(pt).join(" ");
      d += "C" + [mirror(b2), mirror(b1), mirror(m)].map(pt).join(" ") + "C" + [mirror(a2), mirror(a1), [R, S]].map(pt).join(" ");
    } else if (type === "cusped" || type === "multifoil") {
      var n = type === "cusped" ? 4 : 6;
      var bulge = type === "cusped" ? 0.36 : 0.3;
      var pts = [];
      for (var i = 0; i <= n; i++) pts.push(cubicAt(lp0, lp1, lp2, lp3, i / n));
      var right = pts.slice(0, -1).map(mirror).reverse();
      var all = pts.concat(right);
      for (var j = 1; j < all.length; j++) {
        var a = all[j - 1], b = all[j];
        var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
        var nx = dy / len, ny = -dx / len, k = len * bulge * 1.33;
        var c1 = [a[0] + dx * 0.2 + nx * k, a[1] + dy * 0.2 + ny * k];
        var c2 = [a[0] + dx * 0.8 + nx * k, a[1] + dy * 0.8 + ny * k];
        d += "C" + [c1, c2, b].map(pt).join(" ");
      }
    } else {
      d += "C" + [lp1, lp2, lp3].map(pt).join(" ");
      d += "C" + [mirror(lp2), mirror(lp1), [R, S]].map(pt).join(" ");
    }
    d += "L" + f(R) + " " + f(B);
    if (closed) d += "Z";
    return d;
    function pt(q) { return f(q[0]) + " " + f(q[1]); }
  }

  function el(tag, attrs, parent) {
    var n = doc.createElementNS(SVGNS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  /* ------------------------------------------------------------------------
     3. Shared CSS images (generated)
     ------------------------------------------------------------------------ */
  (function paintTextures() {
    var s = root.style;
    // pointed arch as a mask, for reveals and silk chips
    s.setProperty("--arch-mask", svgURL(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 160" preserveAspectRatio="none"><path d="' +
      archPath("pointed", 0, 0, 100, 160, 62, true) + '"/></svg>'));
    // light through jaali, used on the page, the gate floor and the countdown
    var amb = $(".ambient__light");
    if (amb) amb.style.backgroundImage = svgURL(starLightTileSVG(168, "#E1A11A", 0.06, 2.4));
    var spill = $(".gate__spill");
    if (spill) spill.style.backgroundImage = svgURL(lightTileSVG(120, "#FFF4D8", 1, 10, 1.4));
    s.setProperty("--lattice-light", svgURL(lightTileSVG(96, "#F0D48A", 1, 6, 1.2)));
    // stone grain
    var grain = $(".grain");
    if (grain) grain.style.backgroundImage = svgURL(
      '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/>' +
      '<feColorMatrix values="0 0 0 0 .36  0 0 0 0 .24  0 0 0 0 .12  0 0 0 .09 0"/></filter><rect width="220" height="220" filter="url(#n)"/></svg>');
    // turmeric paste texture
    s.setProperty("--paste-noise", svgURL(
      '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><filter id="p"><feTurbulence type="fractalNoise" baseFrequency=".045 .06" numOctaves="4" seed="7" stitchTiles="stitch"/>' +
      '<feColorMatrix values="0 0 0 0 .55  0 0 0 0 .3  0 0 0 0 .02  0 0 0 .55 -.12"/></filter><rect width="180" height="180" filter="url(#p)"/></svg>'));
    // sandstone ashlar courses for the gate wall
    s.setProperty("--wall-ashlar", svgURL(
      '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="60"><g stroke="#a27c48" stroke-opacity=".09" fill="none">' +
      '<path d="M0 .5H120M0 30.5H120M60.5 0V30M.5 30V60"/></g></svg>'));
  })();

  /* ------------------------------------------------------------------------
     4. Arch frames around each section
     ------------------------------------------------------------------------ */
  function drawFrame(frame) {
    var w = frame.clientWidth, h = frame.clientHeight;
    if (!w || !h) return;
    var type = frame.getAttribute("data-arch") || "pointed";
    var dark = frame.classList.contains("frame--dark");
    var svg = $("svg.arch", frame);
    if (!svg) { svg = el("svg", { class: "arch", "aria-hidden": "true" }); frame.insertBefore(svg, frame.firstChild); }
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.innerHTML = "";
    var ah = w * 0.4, col = dark ? "#F0D48A" : "#9C7130";
    var outer = archPath(type, 1, 10, w - 2, h - 10, ah, false);
    var inner = archPath(type, 9, 22, w - 18, h - 22, ah - 6, false);
    var o = el("path", { d: outer, fill: "none", stroke: col, "stroke-opacity": dark ? 0.55 : 0.6, "stroke-width": 1, class: "arch__line" }, svg);
    var i = el("path", { d: inner, fill: "none", stroke: col, "stroke-opacity": dark ? 0.28 : 0.3, "stroke-width": 1, class: "arch__line" }, svg);
    // apex finial: a small khatam
    el("path", { d: starPath(w / 2, 5, 5), fill: col, "fill-opacity": dark ? 0.8 : 0.75, class: "arch__star" }, svg);
    // plinth
    el("path", { d: "M-10 " + (h - 0.5) + "H" + (w + 10) + "M-4 " + (h - 4.5) + "H" + (w + 4), stroke: col, "stroke-opacity": dark ? 0.4 : 0.42, "stroke-width": 1, fill: "none" }, svg);
    if (!REDUCED && !frame.classList.contains("is-drawn")) {
      [o, i].forEach(function (p) {
        var L = p.getTotalLength();
        p.style.strokeDasharray = L + " " + L;
        p.style.strokeDashoffset = frame.classList.contains("was-in") ? 0 : L;
      });
    }
  }
  function drawAllFrames() { $$(".frame").forEach(drawFrame); }

  /* ------------------------------------------------------------------------
     5. The jharokha: crown, stone surround, jaali shutters, sunlit garden
     ------------------------------------------------------------------------ */
  function buildWindow(win, opts) {
    var W = win.clientWidth, H = win.clientHeight;
    if (!W || !H) return;
    var t = W * opts.border;                 // stone surround thickness
    var ox = t, oy = t * 0.8, ow = W - 2 * t, oh = H - oy, oah = ow * 0.56;
    var opening = archPath("cusped", ox, oy, ow, oh, oah, true);
    var cx = W / 2, id = "w" + (++uid);

    // sunlit garden seen through the window
    var sun = $(opts.sun, win);
    sun.innerHTML = "";
    var s = el("svg", { viewBox: "0 0 " + W + " " + H, preserveAspectRatio: "none" }, sun);
    s.innerHTML =
      '<defs><radialGradient id="sg' + id + '" cx="50%" cy="62%" r="70%">' +
      '<stop offset="0" stop-color="#FFF8E4"/><stop offset=".28" stop-color="#FBE1A0"/><stop offset=".62" stop-color="#F0B53C"/><stop offset="1" stop-color="#E1931A"/></radialGradient>' +
      '<clipPath id="oc' + id + '"><path d="' + opening + '"/></clipPath></defs>' +
      '<g clip-path="url(#oc' + id + ')"><rect width="' + W + '" height="' + H + '" fill="url(#sg' + id + ')"/>' +
      gardenSVG(ox, ow, H) + "</g>";

    // shutters: same opening, halves, filled with a carved khatam lattice
    var p = Math.max(22, ow / 7.5), bar = p * 0.15;
    ["l", "r"].forEach(function (side) {
      var sh = $(opts.shutter + "--" + side + " svg", win);
      var vx = side === "l" ? 0 : W / 2;
      sh.setAttribute("viewBox", vx + " 0 " + W / 2 + " " + H);
      sh.style.overflow = "hidden";
      var pid = id + side;
      sh.innerHTML =
        '<defs><clipPath id="c' + pid + '"><path d="' + opening + '"/></clipPath>' +
        '<linearGradient id="st' + pid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9D2A6"/><stop offset="1" stop-color="#D1AE76"/></linearGradient>' +
        '<pattern id="pt' + pid + '" patternUnits="userSpaceOnUse" width="' + f(p) + '" height="' + f(p) + '" patternTransform="translate(' + f(cx) + " " + f(oy + oah * 0.9) + ')">' +
        '<path d="' + latticePath(p, 0, 0, p, p) + '" transform="translate(0 1.2)" fill="none" stroke="#7d5a2c" stroke-opacity=".55" stroke-width="' + f(bar) + '"/>' +
        '<path d="' + latticePath(p, 0, 0, p, p) + '" fill="none" stroke="url(#st' + pid + ')" stroke-width="' + f(bar) + '"/></pattern></defs>' +
        '<g clip-path="url(#c' + pid + ')">' +
        '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="url(#pt' + pid + ')"/>' +
        // rails and stile
        '<path d="' + opening + '" fill="none" stroke="#7d5a2c" stroke-opacity=".5" stroke-width="' + f(bar * 3.4 + 2) + '"/>' +
        '<path d="' + opening + '" fill="none" stroke="url(#st' + pid + ')" stroke-width="' + f(bar * 3.4) + '"/>' +
        '<rect x="' + f(cx - bar * 1.1) + '" y="0" width="' + f(bar * 2.2) + '" height="' + H + '" fill="url(#st' + pid + ')"/>' +
        '<rect x="' + f(cx - 0.5) + '" y="0" width="1" height="' + H + '" fill="#6e4c1c" fill-opacity=".55"/>' +
        '<rect x="0" y="' + f(oy + oah + (oh - oah) * 0.56) + '" width="' + W + '" height="' + f(bar * 2) + '" fill="url(#st' + pid + ')"/>' +
        "</g>";
    });

    // stone surround with carved fillet and spandrel rosettes
    var fr = $(opts.frame, win);
    fr.setAttribute("viewBox", "0 0 " + W + " " + H);
    var inset = archPath("cusped", ox - t * 0.28, oy - t * 0.28, ow + t * 0.56, oh + t * 0.28, oah + t * 0.1, false);
    fr.innerHTML =
      '<defs><linearGradient id="fs' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EEDDBB"/><stop offset=".55" stop-color="#E2C795"/><stop offset="1" stop-color="#CFAE78"/></linearGradient></defs>' +
      '<path fill-rule="evenodd" fill="url(#fs' + id + ')" d="M0 0H' + W + "V" + H + "H0Z" + opening + '"/>' +
      '<path d="' + opening + '" fill="none" stroke="#6e4c1c" stroke-opacity=".55" stroke-width="1.2"/>' +
      '<path d="' + inset + '" fill="none" stroke="#9C7130" stroke-opacity=".55" stroke-width="1"/>' +
      '<rect x="' + f(t * 0.32) + '" y="' + f(t * 0.32) + '" width="' + f(W - t * 0.64) + '" height="' + f(H - t * 0.32) + '" fill="none" stroke="#9C7130" stroke-opacity=".45" stroke-width="1"/>' +
      spandrel(ox + ow * 0.12, oy + oah * 0.22, t * 0.62) + spandrel(ox + ow * 0.88, oy + oah * 0.22, t * 0.62) +
      '<path d="M0 .5H' + W + '" stroke="#fff6e0" stroke-opacity=".6"/>';

    function spandrel(x, y, r) {
      return '<g transform="translate(' + f(x) + " " + f(y) + ')"><path d="' + starPath(0, 0, r) + '" fill="none" stroke="#9C7130" stroke-opacity=".7" stroke-width="1"/>' +
        '<circle r="' + f(r * 0.28) + '" fill="#9C7130" fill-opacity=".55"/></g>';
    }
    return { W: W, H: H, ox: ox, ow: ow, oy: oy };
  }

  // distant char-bagh garden: cypresses, a pavilion dome, a water channel
  function gardenSVG(ox, ow, H) {
    var g = '<g fill="#C86A14" fill-opacity=".26">', base = H * 0.86, cx = ox + ow / 2;
    g += domePath(cx, base - ow * 0.2, ow * 0.34, ow * 0.3);
    g += '<rect x="' + f(cx - ow * 0.2) + '" y="' + f(base - ow * 0.2) + '" width="' + f(ow * 0.4) + '" height="' + f(ow * 0.2) + '"/>';
    [-0.4, -0.3, 0.3, 0.4].forEach(function (k, i) {
      g += cypress(cx + ow * k, base, ow * 0.055, ow * (i % 3 ? 0.36 : 0.44));
    });
    g += '<rect x="' + f(ox) + '" y="' + f(base) + '" width="' + f(ow) + '" height="' + f(H - base) + '"/></g>';
    g += '<path d="M' + f(cx) + " " + f(base + 2) + "L" + f(cx - ow * 0.05) + " " + H + "H" + f(cx + ow * 0.05) + 'Z" fill="#FFF3D2" fill-opacity=".7"/>';
    return g;
  }
  function domePath(cx, baseY, w, h) {
    var x0 = cx - w / 2, x1 = cx + w / 2, top = baseY - h;
    return '<path d="M' + f(x0) + " " + f(baseY) +
      "C" + f(x0 - w * 0.12) + " " + f(baseY - h * 0.5) + " " + f(cx - w * 0.22) + " " + f(top + h * 0.22) + " " + f(cx - w * 0.04) + " " + f(top + h * 0.08) +
      "L" + f(cx) + " " + f(top - h * 0.18) + "L" + f(cx + w * 0.04) + " " + f(top + h * 0.08) +
      "C" + f(cx + w * 0.22) + " " + f(top + h * 0.22) + " " + f(x1 + w * 0.12) + " " + f(baseY - h * 0.5) + " " + f(x1) + " " + f(baseY) + 'Z"/>';
  }
  function cypress(x, baseY, w, h) {
    return '<path d="M' + f(x) + " " + f(baseY - h) +
      "C" + f(x + w * 0.9) + " " + f(baseY - h * 0.72) + " " + f(x + w * 1.05) + " " + f(baseY - h * 0.25) + " " + f(x + w * 0.35) + " " + f(baseY) +
      "H" + f(x - w * 0.35) +
      "C" + f(x - w * 1.05) + " " + f(baseY - h * 0.25) + " " + f(x - w * 0.9) + " " + f(baseY - h * 0.72) + " " + f(x) + " " + f(baseY - h) + 'Z"/>';
  }

  // chhajja (eave), parapet, chhatri dome with crescent finial, guldasta pinnacles, garland strands
  function buildCrown(svg, W, H) {
    var cx = W / 2, eaveH = H * 0.2, eaveY = H - eaveH;
    var dw = W * 0.4, dh = H * 0.4, drumY = eaveY - H * 0.16;
    var s = "";
    s += '<defs><linearGradient id="cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEDDBB"/><stop offset="1" stop-color="#D4B47F"/></linearGradient>' +
      '<linearGradient id="dm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E9D3A8"/><stop offset=".45" stop-color="#F4E6C8"/><stop offset="1" stop-color="#C9A56C"/></linearGradient></defs>';
    // drum + parapet with small arcades
    s += '<rect x="' + f(cx - dw * 0.62) + '" y="' + f(drumY) + '" width="' + f(dw * 1.24) + '" height="' + f(eaveY - drumY) + '" fill="url(#cr)" stroke="#9C7130" stroke-opacity=".5"/>';
    for (var i = 0; i < 5; i++) {
      var ax = cx - dw * 0.5 + (dw / 5) * i + dw / 10;
      s += '<path d="' + archPath("pointed", ax - dw * 0.06, drumY + (eaveY - drumY) * 0.22, dw * 0.12, (eaveY - drumY) * 0.66, dw * 0.06, true) + '" fill="#B89160" fill-opacity=".55"/>';
    }
    // dome
    s += domePath(cx, drumY, dw, dh).replace("<path ", '<path fill="url(#dm)" stroke="#9C7130" stroke-opacity=".55" ');
    s += '<path d="M' + f(cx - dw * 0.5) + " " + f(drumY - 1) + "H" + f(cx + dw * 0.5) + '" stroke="#9C7130" stroke-opacity=".6"/>';
    // finial with crescent
    var fy = drumY - dh - dh * 0.18;
    s += '<path d="M' + f(cx) + " " + f(fy) + "V" + f(fy - H * 0.1) + '" stroke="#9C7130" stroke-width="1.6"/>';
    s += '<circle cx="' + f(cx) + '" cy="' + f(fy - H * 0.03) + '" r="' + f(H * 0.018) + '" fill="#B8893F"/>';
    var cr = H * 0.034, cyy = fy - H * 0.1 - cr * 0.6;
    s += '<path fill="#B8893F" d="M' + f(cx - cr) + " " + f(cyy) + "A" + f(cr) + " " + f(cr) + " 0 0 0 " + f(cx + cr) + " " + f(cyy) +
      "A" + f(cr * 0.82) + " " + f(cr * 0.82) + " 0 0 1 " + f(cx - cr) + " " + f(cyy) + 'Z"/>';
    // guldasta pinnacles
    [W * 0.06, W * 0.94].forEach(function (x) {
      s += '<rect x="' + f(x - W * 0.025) + '" y="' + f(eaveY - H * 0.26) + '" width="' + f(W * 0.05) + '" height="' + f(H * 0.26) + '" fill="url(#cr)" stroke="#9C7130" stroke-opacity=".45"/>';
      s += domePath(x, eaveY - H * 0.26, W * 0.07, H * 0.1).replace("<path ", '<path fill="url(#dm)" stroke="#9C7130" stroke-opacity=".5" ');
    });
    // chhajja: sloping eave with brackets
    s += '<path d="M' + f(-W * 0.06) + " " + f(H - 2) + "L" + f(W * 0.02) + " " + f(eaveY) + "H" + f(W * 0.98) + "L" + f(W * 1.06) + " " + f(H - 2) + 'Z" fill="url(#cr)" stroke="#9C7130" stroke-opacity=".55"/>';
    s += '<path d="M' + f(-W * 0.06) + " " + f(H - 1) + "H" + f(W * 1.06) + '" stroke="#6e4c1c" stroke-opacity=".5" stroke-width="2"/>';
    for (var k = 0; k <= 8; k++) {
      var bx = W * 0.04 + (W * 0.92 / 8) * k;
      s += '<path d="M' + f(bx) + " " + f(eaveY + 2) + "V" + f(H - 3) + '" stroke="#9C7130" stroke-opacity=".28"/>';
    }
    // marigold & motia strands hanging from the eave, outside the window
    s += strand(W * 0.042, H, W * 1.02, W) + strand(W * 0.958, H, W * 1.02, W);
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML = s;
  }
  function strand(x, y0, len, W) {
    var r = W * 0.017, s = '<g class="strand" style="transform-origin:' + f(x) + "px " + f(y0) + 'px">';
    s += '<path d="M' + f(x) + " " + f(y0) + "V" + f(y0 + len) + '" stroke="#5c6b3a" stroke-opacity=".5"/>';
    var y = y0 + r * 1.4, i = 0;
    while (y < y0 + len) {
      if (i % 3 === 2) {
        // jasmine buds
        s += '<ellipse cx="' + f(x - r * 0.35) + '" cy="' + f(y) + '" rx="' + f(r * 0.32) + '" ry="' + f(r * 0.6) + '" fill="#FFFBEF" stroke="#d9cdb0" stroke-width=".6" transform="rotate(-18 ' + f(x) + " " + f(y) + ')"/>';
        s += '<ellipse cx="' + f(x + r * 0.35) + '" cy="' + f(y) + '" rx="' + f(r * 0.32) + '" ry="' + f(r * 0.6) + '" fill="#FFFBEF" stroke="#d9cdb0" stroke-width=".6" transform="rotate(18 ' + f(x) + " " + f(y) + ')"/>';
        y += r * 2.6;
      } else {
        var c = i % 2 ? "#E67A1E" : "#E8A21E";
        s += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="' + c + '"/>';
        for (var a = 0; a < 8; a++) {
          var ang = (Math.PI / 4) * a;
          s += '<circle cx="' + f(x + Math.cos(ang) * r * 0.72) + '" cy="' + f(y + Math.sin(ang) * r * 0.72) + '" r="' + f(r * 0.36) + '" fill="' + c + '" stroke="#b0520e" stroke-opacity=".35" stroke-width=".5"/>';
        }
        s += '<circle cx="' + f(x - r * 0.2) + '" cy="' + f(y - r * 0.25) + '" r="' + f(r * 0.3) + '" fill="#FFD27A" fill-opacity=".6"/>';
        y += r * 3.1;
      }
      i++;
    }
    return s + "</g>";
  }
  function buildSill(svg, W, H) {
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var s = '<defs><linearGradient id="sl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9D4AA"/><stop offset="1" stop-color="#C9A56C"/></linearGradient></defs>';
    s += '<path d="M' + f(-W * 0.04) + ' 0H' + f(W * 1.04) + "V" + f(H * 0.42) + "H" + f(-W * 0.04) + 'Z" fill="url(#sl)" stroke="#9C7130" stroke-opacity=".5"/>';
    // corbel brackets
    [0.16, 0.5, 0.84].forEach(function (k) {
      var x = W * k, w = W * 0.07;
      s += '<path d="M' + f(x - w) + " " + f(H * 0.42) + "H" + f(x + w) + "C" + f(x + w) + " " + f(H * 0.8) + " " + f(x + w * 0.3) + " " + f(H) + " " + f(x) + " " + f(H) +
        "C" + f(x - w * 0.3) + " " + f(H) + " " + f(x - w) + " " + f(H * 0.8) + " " + f(x - w) + " " + f(H * 0.42) + 'Z" fill="url(#sl)" stroke="#9C7130" stroke-opacity=".45"/>';
    });
    s += '<path d="M' + f(-W * 0.04) + " " + f(H * 0.14) + "H" + f(W * 1.04) + '" stroke="#9C7130" stroke-opacity=".35"/>';
    svg.innerHTML = s;
  }

  function buildGate() {
    var j = $(".gate__jharokha");
    if (!j) return;
    var W = j.clientWidth;
    buildCrown($(".gate__crown"), W, $(".gate__crown").clientHeight);
    buildWindow($(".gate__window"), { border: 0.085, sun: ".gate__sun", shutter: ".gate__shutter", frame: ".gate__frame" });
    buildSill($(".gate__sill"), W, $(".gate__sill").clientHeight);
  }
  function buildClose() {
    var w = $("#closeWindow");
    if (w) buildWindow(w, { border: 0.09, sun: ".close__sun", shutter: ".close__shutter", frame: ".close__frame" });
  }

  /* ------------------------------------------------------------------------
     6. Dusk skyline: dome, chhatris, minarets and cypress avenue
     ------------------------------------------------------------------------ */
  function buildSkyline() {
    var svg = $(".skyline");
    if (!svg) return;
    var g = "", cx = 600, gy = 200;
    g += '<rect x="0" y="' + gy + '" width="1200" height="30"/>';
    // platform & main hall with iwan
    g += '<rect x="440" y="172" width="320" height="30"/>';
    g += '<path fill-rule="evenodd" d="M508 174V118H692V174Z' + archPath("pointed", 574, 124, 52, 50, 22, true) + '"/>';
    g += '<rect x="552" y="100" width="96" height="20"/>';
    g += domePath(cx, 102, 104, 70);
    g += '<path d="M600 22V8" stroke="#123F33" stroke-width="2.4"/><circle cx="600" cy="4" r="4.5"/>';
    // corner chhatris
    [522, 678].forEach(function (x) {
      g += '<rect x="' + (x - 13) + '" y="96" width="3" height="24"/><rect x="' + (x + 10) + '" y="96" width="3" height="24"/><rect x="' + (x - 16) + '" y="92" width="32" height="5"/>';
      g += domePath(x, 92, 26, 20);
    });
    // minarets
    [458, 742].forEach(function (x) {
      g += '<path d="M' + (x - 6) + " 200V78H" + (x + 6) + 'V200Z"/><rect x="' + (x - 10) + '" y="112" width="20" height="4"/><rect x="' + (x - 10) + '" y="84" width="20" height="4"/>';
      g += domePath(x, 78, 14, 14);
    });
    // far pavilions
    [170, 1030].forEach(function (x) {
      g += '<rect x="' + (x - 30) + '" y="168" width="60" height="34"/>' + domePath(x, 168, 34, 26);
    });
    // cypress avenue
    var cy = [60, 110, 250, 300, 345, 390, 810, 855, 900, 950, 1090, 1140];
    cy.forEach(function (x, i) { g += cypress(x, gy + 2, 13 + (i % 3) * 2, 64 + ((i * 37) % 40)); });
    svg.innerHTML = '<g fill="#123F33">' + g + "</g>";
  }

  /* ------------------------------------------------------------------------
     7. Content blocks from config
     ------------------------------------------------------------------------ */
  var ICONS = {
    arch: '<path d="M6 21V12c0-3.6 2.6-6 6-8.4 3.4 2.4 6 4.8 6 8.4v9"/><path d="M3.5 21h17"/><path d="M9.5 21v-5.5a2.5 2.5 0 0 1 5 0V21"/>',
    bowl: '<path d="M3 11.5h18"/><path d="M4.2 11.5c.4 4.6 3.6 7.5 7.8 7.5s7.4-2.9 7.8-7.5"/><path d="M9.5 19l-1 2h7l-1-2"/><path d="M7.5 11.5c.9-1.8 2.6-2.8 4.5-2.8s3.6 1 4.5 2.8"/>',
    dholak: '<ellipse cx="5" cy="12" rx="2" ry="4.5"/><ellipse cx="19" cy="12" rx="2" ry="4.5"/><path d="M5 7.5h14M5 16.5h14"/><path d="M7.5 7.5l3 9 3-9 3 9"/>',
    dish: '<path d="M3 18h18"/><path d="M4.5 15.5h15"/><path d="M5.5 15.5c0-4 2.9-7 6.5-7s6.5 3 6.5 7"/><path d="M12 8.5V6.2"/><circle cx="12" cy="5.2" r="1"/>',
  };
  function renderProgram() {
    var list = $("#program");
    if (!list) return;
    list.innerHTML = (C.program || []).map(function (p) {
      return '<li class="rasm__item"><span class="rasm__icon" aria-hidden="true"><svg viewBox="0 0 24 24">' + (ICONS[p.icon] || ICONS.arch) + "</svg></span>" +
        '<div><p class="rasm__time">' + esc(p.time) + '</p><h3 class="rasm__title">' + esc(p.title) + '</h3><p class="rasm__note">' + esc(p.note || "") + "</p></div></li>";
    }).join("");
  }
  function renderSilks() {
    var ul = $("#silks");
    if (!ul) return;
    ul.innerHTML = ((C.dressCode && C.dressCode.swatches) || []).map(function (s) {
      var id = "sk" + (++uid);
      var outer = archPath("pointed", 0, 0, 100, 160, 62, true);
      var gota = archPath("pointed", 6, 6, 88, 154, 56, true);
      var inner = archPath("pointed", 12, 13, 76, 147, 50, true);
      var cloth = '<svg viewBox="0 0 100 160" preserveAspectRatio="none">' +
        '<defs><linearGradient id="g' + id + '" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="' + esc(s.hex) + '" stop-opacity=".82"/><stop offset=".45" stop-color="' + esc(s.hex) + '"/><stop offset="1" stop-color="#2b1e14" stop-opacity=".55"/></linearGradient>' +
        '<linearGradient id="h' + id + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".42" stop-color="#fff" stop-opacity=".24"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
        '<pattern id="w' + id + '" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 0V3" stroke="#000" stroke-opacity=".07" stroke-width="1"/></pattern></defs>' +
        '<path d="' + outer + '" fill="' + esc(s.hex) + '"/><path d="' + outer + '" fill="url(#g' + id + ')"/>' +
        '<path d="' + outer + '" fill="url(#w' + id + ')"/><path d="' + outer + '" fill="url(#h' + id + ')"/>' +
        '<path d="' + gota + '" fill="none" stroke="#DDBB6E" stroke-width="6"/>' +
        '<path d="' + gota + '" fill="none" stroke="#8C6328" stroke-opacity=".55" stroke-width="1.6" stroke-dasharray=".1 3.2" stroke-linecap="round"/>' +
        '<path d="' + inner + '" fill="none" stroke="#F6E3B0" stroke-opacity=".6" stroke-width=".8"/></svg>';
      return '<li><button class="silk" type="button" aria-label="' + esc(s.name) + ' silk swatch">' +
        '<span class="silk__cloth" aria-hidden="true">' + cloth + '</span><span class="silk__name">' + esc(s.name) + "</span></button></li>";
    }).join("");
    $$(".silk", ul).forEach(function (b) {
      b.addEventListener("click", function () {
        b.classList.remove("is-shimmer");
        void b.offsetWidth;
        b.classList.add("is-shimmer");
        clearTimeout(b._t);
        b._t = setTimeout(function () { b.classList.remove("is-shimmer"); }, 1400);
      });
    });
  }
  function renderVenue() {
    var v = C.venue || {};
    var name = $("#venueName"), addr = $("#venueAddr"), map = $("#venueMap");
    if (v.name) { name.textContent = v.name; addr.textContent = v.address || ""; }
    else { name.textContent = v.pendingText || "Venue details coming soon"; addr.hidden = true; }
    if (v.mapUrl) { map.href = v.mapUrl; map.hidden = false; }
  }
  function renderHosts() {
    var h = C.hosts || {};
    var firms = $("#hostFirms");
    if (firms) firms.innerHTML = (h.firms || []).map(function (x) { return "<span>" + esc(x) + "</span>"; }).join('<span class="star" aria-hidden="true"></span>');
    var ul = $("#phones");
    if (ul) ul.innerHTML = (h.phones || []).map(function (n) {
      var digits = String(n).replace(/\D/g, "");
      var tel = digits.length === 10 ? "+91" + digits : digits;
      return '<li><a class="phone" href="tel:' + tel + '" aria-label="Call ' + esc(n) + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.6 3.5h-2a1.6 1.6 0 0 0-1.6 1.8c.9 7.6 7.1 13.8 14.7 14.7a1.6 1.6 0 0 0 1.8-1.6v-2a1.4 1.4 0 0 0-1.1-1.4l-3-.7a1.4 1.4 0 0 0-1.4.5l-1.2 1.5a11 11 0 0 1-5.2-5.2l1.5-1.2a1.4 1.4 0 0 0 .5-1.4l-.7-3a1.4 1.4 0 0 0-1.4-1.1z"/></svg>' +
        esc(n) + "</a></li>";
    }).join("");
  }
  function renderAhead() {
    var box = $("#aheadList");
    if (!box) return;
    box.innerHTML = (C.ahead || []).map(function (e) {
      return '<div class="ahead__card"><h3 class="ahead__title">' + esc(e.title) + '</h3><p class="ahead__day">' + esc(e.weekday) + "</p>" +
        '<p class="ahead__date">' + esc(e.date) + "<br />" + esc(e.time) + "</p></div>";
    }).join("");
    var link = $("#mainInvite");
    if (link && C.site && C.site.mainInviteUrl) link.href = C.site.mainInviteUrl;
  }
  function renderDuaArabic() {
    var el = $("#duaAr"), ar = (C.dua && C.dua.arabic) || "";
    if (!el) return;
    // one clause per line: split after each Arabic comma, keeping it
    var parts = ar.split("،");
    el.innerHTML = parts.map(function (x, i) {
      return "<span>" + esc(x.trim() + (i < parts.length - 1 ? "،" : "")) + "</span>";
    }).join("<br />");
  }
  function renderDuaRef() {
    var r = $("#duaRef"), ref = (C.dua && C.dua.reference) || "";
    if (r) r.innerHTML = ref.split("·").map(function (x) { return "<span>" + esc(x.trim()) + "</span>"; }).join("<br />");
  }
  function renderCountNote() {
    var e = C.event || {};
    var n = $("#countNote");
    if (n) n.textContent = [e.weekday + ", " + e.dateLine, e.time + " " + (e.timezone || "")].join(" · ");
    var dt = $("#dateText");
    if (dt) dt.setAttribute("data-full", e.weekday + ", " + e.dateLine + " " + (e.blessing || "") + ", " + e.time);
  }

  /* ------------------------------------------------------------------------
     8. Petals (canvas): marigold and a little motia. Runs only while visible.
     ------------------------------------------------------------------------ */
  var Petals = (function () {
    var cv = $("#petals"), ctx = cv && cv.getContext("2d"), list = [], raf = 0, last = 0, W = 0, H = 0;
    var COLS = ["#E67A1E", "#E1A11A", "#EDB43A", "#D9661A", "#F2C45A"];
    function size() {
      if (!cv) return;
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    }
    function spawn(n, ox, oy, burst) {
      if (REDUCED || !ctx) return;
      for (var i = 0; i < n; i++) {
        var jas = Math.random() < 0.18;
        list.push({
          x: ox != null ? ox + (Math.random() - 0.5) * 60 : Math.random() * W,
          y: oy != null ? oy : -20 - Math.random() * H * 0.25,
          vx: burst ? (Math.random() - 0.5) * 160 : (Math.random() - 0.5) * 18,
          vy: burst ? -120 - Math.random() * 120 : 48 + Math.random() * 34,
          s: (jas ? 5 : 7) + Math.random() * 4,
          r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 1.6,
          ph: Math.random() * 6.28, vph: 1.2 + Math.random() * 1.4,
          c: jas ? "#FFF8E8" : COLS[(Math.random() * COLS.length) | 0],
          jas: jas, burst: burst, life: 0,
        });
      }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    }
    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x * DPR, p.y * DPR);
      ctx.rotate(p.r);
      ctx.scale(Math.max(0.15, Math.abs(Math.cos(p.ph))) * DPR, DPR);
      var s = p.s;
      ctx.beginPath();
      if (p.jas) {
        ctx.ellipse(0, 0, s * 0.42, s, 0, 0, 6.283);
      } else {
        // marigold petal: rounded fan with a ruffled outer edge
        ctx.moveTo(0, s);
        ctx.quadraticCurveTo(-s * 0.95, s * 0.2, -s * 0.7, -s * 0.55);
        ctx.quadraticCurveTo(-s * 0.45, -s * 0.95, -s * 0.2, -s * 0.7);
        ctx.quadraticCurveTo(0, -s * 1.05, s * 0.2, -s * 0.7);
        ctx.quadraticCurveTo(s * 0.45, -s * 0.95, s * 0.7, -s * 0.55);
        ctx.quadraticCurveTo(s * 0.95, s * 0.2, 0, s);
      }
      ctx.fillStyle = p.c;
      ctx.globalAlpha = Math.min(1, p.life * 2) * 0.92;
      ctx.fill();
      ctx.globalAlpha *= 0.35;
      ctx.strokeStyle = "#8a3d08";
      ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.moveTo(0, s * 0.8); ctx.lineTo(0, -s * 0.5); ctx.stroke();
      ctx.restore();
    }
    function tick(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (var i = list.length - 1; i >= 0; i--) {
        var p = list[i];
        p.life += dt;
        if (p.burst) { p.vy += 220 * dt; p.vx *= 0.985; if (p.vy > 60) { p.vy = 60; p.burst = false; } }
        p.x += (p.vx + Math.sin(p.ph) * 14) * dt;
        p.y += p.vy * dt;
        p.r += p.vr * dt; p.ph += p.vph * dt;
        if (p.y > H + 30) { list.splice(i, 1); continue; }
        drawPetal(p);
      }
      raf = list.length && !doc.hidden ? requestAnimationFrame(tick) : 0;
      if (!list.length) ctx.clearRect(0, 0, cv.width, cv.height);
    }
    doc.addEventListener("visibilitychange", function () {
      if (!doc.hidden && list.length && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    });
    size();
    return { spawn: spawn, size: size };
  })();

  /* ------------------------------------------------------------------------
     9. Nasheed: starts only after the tap, fades in, loops, pauses when hidden
     ------------------------------------------------------------------------ */
  var Music = (function () {
    var audio = $("#nasheed"), btn = $("#musicToggle"), src = C.media && C.media.music;
    var available = false, wanted = false, fadeRaf = 0, target = (C.media && C.media.volume) || 0.55;
    if (!audio || !btn || !src) return { start: function () {} };
    // Check the file exists without downloading it (no audio is fetched before the tap).
    if (window.fetch) {
      fetch(src, { method: "HEAD" }).then(function (r) {
        var type = r.headers.get("content-type") || "";
        if (r.ok && !/text\/html/.test(type)) { available = true; audio.src = src; }
      }).catch(function () {});
    }
    function fadeTo(v, ms, done) {
      cancelAnimationFrame(fadeRaf);
      var from = audio.volume, t0 = performance.now();
      (function step(now) {
        var k = Math.min(1, (now - t0) / ms);
        audio.volume = from + (v - from) * k;
        if (k < 1) fadeRaf = requestAnimationFrame(step); else if (done) done();
      })(t0);
    }
    function play() {
      if (!available) return;
      wanted = true;
      audio.volume = 0;
      var pr = audio.play();
      if (pr && pr.catch) pr.catch(function () { wanted = false; sync(); });
      fadeTo(target, 2800);
      sync();
    }
    function pause() {
      wanted = false;
      fadeTo(0, 500, function () { audio.pause(); });
      sync();
    }
    function sync() {
      btn.setAttribute("aria-pressed", wanted ? "true" : "false");
      btn.setAttribute("aria-label", wanted ? "Pause nasheed" : "Play nasheed");
    }
    btn.addEventListener("click", function () { wanted ? pause() : play(); });
    doc.addEventListener("visibilitychange", function () {
      if (!available) return;
      if (doc.hidden) audio.pause();
      else if (wanted) { var pr = audio.play(); if (pr && pr.catch) pr.catch(function () {}); }
    });
    return {
      start: function () {
        if (!available) return;
        btn.hidden = false;
        requestAnimationFrame(function () { btn.classList.add("is-shown"); });
        play();
      },
    };
  })();

  /* ------------------------------------------------------------------------
     10. Opening sequence
     ------------------------------------------------------------------------ */
  var opened = false;
  function openGate() {
    if (opened) return;
    opened = true;
    var gate = $("#gate");
    Music.start(); // inside the user gesture, so mobile browsers allow it
    gate.classList.add("is-opening");
    if (REDUCED) {
      setTimeout(function () { finish(); }, 250);
    } else {
      setTimeout(function () { Petals.spawn(12); }, 1300);
      setTimeout(finish, 2700);
    }
    function finish() {
      gate.classList.add("is-leaving");
      root.classList.remove("locked");
      setTimeout(function () {
        gate.hidden = true;
        gate.style.display = "none";
        var h = $("#t-invite");
        if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
      }, REDUCED ? 850 : 1000);
    }
  }

  /* ------------------------------------------------------------------------
     11. Reveal on scroll (arch mask) + frames drawing themselves
     ------------------------------------------------------------------------ */
  function setupReveals() {
    var items = $$(".reveal");
    function show(r) {
      if (r.classList.contains("is-in")) return;
      r.classList.add("is-in");
      var frame = r.closest(".frame");
      if (frame) {
        frame.classList.add("was-in");
        $$(".arch__line", frame).forEach(function (p) { p.style.strokeDashoffset = 0; });
      }
      setTimeout(function () { r.classList.add("is-done"); }, 1700);
    }
    if (!("IntersectionObserver" in window)) { items.forEach(show); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && (opened || !$("#gate") || e.target.closest("#invitation") == null)) { show(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (r) { io.observe(r); });
    // The first scene waits for the gate to open
    return function revealFirst() { var r = $("#invitation .reveal"); if (r) { show(r); io.unobserve(r); } };
  }

  /* ------------------------------------------------------------------------
     12. Apply the haldi (painting)
     ------------------------------------------------------------------------ */
  function setupPaint() {
    var wrap = $("#paint"), cv = $("#paintCanvas"), btn = $("#revealDate");
    if (!wrap || !cv) return;
    var ctx = cv.getContext("2d", { willReadFrequently: true }), w = 0, h = 0, done = false, drawing = false, lastPt = null, strokes = 0;

    function surface() {
      var rect = cv.getBoundingClientRect();
      w = rect.width; h = rect.height;
      if (!w || !h) return;
      cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      var g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#FBF5EA"); g.addColorStop(1, "#F1E4CC");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // faint carved khatam lattice
      ctx.strokeStyle = "rgba(156,113,48,.11)"; ctx.lineWidth = 1;
      var p = 30;
      for (var y = 0; y <= h + p; y += p) for (var x = (w / 2) % p; x <= w + p; x += p) {
        ctx.beginPath();
        var r = p / 2, ri = r * 0.76537;
        for (var i = 0; i < 16; i++) {
          var a = (Math.PI / 8) * i - Math.PI / 2, rad = i % 2 ? ri : r;
          ctx[i ? "lineTo" : "moveTo"](x + rad * Math.cos(a), y + rad * Math.sin(a));
        }
        ctx.closePath(); ctx.stroke();
      }
      var v = ctx.createRadialGradient(w / 2, h * 0.58, 10, w / 2, h * 0.58, w * 0.6);
      v.addColorStop(0, "rgba(251,245,234,.96)"); v.addColorStop(1, "rgba(251,245,234,0)");
      ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#7A5520";
      ctx.textAlign = "center";
      ctx.font = '13px "Marcellus", Georgia, serif';
      if ("letterSpacing" in ctx) ctx.letterSpacing = "4px";
      ctx.fillText(REDUCED ? "THE DATE" : "PAINT THE HALDI", w / 2, h * 0.56);
      ctx.font = 'italic 16px "Bodoni Moda", Georgia, serif';
      if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
      ctx.fillStyle = "#5A4330";
      ctx.fillText(REDUCED ? "is waiting beneath" : "to reveal the date", w / 2, h * 0.56 + 26);
    }

    function dab(x, y, r) {
      ctx.globalCompositeOperation = "destination-out";
      var g = ctx.createRadialGradient(x, y, r * 0.15, x, y, r);
      g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.65, "rgba(0,0,0,.85)"); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
      // bristle texture
      for (var i = 0; i < 3; i++) {
        var a = Math.random() * 6.283, d = r * (0.6 + Math.random() * 0.5);
        ctx.globalAlpha = 0.5;
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.22, 0, 6.283); ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    function line(a, b) {
      var r = Math.max(18, w * 0.085);
      var dx = b.x - a.x, dy = b.y - a.y, dist = Math.sqrt(dx * dx + dy * dy), n = Math.max(1, Math.ceil(dist / (r * 0.35)));
      for (var i = 1; i <= n; i++) dab(a.x + (dx * i) / n, a.y + (dy * i) / n, r);
    }
    function pos(e) {
      var rect = cv.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
    function coverage() {
      var data = ctx.getImageData(0, 0, cv.width, cv.height).data, step = 8 * 4 * Math.round(DPR * 2), clear = 0, total = 0;
      for (var i = 3; i < data.length; i += step) { total++; if (data[i] < 110) clear++; }
      return clear / total;
    }
    function complete() {
      if (done) return;
      done = true;
      wrap.classList.add("is-done");
      $("#date").classList.add("paint-done");
      var dt = $("#dateText");
      if (dt) dt.textContent = "The date is " + dt.getAttribute("data-full");
      var r = wrap.getBoundingClientRect();
      Petals.spawn(10, r.left + r.width / 2, r.top + r.height * 0.4, true);
    }

    wrap.addEventListener("pointerdown", function (e) {
      if (done || REDUCED) return;
      e.preventDefault();
      drawing = true; lastPt = pos(e);
      wrap.setPointerCapture && wrap.setPointerCapture(e.pointerId);
      line(lastPt, lastPt);
    });
    wrap.addEventListener("pointermove", function (e) {
      if (!drawing || done) return;
      var p = pos(e); line(lastPt, p); lastPt = p;
      if (++strokes % 10 === 0 && coverage() > 0.6) complete();
    });
    function end() {
      if (!drawing) return;
      drawing = false;
      if (!done && coverage() > 0.6) complete();
    }
    wrap.addEventListener("pointerup", end);
    wrap.addEventListener("pointercancel", end);
    btn.addEventListener("click", complete);

    if (REDUCED) {
      cv.style.pointerEvents = "none";
      $("#paintInstr").textContent = "The date is waiting beneath the card.";
      btn.classList.remove("btn--quiet");
    }
    var ready = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve();
    ready.then(surface);
    return function resize() { if (!done && !strokes) surface(); };
  }

  /* ------------------------------------------------------------------------
     13. Countdown (only ticks when visible)
     ------------------------------------------------------------------------ */
  function setupCountdown() {
    var target = new Date((C.event && C.event.isoDate) || "2027-01-05T20:00:00+05:30").getTime();
    var cells = {};
    $$("[data-unit]").forEach(function (n) { cells[n.getAttribute("data-unit")] = n; });
    var timer = 0, visible = false;
    function pad(n) { return n < 10 ? "0" + n : String(n); }
    function tick() {
      var d = Math.max(0, target - Date.now());
      var s = Math.floor(d / 1000);
      cells.days.textContent = Math.floor(s / 86400);
      cells.hours.textContent = pad(Math.floor((s % 86400) / 3600));
      cells.minutes.textContent = pad(Math.floor((s % 3600) / 60));
      cells.seconds.textContent = pad(s % 60);
      if (d === 0) $("#countNote").textContent = "Alhamdulillah, the day is here";
    }
    function run() {
      clearInterval(timer);
      if (visible && !doc.hidden) { tick(); timer = setInterval(tick, 1000); }
    }
    tick();
    var sec = $("#countdown");
    if ("IntersectionObserver" in window && sec) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; run(); }).observe(sec);
    } else { visible = true; run(); }
    doc.addEventListener("visibilitychange", run);
  }

  /* ------------------------------------------------------------------------
     14. Scroll-linked: drifting light, parallax arches, rasm line, dusk
     ------------------------------------------------------------------------ */
  function setupScroll() {
    var light = $(".ambient__light"), layers = $$(".ambient__layer"), dusk = $(".ambient__dusk");
    var rasm = $("#program"), items = [], closeSec = $("#closing");
    var ticking = false;

    function archLayerSVG(depth, vw) {
      var desktop = vw >= 900, H = 1100, w = desktop ? 260 : vw * 1.35, s = "";
      var xs = desktop ? [vw * 0.08 - w / 2, vw * 0.92 - w / 2] : [(vw - w) / 2];
      var y0 = depth > 0.1 ? 520 : 80, op = desktop ? (depth > 0.1 ? 0.34 : 0.22) : (depth > 0.1 ? 0.14 : 0.1);
      xs.forEach(function (x, i) {
        var type = (i + (depth > 0.1 ? 1 : 0)) % 2 ? "ogee" : "cusped";
        s += '<path d="' + archPath(type, x, y0, w, w * 1.7, w * 0.42, false) + '" fill="none" stroke="#9C7130" stroke-opacity="' + op + '"/>';
        s += '<path d="' + archPath(type, x + 8, y0 + 12, w - 16, w * 1.7 - 12, w * 0.42 - 5, false) + '" fill="none" stroke="#9C7130" stroke-opacity="' + op * 0.5 + '"/>';
      });
      return { url: svgURL('<svg xmlns="http://www.w3.org/2000/svg" width="' + vw + '" height="' + H + '" viewBox="0 0 ' + vw + " " + H + '">' + s + "</svg>"), h: H };
    }
    function paintLayers() {
      var vw = window.innerWidth;
      layers.forEach(function (l) {
        var d = parseFloat(l.getAttribute("data-depth")), a = archLayerSVG(d, vw);
        l.style.backgroundImage = a.url;
        l.style.backgroundRepeat = "repeat-y";
        l.style.backgroundSize = vw + "px " + a.h + "px";
        l._h = a.h;
      });
    }
    function measure() { items = rasm ? $$(".rasm__item", rasm) : []; }
    function update() {
      ticking = false;
      var y = window.scrollY || 0, vh = window.innerHeight;
      if (!REDUCED) {
        if (light) light.style.transform = "rotate(-8deg) translate3d(0," + f(-((y * 0.09) % 168)) + "px,0)";
        layers.forEach(function (l) {
          var d = parseFloat(l.getAttribute("data-depth"));
          l.style.transform = "translate3d(0," + f(-((y * d) % (l._h || 1100))) + "px,0)";
        });
      }
      if (rasm) {
        var r = rasm.getBoundingClientRect();
        var p = Math.min(1, Math.max(0, (vh * 0.62 - r.top) / r.height));
        rasm.style.setProperty("--p", REDUCED ? 1 : p.toFixed(4));
        items.forEach(function (it) {
          var ir = it.getBoundingClientRect();
          it.classList.toggle("is-lit", REDUCED || ir.top + 24 < vh * 0.62);
        });
      }
      if (dusk && closeSec) {
        var c = closeSec.getBoundingClientRect();
        dusk.style.opacity = Math.min(1, Math.max(0, 1 - (c.top - vh * 0.2) / (vh * 1.4))).toFixed(3);
      }
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    paintLayers(); measure(); update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return function resize() { paintLayers(); measure(); update(); };
  }

  /* ------------------------------------------------------------------------
     15. Closing: shutters close gently as the guest arrives
     ------------------------------------------------------------------------ */
  function setupClosing() {
    var box = $(".close");
    if (!box || REDUCED || !("IntersectionObserver" in window)) { if (box) box.classList.add("is-closed"); return; }
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { setTimeout(function () { box.classList.add("is-closed"); }, 500); io.disconnect(); }
    }, { threshold: 0.55 });
    io.observe($("#closeWindow"));
  }

  /* ------------------------------------------------------------------------
     16. Calendar (.ics) and WhatsApp
     ------------------------------------------------------------------------ */
  function icsDate(d) { return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); }
  function icsEsc(s) { return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"); }
  function fold(line) {
    var out = "";
    while (line.length > 74) { out += line.slice(0, 74) + "\r\n "; line = line.slice(74); }
    return out + line;
  }
  function buildICS() {
    var e = C.event || {}, v = C.venue || {}, g = C.groom || {};
    var start = new Date(e.isoDate), end = new Date(start.getTime() + (e.durationHours || 3) * 3600000);
    var loc = v.name ? v.name + (v.address ? ", " + v.address : "") : v.pendingText || "Venue details coming soon";
    var desc = "You are warmly invited to the " + (e.title || "Rasm-e-Haldi") + " of " + g.name + ", son of " + g.parents + ". " +
      (e.weekday + ", " + e.dateLine + " " + (e.blessing || "") + ", " + e.time + " " + (e.timezone || "")) + ". Invitation: " + C.site.url;
    var lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Aawaiz Faiza//Haldi Invitation//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:haldi-aawaiz-" + icsDate(start) + "@aawaiz-faiza.vercel.app",
      "DTSTAMP:" + icsDate(new Date()),
      "DTSTART:" + icsDate(start),
      "DTEND:" + icsDate(end),
      "SUMMARY:" + icsEsc((e.title || "Rasm-e-Haldi") + " of " + g.name),
      "DESCRIPTION:" + icsEsc(desc),
      "LOCATION:" + icsEsc(loc),
      "URL:" + C.site.url,
      "BEGIN:VALARM", "TRIGGER:-PT3H", "ACTION:DISPLAY", "DESCRIPTION:" + icsEsc("Haldi of " + g.name + " this evening"), "END:VALARM",
      "END:VEVENT", "END:VCALENDAR",
    ];
    return lines.map(fold).join("\r\n") + "\r\n";
  }
  function setupActions() {
    var cal = $("#addCal"), wa = $("#shareWa");
    if (cal) cal.addEventListener("click", function () {
      var blob = new Blob([buildICS()], { type: "text/calendar;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = doc.createElement("a");
      a.href = url; a.download = "haldi-aawaiz.ics";
      doc.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    });
    if (wa) wa.href = "https://wa.me/?text=" + encodeURIComponent((C.share && C.share.whatsapp) || C.site.url);
  }
  window.__haldi = { ics: buildICS }; // used by the verification script

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  renderProgram(); renderSilks(); renderVenue(); renderHosts(); renderAhead(); renderCountNote(); renderDuaRef(); renderDuaArabic();
  buildSkyline();

  var gate = $("#gate");
  if (gate) root.classList.add("locked");
  buildGate();
  buildClose();
  drawAllFrames();
  var revealFirst = setupReveals();
  var paintResize = setupPaint();
  setupCountdown();
  var scrollResize = setupScroll();
  setupClosing();
  setupActions();

  if (gate) {
    $("#openGate").addEventListener("click", function () { openGate(); if (revealFirst) setTimeout(revealFirst, REDUCED ? 300 : 2300); });
    // tapping anywhere on the jharokha also opens it
    $(".gate__window").addEventListener("click", function (e) { if (e.target.closest("#openGate")) return; $("#openGate").click(); });
    // Enter / Space anywhere before opening
    doc.addEventListener("keydown", function (e) {
      if (opened) return;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("#openGate").click(); }
    });
  }

  // Redraw geometry when the layout changes (debounced; width only, to ignore mobile URL-bar resizes)
  var lastW = window.innerWidth, rT = 0;
  window.addEventListener("resize", function () {
    clearTimeout(rT);
    rT = setTimeout(function () {
      Petals.size();
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      if (!opened) buildGate();
      buildClose(); drawAllFrames();
      if (paintResize) paintResize();
      if (scrollResize) scrollResize();
    }, 160);
  });
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(drawAllFrames);
  mqReduce.addEventListener && mqReduce.addEventListener("change", function () { location.reload(); });
})();
