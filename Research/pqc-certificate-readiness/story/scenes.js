/* No Longer a Drill: scenes for the RIP runtime (thinkinfosec-visuals).
 * Each RIP.scene draws the whole frame for progress p (0..1). Coordinates are in cover pixels (1000 x 1094). */
(() => {
  'use strict';
  RIP.init(k => {
    const { ctx, view, seg, css, now, reduced, label, pipe, drawPanes, setGauge, veil, lh } = k;
    const Z = { signet: [238, 626], lantern: [667, 513], archivist: [605, 520], tagged: [760, 530], untagged: [410, 530],
      scribe: [420, 190], forge: [740, 945], smith: [430, 960] };
    const step = () => Math.max(46, lh());
    const on = (p, a) => p >= a;
    // panes outside `keep` recede (grey, half strength) so the highlighted part carries the frame
    const focus = (keep, e) => drawPanes(q => keep.includes(q.g) ? { a: 1 } : { a: 1 - .45 * e, g: .8 * e }, 1, 0);
    const ring = (pt, r, col, a, w) => {
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w || 6; ctx.beginPath(); ctx.arc(pt[0], pt[1], r, 0, 7); ctx.stroke(); ctx.restore();
    };
    // a stacked column of labels; a dashed line runs from a label to the part of the picture it names
    const column = (items, x, y0) => items.forEach((it, i) => {
      if (!it.show) return;
      const y = y0 + i * step();
      if (it.to) pipe([[x, y - 14], it.to], it.col, 3 / view.s, .8, [10 / view.s, 8 / view.s]);
      label(it.t, x, y, it.col);
    });
    const bar = (x, y, w, h, col, fill, dash) => {
      ctx.save();
      ctx.globalAlpha = fill; ctx.fillStyle = col; if (fill) ctx.fillRect(x, y, w, h);
      ctx.globalAlpha = 1; ctx.strokeStyle = col; ctx.lineWidth = 4; if (dash) ctx.setLineDash(dash); ctx.strokeRect(x, y, w, h);
      ctx.restore();
    };
    // tag positions on the shelves: tagged side first, then the untagged side as the inventory spreads
    const TAGS = [];
    for (const [x0, x1] of [[660, 860], [310, 510]]) for (let y = 345; y <= 735; y += 65) for (let x = x0; x <= x1; x += 50) TAGS.push([x, y]);

    RIP.scene('question', () => { drawPanes(() => ({ a: 1 }), 1, 0); setGauge(false); });

    RIP.scene('warning', p => {
      const e = seg(p, 0, .25);
      focus(['signet', 'crack', 'lectern'], e * .9);
      veil(.45 * e);
      const pulse = reduced ? 1 : .75 + .25 * Math.sin(now() / 380);
      ring(Z.signet, 95, css('--mag-ink'), pulse);
      column([
        { t: 'RSA and ECC: the old signet', show: true, col: css('--mag-ink'), to: Z.signet },
        { t: 'no public break', show: on(p, .9), col: css('--ink') },
        { t: 'findings disclosed privately', show: on(p, .9), col: css('--gold') },
      ], 560, 860);
      setGauge(false);
    });

    RIP.scene('week', p => {
      focus([], .9);
      veil(1);
      const ev = [
        ['28 Nov · RSA-2048 rumours', css('--muted'), 0],
        ['30 Nov · lattice papers', css('--muted'), 0],
        ['2 Dec · NSA advisory', css('--ink'), 0],
        ['2 Dec · joint statement', css('--acc-ink'), 0],
        ['3 Dec · Cloudflare: 2027', css('--acc-ink'), 1],
        ['1 Jan · CNSA 2.0 gate, 30 days on', css('--mag-ink'), 1],
      ];
      const half = on(p, .9) ? 1 : 0;
      ev.forEach(([t, col, b], i) => { if (b <= half) label(t, 500, 300 + i * step(), col); });
      setGauge(false);
    });

    RIP.scene('clock', p => {
      focus([], .9);
      veil(1);
      const X0 = 110, U = 120, mag = css('--mag-ink'), acc = css('--acc-ink');
      const dl = [1, 2, 1], mg = [1, .75, 1.25, 1.5, 2];
      const gA = seg(p, .05, .45) * 4, gB = seg(p, .55, .95) * 6.5;
      label('published deadlines', 500, 380, mag);
      let x = 0;
      dl.forEach(d => { const w = Math.max(0, Math.min(d, gA - x)); if (w > 0) bar(X0 + x * U, 410, w * U, 56, mag, .18); x += d; });
      const fx = X0 + 4 * U;
      pipe([[fx, 400], [fx, 700]], css('--ink'), 3 / view.s, 1, [8 / view.s, 7 / view.s]);
      if (gA >= 4) label('dashed line: 2030 deadline', 500, 730 + step() * .4, css('--ink'));
      if (on(p, .55)) {
        label('a typical migration', 500, 560, acc);
        x = 0;
        mg.forEach((d, i) => { const w = Math.max(0, Math.min(d, gB - x)); if (w > 0) bar(X0 + x * U, 590, w * U, 56, acc, i === 4 ? 0 : .18, i === 4 ? [12, 10] : null); x += d; });
        if (gB >= 6.5) label('firmware and OT: past 2030', 500, 730 + step() * 1.4, css('--gold'));
      }
      setGauge(false);
    });

    RIP.scene('inventory', p => {
      focus(['archivist', 'lantern', 'shelves-tagged', 'shelves-untagged'], seg(p, 0, .2) * .8);
      veil(.35);
      const n = on(p, .55) ? Math.round(seg(p, .55, .95) * TAGS.length) : Math.round(TAGS.length * .35);
      ctx.save(); ctx.fillStyle = css('--acc-ink');
      TAGS.slice(0, n).forEach(([x, y]) => { ctx.fillRect(x - 9, y - 6, 18, 12); });
      ctx.restore();
      ring(Z.lantern, 46, css('--acc-ink'), 1, 5);
      column([
        { t: 'inventory first', show: true, col: css('--acc-ink'), to: Z.lantern },
        { t: 'key · signature · issuer · expiry', show: on(p, .55), col: css('--ink') },
      ], 500, 860);
      const g = on(p, .55) ? Math.round(166 * seg(p, .55, .9)) : 0;
      setGauge(on(p, .55), g, 'Certificates found', 'CrowdStrike demo tenant');
    });

    RIP.scene('lantern', p => {
      focus(['lantern', 'archivist'], .9);
      veil(.5);
      ring(Z.lantern, 56, css('--acc-ink'), 1);
      column([
        { t: 'Falcon Insight XDR: the sensor', show: true, col: css('--ink'), to: Z.lantern },
        { t: 'Falcon for IT: the add-on', show: on(p, .3), col: css('--acc-ink') },
        { t: 'Next-Gen SIEM: the dashboards', show: on(p, .6), col: css('--acc-ink') },
      ], 500, 820);
      setGauge(false);
    });

    RIP.scene('reach', p => {
      const second = on(p, .55);
      focus(second ? [] : ['scribe', 'signet', 'crack', 'lectern', 'forge', 'smith', 'shelves-tagged'], .8);
      veil(second ? 1 : .45);
      if (!second) {
        ring(Z.tagged, 150, css('--acc-ink'), 1);
        ring(Z.scribe, 110, css('--mag-ink'), 1);
        ring(Z.signet, 90, css('--mag-ink'), 1);
        ring(Z.forge, 110, css('--mag-ink'), 1);
        column([
          { t: 'sensor: endpoints, servers', show: true, col: css('--acc-ink'), to: Z.tagged },
          { t: 'SaaS, partner APIs', show: true, col: css('--mag-ink'), to: Z.scribe },
          { t: 'KMS, HSM, private CA', show: true, col: css('--mag-ink'), to: Z.signet },
          { t: 'firmware and OT', show: true, col: css('--mag-ink'), to: Z.forge },
        ], 560, 360);
      } else {
        column([
          { t: 'in between', show: true, col: css('--ink') },
          { t: 'cloud edge: your TLS policy', show: true, col: css('--gold') },
          { t: 'Kubernetes: nodes, not mesh certs', show: true, col: css('--gold') },
        ], 500, 470);
      }
      setGauge(false);
    });

    RIP.scene('signet', p => {
      focus(['smith', 'forge'], seg(p, 0, .2) * .9);
      veil(.45);
      const glow = reduced ? 1 : .7 + .3 * Math.sin(now() / 300);
      ring([470, 1000], 70, css('--acc-ink'), glow);
      const second = on(p, .55);
      column(second ? [
        { t: 'load balancer PQ: opt-in', show: true, col: css('--gold') },
        { t: 'your side to switch on', show: true, col: css('--mag-ink') },
      ] : [
        { t: 'ML-KEM, ML-DSA', show: true, col: css('--acc-ink'), to: [470, 1000] },
        { t: 'in cloud KMS today', show: true, col: css('--ink') },
        { t: 'Google, Microsoft: 2029', show: true, col: css('--ink') },
      ], 500, 380);
      setGauge(false);
    });

    RIP.scene('close', () => { drawPanes(() => ({ a: 1 }), 1, 0); setGauge(false); });
  });
})();
