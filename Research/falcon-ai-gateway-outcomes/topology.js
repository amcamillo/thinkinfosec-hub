/* Falcon Guardian reference topology, flat edition.
 * Three layers: AI security outcomes (my own outcome research), control points by infrastructure zone, and the Guardian
 * control and telemetry plane. Capabilities and limits per CrowdStrike's Falcon Guardian documentation, checked against CyberDoc in December 2026. */
(() => {
  'use strict';

  const OUTCOMES = [
    { id: 'shadow', short: 'Discover shadow AI', desc: 'You cannot govern, protect or monitor AI you cannot see.', mechs: ['agent_disc', 'net_wfp', 'browser_ext', 'aitap', 'cloud_otel', 't_saas', 't_llm', 't_mcp', 't_self'], reality: 'Mostly monitor-only. Agent Discovery, Windows network inspection, browser access rules in report mode, AITap and passive Bedrock or OTel logs surface unsanctioned SaaS AI, LLM APIs, MCP servers and self-hosted models.' },
    { id: 'inventory', short: 'Inventory AI agents', desc: 'Autonomous agents act with delegated authority across hosts, LLMs and MCP tools.', mechs: ['agent_disc', 'agent_ctrl', 't_llm', 't_mcp'], reality: 'Sensor 8.10+ gives an agent inventory with threat scores and an Agent Graph mapping agents to the LLM APIs and MCP servers they use. SaaS AI websites are not part of the agent inventory.' },
    { id: 'thirdparty', short: 'Govern third-party AI', desc: 'Sensitive data and IP flowing to SaaS AI services and commercial LLM APIs.', mechs: ['browser_ext', 'net_wfp', 'local_proxy', 'falcon_gw', 'partner_gw', 't_saas', 't_llm'], reality: 'The Browser Extension blocks or redacts input to SaaS AI and enforces browser access rules (output is report-only). Windows network inspection observes prompts and responses. Local Proxy, Falcon AI Gateway and third-party gateways govern LLM API traffic.' },
    { id: 'internal', short: 'Govern internal AI apps', desc: 'Homegrown AI apps calling commercial or self-hosted models.', mechs: ['app_sdk', 'falcon_gw', 'partner_gw', 'aitap', 'cloud_otel', 't_llm', 't_self'], reality: 'Inline enforcement through the Application SDK or gateway collectors. Kubernetes AITap is report-only at the prompt layer, and Bedrock or OTel logs are passive.' },
    { id: 'usage', short: 'Govern usage and spend', desc: 'Knowing whether AI policy is followed, through usage telemetry, rate limits and spend caps.', mechs: ['falcon_gw', 't_llm'], reality: 'Only Falcon AI Gateway offers budget and rate limiting: estimated USD cost caps and token or request limits (HTTP 429 in enforce mode) across its 8 providers. Costs are estimates from the model pricing you configure, not your provider\u2019s bill.' },
    { id: 'data', short: 'Protect data in AI', desc: 'PII, secrets and IP in prompts, tool inputs and outputs, and completions.', mechs: ['browser_ext', 'claude_hooks', 'mcp_proxy', 'app_sdk', 'falcon_gw', 'partner_gw', 't_saas', 't_llm', 't_mcp', 't_self'], reality: 'Falcon AI Gateway reports or blocks (non-streamed). The Browser Extension blocks or redacts input to SaaS AI. Claude Code hooks and the MCP Proxy block or redact tool input and output. Network inspection and AITap cannot redact.' },
    { id: 'runtime', short: 'Secure agents at runtime', desc: 'The point where injected instructions become tool calls, connector calls or OS commands.', mechs: ['agent_ctrl', 'agent_disc', 'claude_hooks', 'mcp_proxy', 'copilot_studio', 'partner_gw', 'aitap', 't_mcp', 't_self'], reality: 'MCP Proxy and Kong 3.12+ (Enterprise) protect MCP tool input and output. Claude Code hooks block or transform tool calls. Windows Agent Control blocks unauthorised agents. Copilot Studio gates tool calls within a one-second timeout. Agent Graph traces agent to tool to OS activity.' },
    { id: 'identity', short: 'Govern agent identity and keys', desc: 'Shared provider API keys and borrowed credentials.', mechs: ['falcon_gw', 't_llm'], reality: 'Falcon AI Gateway holds provider credentials centrally and issues app keys (90-day default expiry) plus personal keys that users create in the portal. Users and teams are provisioned from Entra ID by SCIM, and a deprovisioned user\u2019s keys stop working.' },
    { id: 'detect', short: 'Detect AI attacks', desc: 'Prompt, response and tool telemetry from every collector, run through 12 AI detectors.', mechs: ['browser_ext', 'net_wfp', 'local_proxy', 'agent_disc', 'claude_hooks', 'mcp_proxy', 'copilot_studio', 'app_sdk', 'aitap', 'cloud_otel', 'falcon_gw', 'partner_gw', 't_saas', 't_llm', 't_mcp', 't_self'], reality: 'Every collector feeds Guardian and Next-Gen SIEM, with 12 detectors including Malicious Prompt, MCP Validation and Malicious Skills and Tools.' },
    { id: 'respond', short: 'Respond to AI incidents', desc: 'Rapid containment of compromised agents, providers, models or MCP tool chains.', mechs: ['kill_switch', 'falcon_gw', 'partner_gw', 'agent_ctrl', 'agent_disc', 't_llm'], reality: 'The AI Kill Switch adds provider or model block rules to the gateway collector policies you select, so every collector on those policies stops that traffic. Agent Graph sizes the blast radius, and Windows Agent Control blocks unauthorised agents. Containment beyond gateways is announced, not shipped.' },
  ];

  const ZONES = [
    { code: 'Zone 01', title: 'Workforce and endpoints', sub: 'Browser, OS, developer agents', note: { evolve: true, text: 'Evolving fast: I expect these partial controls to reach full coverage within the next few months' }, mechs: [
      { id: 'browser_ext', name: 'Falcon Browser Extension', tier: 'partial', io: 'Input block and redact \u00b7 output report-only \u00b7 browser access rules block, redirect or report', limit: 'Output rules are report-only. Chrome and Edge, with Firefox support rolling out. Sensor 7.39+ on Windows, 7.40+ on Mac. Replaces the AIDR standalone browser collectors, which are not available in Guardian.' },
      { id: 'net_wfp', name: 'Network Inspection (WFP)', tier: 'monitor', io: 'Prompt and response visibility for supported apps \u00b7 observe-only', limit: 'Windows only (sensor 7.40+). No inline blocking or redaction. No HTTP/3 (QUIC), and certificate-pinned apps are not inspected. Mutually exclusive with Local Proxy.' },
      { id: 'local_proxy', name: 'Endpoint Local Proxy', tier: 'partial', io: 'HTTP 403 outside allowed URL groups \u00b7 permitted traffic sent to Guardian for inspection', limit: 'Needs per-app API base URL configuration and matches by hostname. The only native-app method on Mac.' },
      { id: 'agent_ctrl', name: 'AI Agent Control', tier: 'partial', io: 'Allows or blocks individual agents on Windows \u00b7 Mac cannot allow or block individual agents', limit: 'Sensor 8.10+ on 64-bit Windows 10 or Windows 11 23H2+. Needs Guardian, Insight XDR and Prevent.' },
      { id: 'agent_disc', name: 'Agent Discovery and Graph', tier: 'monitor', io: 'Active and dormant agents, MCP servers, skills and OS processes, with threat scores', limit: 'Telemetry depth varies by OS and capture method.' },
      { id: 'claude_hooks', name: 'Claude Code hooks', tier: 'partial', io: 'Prompts block only \u00b7 tool input and output block or transform \u00b7 responses unseen', limit: 'Deploy through enterprise managed settings so users cannot disable them.' },
      { id: 'mcp_proxy', name: 'MCP Proxy', tier: 'active', io: 'Tool listing block \u00b7 tool input and output block and redact', limit: 'MCP traffic only (Node.js 22.15+). Does not inspect direct LLM prompts.' },
    ] },
    { code: 'Zone 02', title: 'Apps, agents and Kubernetes', sub: 'Code, low-code, pods, cloud logs', mechs: [
      { id: 'app_sdk', name: 'Application SDK / API', tier: 'active', io: 'Input and output inspection inside your own code \u00b7 block and redact', limit: 'Needs developer instrumentation in each custom AI app.' },
      { id: 'copilot_studio', name: 'Copilot Studio', tier: 'partial', io: 'Tool input allow or block \u00b7 prompts logged \u00b7 no output scan', limit: 'Generative-orchestration agents only. Strict one-second timeout, fail-open or fail-closed by admin choice. No redaction.' },
      { id: 'aitap', name: 'AITap (container sensor)', tier: 'monitor', io: 'Prompt layer report-only \u00b7 access and prompt rules only', limit: 'Container sensor for Linux 7.37+. Plaintext OpenAI V1 Chat, text only. The annual token means updating the Secret and restarting pods.' },
      { id: 'cloud_otel', name: 'AWS Bedrock and OTel', tier: 'monitor', io: 'Passive log and gen_ai.* span ingestion', limit: 'No inline enforcement. Pair with a gateway or the SDK for live blocking.' },
    ] },
    { code: 'Zone 03', title: 'AI gateway edge', sub: 'Gateway collectors', note: { ref: 'kill_switch', text: 'AI Kill Switch block rules land in these gateway policies' }, mechs: [
      { id: 'falcon_gw', name: 'Falcon AI Gateway', tier: 'active', io: 'Report or block (HTTP 403) on prompts and non-streamed responses \u00b7 app and personal keys \u00b7 Entra ID SCIM \u00b7 budgets and rate limits (HTTP 429)', limit: 'No inspection until a policy is assigned, one policy per collector. Streamed responses are not inspected. Entra ID required. MCP and tool traffic not covered. AI Kill Switch block rules land in its collector policy.' },
      { id: 'partner_gw', name: 'Seven third-party gateways', tier: 'active', io: 'Apigee, Azure APIM, Kong, LiteLLM, Portkey, TrueFoundry and JetStream \u00b7 input and output block and redact \u00b7 Kong 3.12+ Enterprise adds MCP', limit: 'Kong and TrueFoundry skip streamed output. Portkey fails open on timeout. No budget or rate limiting. AI Kill Switch block rules land in their collector policies.' },
    ] },
    { code: 'Zone 04', title: 'AI destinations', sub: 'Where the traffic goes', mechs: [
      { id: 't_saas', name: 'SaaS web AI', tier: 'target', io: 'ChatGPT, Claude, Gemini, M365 \u00b7 reached from the browser', limit: 'Governed by the Browser Extension, observed by Windows network inspection.' },
      { id: 't_llm', name: 'Commercial LLM APIs', tier: 'target', io: 'OpenAI, Anthropic, Azure OpenAI, Microsoft Foundry, Google Gemini, Vertex AI, Amazon Bedrock and Bedrock Mantle', limit: 'Route through Zone 03 for active control. Falcon AI Gateway supports these 8 providers.' },
      { id: 't_mcp', name: 'MCP and tool servers', tier: 'target', io: 'Local and remote MCP, Power Platform', limit: 'Protect tool input and output inline with MCP Proxy, Claude Code hooks or Kong.' },
      { id: 't_self', name: 'Self-hosted models', tier: 'target', io: 'Kubernetes, OpenAI V1 Chat completions \u00b7 observed by AITap', limit: 'Add a gateway in front for active blocking.' },
    ] },
  ];

  // Guardian console: the control and telemetry plane. The Kill Switch lives here as a console action, not as a collector.
  const PLANE = [
    { name: 'Four-tier policy engine', text: 'Site access, inspection, access and prompt rules. Detector actions: block, alert, redact, defang, report (with \u201call except\u201d variants). Browser access rules add redirect. Enforced only where the collector supports inline action.' },
    { name: '12 content, data and tool detectors', text: 'Malicious prompt, malicious entity, MCP validation, malicious skills and tools, confidential and PII entity, secret and key entity, code, topic, custom entity, competitors, language, emoji.' },
    { name: 'Agent Graph and Next-Gen SIEM', text: 'Flows, logs and findings in one place. Default 7-day retention, extendable; AITap 6 months.' },
    { id: 'kill_switch', name: 'AI Kill Switch', tier: 'active', action: true, pushesTo: ['falcon_gw', 'partner_gw'], blocks: ['t_llm'], text: 'Console action, not a collector. Writes provider or model blocks into the Zone 03 gateway collector policies.', io: 'Console action (Inventory, Agents). Adds block rules for the providers or models you choose to the AI gateway collector policies you select: Falcon AI Gateway and third-party gateway collectors.', limit: 'Hits every collector assigned to a targeted policy. Needs Guardian Kill Switch Admin, AIDR Admin and Falcon Administrator. Gateway collectors only: endpoint, cloud, identity, SaaS and browser containment is announced, not shipped.' },
  ];

  const TIER = { action: 'Console action', active: 'Inline', partial: 'Partial', monitor: 'Monitor only', target: 'Destination' };
  const h = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  function build(root) {
    root.classList.add('tp'); root.textContent = '';
    const card = h('div', 'tp-card'); root.appendChild(card);
    const kick = h('p', 'tp-kicker'); kick.appendChild(h('span', 'tp-dot')); kick.appendChild(document.createTextNode('ThinkInfoSec · Topology')); card.appendChild(kick);
    card.appendChild(h('h3', 'tp-title', 'Where Falcon Guardian can see, and where it can stop'));
    card.appendChild(h('p', 'tp-sub', 'Ten outcomes, four zones, one control plane. Pick an outcome to trace it, or a control point to see its limits.'));
    const allMechs = ZONES.flatMap((z) => z.mechs).concat(PLANE.filter((p) => p.action));
    const byId = Object.fromEntries(allMechs.map((m) => [m.id, m]));
    const st = { outcome: null, tier: 'all', mech: null };

    // toolbar
    const bar = h('div', 'tp-bar'); card.appendChild(bar);
    const filt = h('div', 'tp-filter'); filt.setAttribute('role', 'group'); filt.setAttribute('aria-label', 'Filter control points by enforcement');
    [['all', 'All'], ['active', 'Inline'], ['partial', 'Partial'], ['monitor', 'Monitor only']].forEach(([k, label]) => {
      const b = h('button', 'tp-f tp-f-' + k, label); b.type = 'button'; b.dataset.k = k;
      b.addEventListener('click', () => { st.tier = k; render(); }); filt.appendChild(b);
    });
    bar.appendChild(filt);
    const reset = h('button', 'tp-reset', 'Clear'); reset.type = 'button'; reset.addEventListener('click', () => { st.outcome = null; st.tier = 'all'; st.mech = null; render(); }); bar.appendChild(reset);

    // layer 1: outcomes
    const l1 = h('section', 'tp-layer'); card.appendChild(l1);
    l1.appendChild(h('p', 'tp-label', 'Outcomes · pick one to trace it'));
    const oGrid = h('div', 'tp-outcomes'); l1.appendChild(oGrid);
    const oBtns = OUTCOMES.map((o, i) => {
      const b = h('button', 'tp-o'); b.type = 'button';
      b.appendChild(h('span', 'tp-o-n', String(i + 1).padStart(2, '0')));
      b.appendChild(h('span', 'tp-o-t', o.short));
      b.addEventListener('click', () => { st.outcome = st.outcome === o.id ? null : o.id; st.mech = null; render(); });
      oGrid.appendChild(b); return [o, b];
    });

    // layer 2: zones
    const l2 = h('section', 'tp-layer'); card.appendChild(l2);
    l2.appendChild(h('p', 'tp-label', 'Control points by zone'));
    const zGrid = h('div', 'tp-zones'); l2.appendChild(zGrid);
    const zEls = []; const mEls = {}; const notes = [];
    ZONES.forEach((z) => {
      const col = h('div', 'tp-zone' + (z.code === 'Zone 03' ? ' tp-zone-focus' : '')); zGrid.appendChild(col);
      const zh = h('div', 'tp-zone-h'); const zt = h('span', 'tp-tag tp-zone-code'); zt.appendChild(h('span', 'tp-dot')); zt.appendChild(document.createTextNode(z.code)); zh.appendChild(zt); zh.appendChild(h('strong', null, z.title)); zh.appendChild(h('span', 'tp-zone-sub', z.sub)); col.appendChild(zh);
      z.mechs.forEach((m) => {
        const b = h('button', 'tp-m tp-' + m.tier); b.type = 'button';
        const tag = h('span', 'tp-tag'); tag.appendChild(h('span', 'tp-mk tp-mk-' + m.tier)); tag.appendChild(document.createTextNode(TIER[m.tier])); b.appendChild(tag);
        b.appendChild(h('span', 'tp-m-name', m.name));
        b.addEventListener('click', () => { st.mech = st.mech === m.id ? null : m.id; render(); });
        col.appendChild(b); mEls[m.id] = b;
      });
      if (z.note && z.note.evolve) {
        const ev = h('p', 'tp-evolve'); ev.appendChild(h('span', 'tp-mk tp-mk-evolve')); ev.appendChild(h('span', null, z.note.text)); col.appendChild(ev);
      } else if (z.note) {
        const nb = h('button', 'tp-ksnote'); nb.type = 'button';
        nb.appendChild(h('span', 'tp-mk tp-mk-action')); nb.appendChild(h('span', null, z.note.text));
        nb.addEventListener('click', () => { st.mech = st.mech === z.note.ref ? null : z.note.ref; render(); });
        col.appendChild(nb); notes.push([z.note, nb]);
      }
      zEls.push([z, col]);
    });

    // layer 3: control plane
    const l3 = h('section', 'tp-layer tp-plane'); card.appendChild(l3);
    l3.appendChild(h('p', 'tp-label', 'Guardian control and telemetry plane · every collector feeds it'));
    const pGrid = h('div', 'tp-plane-grid'); l3.appendChild(pGrid);
    PLANE.forEach((p) => {
      if (p.action) {
        const b = h('button', 'tp-m tp-plane-c tp-act'); b.type = 'button';
        const tag = h('span', 'tp-tag'); tag.appendChild(h('span', 'tp-mk tp-mk-action')); tag.appendChild(document.createTextNode(TIER.action)); b.appendChild(tag);
        b.appendChild(h('strong', null, p.name)); b.appendChild(h('p', null, p.text));
        b.addEventListener('click', () => { st.mech = st.mech === p.id ? null : p.id; render(); });
        pGrid.appendChild(b); mEls[p.id] = b; return;
      }
      const c = h('div', 'tp-plane-c'); c.appendChild(h('strong', null, p.name)); c.appendChild(h('p', null, p.text)); pGrid.appendChild(c);
    });

    // detail
    const det = h('div', 'tp-detail'); det.setAttribute('aria-live', 'polite'); card.appendChild(det);
    const foot = h('div', 'tp-foot'); card.appendChild(foot);
    const leg = h('div', 'tp-legend');
    [['active', 'Inline enforcement'], ['partial', 'Partial or conditional'], ['monitor', 'Monitor only'], ['target', 'AI destination'], ['action', 'Console action']].forEach(([k, t]) => { const i = h('span', 'tp-leg'); i.appendChild(h('span', 'tp-mk tp-mk-' + k)); i.appendChild(document.createTextNode(t)); leg.appendChild(i); });
    foot.appendChild(leg);
    foot.appendChild(h('p', 'tp-src', 'Source: CrowdStrike Falcon Guardian documentation, checked December 2026. Outcome grouping is my own research.'));

    function render() {
      [...filt.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === st.tier)));
      const o = OUTCOMES.find((x) => x.id === st.outcome);
      oBtns.forEach(([x, b]) => b.setAttribute('aria-pressed', String(x.id === st.outcome)));
      const sel = st.mech && byId[st.mech];
      const focus = !o && sel && sel.pushesTo ? new Set([sel.id, ...sel.pushesTo, ...(sel.blocks || [])]) : null;
      const lit = (id) => (o ? o.mechs.includes(id) : focus ? focus.has(id) : true);
      allMechs.forEach((m) => {
        const inOutcome = lit(m.id);
        const inTier = st.tier === 'all' || m.tier === st.tier || m.tier === 'target';
        const on = inOutcome && inTier;
        mEls[m.id].classList.toggle('is-dim', !on);
        mEls[m.id].classList.toggle('is-hit', !!(o || focus) && on);
        mEls[m.id].setAttribute('aria-pressed', String(st.mech === m.id));
      });
      zEls.forEach(([z, col]) => col.classList.toggle('is-hit', !!(o || focus) && z.mechs.some((m) => lit(m.id))));
      notes.forEach(([n, nb]) => { const on = (o && o.mechs.includes(n.ref)) || st.mech === n.ref; nb.classList.toggle('is-hit', !!on); nb.setAttribute('aria-pressed', String(st.mech === n.ref)); });
      det.textContent = ''; det.classList.remove('is-takeaway');
      const m = st.mech && byId[st.mech];
      if (m) {
        det.appendChild(h('p', 'tp-d-k', m.action ? 'Console action · control plane' : TIER[m.tier] + (m.tier === 'target' ? '' : ' control point')));
        det.appendChild(h('p', 'tp-d-h', m.name));
        det.appendChild(h('p', null, m.io));
        if (m.pushesTo) det.appendChild(h('p', 'tp-d-note', 'Writes block rules into: ' + m.pushesTo.map((id) => byId[id].name).join(' and ') + '. Blocks traffic to: ' + m.blocks.map((id) => byId[id].name).join(', ') + '.'));
        det.appendChild(h('p', 'tp-d-limit', m.limit));
      } else if (o) {
        const n = o.mechs.filter((id) => byId[id].tier !== 'target').length;
        det.appendChild(h('p', 'tp-d-k', 'Outcome · ' + n + ' control points'));
        det.appendChild(h('p', 'tp-d-h', o.short));
        det.appendChild(h('p', null, o.desc));
        det.appendChild(h('p', 'tp-d-note', o.reality));
      } else {
        det.classList.add('is-takeaway');
        det.appendChild(h('p', 'tp-d-k', 'Takeaway'));
        det.appendChild(h('p', 'tp-d-h', 'Coverage and enforcement are inverted.'));
        det.appendChild(h('p', null, 'Endpoints see the most and enforce the least, for now: workforce coverage is evolving fast, and I expect the partial controls there to be fully covered within the next few months. The gateway edge enforces the most, but only for traffic routed through it. Pick an outcome to trace it across the zones, or a control point to see what it can and cannot do.'));
      }
    }
    render();
  }

  document.querySelectorAll('[data-topo]').forEach(build);
})();
