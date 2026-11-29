# Double agents: storyboard

This is the scroll-story companion to `../index.html`. Every number comes from the article.

## The image is the argument

The cover holds the whole thesis: two faces sharing one brain. The story never leaves the cover. It takes it apart instead.

| In the cover | In the article |
|---|---|
| Teal face, left | The authorised side: the red team, the defender, your own agents |
| Magenta face, right | The new handler: the attacker running the same tool |
| The shared navy brain | The same code, the same capability |
| The central chip | The model behind the harness, swappable |
| Trace nodes (8) | Specialised agents, and later frameworks, doors and controls |
| White traces (the "lead") | What the agent chains together |

The cover is inverted from the context-vs-mcp glass. White traces are the lead, and the navy brain is cut into wedges around the chip so it can come apart.

## Gauge

The gauge appears in scene 4 only and shows minutes on the attacker's clock (max 180).
- 29 minutes is CrowdStrike's average eCrime breakout, its own telemetry.
- Under 3 hours is Microsoft's (and the FBI's) time from initial targeting to privileged access.

## Scenes

0. **Two faces, one brain** (hero, then the traces glow). Line: "Same code. New handler." The CrowdStrike disclosure goes in the byline.
1. **The tool.** The chip pulses out to the nodes, and the teal face is lit. It went from GitHub in July 2026 to 1,500–2,000 stars in ten weeks (FBI). Abuse has been seen since August, and the light moves to the magenta face. The repo was pulled on 8 October, and ghost copies of the brain drift out (forks, ARTEX PRO). Exposed hosts: 609 (Unit 42, Oct) and 1,600+ (FBI citing Censys, early Nov), kept apart. Line: "You can delete a repo. You can't un-publish a capability."
2. **The models.** The chip cycles through the models the FBI names. DeepSeek Flash is the most prevalent, with "lack of observable guardrails when framed for penetration testing". Then notes spill from the attacker's head and land on the defender's side: the CrowdStrike South Korea case, about 67,000 people (FBI summary). "The double agent informed on its handler" is the author's read.
3. **The landscape.** The nodes become frameworks: six offensive, plus the chip and two general-purpose ones. "The framework is not the payload" (Roth, Nextron, flagged as having a horse in the race). Gambit's pipeline is 105 projects, at least 27 companies and skimmers on 19, at $25.46 per target. It rests partly on the attacker's own logs. There's also the 180-table wipe. Fingerprint labels get rewritten by a fork.
4. **Two clocks.** The gauge shows minutes. A ring sweeps 29 of 180, then all 180. A spray shows 151,000+ failed logons and no successes (Microsoft). Honesty line: CrowdStrike's 2026 data predates ARTEX.
5. **The intrusion.** The nodes light up in six stages (FBI table, stage names mine). The edges glow before the centre. A host grid shows unmanaged hosts being picked. A race at the end shows an illustrative response loop.
6. **Your own agents.** Agent dots run on both sides. The magenta face turns teal until the two are indistinguishable. Knob: a baseline on/off toggle over five log lines, made up to show the idea.
7. **What to do.** Seven controls close seven nodes. The eighth stays open ("the one you didn't inventory"), which is the explorer's illustrative point. Knob: toggle the controls.
8. **Return and hold.** The whole cover comes back. The closing sentence comes from the article.

## Build notes

- `build/panes.py`: 2× Lanczos upscale, then silhouette = closed and filled non-white. Lead = white inside the silhouette. Glass is split by colour, and the navy is cut into 16 angular wedges by 2 rings around the chip.
- Built with `rip.mjs build` and checked with `rip.mjs validate`.
