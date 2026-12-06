/* Falcon AI Gateway, one steppable figure.
 * Requests from apps and agents flow through the gateway to model providers. Inside the gateway: the policy engine
 * and the token meter. The AI Kill Switch sits outside both gateways: it is a Guardian console action that writes block
 * rules into the gateway collectors' policies. Behaviour follows CrowdStrike's Falcon Guardian documentation as cited in the
 * article; the traffic, token counts and budget cap are an illustrative simulation, not a measured run. */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // light-theme tokens from thinkinfosec-style
  const C = { ink: '#0D1F3C', muted: '#586579', line: '#D6DDE8', soft: '#F5F8FB', bd: 'rgba(13,31,60,0.09)', teal: '#0097A7', tealInk: '#007A89',
    mag: '#FF2D78', magInk: '#C70F57', amber: '#E09F1F', amberInk: '#8A5A00', grey: '#8793A6' };
  const FONT = "Inter, -apple-system, 'Segoe UI', sans-serif";

  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const txt = (parent, x, y, s, attrs = {}) => {
    const t = el('text', Object.assign({ x, y, fill: C.ink, 'font-size': 13, 'font-family': FONT }, attrs), parent);
    t.textContent = s; return t;
  };
  const cap = (parent, x, y, s, attrs = {}) => txt(parent, x, y, s.toUpperCase(), Object.assign({ 'font-size': 10, 'font-weight': 700, 'letter-spacing': 1.6, fill: C.muted }, attrs));
  const tag = (parent, x, y, s, color, dot) => { el('circle', { cx: x + 4, cy: y - 3.5, r: 3.5, fill: dot || color || C.muted }, parent); return cap(parent, x + 13, y, s, { fill: color || C.muted }); };

  const W = 960, H = 470;
  const SRC_R = 176, GW_L = 330, GW_R = 630, PROV_L = 806, P_GW_L = 384, P_GW_R = 576;
  const LANES = [
    { id: 'a', kind: 'APP', src: 'Team A app', dst: 'OpenAI', y: 128, via: 'falcon' },
    { id: 'b', kind: 'APP', src: 'Team B app', dst: 'Anthropic', y: 188, via: 'falcon' },
    { id: 'c', kind: 'AGENT', src: 'Support agent', dst: 'Gemini', y: 248, via: 'falcon' },
    { id: 'd', kind: 'APP', src: 'Internal app', dst: 'Gemini', y: 420, via: 'partner' },
  ];
  const BUDGET = 100;

  const STEPS = [
    { key: 'none', label: 'No policy', mode: ['No policy assigned', C.grey],
      head: 'Traffic flows, nothing is inspected.',
      body: 'Falcon AI Gateway does no inspection until a policy is assigned. Every request reaches its provider, including the prompt that should have raised a finding.' },
    { key: 'alert', label: 'Alert', mode: ['Policy: alert', C.amber],
      head: 'The policy says alert, so the gateway alerts.',
      body: 'With detectors set to alert, the flagged prompt raises a finding in Guardian and is still delivered. This is how my lab was configured: six prompts flagged and alerted, exactly as the policy said.' },
    { key: 'enforce', label: 'Block', mode: ['Policy: block', C.mag],
      head: 'Same prompt, block policy: HTTP 403.',
      body: 'Switch the detector to block and the same prompt stops at the gateway with an HTTP 403. Clean requests on the same route keep flowing.' },
    { key: 'budget', label: 'Budget cap', mode: ['Policy: block', C.mag],
      head: 'Team B reaches its budget: HTTP 429.',
      body: 'The gateway records token usage per team, app, user and model in one place, rather than relying on provider bills or agent self-reporting. When Team B hits its cap in enforce mode, its requests get an HTTP 429 and everyone else carries on.' },
    { key: 'kill', label: 'Kill Switch', mode: ['Policy: block', C.mag],
      head: 'One console action, every gateway on the policy.',
      body: 'The AI Kill Switch is an action in the Guardian console, not part of either gateway. It writes a block rule for a model or provider, here Gemini, into the policies of the gateway collectors you select, so every collector on those policies stops that traffic. Both Gemini routes stop at once. OpenAI and Anthropic keep flowing.' },
  ];

  function build(host) {
    let root = host;
    root.classList.add('sb');
    root.textContent = '';
    const card = document.createElement('div'); card.className = 'sb-card'; root.appendChild(card);
    const kick = document.createElement('p'); kick.className = 'sb-kicker'; const kd = document.createElement('span'); kd.className = 'sb-dot'; kick.appendChild(kd); kick.appendChild(document.createTextNode('ThinkInfoSec · Interactive')); card.appendChild(kick);
    const ttl = document.createElement('h3'); ttl.className = 'sb-title'; ttl.textContent = 'Same traffic, five gateway configurations'; card.appendChild(ttl);
    const sub = document.createElement('p'); sub.className = 'sb-sub'; sub.textContent = 'Requests flow from apps and agents, through the gateway, to the model providers. Step through what the gateway does with them.'; card.appendChild(sub);
    root = card;
    const head = document.createElement('div'); head.className = 'sb-head'; root.appendChild(head);
    const steps = document.createElement('div'); steps.className = 'sb-steps'; steps.setAttribute('role', 'group'); steps.setAttribute('aria-label', 'Gateway configuration'); head.appendChild(steps);
    const replay = document.createElement('button'); replay.type = 'button'; replay.className = 'sb-replay'; replay.textContent = reduce ? 'Motion off' : 'Replay'; replay.disabled = reduce; head.appendChild(replay);

    const scroller = document.createElement('div'); scroller.className = 'sb-scroll'; scroller.tabIndex = 0;
    scroller.setAttribute('aria-label', 'Gateway diagram, scrolls sideways on small screens'); root.appendChild(scroller);
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Requests from three apps and an agent pass through Falcon AI Gateway, or a third-party gateway, to OpenAI, Anthropic and Gemini' }, scroller);

    cap(svg, 24, 40, 'Apps & agents');
    cap(svg, GW_L, 40, 'Control point');
    cap(svg, PROV_L, 40, 'Model providers');

    // routes
    const routeLayer = el('g', {}, svg);
    LANES.forEach((l) => {
      const l1 = l.via === 'falcon' ? GW_L : P_GW_L, r1 = l.via === 'falcon' ? GW_R : P_GW_R;
      el('line', { x1: SRC_R, y1: l.y, x2: l1, y2: l.y, stroke: C.line, 'stroke-width': 2 }, routeLayer);
      el('line', { x1: r1, y1: l.y, x2: PROV_L, y2: l.y, stroke: C.line, 'stroke-width': 2 }, routeLayer);
      el('path', { d: `M${PROV_L - 8} ${l.y - 5} L${PROV_L} ${l.y} L${PROV_L - 8} ${l.y + 5}`, fill: 'none', stroke: C.grey, 'stroke-width': 2 }, routeLayer);
    });

    // packets sit under the gateway panels, so they disappear while being processed
    const packetLayer = el('g', {}, svg);

    // source and provider cards
    LANES.forEach((l) => {
      el('rect', { x: 24, y: l.y - 24, width: SRC_R - 24, height: 48, rx: 16, fill: '#fff', stroke: C.bd, 'stroke-width': 1, class: 'sb-node' }, svg);
      tag(svg, 38, l.y - 5, l.kind, C.muted, C.grey);
      txt(svg, 38, l.y + 13, l.src, { 'font-weight': 700, fill: C.ink });
      el('rect', { x: PROV_L, y: l.y - 24, width: 130, height: 48, rx: 16, fill: '#fff', stroke: C.bd, 'stroke-width': 1, class: 'sb-node' }, svg);
      tag(svg, PROV_L + 14, l.y - 5, 'LLM API', C.muted, C.ink);
      txt(svg, PROV_L + 14, l.y + 13, l.dst, { 'font-weight': 700, fill: C.ink });
    });

    // Falcon AI Gateway panel
    const gw = el('g', {}, svg);
    el('rect', { x: GW_L, y: 58, width: GW_R - GW_L, height: 232, rx: 28, fill: '#EAF7F9', stroke: 'rgba(0,151,167,0.28)', 'stroke-width': 1, class: 'sb-gwp' }, gw);
    tag(gw, GW_L + 16, 82, 'Falcon AI Gateway', C.tealInk, C.teal);
    txt(gw, GW_R - 16, 82, 'Falcon Guardian', { fill: C.muted, 'font-size': 11, 'text-anchor': 'end' });

    const MX = GW_L + 14, MW = GW_R - GW_L - 28;
    const module = (y, h, title) => {
      el('rect', { x: MX, y, width: MW, height: h, rx: 16, fill: '#fff', stroke: C.bd, 'stroke-width': 1, class: 'sb-node' }, gw);
      cap(gw, MX + 12, y + 18, title, { fill: C.muted, 'font-size': 9.5 });
    };
    // policy engine
    module(104, 64, 'Policy engine');
    const modeDot = el('circle', { cx: MX + 18, cy: 148, r: 5, fill: C.grey }, gw);
    const modeTxt = txt(gw, MX + 30, 152, '', { 'font-weight': 700, 'font-size': 13 });
    txt(gw, MX + MW - 12, 152, '12 detectors', { 'font-size': 11.5, fill: C.muted, 'text-anchor': 'end' });
    // token meter
    module(178, 92, 'Token meter');
    const meter = {};
    [['a', 'Team A'], ['b', 'Team B'], ['c', 'Agent']].forEach(([id, name], i) => {
      const y = 206 + i * 20;
      txt(gw, MX + 12, y + 8, name, { 'font-size': 11, fill: C.muted });
      el('rect', { x: MX + 70, y, width: 150, height: 9, rx: 4.5, fill: C.soft, stroke: C.line }, gw);
      meter[id] = { bar: el('rect', { x: MX + 70, y, width: 0, height: 9, rx: 4.5, fill: C.teal }, gw),
        val: txt(gw, MX + MW - 12, y + 8, '', { 'font-size': 11, fill: C.muted, 'text-anchor': 'end', 'font-family': 'ui-monospace, monospace' }) };
    });
    const capMark = el('line', { x1: MX + 70 + 150, x2: MX + 70 + 150, y1: 222, y2: 239, stroke: C.magInk, 'stroke-width': 2, opacity: 0 }, gw);
    const capTxt = txt(gw, MX + 70 + 150, 252, 'budget', { 'font-size': 9.5, fill: C.magInk, 'text-anchor': 'middle', 'font-weight': 700, opacity: 0 });

    // third-party gateway panel
    const pg = el('g', {}, svg);
    el('rect', { x: P_GW_L, y: 392, width: P_GW_R - P_GW_L, height: 56, rx: 24, fill: '#F7F9FC', stroke: C.bd, 'stroke-width': 1, class: 'sb-node' }, pg);
    txt(pg, P_GW_L + 14, 414, 'Third-party gateway', { 'font-weight': 700, 'font-size': 12.5 });
    const pgSub = txt(pg, P_GW_L + 14, 433, 'Kong · Apigee · LiteLLM · Portkey …', { 'font-size': 11, fill: C.muted });
    // AI Kill Switch: a Guardian console action, outside both gateways, that writes block rules into their policies
    const KX = GW_L + 10, KW = GW_R - GW_L - 20, MID = (GW_L + GW_R) / 2;
    const rule = el('path', { d: `M${MID} 290 V304 M${MID} 360 V392`, stroke: C.mag, 'stroke-width': 2, 'stroke-dasharray': '4 3', fill: 'none', opacity: 0 }, svg);
    const ks = el('g', {}, svg);
    el('rect', { x: KX, y: 304, width: KW, height: 56, rx: 18, fill: '#fff', stroke: 'rgba(13,31,60,0.22)', 'stroke-width': 1, 'stroke-dasharray': '5 4', class: 'sb-node' }, ks);
    cap(ks, KX + 12, 322, 'AI Kill Switch · Guardian console', { fill: C.muted, 'font-size': 9.5 });
    const kTrack = el('rect', { x: KX + 12, y: 331, width: 34, height: 18, rx: 9, fill: C.line }, ks);
    const kKnob = el('circle', { cx: KX + 21, cy: 340, r: 7, fill: '#fff', stroke: C.grey }, ks);
    const kTxt = txt(ks, KX + 56, 345, '', { 'font-weight': 700, 'font-size': 12.5 });
    const ruleTxt = txt(svg, MID + 10, 380, 'Block rule written to both gateway policies', { 'font-size': 10.5, fill: C.magInk, 'font-weight': 700, opacity: 0 });

    // decision chips at each gateway exit
    const chips = {};
    LANES.forEach((l) => {
      const x = (l.via === 'falcon' ? GW_R : P_GW_R) + 14;
      const g = el('g', { opacity: 0 }, svg);
      const r = el('rect', { x, y: l.y - 25, width: 64, height: 18, rx: 9, fill: '#fff', stroke: C.mag }, g);
      const t = txt(g, x + 32, l.y - 12, '', { 'font-size': 10.5, 'font-weight': 700, 'text-anchor': 'middle', 'font-family': 'ui-monospace, monospace' });
      chips[l.id] = { g, r, t, timer: 0 };
    });

    // packets: two per route; the first packet on Team B's route carries a prompt that trips a detector
    const packets = [];
    LANES.forEach((l) => [0, 1].forEach((k) => {
      const c = el('circle', { r: 5, fill: C.teal }, packetLayer);
      packets.push({ lane: l, c, k, x: SRC_R + k * 300, dead: 0 });
    }));

    const status = document.createElement('div'); status.className = 'sb-status'; status.setAttribute('aria-live', 'polite'); root.appendChild(status);
    const sh = document.createElement('p'); sh.className = 'sb-status-head'; status.appendChild(sh);
    const sbody = document.createElement('p'); status.appendChild(sbody);
    const log = document.createElement('ul'); log.className = 'sb-log'; log.setAttribute('aria-label', 'Gateway log'); root.appendChild(log);
    const foot = document.createElement('div'); foot.className = 'sb-foot'; root.appendChild(foot);
    const leg = document.createElement('div'); leg.className = 'sb-legend'; foot.appendChild(leg);
    [['req', 'Request'], ['bad', 'Prompt that trips a detector'], ['alert', 'Alerted, delivered'], ['stop', 'Stopped: 403, 429 or Kill Switch']].forEach(([k, t]) => { const i = document.createElement('span'); i.className = 'sb-leg'; const m = document.createElement('span'); m.className = 'sb-mk sb-mk-' + k; i.appendChild(m); i.appendChild(document.createTextNode(t)); leg.appendChild(i); });
    const src = document.createElement('p'); src.className = 'sb-src'; src.textContent = 'Behaviour per CrowdStrike Falcon Guardian documentation. Traffic, token counts and the budget cap are an illustrative simulation.'; foot.appendChild(src);

    const state = { step: 0, tokens: { a: 0, b: 0, c: 0 } };
    const key = () => STEPS[state.step].key;
    const logLine = (s, tone) => {
      const li = document.createElement('li'); li.textContent = s; if (tone) li.className = tone;
      log.prepend(li); while (log.children.length > 4) log.lastChild.remove();
    };
    const chip = (id, label, tone, hold) => {
      const ch = chips[id]; clearTimeout(ch.timer);
      ch.t.textContent = label; ch.t.setAttribute('fill', tone === 'amber' ? C.amberInk : C.magInk);
      ch.r.setAttribute('stroke', tone === 'amber' ? C.amber : C.mag);
      ch.g.setAttribute('opacity', 1);
      if (!hold) ch.timer = setTimeout(() => ch.g.setAttribute('opacity', 0), 1100);
    };
    const drawMeter = () => ['a', 'b', 'c'].forEach((id) => {
      const v = state.tokens[id];
      meter[id].bar.setAttribute('width', Math.min(150, (v / BUDGET) * 150));
      meter[id].bar.setAttribute('fill', id === 'b' && key() === 'budget' && v >= BUDGET ? C.mag : C.teal);
      meter[id].val.textContent = (v * 37).toLocaleString('en-NZ');
    });
    const isBad = (pk) => pk.lane.id === 'b' && pk.k === 0 && ['none', 'alert', 'enforce'].includes(key());
    const blocked = (pk) => (key() === 'enforce' && isBad(pk)) || (key() === 'budget' && pk.lane.id === 'b' && state.tokens.b >= BUDGET) || (key() === 'kill' && pk.lane.dst === 'Gemini');

    function setStep(i) {
      state.step = i; const st = STEPS[i];
      [...steps.children].forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      sh.textContent = st.head; sbody.textContent = st.body;
      log.textContent = '';
      modeTxt.textContent = st.mode[0]; modeDot.setAttribute('fill', st.mode[1]);
      Object.values(chips).forEach((ch) => { clearTimeout(ch.timer); ch.g.setAttribute('opacity', 0); });
      state.tokens = { a: 34, b: st.key === 'budget' ? 82 : 46, c: 28 };
      const killOn = st.key === 'kill';
      capMark.setAttribute('opacity', st.key === 'budget' ? 1 : 0); capTxt.setAttribute('opacity', st.key === 'budget' ? 1 : 0);
      kTrack.setAttribute('fill', killOn ? C.mag : C.line);
      kKnob.setAttribute('cx', killOn ? KX + 37 : KX + 21); kKnob.setAttribute('stroke', killOn ? C.magInk : C.grey);
      kTxt.textContent = killOn ? 'Engaged: block provider Gemini' : 'Armed, not engaged'; kTxt.setAttribute('fill', killOn ? C.magInk : C.muted);
      rule.setAttribute('opacity', killOn ? 1 : 0); ruleTxt.setAttribute('opacity', killOn ? 1 : 0);
      pgSub.textContent = killOn ? 'Kill Switch rule applied' : 'Kong · Apigee · LiteLLM · Portkey …';
      pgSub.setAttribute('fill', killOn ? C.magInk : C.muted);
      if (killOn) { chip('c', 'BLOCKED', 'mag', true); chip('d', 'BLOCKED', 'mag', true); logLine('AI Kill Switch engaged in the Guardian console: block rule for provider Gemini written to the selected gateway policies', 'mag'); }
      packets.forEach((pk) => {
        pk.x = SRC_R + pk.k * 300 + (pk.lane.id === 'b' && pk.k === 0 ? 40 : 0); pk.dead = 0;
        pk.c.setAttribute('fill', isBad(pk) ? '#fff' : C.teal);
        pk.c.setAttribute('stroke', isBad(pk) ? C.mag : 'none'); pk.c.setAttribute('stroke-width', isBad(pk) ? 3 : 0);
        pk.c.setAttribute('opacity', 1);
      });
      drawMeter();
      if (reduce) staticFrame();
    }

    function onEnter(pk) {
      if (pk.lane.id !== 'd') { state.tokens[pk.lane.id] = Math.min(BUDGET, state.tokens[pk.lane.id] + (pk.lane.id === 'b' ? 6 : 4)); drawMeter(); }
    }
    function onExit(pk) {
      const k = key();
      if (isBad(pk) && k === 'none') logLine('Prompt delivered · no policy assigned, not inspected');
      if (isBad(pk) && k === 'alert') { chip('b', 'ALERT', 'amber'); logLine('Finding: Malicious Prompt · Alerted · delivered', 'amber'); }
      if (isBad(pk) && k === 'enforce') { chip('b', '403', 'mag'); logLine('Finding: Malicious Prompt · Blocked · HTTP 403', 'mag'); }
      if (k === 'budget' && pk.lane.id === 'b' && state.tokens.b >= BUDGET) { chip('b', '429', 'mag', true); logLine('Team B budget reached · HTTP 429', 'mag'); }
    }

    function staticFrame() {
      const k = key();
      packets.forEach((pk) => {
        pk.x = blocked(pk) ? (pk.lane.via === 'falcon' ? GW_R : P_GW_R) - 2 : PROV_L - 40 - pk.k * 60;
        pk.c.setAttribute('cx', pk.x); pk.c.setAttribute('cy', pk.lane.y);
      });
      if (k === 'alert') { chip('b', 'ALERT', 'amber', true); logLine('Finding: Malicious Prompt · Alerted · delivered', 'amber'); }
      if (k === 'enforce') { chip('b', '403', 'mag', true); logLine('Finding: Malicious Prompt · Blocked · HTTP 403', 'mag'); }
      if (k === 'budget') { state.tokens.b = BUDGET; drawMeter(); chip('b', '429', 'mag', true); logLine('Team B budget reached · HTTP 429', 'mag'); }
    }

    let last = 0, raf = 0, running = false;
    function tick(now) {
      const dt = Math.min(50, now - (last || now)); last = now;
      packets.forEach((pk) => {
        const l1 = pk.lane.via === 'falcon' ? GW_L : P_GW_L, r1 = pk.lane.via === 'falcon' ? GW_R : P_GW_R;
        if (pk.dead) {
          pk.dead += dt;
          if (pk.dead > 900) { pk.dead = 0; pk.x = SRC_R; pk.c.setAttribute('opacity', 1); }
        } else {
          const prev = pk.x;
          pk.x += dt * (pk.x > l1 && pk.x < r1 ? 0.2 : 0.12);
          if (prev < l1 && pk.x >= l1) onEnter(pk);
          if (prev < r1 && pk.x >= r1) {
            onExit(pk);
            if (blocked(pk)) { pk.x = r1 - 2; pk.dead = 1; pk.c.setAttribute('opacity', 0); }
          }
          if (pk.x > PROV_L - 6) pk.x = SRC_R;
        }
        pk.c.setAttribute('cx', pk.x); pk.c.setAttribute('cy', pk.lane.y);
      });
      if (running) raf = requestAnimationFrame(tick);
    }

    STEPS.forEach((st, i) => {
      const b = document.createElement('button'); b.type = 'button';
      const n = document.createElement('span'); n.textContent = String(i + 1); b.appendChild(n);
      b.appendChild(document.createTextNode(st.label));
      b.addEventListener('click', () => setStep(i));
      steps.appendChild(b);
    });
    replay.addEventListener('click', () => setStep(state.step));

    setStep(0);
    if (reduce) return;
    const start = () => { if (!running) { running = true; last = 0; raf = requestAnimationFrame(tick); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? start() : stop()))).observe(root);
    else start();
  }

  document.querySelectorAll('[data-sb]').forEach(build);
})();
