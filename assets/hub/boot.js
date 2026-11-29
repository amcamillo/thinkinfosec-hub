/* Load screen: runs in <head> before first paint. Hides the hub behind a signal loader until the
   app calls HubBoot.done() (feeds rendered) and web fonts are ready, then crossfades the page in.
   No JS = no loader. A 6 s cap reveals the page even if something stalls. */
(function () {
  var html = document.documentElement;
  html.classList.add('booting');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var started = Date.now(), MIN = reduce ? 0 : 700, CAP = 6000, OUT = reduce ? 250 : 1300; // covers the footer fade: 1 s plus a .24 s stagger
  var tuning = tuneIn();
  var revealed = false;
  function reveal() {
    if (revealed) return;
    revealed = true;
    html.classList.add('booted');
    tuning.out();
    var cleaned = false;
    function cleanup() {
      if (cleaned) return;
      cleaned = true;
      html.classList.remove('booting', 'booted');
      var b = document.getElementById('boot');
      if (b) b.remove();
    }
    // The footer fades in last; tidy up when its fade really ends, with a timer in case it never fires.
    var foot = document.querySelector('.site-foot');
    if (foot) foot.addEventListener('transitionend', function (e) { if (e.target === foot && e.propertyName === 'opacity') cleanup(); });
    setTimeout(cleanup, OUT + 600);
  }
  function done() {
    var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    fonts.then(function () {
      setTimeout(function () { requestAnimationFrame(reveal); }, Math.max(0, MIN - (Date.now() - started)));
    });
  }
  setTimeout(reveal, CAP);
  window.HubBoot = { done: done };

  /* Orchestra tuning to A, synthesised (no files). The oboe gives A4, then strings, flute and basses
     join slightly sharp or flat and drift into tune. It fades in with the loader and fades out over
     the crossfade to the hub. It respects the Sound pill (hub-sound) and plays once per browser session.
     Browsers block audio until a gesture, so when the loader can't sound (nearly always on a fresh
     load), the tuning plays instead on the visitor's first tap, click or key, then fades out itself. */
  function tuneIn() {
    var idle = { out: function () {} };
    var soundOff = function () { try { return localStorage.getItem('hub-sound') === 'off'; } catch (e) { return false; } };
    if (soundOff()) return idle;
    try { if (sessionStorage.getItem('hub-tuned')) return idle; } catch (e) {}
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return idle;
    var cur = null, gone = false; // gone: the loader has already crossfaded out
    var mark = function () { try { sessionStorage.setItem('hub-tuned', '1'); } catch (e) {} };
    function arm() {
      function go(e) {
        if (e && e.target && e.target.closest && e.target.closest('#soundToggle')) return; // don't play on the tap that mutes
        removeEventListener('pointerdown', go, true); removeEventListener('keydown', go, true);
        if (cur || soundOff()) return;
        try { var c = new AC(); c.resume().catch(function () {}); cur = play(c); mark(); } catch (err) { return; }
        if (gone) setTimeout(cur.out, 2600);
      }
      addEventListener('pointerdown', go, true); addEventListener('keydown', go, true);
    }
    var blocked = false;
    try { blocked = navigator.getAutoplayPolicy && navigator.getAutoplayPolicy('audiocontext') === 'disallowed'; } catch (e) {}
    if (blocked) arm();
    else {
      try {
        var c0 = new AC(); c0.resume().catch(function () {}); cur = play(c0);
        setTimeout(function () { // still suspended: autoplay blocked, wait for a gesture instead
          if (c0.state === 'running') { mark(); return; }
          try { c0.close(); } catch (e) {}
          cur = null; arm();
        }, 300);
      } catch (e) { arm(); }
    }
    return { out: function () { gone = true; if (cur) cur.out(); } };
  }

  function play(ctx) {
    var master, oscs = [];
    try {
      var t0 = ctx.currentTime + 0.05;
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.ratio.value = 3;
      master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, t0);
      master.gain.linearRampToValueAtTime(0.9, t0 + 0.9); // smooth fade in
      master.connect(comp); comp.connect(ctx.destination);
      // Small hall: a decaying noise impulse, mixed in quietly.
      var len = Math.floor(ctx.sampleRate * 1.8), ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (var c = 0; c < 2; c++) { var d = ir.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      var verb = ctx.createConvolver(); verb.buffer = ir;
      var wet = ctx.createGain(); wet.gain.value = 0.35; verb.connect(wet); wet.connect(master);
      var dry = ctx.createGain(); dry.gain.value = 0.75; dry.connect(master);
      var rnd = function (a, b) { return a + Math.random() * (b - a); };
      // [Hz, wave, entry s, start detune cents, glide s, peak gain, lowpass Hz, pan]
      var band = [
        [440,    'oboe',     0,                rnd(-2, 2),   0.3, 0.050, 3200,  0.0],  // oboe gives the A
        [440,    'sawtooth', rnd(0.15, 0.3),   rnd(14, 26),  1.4, 0.028, 2600, -0.5],  // violins I, sharp
        [440,    'sawtooth', rnd(0.3, 0.45),   rnd(-24, -12),1.6, 0.026, 2400,  0.45], // violins II, flat
        [880,    'triangle', rnd(0.45, 0.65),  rnd(-14, -6), 1.2, 0.016, 4000,  0.25], // flute, octave up
        [220,    'sawtooth', rnd(0.4, 0.6),    rnd(10, 20),  1.5, 0.026, 1500, -0.2],  // violas
        [110,    'sawtooth', rnd(0.6, 0.85),   rnd(-28, -15),1.8, 0.030, 900,   0.3],  // cellos
        [55,     'triangle', rnd(0.8, 1.0),    rnd(8, 18),   1.8, 0.040, 400,   0.0],  // basses
        [659.25, 'sawtooth', rnd(1.0, 1.3),    rnd(-10, 10), 0.8, 0.012, 2600, -0.6]   // a violin checks its E (a fifth up)
      ];
      var oboeWave = ctx.createPeriodicWave(new Float32Array([0, 0.6, 1, 0.7, 0.55, 0.35, 0.25, 0.15, 0.1]), new Float32Array(9));
      band.forEach(function (v) {
        var at = t0 + v[2], o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
        if (v[1] === 'oboe') o.setPeriodicWave(oboeWave); else o.type = v[1];
        o.frequency.value = v[0];
        o.detune.setValueAtTime(v[3], at);
        o.detune.setTargetAtTime(rnd(-1.5, 1.5), at + 0.15, v[4] / 3); // drift into tune
        var lfo = ctx.createOscillator(), depth = ctx.createGain(); // vibrato, a few cents
        lfo.frequency.value = rnd(4.6, 6.2); depth.gain.setValueAtTime(0, at); depth.gain.linearRampToValueAtTime(rnd(3, 6), at + 0.8);
        lfo.connect(depth); depth.connect(o.detune);
        f.type = 'lowpass'; f.frequency.value = v[6]; f.Q.value = 0.5;
        g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(v[5], at + rnd(0.35, 0.7));
        o.connect(f); f.connect(g);
        var out = g;
        if (ctx.createStereoPanner) { var p = ctx.createStereoPanner(); p.pan.value = v[7]; g.connect(p); out = p; }
        out.connect(dry); out.connect(verb);
        o.start(at); lfo.start(at); oscs.push(o, lfo);
      });
    } catch (e) { return { out: function () {} }; }
    var ended = false;
    return {
      out: function () { // smooth fade out across the crossfade, then release the device
        if (ended) return; ended = true;
        try {
          var now = ctx.currentTime, FADE = 1.8;
          if (master.gain.cancelAndHoldAtTime) master.gain.cancelAndHoldAtTime(now);
          else { master.gain.cancelScheduledValues(now); master.gain.setValueAtTime(master.gain.value, now); }
          master.gain.linearRampToValueAtTime(0.0001, now + FADE);
          oscs.forEach(function (o) { try { o.stop(now + FADE + 0.05); } catch (e) {} });
          setTimeout(function () { try { ctx.close(); } catch (e) {} }, (FADE + 1.9) * 1000); // let the hall tail ring out
        } catch (e) {}
      }
    };
  }
})();
