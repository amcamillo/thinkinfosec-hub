/* ThinkInfoSec sounds: synthesised UI and event cues. No audio files, no network.
   Drop in as an inline <script> (or a module) and call ThinkSounds.install().
   Origin: BioMax by ThinkInfoSec 0.6.2; skill thinkinfosec-sounds. Hub wiring at the bottom. */
(function (root) {
  "use strict";

  // Each cue is a list of [frequency Hz, start s, length s].
  const CHIMES = {
    // event cues (triangle, LOUD)
    finish:  [[587.33, 0, .14], [880, .15, .24]],                     // D5 -> A5: done, saved, timer finished
    work:    [[783.99, 0, .12], [1046.5, .13, .18]],                  // G5 -> C6: start, go, set logged
    rest:    [[440, 0, .16]],                                         // A4: rest phase begins
    add:     [[523.25, 0, .07], [783.99, .07, .11]],                  // C5 -> G5 rising: added to a list
    remove:  [[493.88, 0, .07], [329.63, .075, .13]],                 // B4 -> E4 falling: removed, deleted, discarded
    success: [[523.25, 0, .09], [659.25, .09, .09], [783.99, .18, .22]], // C-E-G: import done, goal met
    // UI cues (sine, SOFT)
    tick:    [[660, 0, .05]],                                         // countdown tick, rep counted
    tap:     [[880, 0, .045]],                                        // any button
    nav:     [[659.25, 0, .05], [987.77, .055, .07]],                 // moving to another page
    toggle:  [[739.99, 0, .05]],                                      // switch, segmented control, pressed state
    open:    [[587.33, 0, .06], [739.99, .06, .08]],                  // dialog or sheet opens
  };
  const SOFT = { tick: .16, tap: .10, nav: .12, toggle: .12, open: .13 }; // peak gain per quiet cue
  const LOUD = .32;                                                       // peak gain for event cues

  let ctx = null, bus = null, lastChime = 0;
  let enabled = () => true; // replace via install({ enabled })

  function ensure() {
    if (ctx) return ctx;
    const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return null;
    ctx = new AC();
    // master bus: gentle limiter so stacked cues stay loud without clipping on phone speakers
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -10; comp.knee.value = 6; comp.ratio.value = 4; comp.attack.value = .003; comp.release.value = .12;
    bus = ctx.createGain(); bus.connect(comp); comp.connect(ctx.destination);
    return ctx;
  }

  function chime(type = "finish") {
    if (!enabled()) return;
    lastChime = performance.now();
    try {
      if (!ensure()) return;
      if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime, notes = CHIMES[type] || CHIMES.rest, peak = SOFT[type] || LOUD;
      for (const [f, t, d] of notes) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type in SOFT ? "sine" : "triangle"; o.frequency.setValueAtTime(f, now + t);
        g.gain.setValueAtTime(.0001, now + t); g.gain.exponentialRampToValueAtTime(peak, now + t + .015);
        g.gain.exponentialRampToValueAtTime(.0001, now + t + d);
        o.connect(g); g.connect(bus); o.start(now + t); o.stop(now + t + d + .02);
      }
    } catch (e) {}
  }

  // A soft cue for any button or link press that didn't already play its own sound.
  // Deferred so async handlers (e.g. after a confirm dialog resolves) can play their own cue first.
  function uiClickCue(ev) {
    const t = ev.target && ev.target.closest ? ev.target.closest('button, a[href], [role="switch"], [role="tab"], [data-cue]') : null;
    if (!t || t.disabled) return;
    const href = t.getAttribute("href") || "";
    const type = t.dataset.cue && CHIMES[t.dataset.cue] ? t.dataset.cue                  // explicit: data-cue="work"
      : (href.startsWith("#/") || t.getAttribute("role") === "tab") ? "nav"
      : (t.hasAttribute("aria-pressed") || t.getAttribute("role") === "switch" || t.closest(".seg")) ? "toggle" : "tap";
    setTimeout(() => { if (performance.now() - lastChime >= 120) chime(type); }, 0);
  }

  function install(opts = {}) {
    if (opts.enabled) enabled = opts.enabled;
    if (opts.clicks !== false) document.addEventListener("click", uiClickCue);
  }

  root.ThinkSounds = { chime, install, CHIMES, SOFT, LOUD };
})(window);

/* Hub wiring: a Sound on/off pill in the masthead, saved as hub-sound (on by default). */
(function () {
  const btn = document.getElementById('soundToggle');
  let on = true;
  try { on = localStorage.getItem('hub-sound') !== 'off'; } catch (e) {}
  const paint = () => { if (btn) { btn.setAttribute('aria-pressed', String(on)); btn.setAttribute('aria-label', on ? 'Sounds on' : 'Sounds off'); } };
  paint();
  ThinkSounds.install({ enabled: () => on });
  if (btn) btn.addEventListener('click', () => {
    on = !on; paint();
    try { localStorage.setItem('hub-sound', on ? 'on' : 'off'); } catch (e) {}
  });
})();
