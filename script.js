/* =====================================================================
   HydroAlert | CIS 1102 / CIS 1104 Final Project  (script.js)
   Vanilla JavaScript, no build step. Wrapped in an IIFE to avoid globals.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- 1. WAVE CANVAS (decorative hero/closing visual) ----------
     TOPIC: Computer Systems / Software: HTML5 Canvas drawn procedurally,
     so no external image files are required. */
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function wave(id, layers, tint) {
    var c = document.getElementById(id), x = c.getContext('2d'), w, h, t = 0;
    function size() {                       // match canvas to its CSS size
      var r = c.getBoundingClientRect(), d = devicePixelRatio || 1;
      w = c.width = r.width * d; h = c.height = r.height * d;
    }
    function draw() {                       // layered sine waves
      x.clearRect(0, 0, w, h);
      for (var l = 0; l < layers; l++) {
        var base = h * (0.45 + l * 0.5 / layers), amp = h * 0.05 * (1 + l * 0.3);
        x.beginPath(); x.moveTo(0, h);
        for (var i = 0; i <= w; i += 8) {
          x.lineTo(i, base + Math.sin(i / w * 5 + t + l) * amp + Math.sin(i / w * 11 - t * 1.3 + l * 2) * amp * 0.4);
        }
        x.lineTo(w, h); x.closePath();
        var g = x.createLinearGradient(0, base - amp, 0, h);
        g.addColorStop(0, 'rgba(' + tint + ',' + (0.28 - l * 0.03) + ')');
        g.addColorStop(1, 'rgba(26,46,53,0)');
        x.fillStyle = g; x.fill();
        x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 1.2; x.stroke();
      }
      t += 0.008;
      if (!still) requestAnimationFrame(draw);
    }
    size();
    addEventListener('resize', function () { size(); if (still) draw(); });
    draw();
  }
  wave('waves', 9, '143,169,176');
  wave('waves2', 5, '209,227,232');

  /* ---------- 2. SCROLL FADE-UP (IntersectionObserver) ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.fade').forEach(function (el, i) {
    el.style.transitionDelay = (i % 4) * 90 + 'ms';   // small stagger
    io.observe(el);
  });

  /* ---------- 3. EvaluateFloodRisk SIMULATION ----------
     TOPIC: Algorithms, Pseudocode & Flowcharting (case study section 2.2).
     Implements the same logic as the pseudocode shown on the page. */
  function evaluateFloodRisk(waterPct, rainMmHr) {
    // Step 1: validate input data
    if (isNaN(waterPct) || isNaN(rainMmHr) || waterPct < 0 || rainMmHr < 0) {
      return { status: 'ERROR', msg: 'Invalid Sensor Data' };
    }
    // Step 2: weighted flood risk score (water 0.70, rain 0.30)
    var score = waterPct * 0.70 + rainMmHr * 0.30;
    // Step 3: assign alert level
    var status = 'NORMAL';
    if (score >= 80 || waterPct >= 90) status = 'EVACUATE';
    else if (score >= 50) status = 'WARNING';
    return { status: status, score: score };
  }

  var btn = document.getElementById('runSim');
  if (btn) {
    btn.addEventListener('click', function () {
      var r = evaluateFloodRisk(parseFloat(document.getElementById('inWater').value),
                                parseFloat(document.getElementById('inRain').value));
      document.getElementById('simOut').textContent = r.status === 'ERROR'
        ? 'ERROR: ' + r.msg
        : 'Risk score ' + r.score.toFixed(1) + ' → ' + r.status +
          (r.status === 'EVACUATE' ? ' (send SMS & siren)' : r.status === 'WARNING' ? ' (update web dashboard)' : '');
    });
  }
})();
