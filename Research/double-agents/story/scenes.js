/* Double agents: scenes for the RIP runtime (thinkinfosec-visuals).
 * Each RIP.scene draws the whole frame for progress p (0..1). Coordinates are in cover pixels (1262 x 1076).
 * Knob wiring for scenes 6 and 7 sits at the top so it works before the art loads. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);

  /* ---- scene 6: baseline your agents (made-up log lines, to show the idea) ---- */
  const LOGS = [
    ['svc-build-agent', 'Graph: list users', false],
    ['copilot-sync', 'read mailbox metadata', false],
    ['svc-backup', 'storage write, then delete', false],
    ['svc-reports', 'add credential to OAuth app', true],
    ['svc-build-agent', 'Graph: list groups', false],
  ];
  let baseline = false;
  function syncBase() {
    const out = $('baseOut'); if (!out) return;
    out.textContent = '';
    LOGS.forEach(([who, what, odd]) => {
      const row = document.createElement('span'); row.style.display = 'block';
      const flag = baseline && odd;
      const b = document.createElement(flag ? 'span' : 'b');
      if (flag) b.className = 'bad';
      b.textContent = who;
      row.append(b, ` · ${what}${flag ? ' · never done this before' : ''}`);
      out.append(row);
    });
  }
  const baseBtn = $('baseBtn');
  if (baseBtn) baseBtn.addEventListener('click', () => { baseline = !baseline; baseBtn.setAttribute('aria-pressed', String(baseline)); syncBase(); });
  syncBase();

  /* ---- scene 7: controls close nodes ---- */
  const ctl = [false, false, false, false, false, false, false];
  function syncCtl() {
    const out = $('ctlOut'); if (!out) return;
    const on = ctl.filter(Boolean).length, b = document.createElement('b');
    out.textContent = '';
    b.textContent = `${on} of 7`;
    if (on === 7) { const s = document.createElement('span'); s.className = 'bad'; s.textContent = ' One door you never inventoried is still open.'; out.append(b, ' controls on.', s); }
    else out.append(b, ` controls on. ${8 - on} doors still open for the agent to chain.`);
  }
  document.querySelectorAll('.knob.ctl').forEach(btn => btn.addEventListener('click', () => {
    const i = +btn.dataset.c; ctl[i] = !ctl[i]; btn.setAttribute('aria-pressed', String(ctl[i])); syncCtl();
  }));
  syncCtl();

  RIP.init(k => {
    const { ctx, view, seg, css, rnd, now, reduced, doc, label, card, pipe, drawPanes, setGauge, veil, lh } = k;
    const CHIP = [630, 513];
    // trace end nodes, clockwise from top left
    const N = [[464, 150], [348, 280], [293, 610], [490, 946], [767, 946], [964, 610], [910, 280], [797, 150]];
    const FACE_L = [183, 543], FACE_R = [1071, 544];
    const isFace = q => q.g === 'face-L' || q.g === 'face-R';
    const lw = w => Math.max(w, (w * .45) / view.s);
    const mag = () => css('--mag-ink'), acc = () => css('--acc-ink'), muted = () => css('--muted'), ink = () => css('--ink');
    const t = () => reduced ? 0 : now() / 1000;

    function ring(x, y, r, colour, a, w) {
      if (a <= 0) return;
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = colour; ctx.lineWidth = lw(w || 5);
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    function arc(r, f, colour, a, w) {
      if (a <= 0 || f <= 0) return;
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = colour; ctx.lineWidth = lw(w || 8); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(CHIP[0], CHIP[1], r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, f)); ctx.stroke(); ctx.restore();
    }
    function dot(x, y, r, colour, a) {
      ctx.save(); ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = colour;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    function box(x, y, w, h, fill, stroke, a) {
      ctx.save(); ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = lw(3);
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 4); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    // faces: lit 0..1 per side (0 = greyed and dimmed)
    const faces = (l, r) => q => q.g === 'face-L' ? { a: .45 + .55 * l, g: 1 - l } : q.g === 'face-R' ? { a: .45 + .55 * r, g: 1 - r } : { a: 1 };

    RIP.scene('two-faces', p => {
      const e = seg(p, .55, .95);
      drawPanes(q => isFace(q) ? { a: 1 } : { a: 1 - .35 * e, g: .4 * e }, 1, .55 * e);
      veil(.4 * e);
      if (e > .3) label('one brain', CHIP[0], CHIP[1] - 150, ink(), null, e);
      setGauge(false);
    });

    RIP.scene('the-tool', p => {
      const b1 = seg(p, 0, .3), swap = seg(p, .36, .62), fork = seg(p, .7, .95);
      drawPanes(faces(1 - swap, swap), 1, .25 * (1 - fork));
      veil(.55 * b1 + .45 * fork);   // face colour is part of the point: half veil, full once the forks take over
      const side = swap < .5 ? acc() : mag();
      N.forEach(([x, y], i) => ring(x, y, 34, side, seg(b1, i / 10, i / 10 + .3) * (1 - fork * .6)));
      label('ARTEX', CHIP[0], CHIP[1] - 120, ink(), null, b1 * (1 - fork));
      label('authorised testing', FACE_L[0], 120, acc(), null, b1 * (1 - swap));
      label('new handler', FACE_R[0], 120, mag(), null, swap * (fork > .2 ? 0 : 1));
      if (fork > 0) {
        const spots = [[120, 150, 'fork'], [1142, 150, 'archive'], [120, 930, 'variant'], [1142, 930, 'ARTEX PRO']];
        spots.forEach(([ox, oy, name], j) => {
          const f = seg(fork, j * .12, j * .12 + .5), s = .2;
          drawPanes(q => isFace(q) ? null : {
            a: f, k: s, g: .65,   // grey ghosts: navy copies vanish on the dark theme
            dx: CHIP[0] + (q.cx - CHIP[0]) * s + (ox - CHIP[0]) * f - q.cx,
            dy: CHIP[1] + (q.cy - CHIP[1]) * s + (oy - CHIP[1]) * f - q.cy,
          }, { lead: 0 });
          label(name, ox, oy + (oy < 500 ? 150 : -140), mag(), null, f);
        });
      }
      setGauge(false);
    });

    RIP.scene('the-models', p => {
      const list = seg(p, .05, .3), pick = seg(p, .38, .6), notes = seg(p, .7, .95);
      drawPanes(faces(.35 + .65 * notes, .35 + .65 * pick), 1, 0);
      veil(Math.max(list, notes * .7));
      const pulse = .6 + .4 * Math.sin(t() * 2.4);
      ring(CHIP[0], CHIP[1], 120, ink(), list * pulse * (1 - notes));
      if (list > 0 && notes < 1) {
        const models = ['Claude', 'GPT', 'DeepSeek Flash', 'GLM', 'Grok', 'Kimi'];
        card(CHIP[0] - 170, CHIP[1] - 170, models.map((m, i) => [m, pick > .5 ? (i === 2 ? mag() : muted()) : ink(), 1]), { a: list * (1 - notes) });
      }
      label('framed as a pen test', FACE_R[0], 120, mag(), null, pick * (1 - notes));
      if (notes > 0) {
        const names = ['session histories', 'ARTEX config', 'CLAUDE.md'];
        names.forEach((n, i) => {
          const f = seg(notes, i * .15, i * .15 + .6);
          const x = 980 - f * 760, y = 360 + i * Math.max(80, lh() * 1.2) - Math.sin(f * Math.PI) * 160;
          doc(x, y, 80, 58, { rot: (1 - f) * (rnd(i) - .5) * 1.4, a: f > 0 ? 1 : 0 });
          label(n, x + 70, y + 10, ink(), 'left', f > .95 ? 1 : 0);
        });
        label('notes, read by defenders', FACE_L[0], 120, acc(), null, notes);
      }
      setGauge(false);
    });

    RIP.scene('landscape', p => {
      const names = seg(p, .02, .2), gambit = seg(p, .28, .45), wipe = seg(p, .53, .7), fp = seg(p, .78, .95);
      drawPanes(faces(.2, .2), 1, .2 * gambit * (1 - fp));
      veil(names);
      const FW = [['ARTEX', 1], ['Cairn', 1], ['Strix', 1], ['CyberStrikeAI', 1], ['Villager', 1], ['HexStrike AI', 1], ['Hermes Agent', 0], ['Claude Code', 0]];
      const team = [1, 2, 6], late = Math.max(gambit, fp);
      N.forEach(([x, y], i) => {
        const inTeam = team.includes(i), on = gambit > 0 && fp < .5 ? (inTeam ? 1 : .35) : 1;
        const a = names * (fp > .5 ? 0 : on > .5 ? 1 : 0) * (wipe > .5 && fp < .5 && !inTeam ? 0 : 1);
        ring(x, y, 34, FW[i][1] ? mag() : ink(), Math.max(a, names * .35));
        label(FW[i][0], x + (x < CHIP[0] ? -44 : 44), y + 10, FW[i][1] ? mag() : ink(), x < CHIP[0] ? 'right' : 'left', a);
      });
      label('Norma (engine)', CHIP[0], CHIP[1] + 230, ink(), null, names * (late > .5 ? 0 : 1));
      if (gambit > 0 && fp < 1) {
        const g0 = [930, 760], a = gambit * (1 - fp);
        for (let i = 0; i < 27; i++) {
          const x = g0[0] + (i % 9) * 30, y = g0[1] + Math.floor(i / 9) * 30, sk = i < 19;
          const gone = wipe > 0 && i === 4 ? wipe : 0;
          box(x, y + gone * 80, 22, 22, sk ? css('--mag') : css('--bg2'), css('--line'), a * seg(gambit, i / 40, i / 40 + .3) * (1 - gone));
        }
        label('19 of 27 skimmed', g0[0] + 130, g0[1] - 40, mag(), null, a * (1 - wipe));
        label('180 tables dropped', g0[0] + 130, g0[1] - 40, mag(), null, wipe * (1 - fp));
        if (wipe > 0) for (let j = 0; j < 10; j++) box(1050 + rnd(j) * 60 - 30, 880 + j * 14 + wipe * 60 * rnd(j + 4), 90, 8, css('--bg2'), css('--line'), wipe * (1 - fp) * (1 - j / 14));
      }
      if (fp > 0) {
        label('artex-selfupdate', CHIP[0], 360, muted(), null, 1 - seg(fp, .4, .7));
        label('svc-updater', CHIP[0], 360, ink(), null, seg(fp, .45, .8));
        label('one string changed', CHIP[0], 360 + lh(), mag(), null, seg(fp, .55, .9));
      }
      setGauge(false);
    });

    RIP.scene('two-clocks', p => {
      const c1 = seg(p, .02, .3), c2 = seg(p, .36, .62), spray = seg(p, .7, .95);
      drawPanes(faces(.3 + .7 * spray, 1), 1, 0);
      veil(c1);
      ring(CHIP[0], CHIP[1], 470, css('--line'), .9, 4);
      const mins = 29 * c1 + (180 - 29) * c2;
      arc(470, mins / 180, mag(), 1, 10);
      // 27 s tick, at true scale on the 180-minute dial
      if (c1 > .5) { const a = -Math.PI / 2 + Math.PI * 2 * (.45 / 180); dot(CHIP[0] + Math.cos(a) * 470, CHIP[1] + Math.sin(a) * 470, 12, acc(), c1); }
      label('29 min: inside to moving', CHIP[0], 210, ink(), null, c1 * (1 - spray));
      label('< 3 h: target to admin', CHIP[0], 210 + lh(), mag(), null, c2 * (1 - spray));
      if (spray > 0) {
        const n = Math.round(spray * 90);
        for (let i = 0; i < n; i++) {
          const x = 70 + rnd(i) * 300, y = 260 + rnd(i + 31) * 560;
          ctx.save(); ctx.globalAlpha = .8; ctx.strokeStyle = muted(); ctx.lineWidth = lw(3);
          ctx.beginPath(); ctx.moveTo(x - 7, y - 7); ctx.lineTo(x + 7, y + 7); ctx.moveTo(x + 7, y - 7); ctx.lineTo(x - 7, y + 7); ctx.stroke(); ctx.restore();
        }
        label('151,000+ failed logons', CHIP[0], 210, ink(), null, spray);
        label('0 successful', CHIP[0], 210 + lh(), acc(), null, spray);
      }
      setGauge(true, mins, 'Minutes on the clock', c2 > .5 ? 'Microsoft and FBI' : 'CrowdStrike, vendor telemetry');
    });

    RIP.scene('intrusion', p => {
      const edge = seg(p, .02, .2), login = seg(p, .28, .45), gaps = seg(p, .53, .7), race = seg(p, .78, .95);
      drawPanes(q => q.g === 'face-L' ? { a: 1, g: .4 * race } : { a: 1 }, 1, 0);
      veil(edge);
      const EDGES = [[0, 'partner portal'], [7, 'mobile backend'], [3, 'legacy service'], [4, 'employee app']];
      EDGES.forEach(([i, n]) => {
        const [x, y] = N[i];
        ring(x, y, 36, mag(), edge * (1 - gaps));
        label(n, x + (x < CHIP[0] ? -46 : 46), y + 10, mag(), x < CHIP[0] ? 'right' : 'left', edge * (1 - login));
      });
      if (login > 0) {
        ['valid account', 'leaked key', 'no CVE needed'].forEach((n, i) => label(n, CHIP[0], 330 + i * lh(), i === 2 ? mag() : ink(), null, login * (1 - gaps)));
      }
      if (gaps > 0) {
        const bare = [2, 7, 9];
        for (let i = 0; i < 12; i++) {
          const x = 70 + (i % 3) * 78, y = 560 + Math.floor(i / 3) * 64, a = gaps * (1 - race * .7);
          box(x, y, 56, 40, css('--bg2'), css('--line'), a);
          if (!bare.includes(i)) ring(x + 28, y + 20, 30, acc(), a * .9, 4);
          else ring(x + 28, y + 20, 30 + 12 * Math.sin(t() * 3 + i), mag(), a * seg(gaps, .4, 1), 6);
        }
        label('no sensor = target', 187, 520, mag(), null, gaps * (1 - race));
      }
      if (race > 0) {
        const x0 = 120, x1 = 1140, sc = (x1 - x0) / 4, y1 = 60, y2 = 60 + lh() * 1.4;
        pipe([[x0, y1], [x0 + sc * 2.8 * race, y1]], mag(), lw(16), 1);
        pipe([[x0, y2], [x0 + sc * 1.6 * race, y2]], acc(), lw(16), 1);
        pipe([[x0 + sc * 1.6 * race, y2], [x0 + sc * 2.8 * race, y2]], acc(), lw(16), .5, [lw(10), lw(10)]);
        label('agent: admin < 3 h', x0 + sc * 2.8 * race, y1 + lh() * .9, mag(), 'right', race);
        label('your loop: still escalating', x0 + sc * 2.8 * race, y2 + lh() * .9, acc(), 'right', race);
      }
      setGauge(false);
    });

    RIP.scene('own-agents', p => {
      const busy = seg(p, .02, .3), same = seg(p, .36, .62), base = seg(p, .7, .95);
      const told = baseline ? base : 0, grey = same * (1 - told);
      drawPanes(faces(1 - grey, 1 - grey), 1, .3 * busy);
      veil(.5 * busy);   // the faces losing colour is the point, so only half
      N.forEach(([x, y], i) => {
        for (let j = 0; j < 3; j++) {
          const a = t() * (1 + j * .3) + i + j * 2.1;
          dot(x + Math.cos(a) * 44, y + Math.sin(a) * 44, 8, i === 6 && told > .5 ? mag() : acc(), busy);
        }
      });
      label('your agents', FACE_L[0], 120, acc(), null, busy * (1 - same));
      label('yours?', FACE_L[0], 120, ink(), null, grey);
      label('yours?', FACE_R[0], 120, ink(), null, grey);
      label('not yours', FACE_R[0], 120, mag(), null, told);
      if (!baseline) label('press the button', CHIP[0], 1030, muted(), null, base);
      setGauge(false);
    });

    RIP.scene('what-to-do', p => {
      const show = seg(p, .02, .4), clock = seg(p, .6, .95);
      drawPanes(faces(1, .4), 1, 0);
      veil(show * (1 - clock) + clock);
      const on = ctl.filter(Boolean).length;
      N.forEach(([x, y], i) => {
        const closed = i < 7 && ctl[i];
        ring(x, y, 36, closed ? acc() : mag(), show * (1 - clock * .6), closed ? 8 : 5);
        if (closed) box(x - 12, y - 10, 24, 20, acc(), acc(), show * (1 - clock * .6));
      });
      label('the one you missed', N[7][0] + 46, N[7][1] + 10, mag(), 'left', on === 7 ? show * (1 - clock) : 0);
      if (on === 0) label('press a control', CHIP[0], 1030, muted(), null, show * (1 - clock));
      ring(CHIP[0], CHIP[1], 470, css('--line'), clock * .9, 4);
      arc(470, clock, acc(), clock, 10);
      label('contain inside 3 h', CHIP[0], 210, acc(), null, clock);
      setGauge(false);
    });

    RIP.scene('the-end', p => {
      const e = seg(p, .3, .9);
      drawPanes(() => ({ a: 1 }), 1, .2 * e);
      setGauge(false);
    });
  });
})();
