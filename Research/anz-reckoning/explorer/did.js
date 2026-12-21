/* Defence in depth vs what agentic offensive frameworks were observed doing.
 * Attack stages: activity as published by the FBI (FLASH-20261113-001), Unit 42, Microsoft, Google GTIG, Gambit Security and CrowdStrike.
 * Stage names, the layer-to-stage coverage and the platform mapping are ThinkInfoSec synthesis (my read), product scope checked
 * against official vendor documentation in December 2026. ANZ examples share the condition; none was attributed to an agentic framework by the victim.
 */
(() => {
  'use strict';
  const root = document.getElementById('did-explorer');
  if (!root) return;

  const SRC = {
    fbi: ['FBI FLASH-20261113-001', 'https://www.ic3.gov/csa/2026/261113.pdf'],
    u42: ['Unit 42, 11 Nov 2026', 'https://unit42.paloaltonetworks.com/artex-and-ai-powered-red-teaming-tools/'],
    u42x: ['Unit 42, 18 Dec 2026', 'https://unit42.paloaltonetworks.com/identity-extortion-cloud-lateral-movement/'],
    msft: ['Microsoft, Storm-0940', 'https://www.microsoft.com/en-us/security/blog/2026/10/21/storm-0940-uses-artex-agentic-ai-connectwise-supply-chain-compromise/'],
    gtig: ['Google GTIG, 16 Nov 2026', 'https://cloud.google.com/blog/topics/threat-intelligence/agentic-threat-activity-crosses-a-significant-threshold'],
    cs: ['CrowdStrike, NemesIIS', 'https://www.crowdstrike.com/en-us/blog/crowdstrike-responds-to-exploitation-nemesiis/'],
    gambit: ['Gambit Security, 22 Sep 2026', 'https://gambit.security/blog-posts/autonomous-ai-agents-online-retailers-25-a-company'],
    auspost: ['iTnews', 'https://www.itnews.com.au/news/australia-post-reveals-threat-actor-hit-two-test-environments-631031'],
    dicker: ['Dicker Data', 'https://www.dickerdata.com.au/blog/cyber-security-incident-update'],
    yotpo: ['Yotpo', 'https://www.yotpo.com/blog/notice-of-security-incident/'],
    reg: ['this briefing\u2019s register', '#register'],
  };

  // who: 'artex' = observed with ARTEX specifically; 'aof' = other agentic frameworks; 'mixed' = both, plus unattributed activity
  const STAGES = [
    { id: 'recon', n: 1, name: 'Map the edges', who: 'artex',
      observed: [['Directory fuzzing (500+ requests), WHOIS asset mapping, partner and supplier portals', 'fbi'],
                 ['Excels at \u201cperipheral systems receiving less security attention than flagship applications\u201d', 'fbi']],
      anz: [['Australia Post: access through two pre-production test environments', 'auspost'], ['Easy Crypto, Seekom: legacy systems and components', 'reg']] },
    { id: 'identity', n: 2, name: 'Log in, don\u2019t break in', who: 'artex',
      observed: [['Leaked keys and SAS tokens, unsigned SAML assertions, cross-tenant trust abuse', 'fbi'],
                 ['Acts on a stolen credential within a minute; 200+ client secrets validated in about three minutes', 'u42'],
                 ['Attempted sign-ins to 2,250+ downstream tenants (attempted, not compromised)', 'msft']],
      anz: [['Dicker Data: stolen credentials and Temporary Access Passes, then GDAP delegated admin across 57 tenancies', 'dicker']] },
    { id: 'edge', n: 3, name: 'Exploit the edge', who: 'mixed',
      observed: [['SQL injection, SSRF, XXE and file upload against web apps', 'fbi'],
                 ['exploit_agent: diffs pre- and post-patch code, then writes and fires exploits without a human (not ARTEX)', 'gtig'],
                 ['NemesIIS (CVE-2026-142748): mass exploitation a day after the patch, machine keys stolen. Multiple actors, not attributed to ARTEX', 'cs']],
      anz: [['Corrective Services NSW, AGD register, Crown Law: direct and edge exposure', 'reg']] },
    { id: 'privilege', n: 4, name: 'Promote itself', who: 'artex',
      observed: [['Credentials added to OAuth apps; cloud roles attached to new instances', 'fbi'],
                 ['Kerberoasting and DCSync against Active Directory', 'fbi']],
      anz: [['Dicker Data: delegated admin used as the privilege, no exploit needed', 'dicker']] },
    { id: 'lateral', n: 5, name: 'Find blind spots, move sideways', who: 'artex', held: true,
      observed: [['110,000+ AD objects enumerated; LAPS passwords read', 'fbi'],
                 ['Inventoried sensor coverage to find Windows machines without an EDR sensor', 'fbi'],
                 ['Lateral movement to domain controllers (Pass-the-Ticket, WinRM, Kerberos relay) was \u201cblocked by endpoint protection\u201d', 'fbi']],
      anz: [['No ANZ victim has published lateral-movement detail yet', 'reg']] },
    { id: 'exfil', n: 6, name: 'Stage and take the data', who: 'mixed',
      observed: [['Mass blob reads, mailboxes read, 100 GB staging volumes', 'fbi'],
                 ['Residential proxies, Tor, Chisel and SoftEther tunnels to hide the traffic', 'fbi'],
                 ['Six identity-centric clusters skip ransomware for cloud and OAuth token theft, then extort (not ARTEX)', 'u42x']],
      anz: [['Yotpo: one reviews and loyalty platform, 82 downstream AU and NZ brand disclosures', 'yotpo']] },
    { id: 'impact', n: 7, name: 'Extort, wipe, disrupt', who: 'aof',
      observed: [['A \u201cDatabase Wipe After Extraction\u201d skill dropped 180 tables at one retailer, backups included (Strix, Cairn and Hermes, not ARTEX)', 'gambit'],
                 ['Identity-led extortion without encryption', 'u42x']],
      anz: [['Play ransomware (Allied Media), Monash IVF extortion, NAB DDoS: none attributed to an agentic framework', 'reg']] },
    { id: 'persist', n: 8, name: 'Stay, or come back', who: 'mixed', post: true,
      observed: [['Credentials added to OAuth apps: a foothold that resetting the first account\u2019s password doesn\u2019t remove (my read)', 'fbi'],
                 ['NemesIIS: a stolen machine key outlives the patch. Multiple actors, not attributed to ARTEX', 'cs'],
                 ['Chisel and SoftEther tunnels and SOCKS relays: any one missed in clean-up stays a way back in (my read)', 'fbi']],
      anz: [['\u201cDeveloping investigation\u201d notices still turning into confirmed leaks weeks later', 'reg']] },
  ];

  const LAYERS = [
    { id: 'exposure', includes: 'Continuous threat exposure management, external attack surface management, vulnerability management, asset inventory and CMDB, breach and attack simulation, penetration testing', name: 'Exposure management', covers: ['recon', 'edge', 'lateral'],
      control: 'Continuous external and internal asset inventory, exploitability-based prioritisation, sensor-coverage gaps',
      platform: 'Falcon Exposure Management' },
    { id: 'identity', includes: 'Identity threat detection and response (ITDR), privileged access management (PAM), identity governance and IAM, MFA and passwordless, cloud entitlement management (CIEM), SaaS identity posture', name: 'Identity protection', covers: ['identity', 'privilege', 'lateral', 'persist'],
      control: 'Phishing-resistant MFA, zero standing delegated admin, alerts on TAP issuance, OAuth consent and AD attack paths',
      platform: 'Falcon Identity Protection (AD, Entra ID); Falcon Shield for SaaS identities and OAuth apps' },
    { id: 'endpoint', includes: 'Next-gen antivirus (EPP), EDR and XDR, cloud workload protection (CWPP), mobile threat defence, device control', name: 'Endpoint and workload', covers: ['edge', 'lateral', 'exfil', 'impact'],
      control: 'A sensor on every server and cloud workload, behaviour-based prevention, weekly coverage audit',
      platform: 'Falcon Insight XDR; Falcon Cloud Security for workloads' },
    { id: 'network', includes: 'Next-gen firewalls, VPN and ZTNA, SASE and SSE, secure web gateway, WAF, API security, network detection and response (NDR), DNS security, microsegmentation', name: 'Network controls', covers: ['recon', 'edge', 'lateral', 'exfil', 'persist'],
      control: 'WAF and rate limits on internet-facing apps, east-west segmentation around domain controllers, server egress allow-lists that stop tunnels and bulk uploads',
      platform: 'Your NGFW, WAF, segmentation and SASE stack; Falcon Host Firewall manages host-level rules but doesn\u2019t replace a perimeter firewall' },
    { id: 'remediate', includes: 'Patch management, configuration management, IT automation and scripting, secrets and key rotation, IT service management', name: 'Remediation', covers: ['recon', 'edge', 'persist'],
      control: 'Patch and rotate (machine keys, secrets, revoked sessions), retire legacy and pre-prod systems, measured in hours',
      platform: 'Falcon for IT: Patch Management for Windows, scripted fixes through Real Time Response' },
    { id: 'respond', includes: 'SIEM, SOAR, cloud detection and response, AI-assisted security operations, threat intelligence', name: 'Detection and automated response', covers: ['identity', 'privilege', 'lateral', 'exfil', 'impact'],
      control: 'Pre-authorised containment, behaviour detections (bulk export, new-IP key use, rapid role grants), CISA SIGMA as a bonus',
      platform: 'Falcon Next-Gen SIEM, Fusion SOAR and Charlotte AI' },
    { id: 'resilience', includes: 'Data loss prevention, data security posture management, data classification, backup and disaster recovery, third-party risk management', name: 'Data minimisation and resilience', covers: ['exfil', 'impact'],
      control: 'Strip PII from third-party syncs, immutable offline backups, a tested 72-hour manual fallback',
      platform: 'Programme and partners: no single product does this' },
    { id: 'mdr', includes: 'Managed detection and response, managed threat hunting, incident response retainers, digital forensics, MSSP services', name: 'MDR and proactive threat hunting', covers: ['privilege', 'lateral', 'exfil', 'impact', 'persist'],
      control: 'Round-the-clock managed detection and response with authority to contain, hypothesis-led hunts for what the alerts missed, and a post-incident hunt before anyone calls it closed',
      platform: 'Falcon Complete (MDR) and Falcon OverWatch (threat hunting), or a partner MSSP running the Falcon platform' },
  ];

  // Governance is the foundation, not a layer: it never breaks a stage on its own, so it isn't counted in "layers holding".
  const GOV_INC = 'Governance, risk and compliance (GRC), security policy, third-party risk, regulatory reporting, risk register and post-incident review';
  const GOV = {
    recon: 'Every internet-facing asset has a named owner, and pre-production never holds production data without a signed exception',
    identity: 'Partner and MSP contracts rule out standing delegated admin; TAP and break-glass use needs a named approver',
    edge: 'Patch SLAs in hours for actively exploited edge flaws, with any exception signed by the risk owner',
    privilege: 'Regular privileged-access reviews that include service principals, OAuth apps and other non-human identities',
    lateral: 'Standing authority for the on-call responder to isolate a host or disable an account without a committee (FBI Countershift 01)',
    exfil: 'Third-party risk: each SaaS gets only the data it needs, and contracts require prompt breach notification',
    impact: 'Decision rights to take a service offline, and the reporting clocks mapped in advance: SOCI 12 and 72 hours, OAIC notifiable breaches, NZ Privacy Act',
    persist: 'Closure criteria: an incident isn\u2019t closed until the post-incident hunt is done and lessons feed the risk register (NZ CSIRP tiers)',
  };

  const on = new Set(LAYERS.map(l => l.id));
  let sel = 'identity';

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const link = k => { const [t, u] = SRC[k]; const ext = u.startsWith('http'); return `<a href="${u}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(t)}</a>`; };
  const WHO = { artex: 'ARTEX, observed', aof: 'Other frameworks', mixed: 'ARTEX + other actors' };
  root.style.setProperty('--did-n', STAGES.length);
  const holding = st => LAYERS.filter(l => on.has(l.id) && l.covers.includes(st.id));

  root.innerHTML = `
    <div class="did-head">
      <p class="did-eyebrow">Interactive &middot; click a stage, switch layers off</p>
      <p class="did-title">Every stage an agentic framework was seen running, through to after the incident, and the layers that break it, on a governance foundation</p>
      <p class="did-note"><b>A simplification, on purpose.</b> Each layer here bundles several distinct technologies. &ldquo;Identity&rdquo; alone covers identity threat detection, privileged access, IAM, MFA and cloud entitlements; &ldquo;Network&rdquo; covers firewalls, VPN, SASE, WAF and more. They&rsquo;re different products with different owners, and having one doesn&rsquo;t mean you have the layer. Hover a layer, or click a stage, to see what each one includes.</p>
    </div>
    <div class="did-scroll"><div class="did-grid" role="group" aria-label="Attack stages against defence layers"></div></div>
    <div class="did-status" aria-live="polite"></div>
    <div class="did-detail" aria-live="polite"></div>
    <p class="did-legend"><span class="did-k did-k-artex"></span>ARTEX, observed &nbsp; <span class="did-k did-k-aof"></span>other agentic frameworks or unattributed actors &nbsp; <span class="did-dot"></span>layer that breaks the stage. Stage names, coverage and platform mapping are my read, not any vendor&rsquo;s.</p>`;
  const grid = root.querySelector('.did-grid'), status = root.querySelector('.did-status'), detail = root.querySelector('.did-detail');

  function render() {
    let h = '<div class="did-corner">Defence layer</div>';
    for (const st of STAGES) {
      h += `<button type="button" class="did-stage did-${st.who}${st.post ? ' did-post' : ''}${st.id === sel ? ' is-sel' : ''}" data-stage="${st.id}" aria-pressed="${st.id === sel}">
        <span class="did-n">${st.n}${st.post ? ' &middot; after' : ''}</span><span class="did-sname">${esc(st.name)}</span><span class="did-who">${WHO[st.who]}</span></button>`;
    }
    for (const l of LAYERS) {
      const live = on.has(l.id);
      h += `<button type="button" class="did-layer${live ? '' : ' is-off'}" data-layer="${l.id}" aria-pressed="${live}" title="${esc(l.name)} includes: ${esc(l.includes)}. ${live ? 'Click to switch off' : 'Click to switch on'}.">
        <span class="did-sw" aria-hidden="true"></span>${esc(l.name)}</button>`;
      for (const st of STAGES) {
        const c = l.covers.includes(st.id);
        h += `<div class="did-cell${st.id === sel ? ' is-sel' : ''}${c ? (live ? ' is-on' : ' is-lost') : ''}" aria-hidden="true">${c ? '<span></span>' : ''}</div>`;
      }
    }
    h += `<div class="did-gov-lbl" title="Governance includes: ${esc(GOV_INC)}">Governance <span>foundation</span></div><div class="did-gov">Doesn&rsquo;t break a stage on its own. It decides whether the layers above act in time: who owns each asset, who may contain at 2 a.m., what third parties receive and which reporting clocks start. Click a stage to see its governance line.</div>`;
    h += '<div class="did-corner did-sum">Layers holding</div>';
    for (const st of STAGES) {
      const n = holding(st).length;
      h += `<div class="did-total${n === 0 ? ' is-open' : n === 1 ? ' is-thin' : ''}${st.id === sel ? ' is-sel' : ''}">${n === 0 ? 'OPEN' : n}</div>`;
    }
    grid.innerHTML = h;

    const open = STAGES.filter(s => holding(s).length === 0), thin = STAGES.filter(s => holding(s).length === 1);
    status.className = 'did-status' + (open.length ? ' is-open' : '');
    status.innerHTML = open.length
      ? `<b>${open.length} stage${open.length > 1 ? 's' : ''} open:</b> ${open.map(s => esc(s.name)).join(', ')}. Nothing in your stack breaks ${open.length > 1 ? 'them' : 'it'} any more.`
      : thin.length
        ? `<b>No stage is open,</b> but ${thin.map(s => esc(s.name)).join(', ')} ${thin.length > 1 ? 'hang' : 'hangs'} on a single layer.`
        : `<b>Every stage has at least two layers.</b> That&rsquo;s defence in depth: an agent that gets past one layer still meets another. Try switching a layer off.`;

    const st = STAGES.find(s => s.id === sel), hold = holding(st);
    detail.innerHTML = `
      <p class="did-dk">Stage ${st.n}${st.post ? ' &middot; after the incident' : ''} &middot; ${WHO[st.who]}</p>
      <h3>${esc(st.name)}</h3>
      <div class="did-cols">
        <div><p class="did-lbl did-lbl-atk">What was observed</p><ul>${st.observed.map(([t, s]) => `<li>${esc(t)} <span class="did-src">(${link(s)})</span></li>`).join('')}</ul>
          <p class="did-lbl did-lbl-anz">Same condition in ANZ, not attributed</p><ul>${st.anz.map(([t, s]) => `<li>${esc(t)} <span class="did-src">(${link(s)})</span></li>`).join('')}</ul></div>
        <div><p class="did-lbl did-lbl-def">What breaks it${hold.length ? '' : ': nothing switched on'}</p>
          ${hold.length ? `<ul>${hold.map(l => `<li><b>${esc(l.name)}.</b> ${esc(l.control)}. <span class="did-plat">Includes: ${esc(l.includes)}.</span><span class="did-plat">Platform, my read: ${esc(l.platform)}</span></li>`).join('')}</ul>` : '<p class="did-none">Every layer that covered this stage is off. This is the gap an agent finds first.</p>'}
          <p class="did-lbl did-lbl-gov">Governance underneath it</p><p class="did-govtxt">${esc(GOV[st.id])}</p><p class="did-plat did-govinc">Includes: ${esc(GOV_INC)}.</p>
          ${st.held ? '<p class="did-held">The one place the FBI says a layer held: attempted moves to domain controllers were blocked by endpoint protection.</p>' : ''}</div>
      </div>`;
  }

  grid.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.stage) sel = b.dataset.stage;
    if (b.dataset.layer) { on.has(b.dataset.layer) ? on.delete(b.dataset.layer) : on.add(b.dataset.layer); }
    const focus = b.dataset.stage ? `[data-stage="${sel}"]` : `[data-layer="${b.dataset.layer}"]`;
    render(); grid.querySelector(focus).focus();
  });
  grid.addEventListener('keydown', e => {
    const b = e.target.closest('.did-stage'); if (!b || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const i = STAGES.findIndex(s => s.id === b.dataset.stage), j = (i + (e.key === 'ArrowRight' ? 1 : -1) + STAGES.length) % STAGES.length;
    sel = STAGES[j].id; render(); grid.querySelector(`[data-stage="${sel}"]`).focus(); e.preventDefault();
  });
  render();
})();
