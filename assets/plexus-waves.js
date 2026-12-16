/* VipLiveAlerts-Pro plexus wave background.
   Brand purple #6B5EFF on near-black. Lightweight canvas: DPR-capped,
   30fps, pauses when tab hidden, static frame for reduced motion,
   fewer points on mobile. Fixed behind all content, no layout shift. */
(function () {
  "use strict";
  if (window.__plexusWaves) return;
  window.__plexusWaves = true;

  var PURPLE = "107,94,255"; /* #6B5EFF */
  var canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;display:block;background:#020208";
  function mount() {
    if (!document.body) return;
    document.documentElement.style.background = "#020208";
    document.body.style.background = "transparent";
    document.body.insertBefore(canvas, document.body.firstChild);
    start();
  }

  var ctx = canvas.getContext("2d");
  var W = 0, H = 0, t = Math.random() * 100, raf = 0, last = 0;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var stars = [];
  for (var s = 0; s < 170; s++)
    stars.push({ x: Math.random(), y: Math.random() * 0.78, s: Math.random() });

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 720 ? 1 : 1.5);
    W = canvas.width = Math.round(window.innerWidth * dpr);
    H = canvas.height = Math.round(window.innerHeight * dpr);
    if (reduced) draw(0);
  }

  function draw(now) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#010103");
    g.addColorStop(0.55, "#05051a");
    g.addColorStop(1, "#0a0a2e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    for (var s = 0; s < stars.length; s++) {
      var st = stars[s];
      ctx.fillStyle = "rgba(200,205,255," + (0.22 + st.s * 0.55) + ")";
      ctx.beginPath();
      ctx.arc(st.x * W, st.y * H, 0.6 + st.s * 1.1, 0, 7);
      ctx.fill();
    }

    var mobile = window.innerWidth < 720;
    var rows = mobile ? 8 : 11;
    var cols = mobile ? 17 : 26;
    var pts = [];
    for (var r = 0; r < rows; r++) {
      pts[r] = [];
      var depth = r / (rows - 1);
      for (var i = 0; i < cols; i++) {
        var u = i / (cols - 1);
        var px = (u - 0.5) * (1.25 + depth * 0.55) * W + W / 2 +
          Math.sin(i * 12.9898 + r * 78.233) * W * 0.008;
        var crest = Math.sin(u * 9 + t * 2.2) * 0.10 +
          Math.sin(u * 4.5 - t * 1.4 + depth * 2) * 0.13 +
          Math.sin(u * 16 + t * 3) * 0.025;
        var py = H * (0.50 + depth * 0.54) - crest * H * (0.55 + depth * 0.7);
        pts[r].push([px, py, depth]);
      }
    }

    function line(a, b, alpha, w) {
      ctx.strokeStyle = "rgba(" + PURPLE + "," + alpha + ")";
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }

    for (var r2 = 0; r2 < rows; r2++) {
      for (var i2 = 0; i2 < cols; i2++) {
        var p = pts[r2][i2], d = p[2], a = 0.10 + d * 0.55;
        if (i2 < cols - 1) line(p, pts[r2][i2 + 1], a, 0.7 + d * 1.1);
        if (r2 < rows - 1) line(p, pts[r2 + 1][i2], a * 0.8, 0.7 + d);
        if (i2 < cols - 1 && r2 < rows - 1 && (i2 + r2) % 2 === 0)
          line(p, pts[r2 + 1][i2 + 1], a * 0.75, 0.7 + d * 0.9);
        if (i2 > 0 && r2 < rows - 1 && (i2 + r2) % 3 === 0)
          line(p, pts[r2 + 1][i2 - 1], a * 0.55, 0.7 + d * 0.7);
      }
    }

    for (var r3 = 0; r3 < rows; r3++) {
      for (var i3 = 0; i3 < cols; i3++) {
        var q = pts[r3][i3], dd = q[2];
        var tw = (Math.sin(t * 4 + i3 * 1.7 + r3 * 2.3) + 1) / 2;
        var rad = (0.9 + dd * 2.4) * (0.7 + tw * 0.7);
        var rg = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], rad * 5);
        rg.addColorStop(0, "rgba(255,255,255," + (0.5 + dd * 0.45) + ")");
        rg.addColorStop(0.25, "rgba(" + PURPLE + "," + (0.4 + dd * 0.4) + ")");
        rg.addColorStop(1, "rgba(" + PURPLE + ",0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(q[0], q[1], rad * 5, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(q[0], q[1], rad * 0.55, 0, 7);
        ctx.fill();
      }
    }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < 33) return; /* ~30fps cap */
    last = now;
    t += 0.008;
    draw(now);
  }

  function start() {
    resize();
    if (reduced) { draw(0); return; }
    if (!raf) raf = requestAnimationFrame(frame);
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else if (!reduced && !raf) {
      raf = requestAnimationFrame(frame);
    }
  });

  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  }, { passive: true });

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
