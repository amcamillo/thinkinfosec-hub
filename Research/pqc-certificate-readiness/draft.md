# "This Is No Longer a Drill": Finding Your Weak Crypto Before Someone Else Does

*Draft v1 — 10 December 2026*

If you were anywhere near security social media last week, you saw it. Cloudflare's CEO, Matthew Prince, posted on X:

> "Do not ignore this. Do not underestimate it. Yes, we were briefed on something. Yes, it's a big deal. No, we can't give you all the details yet."

He followed it with advice to assume anything that uses RSA or elliptic-curve cryptography could be affected. A day later he added, in another post:

> "We're not doomed; the researchers have been responsible, and we have time before any potential techniques are released, but this is no longer a drill."

When the company that terminates a big chunk of the internet's TLS starts talking like that, people listen. My inbox certainly did. So let's get into what actually happened, what it means and doesn't mean, and the question I've been asked by customers and partners more than any other this week: *how do I find the weak certificates across my fleet?*

Quick disclosure before we go further: I'm a Solutions Architect at CrowdStrike, and part of this piece walks through how we answer that question. I'll be clear about which parts are CrowdStrike's own claims, which parts are independently reported, and which parts are my own read.

## What actually happened (and what didn't)

The sequence matters, because a lot of the noise came from people mixing up separate events.

- **Late November:** rumours ran around X over the weekend that an AI lab had "cracked RSA-2048". VentureBeat's timeline traces them to 28–29 November. No paper, no demo and no factored challenge number has backed that up.
- **30 November:** Anthropic published theoretical research on lattice cryptography. That's the maths under ML-KEM and ML-DSA, the new NIST post-quantum standards. Per CyberScoop, Anthropic said the method "poses no practical break" but left it "somewhat less confident in the math behind the two standards over the long run." That's a separate thread, and it concerns the *new* algorithms, not RSA.
- **2 December (a Wednesday):** the NSA issued a press release and a technical advisory, *Immediate Actions to Push Toward Post-Quantum*. It told National Security System owners, operators and vendors to "immediately accelerate" their move to post-quantum cryptography (PQC). On the same day a joint NSA, CISA and ONCD statement said that recent AI-driven advances "do not present an immediate and widespread threat" to cryptography in use, and still asked industry to move fast.
- **2–3 December:** Prince's posts went out. Per Crypto Briefing, he said in replies that Cloudflare's briefing was separate from Anthropic's lattice research. Cloudflare also pulled its company-wide post-quantum deadline forward two years, from 2029 to 2027, and says it will require the same of its critical vendors.
- **2 December:** Amazon, Anthropic, Apple, Cloudflare, Google, Meta, Microsoft, OpenAI and Oracle published a joint statement. That's nine signatories on both the Anthropic and OpenAI copies, although a lot of coverage says eight and leaves out Meta. It reads:

> "We strongly support the guidance issued by the U.S. government urging organizations to move to the algorithms in the National Institute of Standards and Technology (NIST) Post-Quantum Cryptography (PQC) standards and to accelerate the migration as soon as possible."

Put on one line, it looks like this. A weekend of rumours, a research drop, then government and industry moving in the same 48 hours, with a procurement gate 30 days later.

![Swimlane timeline from 28 November to 1 January: RSA-2048 rumours and Anthropic's lattice papers in the rumour and research lane; the NSA advisory on 2 December and the CNSA 2.0 gate on 1 January in the government lane, 30 days apart; the joint statement, Prince's post and CrowdStrike's guidance in the industry lane](diagram/pqc-week-timeline.png)

*Figure 1. One week of warnings, thirty days to the gate. Events in order, not to scale.*

Long story short, **nobody has publicly demonstrated a break of deployed internet encryption.** VentureBeat put it plainly: no lab, researcher or agency has shown "a working, public break." What we *do* have is officials saying that frontier AI companies privately disclosed findings that weaken some cryptography currently in use, an NSA advisory with a real deadline attached, and the largest infrastructure providers on the planet telling everyone to move.

Which curves, which equations and at what compute cost is still undisclosed. VentureBeat, citing Filippo Valsorda's reading of the NSA checklist, speculates that 256-bit elliptic curves such as P-256, X25519 and Ed25519 are in scope. Treat that as informed speculation, not fact.

My read: whether this turns out to be an AI-accelerated cryptanalysis problem or the long-forecast quantum problem arriving early, the remediation is identical. Prince's line about "post-quantum (maybe more appropriately called post-AI)" captures it well. The algorithm you deploy doesn't care *why* RSA got weaker.

## The NSA guidance, and why it's a procurement problem now

The NSA advisory sets out three immediate priorities: inventory your cryptographic dependencies, assess the risk, and implement mitigations. CyberScoop's summary of the specifics:

- inventory public-key algorithms in use
- modernise PKI
- triage equipment that can't be patched
- move TLS services to TLS 1.3 with approved cryptographic profiles

The advisory also "stressed that replaceability matters as much as strength." That's the line I'd pin to the wall.

The deadline is the part that turns this from an advisory into a buying decision. Under the Commercial National Security Algorithm Suite 2.0 (CNSA 2.0), new national security acquisitions must use quantum-resistant algorithms from **1 January 2027**. The advisory landed 30 days before that gate. Separately, a US executive order moved the federal PQC deadline from 2035 to 2030.

That's the challenge in one sentence: the deadlines are closer than the work is long. Cryptographers have a neat way of framing this, usually credited to Michele Mosca. If the time your data must stay secret, plus the time it takes you to migrate, is longer than the time until the old algorithms can't be trusted, you're already exposed. Harvest-now-decrypt-later means the first two clocks started the day the traffic was recorded, not the day someone announces a break.

![Race chart in years from December 2026: the published deadline track runs Cloudflare done at year one, Google and Microsoft done at year three, and the US federal deadline at year four; a typical migration track runs inventory, assess, TLS 1.3 with hybrid key exchange, then PKI and code signing past the year-four line, with a firmware and OT refresh still pending beyond it](diagram/pqc-effort-race.png)

*Figure 2. The deadlines are closer than the work is long. The deadline track is sourced; the migration track is illustrative, my read of a typical enterprise programme.*

Have a look at where the effort really sits. Inventory and the TLS work are the quick wins, and they're also the parts most organisations can start this quarter. The long tail is PKI, code signing and especially firmware and OT, where the honest answer is often "when the hardware gets replaced". That's why the NSA's replaceability point matters so much. The thing you buy in 2027 will still be on your network when the 2030 deadline passes.

Most of you reading this aren't running National Security Systems. But your vendors sell to people who are, and your regulators read NSA advisories. Down here in ANZ, frameworks follow US and UK guidance. The UK NCSC's CEO, Richard Horne, was already pointing organisations at the NCSC's recommended PQC profiles the same week.

## Vendors follow, and customers ask the obvious question

The vendor response came fast. Keyfactor's CSO, Chris Hickman, told CyberScoop that "today's NSA alert is the latest reason for organizations to start PQC migration now." Palo Alto Networks and F5 both have PQC readiness material out. CrowdStrike published *Preparing for Post-Quantum Cryptography: What Enterprises Can Do Today* (Michael Devins, 3 December 2026).

That CrowdStrike post quotes Matt Caswell, executive director of the OpenSSL Foundation, from an Axios interview. It's the most honest diagnosis of the problem I've read:

> "They don't know what algorithms they're using. They don't know where they're using them."

That's exactly the conversation I've had all week. Customers, and the partners who look after them, aren't asking me about lattice maths. They're asking: *where are the RSA-1024 keys, the SHA-1 signatures and the certificates expiring next quarter, and on which machines?* You can't migrate what you can't see. Step one of every framework above is inventory.

## How CrowdStrike gives you that inventory

According to CrowdStrike's blog, Falcon for IT "helps organizations discover cryptographic exposure, assess post-quantum readiness, and operationalize cryptographic change at scale." It does this with the Falcon sensor already on the endpoint, so there's no extra agent or scanner to deploy. Per the post, it covers supported Windows, Linux and macOS hosts, and it builds and maintains a cryptographic bill of materials (CBOM), which is a living inventory of every cryptographic asset and where it's used.

It ships as a content pack from the Falcon for IT content library (CrowdStrike's blog calls it **Certificate Inventory and PQC Readiness**). The pack bundles the query tasks that collect the data and the dashboards that display it. Per CrowdStrike's documentation, content-library dashboards render in Next-Gen SIEM, under *IT automation > Advanced endpoint insights > Content library dashboards*. There are two dashboards.

![Falcon for IT PQC Readiness dashboard: total assets and PQC-vulnerable assets both 17, a PQC Readiness Score gauge at 0, a Forward Secrecy Score gauge at 47, a key algorithm donut that is mostly RSA, and a TLS version donut split between TLS 1.2, TLS 1.3 and not TLS-secured](images/falcon-it-pqc-readiness-dashboard.png)

*Figure 3. The Falcon for IT PQC Readiness dashboard provides fleet-wide visibility into cryptographic exposure, affected assets, and post-quantum readiness. Source: [CrowdStrike](https://www.crowdstrike.com/en-us/blog/preparing-for-post-quantum-cryptography/).*

The **PQC Readiness** dashboard is the board-level view. It shows total assets against PQC-vulnerable assets, a PQC Readiness Score and a Forward Secrecy Score, both on a 0–100 gauge, plus the key algorithm distribution (RSA vs ECC) and the TLS protocol version distribution (TLS 1.2, TLS 1.3 and not TLS-secured). CrowdStrike's example in Figure 3 is a small demo tenant, but it tells the story nicely. Every asset is PQC-vulnerable, the readiness score sits at zero, nearly nine in ten keys are RSA, and fewer than half of connections use TLS 1.3. That's about what I'd expect from most real fleets today, too.

![Falcon for IT Certificate Reporting dashboard: an expiration timeline with 26 expired certificates, a certificate health donut of healthy, critical and expiring soon, and counts of 166 certificates, 74 unique domains, 52 issuers and 17 wildcard certificates](images/falcon-it-certificate-reporting-dashboard.png)

*Figure 4. The Falcon for IT Certificate Reporting dashboard helps teams monitor certificate health, identify cryptographic weaknesses, and plan renewals. Source: [CrowdStrike](https://www.crowdstrike.com/en-us/blog/preparing-for-post-quantum-cryptography/).*

The **Certificate Reporting** dashboard is the operator's view. It has an expiration timeline (expired, under 7 days, under 30 days and later), certificate health split into healthy, critical and expiring soon, and counts of total certificates, unique domains, certificate issuers and wildcard certificates. Keep an eye on those last two. Fifty-odd issuers across a fleet is a sprawling trust surface. A wildcard certificate with a weak key is one compromise that covers every subdomain it matches.

Between them, the two dashboards look at two different things, and it's worth understanding why:

1. **What's in the certificate**, such as the key algorithm and size (RSA-2048, ECDSA P-256), the signature algorithm (watch for SHA-1), the issuer and the expiry. Sensor discovery covers certificate stores, keychains and supported filesystem locations.
2. **How the host negotiates**, such as TLS protocol versions, forward secrecy and key exchange. This is where the near-term action is.

The difference matters because the two halves migrate on different timelines. The thing you can fix *now* is key exchange: move services to TLS 1.3 with hybrid ML-KEM (for example X25519MLKEM768). That protects traffic from harvest-now-decrypt-later, where an adversary records your encrypted traffic today to decrypt later. Post-quantum *certificates* using ML-DSA signatures come later, because public CAs and browsers aren't there yet. So the inventory pays off twice. Today it surfaces the weak keys, SHA-1, legacy TLS and expiring certificates you should have fixed already. Tomorrow it's the map you'll need when you swap algorithms at scale. In other words, it's crypto-agility, which is exactly what NIST's CSWP 39 on crypto agility is about.

### What you need to get this visibility

This is the question I get straight after the demo, so here it is plainly. Per CrowdStrike's documentation, content packs need a **Falcon for IT** subscription, and Falcon for IT is an add-on to **Falcon Insight XDR**, which is CrowdStrike's EDR. In practice that means:

- **Falcon Insight XDR**, the EDR foundation and the sensor everything rides on.
- **Falcon for IT**, the add-on that runs the query tasks, carries the content library and builds the CBOM.
- **Falcon Next-Gen SIEM**, where the dashboards render. Per CrowdStrike, data from licensed Falcon modules lands in Next-Gen SIEM without extra ingestion charges.

Sensor requirements are the same as Falcon for IT's, and any pack-specific requirements are listed inside the pack. If you're already on Insight, you're one add-on away from this view, not a new deployment.

One honest limit: this is endpoint and server visibility, wherever the sensor runs. It won't, on its own, tell you what cipher a SaaS vendor's API negotiates, what's baked into an OT controller's firmware, or what your cloud load balancer's TLS policy says. That's where the rest of this piece goes.

## Zooming out: where certificates actually live

Endpoints are the easy part, since they have an agent and a certificate store you can query. The harder question is everywhere else a certificate or key lands, and what breaks if it's weak.

![Certificates live everywhere. The sensor sees part of the estate.](diagram/cert-topology.png)

*Figure 5. Where certificates and keys sit across a hybrid estate, and which of them Falcon for IT can inventory. The coverage mapping is my read.*

The picture splits cleanly. The teal badges, meaning endpoints, servers and cloud workloads, are where the Falcon sensor runs and where the dashboards above get their data. The grey badges are partial. On an AD CS server the sensor sees the host's certificates, but not necessarily a CA key sitting in an HSM. On Kubernetes it sees the nodes, but not the short-lived mesh certificates being minted between pods. The magenta badges are where you, as the architect, need a different source of truth: a provider's TLS policy, a vendor's attestation or a firmware roadmap. Let's walk through it.

- **User endpoints (Win/Mac/Linux):** trusted root stores, client authentication certificates, VPN profiles and code-signing trust. A weak or rogue root here enables interception of everything the user does.
- **Servers (on-prem and IaaS VMs):** TLS for internal apps, RDP and SSH host keys, LDAPS and Active Directory Certificate Services (AD CS). A weak server key means recorded traffic becomes readable later, and a weak CA key means an attacker can mint certificates your whole estate trusts.
- **Cloud edge (load balancers, API gateways, CDN):** this is your side of the shared responsibility model. AWS says it plainly: for customer resources like load balancers, "updating resource configuration to a PQ-enabled TLS policy is on the customers' side."
- **Cloud-native workloads (Kubernetes, service mesh):** mutual TLS (mTLS) between services, usually issued by a private CA through cert-manager or the mesh itself (Istio, Linkerd, Consul). These are short-lived, high-volume certificates you'll never see in a desktop certificate store. The Cloud Security Alliance notes that ML-DSA profiles here need "explicit deployment configuration".
- **Key management and PKI roots (KMS, HSM, private CA):** everything above chains back to these. A root signing key on RSA anchors your entire trust hierarchy.
- **Firmware and OT:** signatures burned into hardware roots of trust. The NSA advisory calls out quantum-resistant firmware signatures and hardware roots of trust specifically, because these are often hard or impossible to change once the kit is bought.
- **Third parties and SaaS:** the APIs you call and the vendors who call you. You don't control their crypto, but you inherit their weakness.

## Which certificates actually break, and how

Straight after "how do I find them" comes the follow-up: which ones should I actually worry about? So I went and looked. On 11 December I pulled the live certificate chains from a handful of sites you use every day. The short answer is pretty much all of them, but not equally, and not for the reason most people think.

<div class="scroll"><table class="clock-table"><thead><tr><th>Site</th><th>Leaf key, lifetime</th><th>Intermediate</th><th>Root (as served)</th></tr></thead><tbody><tr><td class="t">google.com</td><td>ECDSA P-256, 84 days</td><td>WE2, ECDSA P-256, to 2029</td><td>GTS Root R4 (ECDSA P-384), cross-signed by GlobalSign Root CA, an RSA-2048 root</td></tr><tr><td class="t">cloudflare.com</td><td>ECDSA P-256, 90 days</td><td>WE1, ECDSA P-256, to 2029</td><td>Same GTS Root R4 and GlobalSign RSA path</td></tr><tr><td class="t">github.com</td><td>ECDSA P-256, 89 days</td><td>Sectigo DV E36, ECDSA P-256, to 2036</td><td>Sectigo Root E46, ECDSA P-384, to 2038</td></tr><tr><td class="t">amazon.com</td><td>RSA-2048, 197 days</td><td>GeoTrust TLS RSA CA G1, RSA-2048, to 2027</td><td>DigiCert Global Root G2, RSA-2048, root valid to 2038</td></tr><tr><td class="t">microsoft.com</td><td>RSA-2048, 100 days</td><td>Microsoft TLS G2 RSA CA, RSA-4096, to 2029</td><td>Microsoft TLS RSA Root G2, RSA-4096</td></tr><tr><td class="t">letsencrypt.org</td><td>ECDSA P-256, 90 days</td><td>Let's Encrypt YE1, ECDSA P-384, to 2028</td><td>ISRG Root YE, ECDSA P-384</td></tr></tbody></table></div>

*Table 1. Live TLS chains as served on 11 December 2026, read with `openssl s_client -showcerts`. Lifetimes are each leaf's validity period. Run it against your own domains and you'll get a table that looks a lot like this one.*

Every key in that table is either RSA or elliptic curve (ECDSA), and every one of them falls to Shor's algorithm on a big enough quantum computer. RSA's security rests on how hard it is to factor the public modulus N back into its two primes. ECDSA's rests on the elliptic-curve discrete logarithm, which is recovering the secret number k from the public point Q = k·G. Shor turns both into the same job, finding the period of a repeating function. A quantum computer does that efficiently, and a classical one doesn't. The hash inside the signature (SHA-256, SHA-384) isn't the weak point. Grover's algorithm only gives a square-root speed-up against hashes, and longer outputs absorb that. The explorer below runs the whole attack on a toy key, so you can watch exactly where it breaks.

Two things tend to surprise customers when I walk them through this.

First, bigger isn't safer here. RSA-4096 buys you a lot against classical computers and very little against Shor, which scales polynomially with key size. It means a bigger machine or a longer run, not a different kind of problem. And elliptic curves, the "modern" choice in most of that table, are actually the *easier* quantum target. Craig Gidney's May 2025 estimate puts RSA-2048 at under a million noisy qubits running for under a week. Google Quantum AI's March 2026 whitepaper puts 256-bit elliptic-curve keys (on secp256k1, Bitcoin's curve, the same size as P-256) at fewer than half a million physical qubits, running in minutes. A EUROCRYPT 2026 paper by Chevignard, Fouque and Schrottenloher reportedly gets P-256 itself down to roughly 1,200 logical qubits. These are resource estimates, not demonstrations, and the machines that exist today are nowhere near them. But every new paper moves the number the same way: down.

Second, a broken certificate key doesn't mean what most people assume. A certificate's key *signs*, which is how it proves who you're talking to. Break it and you can impersonate: forge a certificate, a server signature or a signed binary, but only while that certificate, or anything chained to it, is still trusted. It does *not* decrypt recorded TLS 1.3 traffic, because that traffic is protected by an ephemeral key exchange (ECDHE), not by the certificate's key. Harvest-now-decrypt-later goes after the key exchange. The one exception is old TLS 1.2 with RSA key transport, where the session key is encrypted straight to the certificate's RSA key. Break that key and every recorded session opens. That's exactly what the Forward Secrecy Score on the PQC Readiness dashboard is counting.

That splits the table into three risk classes:

- **Leaf certificates are the least worry.** They live 84 to 197 days today, and CA/Browser Forum ballot SC-081 takes the public TLS maximum from 200 days now down to 100 days in March 2027 and 47 days in March 2029. A leaf that expires before a quantum computer exists can't be forged by one. The work here is making sure your renewal pipeline can swap the algorithm, not just the key.
- **Roots and intermediates are the real exposure.** DigiCert Global Root G2 is RSA-2048 and valid to 2038. ISRG Root X1, Let's Encrypt's long-standing RSA-4096 root, runs to 2035. Microsoft's code-signing roots run well into the 2030s and 2040s. Recover a root's private key and you don't forge one certificate, you mint any certificate for any domain, and every device that trusts that root believes you. Notice Google's chain too: an all-ECC path that, as served, still leans on an RSA-2048 cross-sign from GlobalSign Root CA. A chain is only as strong as its weakest signature.
- **Signatures that must verify for years are the worst case.** Code signing, firmware, secure boot, timestamped documents and your own internal AD CS hierarchy all sit here. Nobody re-signs a shipped BIOS image. If a signature has to be trusted after Q-day, it needed to be post-quantum before the kit shipped, which is precisely why the NSA advisory singles out firmware and hardware roots of trust.

One honest aside. You'll find roots self-signed with SHA-1, or even MD5, in any trust store. That's a classical hygiene issue rather than a quantum one, since clients trust a root's key, not its self-signature. Worth cleaning up, just not this problem.

## Explore the Risk yourself

All of the above comes down to one question: given a certificate, what would a quantum computer have to do to forge with it, and would that still matter by the time one exists? Pick one of the certificates from Table 1, or paste your own PEM. Then run Shor's algorithm on a toy-sized version of its key. Your browser really does find the period, recover the primes or the secret, and forge a signature that verifies. Finally, set your own Q-day guess and see whether the real certificate is still trusted when it arrives. Hover a stage to trace it, and click one to open it up.

<div class="dax" id="dax" role="region" aria-label="Interactive explorer: run Shor's algorithm on a toy version of a certificate key"><noscript><p>The interactive explorer needs JavaScript. Table 1 and the three risk classes above make the same point.</p></noscript></div>

<details class="caveat"><summary>How this model works</summary><p>The toy keys are real RSA and real elliptic-curve arithmetic, done with exact integer maths in your browser, just thousands of digits too small to matter. The one step a quantum computer would do is period finding. Here the browser finds the period the slow classical way, by stepping through the sequence, and counts the steps so you can see why that stops working as keys grow. Everything else, from the gcd that splits N to the inverse that gives the private key and the forged signature, is exactly Shor's classical post-processing. Certificates are parsed locally from the PEM you paste, and nothing is sent anywhere. The quantum resource figures are published estimates (Gidney 2025; Google Quantum AI 2026; Chevignard, Fouque and Schrottenloher, EUROCRYPT 2026, as reported), not demonstrations. The verdicts are my read of the Mosca logic, not a risk score.</p></details>

## What the cloud providers are telling customers

All three hyperscalers have a public position. They differ in maturity and in how much they hand back to you.

**AWS** sets out four workstreams in priority order: inventory, public endpoint confidentiality, roots of trust for signatures ("beginning with AWS Key Management Service (KMS) and Private CA"), then authenticity of communication. Per AWS's own PQC page, hybrid ML-KEM TLS runs on CloudFront, IAM, KMS and S3. KMS endpoints, ACM and Secrets Manager also support it in non-FIPS endpoints in commercial regions. ML-DSA is GA in KMS (June 2025) and arrived in Private CA (November 2025). Your job, per AWS: update your clients, and move your own load balancers to PQ-enabled TLS policies.

**Google Cloud** has the most detailed roadmap. Its August 2026 post commits to "migrate to PQC by 2029", with harvest-now-decrypt-later mitigation by the end of 2027. Google says ML-KEM hybrid key exchange is already live on `*.googleapis.com`. ML-KEM, ML-DSA and SLH-DSA are "now generally available" in Cloud KMS, and X25519MLKEM768 on load balancers is "initially available on an opt-in basis." Note *opt-in*: if you don't turn it on, you don't get it. Google's customer steps are inventory (Cloud Asset Inventory), update clients and SDKs, then validate.

**Microsoft** set a 2029 target to "transition products and services to PQC" in Mark Russinovich's June 2026 post, and folded PQC into its Secure Future Initiative. That post is a strategy piece rather than a product support list. Its customer guidance is align on strategy, design for change, begin with inventory, and adopt TLS 1.3. ML-KEM and ML-DSA have reached Windows 11 and Server 2025 through the CNG libraries, but check Microsoft's own release notes for which TLS hybrid groups are on by default in your build.

For an outside view, Wiz's May 2026 research is useful. Wiz is a vendor (and Google-owned), so apply the standard discount until someone independent repeats it. It found every GCP API server it tested supports ML-KEM hybrid. AWS supported it on "only 13%" of API servers, and Wiz found no Azure API server that did. Under 15% of OpenSSL instances it saw were PQC-capable (that needs 3.5.0+), and only 4.4% of OpenSSH instances were on 10.0+, where ML-KEM is the default. That's the gap: the providers are moving, but the client software running in your workloads mostly isn't.

## Architecting for Effective Solutions

All of this to say: the PQC deadline didn't arrive in a single week, but the excuse for not knowing your exposure did. Here's what I'd do.

1. **Assess what you've got.** Inventory every place cryptography lives: endpoints, servers, cloud edge, Kubernetes, KMS and PKI, firmware and SaaS. If you can't list it, you can't migrate it.
2. **Understand the impact by layer.** A weak certificate on a laptop isn't the same risk as a weak root CA key or an RSA-signed firmware image you can't update. Rank by blast radius and by how hard each item is to replace. Remember the NSA's point that replaceability matters as much as strength.
3. **Look beyond your own walls.** Your cloud provider's defaults, your SaaS vendors' APIs and your supply chain all carry crypto you inherit. The NSA tells organisations to confirm vendor PQC readiness, and Cloudflare will demand PQ from its critical vendors by 2027. Start asking your own vendors the same question now. (I'm digging into the cloud infrastructure, supply chain and third-party angle in a follow-up piece, because that's where I expect the next incidents to come from.)
4. **Get endpoint and server visibility today.** If you're already running Falcon, the Certificate Inventory and PQC Readiness content pack in Falcon for IT is the quickest way to see weak keys, SHA-1 signatures, legacy TLS and expiring certificates across the fleet. It uses the sensor you've already deployed. Talk to your CrowdStrike account team or partner about switching it on. It's worth having a look before your board asks you the question.

> Learn more about my Cloud and Security Projects:
> [thinkinfosec.org](https://thinkinfosec.org) · [linkedin.com/in/amcamillo](https://www.linkedin.com/in/amcamillo)
>
> Thank you for reading and reach out for thoughts/comments!

---

<!-- SOURCES (working notes, not for publication)
- Prince X posts: x.com/eastdakota/status/2128333858798186982 ; x.com/eastdakota/status/2128381823898337691 (via CNBC 3 Dec, VentureBeat 3 Dec, Crypto Briefing 3 Dec)
- NSA press release (403 on fetch; via CyberScoop): nsa.gov/Press-Room/.../Article/4662430/
- CyberScoop, Greg Otto, 2 Dec 2026: cyberscoop.com/nsa-post-quantum-cryptography-advisory/
- Joint statement (9 signatories incl. Meta): anthropic.com/news/joint-statement-post-quantum-cryptography ; openai.com/index/joint-statement-post-quantum-cryptography/
- VentureBeat, Carl Franzen, 3 Dec: venturebeat.com/security/the-great-cryptography-crisis-of-2026-...
- Crypto Briefing, 3 Dec: cryptobriefing.com/cloudflare-ceo-post-quantum-cryptography-warning/
- CrowdStrike, Michael Devins, 3 Dec: crowdstrike.com/en-us/blog/preparing-for-post-quantum-cryptography/  (Figures 1–2 and captions from this post; content pack name from summarised portion — verify)
- CrowdStrike docs (CyberDoc gated corpus, Falcon for IT content library): "Subscription: Falcon for IT (a Falcon Insight XDR add-on)"; content packs include NG-SIEM dashboards; path IT automation > Advanced endpoint insights > Content library dashboards
- AWS: aws.amazon.com/security/post-quantum-cryptography/
- Google Cloud, 12 Aug 2026: cloud.google.com/blog/products/identity-security/pqc-in-plaintext-google-clouds-post-quantum-cryptography-roadmap
- Microsoft, Russinovich, 30 Jun 2026: microsoft.com/en-us/security/blog/2026/06/30/microsoft-advances-quantum-safe-security-as-the-risk-timeline-shifts
- Wiz, Scott Piper, 28 May 2026: wiz.io/blog/state-of-post-quantum-cryptography
- CSA, 6 Apr 2026: cloudsecurityalliance.org/blog/2026/04/06/post-quantum-cryptographic-migration-for-cloud-native-zero-trust-architectures-...
- Table 1 / explorer certs: live chains via `openssl s_client -showcerts`, 11 Dec 2026 (google, cloudflare, github, amazon, microsoft, letsencrypt, crowdstrike). Root validity from the public root certs (GlobalSign Root CA to 2028-01-28; DigiCert Global Root G2 to 2038-01-15; ISRG Root X1 to 2035-06-04; Sectigo Root E46 to 2038-01-18; Microsoft Root CA 2011 to 2036-03-22).
- Gidney, 'How to factor 2048 bit RSA integers with less than a million noisy qubits', arXiv:2505.15917, 21 May 2025 (abstract: <1M noisy qubits, <1 week).
- Babbush, Zalcman, Gidney et al. (Google Quantum AI), arXiv:2603.28846, 30 Mar 2026: secp256k1 ECDLP, <=1200 logical qubits/<=90M Toffoli or <=1450/<=70M; <500k physical qubits, minutes.
- Chevignard, Fouque, Schrottenloher, 'Reducing the Number of Qubits in Quantum Discrete Logarithms on Elliptic Curves', EUROCRYPT 2026, eprint.iacr.org/2026/280: P-256 ~1,193 logical qubits per postquantum.com write-up (inconsistent: also says 1,098); ePrint 403 to fetch, so published as 'roughly 1,200'. IonQ 2026 blueprint deliberately not used (vendor self-estimate).
- CA/B Forum ballot SC-081v3 (Apr 2025): 200 days from 15 Mar 2026, 100 from 15 Mar 2027, 47 from 15 Mar 2029 (DigiCert, Sectigo, UW KB).
-->
