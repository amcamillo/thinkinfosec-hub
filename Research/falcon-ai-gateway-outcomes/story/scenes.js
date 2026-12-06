/* Why AI Gateways after all? Scenes for the RIP runtime (thinkinfosec-visuals).
 * Each RIP.scene draws the whole frame for progress p (0..1). Coordinates are in cover pixels (1354 x 1161). */
(() => {
  'use strict';
  RIP.init(k => {
    const { ctx, view, seg, css, now, reduced, label, card, pipe, along, drawPanes, setGauge, veil, lh } = k;
    const Z = { instrument: [487, 372], levers: [705, 395], lever: [765, 385], man: [905, 390], hoop: [1045, 676], rod: [585, 562] };
    const TRACKS = [
      [[170, 1090], [300, 950], [470, 800], [600, 690], [625, 665]],
      [[575, 1100], [600, 900], [618, 700], [625, 665]],
      [[1075, 1100], [900, 950], [760, 800], [660, 690], [625, 665]],
    ];
    const step = () => Math.max(52, lh());
    const on = (p, a) => p >= a;
    // panes outside `keep` recede (grey, half strength) so the highlighted part carries the frame
    const focus = (keep, e) => drawPanes(q => keep.includes(q.g) ? { a: 1 } : { a: 1 - .45 * e, g: .8 * e }, 1, 0);
    const ring = (pt, r, col, a) => {
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(pt[0], pt[1], r, 0, 7); ctx.stroke(); ctx.restore();
    };
    // a stacked column of labels in the lower middle; lines run from each label to the part of the picture it names
    const column = (items, x, y0) => items.forEach((it, i) => {
      if (!it.show) return;
      const y = y0 + i * step();
      if (it.to) pipe([[x, y - 14], it.to], it.col, 3 / view.s, .8, [10 / view.s, 8 / view.s]);
      label(it.t, x, y, it.col);
    });
    const dots = (n, col, speed, a) => {
      const t = reduced ? 0 : now() / speed;
      ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = a;
      TRACKS.forEach((tr, ti) => { for (let i = 0; i < n; i++) {
        const f = ((i / n + t + ti * .31) % 1), [x, y] = along(tr, f);
        ctx.beginPath(); ctx.arc(x, y, 9 + 5 * (1 - f), 0, 7); ctx.fill(); } });
      ctx.restore();
    };

    RIP.scene('question', p => {
      drawPanes(() => ({ a: 1 }), 1, 0);
      setGauge(false);
    });

    RIP.scene('lab', p => {
      drawPanes(() => ({ a: 1 }), 1, 0);
      veil(.75);
      const n = Math.round(seg(p, .02, .3) * 9), alert = Math.round(seg(p, .35, .65) * 6);
      for (let i = 0; i < 9; i++) {
        if (i >= n) continue;
        const x = 200 + i * 123, y = 700;
        k.doc(x, y, 76, 54, { a: 1, rot: (i % 3 - 1) * .05, ring: i < alert ? css('--mag-ink') : null });
      }
      const y0 = 800;
      if (n >= 9) label('9 requests', 677, y0, css('--ink'));
      if (alert >= 6) label('6 prompts alerted', 677, y0 + step(), css('--mag-ink'));
      if (on(p, .95)) label('alert, per policy', 677, y0 + 2 * step(), css('--acc-ink'));
      setGauge(false);
    });

    RIP.scene('one-point', p => {
      const e = seg(p, .05, .3);
      focus(['instrument', 'levers', 'lever', 'signalman', 'token', 'rod', 'arms'], e * .6);
      veil(.3 * e);
      const s = seg(p, .45, .95) * 4;
      const col = css('--acc-ink'), mag = css('--mag-ink');
      if (p < .4) {
        label('apps and agents', 677, 1110, css('--ink'), null, 1);
        label('model providers', 625, 640, css('--ink'), null, 1);
      }
      ctx.save();
      const c = [css('--acc-ink'), css('--acc-ink'), css('--gold'), css('--mag-ink')];
      [Z.instrument, Z.levers, Z.hoop, Z.rod].forEach((pt, i) => { if (s > i + .5) ring(pt, i === 1 ? 110 : 70, c[i], 1); });
      ctx.restore();
      column([
        { t: 'usage and spend', show: s > .5, col, to: Z.instrument },
        { t: 'data protection', show: s > 1.5, col, to: Z.levers },
        { t: 'identity and keys', show: s > 2.5, col: css('--gold'), to: Z.hoop },
        { t: 'incident cutoff', show: s > 3.5, col: mag, to: Z.rod },
      ], 677, 880);
      setGauge(false);
    });

    RIP.scene('keys', p => {
      focus(['token', 'signalman'], .9);
      veil(.5);
      ring(Z.hoop, 80, css('--gold'), 1);
      const a = on(p, .45);
      column([
        { t: 'one key per app or person', show: true, col: css('--gold'), to: Z.hoop },
        { t: 'app keys: 90 days', show: a, col: css('--ink') },
        { t: 'users: Entra ID SCIM', show: a, col: css('--acc-ink') },
        { t: 'user: unknown (my lab)', show: on(p, .95), col: css('--muted') },
      ], 677, 880);
      setGauge(false);
    });

    RIP.scene('policy', p => {
      focus(['levers', 'lever'], .9);
      veil(.45);
      ring(Z.levers, 125, css('--acc-ink'), 1);
      column([
        { t: 'one policy engine', show: true, col: css('--ink'), to: Z.levers },
        { t: '403: block', show: on(p, .45), col: css('--mag-ink') },
        { t: '429: budget or rate cap', show: on(p, .45), col: css('--gold') },
      ], 677, 880);
      setGauge(false);
    });

    RIP.scene('tokens', p => {
      focus(['instrument', 'token'], seg(p, 0, .2) * .9);
      veil(.4);
      const metered = on(p, .5);
      dots(7, metered ? css('--acc-ink') : css('--muted'), 5000, 1);
      const col = metered ? css('--acc-ink') : css('--muted');
      if (!metered) {
        label('no neutral meter', 677, 800, css('--muted'));
        label('billing APIs + self-reports', 677, 800 + step(), css('--muted'));
      } else {
        ring(Z.instrument, 95, css('--acc-ink'), 1);
        label('counted at the source', 677, 800, css('--acc-ink'));
        label('team · user · app · model · provider', 677, 800 + step(), css('--ink'));
      }
      if (on(p, .95)) {
        card(70, 20, [['HTTP 429', css('--mag-ink')], ['budget cap hit', css('--ink')]], { stroke: css('--mag-ink') });
      }
      const g = p < .4 ? 0 : p < .75 ? Math.round(262 * seg(p, .4, .7)) : 262;
      setGauge(metered, g, 'Tokens counted', 'my lab, 3 December');
    });

    RIP.scene('kill', p => {
      focus(['rod', 'lever', 'arms'], .9);
      veil(.4);
      const pulse = reduced ? 1 : .7 + .3 * Math.sin(now() / 350), m = css('--mag-ink');
      const e = seg(p, .15, .6);
      const rod = [[765, 340], [860, 430], [870, 562], [300, 562]];
      pipe(rod, m, 26, .22 * pulse * e, null);
      pipe(rod, m, 8, .9 * e, null);
      [[345, 615], [640, 615], [925, 615]].forEach(pt => ring(pt, 62, m, e));
      ring(Z.lever, 55, m, 1);
      column([
        { t: 'one console action', show: true, col: m, to: Z.lever },
        { t: 'every gateway on the policy', show: on(p, .45), col: css('--ink') },
        { t: '3 named roles to press it', show: on(p, .95), col: css('--gold') },
      ], 677, 880);
      setGauge(false);
    });

    RIP.scene('limits', p => {
      focus([], .9);
      veil(.6);
      const m = css('--mag-ink');
      // traffic that never goes under the box
      const bypass = [[[60, 1010], [330, 1040], [677, 1060], [1000, 1040], [1290, 1010]]];
      if (p < .6) {
        pipe(bypass[0], css('--muted'), 5, 1, [14, 12]);
        column([
          { t: 'ChatGPT in a browser', show: true, col: css('--ink') },
          { t: 'Claude Code on a laptop', show: on(p, .25), col: css('--ink') },
          { t: 'a pod calling a self-hosted model', show: on(p, .45), col: css('--ink') },
        ], 677, 730);
      } else {
        pipe([[300, 400], [1100, 400]], css('--acc-ink'), 7, 1, [18, 12]);
        column([
          { t: 'streamed output: not inspected', show: true, col: m },
          { t: 'Kong, TrueFoundry: same', show: on(p, .8), col: css('--ink') },
          { t: 'Portkey: fails open on timeout', show: on(p, .95), col: css('--gold') },
        ], 677, 760);
      }
      setGauge(false);
    });

    RIP.scene('close', p => {
      drawPanes(() => ({ a: 1 }), 1, 0);
      setGauge(false);
    });
  });
})();
