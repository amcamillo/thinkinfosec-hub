/* Your agent is not the model: scenes for the RIP runtime (thinkinfosec-visuals).
 * Cover pixels are 2000 x 1714 (the cover upscaled 2x). Upstairs is the model, the basement is the harness.
 * Knob wiring for scenes 2 and 6 sits at the top so it works before the art loads. Both knobs are illustrative. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);

  /* ---- scene 2: swap the brain (illustrative) ---- */
  let brain = 0;
  const BRAIN = [
    ['Cloud API.', ' Prompts and code leave the machine for inference. The harness runs the same commands.'],
    ['Local model via Ollama.', ' Prompts stay on your GPU. The harness runs the same commands.'],
  ];
  function syncBrain() {
    document.querySelectorAll('.knob.brain').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.b === brain)));
    const out = $('brainOut'); if (!out) return;
    const b = document.createElement('b'); b.textContent = BRAIN[brain][0];
    out.textContent = ''; out.append(b, BRAIN[brain][1]);
  }
  document.querySelectorAll('.knob.brain').forEach(btn => btn.addEventListener('click', () => { brain = +btn.dataset.b; syncBrain(); }));
  syncBrain();

  /* ---- scene 6: cut one leg (illustrative) ---- */
  let leg = -1;
  const LEGS = [
    ['Untrusted content cut by isolation.', ' Documented by 1 of 4: Microsoft Spotlighting, in preview.'],
    ['Private data cut by least privilege.', ' Documented by 2 of 4.'],
    ['A way out cut by egress control.', ' Documented by 1 of 4, plus Codex’s network-off default in the harness.'],
  ];
  function syncLeg() {
    document.querySelectorAll('.knob.leg').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.l === leg)));
    const out = $('legOut'); if (!out) return;
    out.textContent = '';
    if (leg < 0) { out.textContent = 'No leg cut: all three are joined.'; return; }
    const b = document.createElement('b'); b.textContent = LEGS[leg][0];
    out.append(b, LEGS[leg][1]);
  }
  document.querySelectorAll('.knob.leg').forEach(btn => btn.addEventListener('click', () => {
    const i = +btn.dataset.l; leg = leg === i ? -1 : i; syncLeg();
  }));
  syncLeg();

  RIP.init(k => {
    const { ctx, view, H, seg, css, now, reduced, doc, label, card, pipe, along, drawPanes, setGauge, veil, lh } = k;
    const mag = () => css('--mag-ink'), acc = () => css('--acc-ink'), muted = () => css('--muted'), ink = () => css('--ink');
    const lw = w => Math.max(w, (w * .45) / view.s);
    const t = () => reduced ? 0 : now() / 1000;
    const on = (a, b) => a * (1 - b);   // a step's text: fully on once a lands, fully off once b lands

    // where things are, in cover pixels
    const ORACLE = [703, 600], SMOKE = [1000, 430], BOWL = [1100, 680], RACKS = [1027, 1330], DOOR = [1695, 1377];
    const LEVERS = [484, 1512], PANEL = [1473, 1294], HORN_LO = [1425, 1150];
    const TUBE = [[1300, 520], [1536, 520], [1536, 1080], [1440, 1140]];
    const RETURN = [[1000, 1110], [1000, 1010], [1100, 930], [1100, 690], [1030, 520], [800, 430]];
    const PIPE = [[1400, 1110], [420, 1110], [420, 1300], [470, 1460]];
    const TOP = 250;   // overlay text sits in the upper storey
    const stack = (y0, n) => Math.min(y0, H - 70 - n * lh());

    function box(x, y, w, h, colour, a, dash, fill) {
      if (a <= 0) return;
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = colour; ctx.lineWidth = lw(6);
      if (dash) ctx.setLineDash(dash.map(d => d / view.s * .4));
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 18);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      ctx.stroke(); ctx.restore();
    }
    function ring(x, y, r, colour, a, w) {
      if (a <= 0) return;
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = colour; ctx.lineWidth = lw(w || 6);
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    function dot(x, y, r, colour, a) {
      if (a <= 0) return;
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    // travelling pulses along a path, so a flow reads as a direction
    function flow(pts, colour, a, w) {
      if (a <= 0) return;
      pipe(pts, colour, lw(w || 7), a, [lw(18), lw(14)]);
      for (let i = 0; i < 3; i++) { const [x, y] = along(pts, ((t() * .35) + i / 3) % 1); dot(x, y, lw(11), colour, a); }
    }
    // panes: names in `lit` keep colour, everything else turns grey (full alpha, so nothing reads half-faded)
    const focus = (lit, gOff) => q => lit.includes(q.g) ? { a: 1 } : { a: 1, g: gOff == null ? .85 : gOff };
    const ARMS = ['arm1', 'arm2', 'arm3', 'arm4'];
    const UP = ['oracle', 'smoke', 'bowl', 'hornTop'];

    /* 0: the temple. Hero shows the cover; the beat names the two floors. */
    RIP.scene('temple', p => {
      const e = seg(p, .55, .95);
      drawPanes(focus([...UP, 'tube', ...ARMS, 'pipes', 'racks', 'gears', 'levers'], .6 * e), 1, .25 * e);
      veil(e);
      label('upstairs: the model', ORACLE[0], TOP, ink(), null, e > .5 ? 1 : 0);
      label('downstairs: the harness', 1000, 1000, ink(), null, e > .5 ? 1 : 0);
      setGauge(false);
    });

    /* 1: the loop. Half veil: the teal smoke rising and the magenta hands are the point. */
    RIP.scene('loop', p => {
      const a = seg(p, 0, .45), b = seg(p, .55, .95);
      drawPanes(focus([...UP, 'tube', 'hornLow', ...ARMS, 'pipes', 'racks'], .3), 1, 0);
      veil(.5 + .5 * b);
      flow(TUBE, ink(), a);
      ring(ORACLE[0] - 30, 420, 120, ink(), a);
      label('model: asks', ORACLE[0], TOP, ink(), null, a > .5 ? 1 : 0);
      label('harness: does', 1000, 1000, ink(), null, a > .5 ? 1 : 0);
      label('runtime: lands', RACKS[0], 1620, ink(), null, on(a > .5 ? 1 : 0, b > .5 ? 1 : 0));
      if (b > 0) {
        flow(RETURN, mag(), b);
        const [x, y] = along(RETURN, b);
        doc(x, y, 90, 66, { a: 1, rot: (1 - b) * .4, seal: true });
        label('README, illustrative', 1000, 1620, mag(), null, b > .5 ? 1 : 0);
      }
      setGauge(false);
    });

    /* 2: the model. Swap the brain (illustrative); the basement never changes. */
    RIP.scene('model', p => {
      const a = seg(p, 0, .45), b = seg(p, .55, .95);
      const local = b > .5 && brain === 1;
      drawPanes(q => {
        if (q.g === 'oracle' || q.g === 'smoke') return local ? { a: 1, g: 1 } : { a: 1 };
        return { a: 1, g: .75 };
      }, 1, 0);
      veil(1);
      ring(ORACLE[0] - 30, 420, 120, local ? mag() : ink(), 1);
      if (on(a, b) > .5) {
        const c = card(Math.min(900, 2000 - 40 - (24 * .6 + 1.6) * .92 * lh() / 1.6), 200, [['ANTHROPIC_BASE_URL', acc()], ['  http://localhost:11434'], ['ANTHROPIC_AUTH_TOKEN', acc()], ['  ollama'], ['ANTHROPIC_API_KEY', acc()], ['  ""']]);
        label('the model decides when', ORACLE[0], Math.max(1000, 200 + c.h + lh()), ink());
      }
      if (b > .5) {
        label(local ? 'local model (Ollama)' : 'cloud API model', ORACLE[0], TOP, local ? mag() : ink());
        const y0 = stack(1180, 3);
        ['same Bash tool', 'same file writes', 'same MCP servers'].forEach((s, i) => label(s, 1100, y0 + i * lh(), ink()));
      }
      setGauge(false);
    });

    /* 3: the runtime. Two beats: macOS, then Windows. Documented facts, not a knob. */
    RIP.scene('runtime', p => {
      const a = seg(p, 0, .45), b = seg(p, .55, .95);
      drawPanes(focus(['racks', 'terminal']), 1, 0);
      veil(1);
      box(770, 1130, 480, 410, ink(), 1);
      const mac = [['Claude Code: Seatbelt'], ['Cowork: Linux VM'], ['Cursor: Seatbelt'], ['Codex: Seatbelt'], ['Antigravity: Seatbelt']];
      const win = [['Claude Code: none natively', mag()], ['Cowork: Linux VM (Hyper-V)'], ['Cursor: inside WSL2'], ['Codex: MXC'], ['Antigravity: AppContainer']];
      const rows = b > .5 ? win : mac, show = b > .5 ? 1 : a > .5 ? 1 : 0;
      label(b > .5 ? 'Windows' : 'macOS', 1000, TOP, ink(), null, show);
      const y0 = stack(1000, 5);
      rows.forEach(([s, c], i) => label(s, 1000, y0 + i * lh(), c || ink(), null, show));
      setGauge(false);
    });

    /* 4: the sensor. Host, VM, cloud, and no process at all. */
    RIP.scene('sensor', p => {
      const b1 = seg(p, 0, .2), b2 = seg(p, .27, .45), b3 = seg(p, .52, .7), b4 = seg(p, .77, .95);
      const lift = b3 * (1 - b4);
      drawPanes(q => {
        if (q.g === 'racks') return { a: 1, g: b2 * (1 - b4) > .5 ? 1 : 0, dy: -1080 * lift };
        if (ARMS.includes(q.g)) return { a: 1 };
        if (b4 > .5 && (q.g === 'tube' || q.g === 'pipes')) return { a: 1 };
        return { a: 1, g: .85 };
      }, 1, 0);
      veil(1);
      box(150, 1060, 1700, 580, acc(), b1, null);
      const vm = b2 * (1 - b3) * (1 - b4);
      if (vm > .5) box(770, 1130, 480, 410, ink(), 1, [10, 6], css('--bg2'));
      const s1 = on(b1, b2), s2 = on(b2, b3), s3 = on(b3, b4);
      label('EDR sees the process', 1000, TOP, acc(), null, s1);
      label('not the prompt', 1000, TOP + lh(), mag(), null, s1);
      label('56.2% credential access', 1000, TOP + 2 * lh(), mag(), null, s1);
      label('VM: blind by design', 1000, TOP, mag(), null, s2);
      label('Linux VM', RACKS[0], RACKS[1], ink(), null, s2);
      label('cloud: no endpoint', 1000, TOP + 2 * lh() + 200, mag(), null, s3);
      if (b4 > 0) { flow(TUBE, mag(), b4); flow(PIPE.slice(0, 2), mag(), b4); }
      label('no process spawned', 1000, TOP, mag(), null, b4 > .5 ? 1 : 0);
      label('edits, fetches, MCP calls', 1000, TOP + lh(), ink(), null, b4 > .5 ? 1 : 0);
      setGauge(false);
    });

    /* 5: guarded at the edges, thin in the middle. Gauge: vendors documenting it. */
    RIP.scene('edges', p => {
      const a = seg(p, 0, .45), b = seg(p, .55, .95);
      drawPanes(focus(b > .5 ? ['racks', ...ARMS, 'terminal'] : ['colL', 'colR']), 1, 0);
      veil(1);
      const ea = on(a, b) > .5 ? 1 : 0, eb = b > .5 ? 1 : 0;
      box(167, 364, 333, 636, acc(), ea); box(1570, 364, 227, 636, acc(), ea);
      label('input checks', 360, TOP, acc(), null, ea);
      label('output checks', 1660, TOP, acc(), null, ea);
      box(150, 1060, 1700, 580, mag(), eb, [14, 10]);
      label('the runtime', 1000, 1000, mag(), null, eb);
      if (eb) setGauge(true, 0, 'Of 4 vendors', 'document the runtime (my catalogue)');
      else if (a > .5) setGauge(true, 4, 'Of 4 vendors', 'document input and output checks (my catalogue)');
      else setGauge(false);
    });

    /* 6: the lethal trifecta. One beat per leg, then cut one (illustrative). */
    RIP.scene('trifecta', p => {
      const b = [seg(p, 0, .16), seg(p, .23, .36), seg(p, .43, .56), seg(p, .63, .76), seg(p, .83, .96)];
      const step = b.reduce((n, v) => n + (v > .5 ? 1 : 0), 0) - 1;   // 0..4 once settled
      const LEG = [[BOWL, 'untrusted content', 'smoke', 'bowl'], [RACKS, 'private data', 'racks'], [DOOR, 'a way out', 'door']];
      const cut = step === 4 ? leg : -1, sel = step >= 1 && step <= 3 ? step - 1 : cut;
      drawPanes(q => {
        const i = LEG.findIndex(l => l.slice(2).includes(q.g));
        if (i < 0) return { a: 1, g: .85 };
        return { a: 1, g: i === cut ? 1 : 0 };
      }, 1, 0);
      veil(1);
      const pts = LEG.map(l => l[0]);
      for (let i = 0; i < 3; i++) {
        const j = (i + 1) % 3, broken = cut === i || cut === j;
        pipe([pts[i], pts[j]], broken ? muted() : mag(), lw(8), b[0], broken ? [lw(16), lw(16)] : null);
      }
      const POS = [[1100, TOP, null], [800, 1640, null], [1600, 1000, null]];
      LEG.forEach(([[x, y], name], i) => {
        const hot = sel < 0 || sel === i;
        ring(x, y, 90, i === cut ? acc() : hot ? mag() : muted(), b[0]);
        label(i === cut ? name + ': cut' : name, POS[i][0], POS[i][1], i === cut ? acc() : hot ? ink() : muted(), null, b[0] > .5 ? 1 : 0);
      });
      const COUNT = [1, 2, 1], WHAT = ['document untrusted-content isolation', 'document least-privilege authorisation', 'document agent egress control'];
      if (sel >= 0) setGauge(true, COUNT[sel], 'Of 4 vendors', WHAT[sel] + ' (my catalogue)');
      else setGauge(false);
    });

    /* 7: the hands. CurXecute, then three controls on the tools. */
    RIP.scene('hands', p => {
      const a = seg(p, 0, .28), b = seg(p, .36, .62), c = seg(p, .7, .95);
      drawPanes(focus([...ARMS, 'pipes', 'levers', 'tube', 'hornLow', 'panel']), 1, 0);
      veil(1);
      const ta = on(a, b) > .5 ? 1 : 0;
      if (on(a, b) > 0) {
        flow(PIPE, mag(), 1);
        const [x, y] = along(PIPE, a);
        doc(x, y - 50, 90, 66, { a: 1, seal: true });
        ring(LEVERS[0], LEVERS[1], 150, mag(), a > .5 ? 1 : 0);
      }
      label('CVE-2025-54135', 1000, TOP, mag(), null, ta);
      label('MCP config rewritten', 1000, TOP + lh(), ink(), null, ta);
      if (b > .5) {
        const off = .45 * lh();
        const V = [[HORN_LO, 'allow-list', 'right'], [[1536, 800], 'PreToolUse', 'right'], [[500, 1110], 'PostToolUse', null]];
        V.forEach(([[x, y], name, al]) => {
          dot(x, y, 26, acc(), 1); ring(x, y, 44, acc(), 1);
          if (al) label(name, x - 60 - off, y + 12, acc(), 'right'); else label(name, x, y - 60 - off, acc());
        });
        label('hooks: tamper-evident', 1000, TOP, mag(), null, c > .5 ? 1 : 0);
      }
      if (b > .5 && c < .5) setGauge(true, 2, 'Of 4 vendors', 'document tool and MCP allow-listing (my catalogue)');
      else setGauge(false);
    });

    /* 8: documented is not enforced; the zeros live in the harness; a funding order. */
    RIP.scene('layer', p => {
      const q1 = seg(p, 0, .28), q2 = seg(p, .36, .62), q3 = seg(p, .7, .95);
      const s1 = on(q1, q2) > .5, s2 = on(q2, q3) > .5, s3 = q3 > .5;
      drawPanes(focus(s1 ? ['panel', 'hornLow'] : s2 ? ['levers', 'gears'] : [...UP, 'levers']), 1, 0);
      veil(1);
      if (s1) {
        ring(PANEL[0], PANEL[1], 130, acc(), 1);
        ['block or report?', 'fail open or closed?', 'streaming or not?', 'prompt-only or tools too?'].forEach((s, i) => label(s, 1000, TOP + i * lh(), ink()));
      }
      if (s2) {
        ring(LEVERS[0], LEVERS[1], 170, mag(), 1);
        ['sandboxed execution: 0', 'loop bounds: 0', 'config change control: 0', 'agent-to-agent auth: 0'].forEach((s, i) => label(s, 1000, TOP + i * lh(), ink()));
        label('harness settings', 640, 1330, mag());
        setGauge(true, 0, 'Of 4 vendors', 'document the zero rows (my catalogue)');
      } else setGauge(false);
      if (s3) {
        label('capability, funded first', ORACLE[0], TOP, ink());
        label('control, funded later', 760, 1330, muted());
      }
    });

    /* 9: the whole temple, unveiled. */
    RIP.scene('close', p => {
      const e = seg(p, 0, .8);
      drawPanes(() => ({ a: 1 }), 1, .3 * (1 - e));
      setGauge(false);
    });
  });
})();
