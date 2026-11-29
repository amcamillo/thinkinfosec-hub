# Your agent is not the model: storyboard

This is the scroll-story companion to `../index.html`. Every number and date comes from the briefing, copied as
written. Research is as of 18 November 2026.

## The image is the argument

The cover is the agent, drawn as a cutaway building. Upstairs, an oracle breathes smoke and speaks into a brass tube.
Downstairs, machinery does the work. That's the briefing's thesis in one picture: **the model only asks, the harness
does the doing**. The story never leaves the cover. It takes the building apart floor by floor.

| In the cover | In the argument |
|---|---|
| The oracle, seated upstairs | **The model.** A text predictor with no hands |
| Teal smoke rising from the bowl to her face | **Context going in**: system prompt, tools, history, tool results. There's one channel, so a poisoned README rises with the same smoke |
| The tripod bowl | **The context window** the harness fills each turn |
| Upper brass horn and the tube down the right wall | **The tool call**: a structured request ("please call the shell tool with this string"). The only thing the model sends down |
| The floor slab between the storeys | **The line between model and harness.** Nothing upstairs touches the basement directly |
| The whole basement | **The harness**, which is Claude Code, Cursor, Codex or Antigravity |
| Gears, left | Harness logic: assembling context, parsing calls, the loop itself |
| Lever bank, bottom left | **Harness settings**: sandbox on/off, fail-open, bypass flags. Scene 8 hinges on these |
| Lower horn and switch panel, right | Where the call arrives and is **allowed or refused**: the permission prompt and hooks |
| Magenta robot arms (four) | **The hands**: shell commands, file writes, MCP tools. They act as you |
| Keyboard terminal | The shell on your host |
| Server racks | **The runtime**, where the call physically lands: host, sandbox, VM or cloud |
| Magenta pipes along the basement ceiling | **Tool results flowing back up** into the bowl. This is the bottom edge of the loop |
| The door, opened by an arm | **A way out**: egress, the third leg of the trifecta |
| Outer columns, left and right | **The edges of the loop**: input checks (left) and output checks (right) |
| Pediment figures | Governance looking on from the roof. Decoration only, never labelled with a claim |

**Who is who.** The oracle is the model. The arms are the harness acting on your account. The developer isn't drawn,
because the arms *are* the developer as far as the EDR can tell. The attacker is never drawn either: they appear as an
illustrative magenta document card dropped into the bowl.

**The colour clash.** The skill's tones say teal = control or positive and magenta = risk. In this cover the magenta
arms do fit (the hands are the risk surface), but the teal smoke is not a control. So:
- the smoke keeps its colour only where it carries the point: under a half veil in scene 1 (input rising), and under
  the full veil in scenes 2 (the brain being swapped) and 6 (it is the untrusted-content leg). It's never labelled in
  teal ink;
- every overlay label for a control uses `--acc` teal ink on a card, never placed on the smoke;
- magenta overlays mean risk or gaps; unpicked items are `--muted` at full opacity.

## Gauge (one)

**"Vendors documenting it"**, unit *of 4 vendors*, max **4**. It's shown in scenes 5–8 only.
Note under it: "My catalogue's read of public docs (Microsoft, CrowdStrike, Palo Alto Networks, Check Point), as of
18 November 2026. Undocumented means I didn't find it."

| Scene | Control point | Value | Briefing sentence |
|---|---|---|---|
| 5 | Prompt injection detection on input / response inspection | 4 | "all have documentation from all four vendors" |
| 5 | Sandboxed tool and code execution (the runtime) | 0 | "no security-vendor documentation at all across the four" |
| 6 | Untrusted-content isolation | 1 | "Of the four vendors, only Microsoft documents anything in this space" |
| 6 | Least-privilege agent authorisation | 2 | "Two of four document this" |
| 6 | Agent egress control | 1 | "One of four: Microsoft's Global Secure Access" |
| 6 | Agent as a distinct principal | 1 | "One of four: Microsoft" |
| 7 | MCP / tool allow-listing | 2 | "two of four document real blocking" |
| 8 | Agent-to-agent authentication | 0 | "zero of four" |
| 8 | The seven zero rows | 0 | "no documentation from any of the four" |

## Knobs (two, both illustrative)

1. **Swap the brain** (scene 2): *Cloud API / Local model via Ollama*. The oracle pane cross-fades to a ghost label.
   The basement (arms, racks, door, levers) stays exactly the same, and its labels repeat unchanged. Card note:
   "Illustrative. It shows the briefing's point that going local changes where prompts go, not what the harness can
   execute." It's a two-button control on the card and works on phones.
2. **Cut one leg** (scene 6): *Untrusted content / Private data / A way out*. Pick a leg and the matching pane breaks
   the chain (the bowl, the racks or the door goes `--muted`), and a teal "cut" mark appears. The gauge shows that
   leg's documented count. Card note: "Illustrative. Cutting one leg reliably is the briefing's recommendation; the
   break shown here is a diagram, not a test."

The OS comparison in scene 3 is documented fact, so it's **two beats** (macOS, then Windows), not a knob.

## Scenes (10, hero and close included)

0. **Hero: the temple** (cover unveiled). Title: "Your agent is <em>not the model</em>". Lede: the briefing's
   subtitle. Stats from the briefing's hero: **56.2%** of blocking detections were credential access (Sophos, seven
   days in June); **36** control points across nine stages (my catalogue); **4** vendors read against them;
   **30 Nov 2026**, the AIDR console moves (Falcon Guardian, CrowdStrike docs).
   Byline: "Andre Camillo · Nov 2026 · I work at CrowdStrike; everything here is from public vendor docs and the
   views are mine · scroll to begin".

1. **The loop.** Claim: an agent is "just LLMs using tools based on environmental feedback in a loop" (Anthropic,
   *Building effective agents*, December 2024). Image: half veil. The oracle lights up, the request travels down the
   tube, an arm moves, and the pipes glow back up into the bowl. Labels: model, harness, runtime. Beat 2 makes the
   point that there's no separate channel for data and instructions: an illustrative magenta README card rides up the
   pipe into the smoke. Line: "The model only asks. The harness does the doing." Honesty: "The three-way split is my
   framing, not Anthropic's."

2. **The model: Ollama is not an agent.** Claim: Ollama's docs say the client runs the tool, so "an agent loop allows
   the model to decide when to invoke tools". Ollama's Claude Code page wires the harness with three environment
   variables (shown as a card: `ANTHROPIC_BASE_URL=http://localhost:11434` …). Image: half veil, then knob 1.
   Line: "Ollama versus a cloud API is a privacy decision. Sandbox versus no sandbox is a safety decision." Honesty:
   "My read: a small local model may resist injection less well. That's a reasoned worry, not a measured fact."

3. **The runtime: where the command lands.** The server racks are the focus, with five product chips (Claude Code,
   Cowork, Cursor, Codex, Antigravity) on the racks.
   - Beat 1 (macOS): every chip reads **Seatbelt**, "a mechanism Apple deprecated in 2016" (Cowork: Linux VM on
     Virtualization.framework).
   - Beat 2 (Windows): the chips change to the table's Windows column. Claude Code: none natively ("On native
     Windows, Claude Code runs commands unsandboxed", Anthropic docs). Cowork: Linux VM on Hyper-V. Cursor: Linux
     sandbox inside WSL2. Codex: Microsoft Execution Containers (Windows 11 24H2 build 26100.9278 or 25H2 build
     26200.9278 and later). Antigravity: AppContainer (Windows 11 24H2 with the August 2026 update or later).

   Line: "Five products, four different answers. That inconsistency is the Windows story." Source: each vendor's
   docs, as of 18 November 2026. Cursor's "40% less often" stays out (it's self-reported).

4. **The sensor: three kinds of blind.** An EDR ring is drawn around the basement.
   - Beat 1, host: the arms are visible but unattributed, "indistinguishable from the developer doing the same
     things" (Elastic Security Labs, August 2026). Card: cmdkey.exe /list; certutil blocked, then bitsadmin
     (Sophos X-Ops, July). Big number: **56.2%** of blocking detections were credential access. Honesty: "One
     vendor's fleet, seven days of June telemetry, by its own description a first-pass signal dump."
   - Beat 2, VM: the racks go dark inside the ring. "The VM is isolated from host-based security tools by design"
     (Anthropic, Cowork architecture).
   - Beat 3, cloud: the racks lift off the building. "Sessions in the cloud run entirely outside your endpoints".
   - Beat 4: the tube and pipes glow. That's the fourth gap: file edits, web fetches and MCP calls never spawn a
     process. Line: "Process telemetry was built to catch programs, and the interesting part of an agent is the
     conversation."

5. **Guarded at the edges, thin in the middle.** The outer columns light teal (input, output: gauge 4) and the
   basement middle stays `--muted` (runtime: gauge 0). Claim: 36 control points across nine stages, read against four
   vendors. Line: "Everyone has a story for what goes into the model and what comes out of it." Honesty: "The stage
   model is mine and still under review. Undocumented isn't absent, and documented isn't tested." My read: the
   crowded controls sit where DLP, SASE and posture tools already sat.

6. **The lethal trifecta.** Willison (June 2025): private data, untrusted content, a way to communicate out. The three
   legs map onto the bowl (untrusted content), the racks (private data, `~/.ssh`) and the door (a way out), joined by
   a magenta chain. Beats: one per leg, each with its gauge value. Isolation: 1, Microsoft Spotlighting, in preview,
   marking not separation. Least privilege: 2, plus agent as principal: 1, "The agent is exactly as privileged as the
   human". Egress: 1, Microsoft Global Secure Access, "Codex runs with network access off by default". Then knob 2.
   Line: "You don't need all three legs closed, you need one closed reliably." Honesty: "The leg-to-control mapping is
   my read, not Willison's." CaMeL is named as the reference design, with **no percentages** (self-reported).

7. **The hands: tools and MCP.** The arms and tube are the focus. CurXecute (CVE-2025-54135): a Slack MCP message
   made Cursor rewrite its own MCP config, which launched attacker-chosen commands. It was fixed in the 1.3 line.
   Image: an illustrative magenta message card travels from the pipe to the lever bank, and an arm turns. Beat 2:
   three valves on the tube and pipes: allow-listing (gauge 2), tool-call input inspection (PreToolUse), and
   tool-response inspection (PostToolUse). Line: "A sandbox around the shell does nothing for tools that never go
   through the shell." Beat 3 (built as its own step so the phone card fits): hooks. Honesty: hooks are "tamper-evident" rather than tamper-proof (Elastic). It's my read that Falcon
   Guardian (formerly AIDR) documents the deepest surface, which is why the disclosure is in the byline. The AIDR
   console becomes inaccessible after 30 November 2026 (CrowdStrike docs).

8. **The empty middle is a layer.**
   - Beat 1, documented is not enforced: four questions are stamped on the switch panel: block or report? fail open
     or closed? streaming or not? prompt-only or tools too? (The sequence is mine; every exit is in real vendor docs.)
   - Beat 2: the seven zero rows (gauge 0) are shown as cards. Then the lever bank lights: "the controls that matter
     most are harness settings, and the harness settings are the ones nobody in security owns." Agent-to-agent
     authentication: 0 (OWASP Top 10 for Agentic Applications, 9 December 2025).
   - Beat 3 (my read): the gap exists because of the order things got built in. The money went into capability
     before control. It's a funding-order story, not a vendor failure.

9. **Close: the whole temple** (veil off, every pane back). The final beat is the briefing's closing sentence, with no
   links (the build adds the briefing link under it):
   > All of this to say: treat the agent as a non-human identity operating on a human's credentials, own the harness
   > as a security control, and pick at least one leg of the trifecta to cut reliably.

   **Please confirm:** this is the last sentence of *The landing*, the briefing's conclusion. The literal last body
   sentence is the honest-limits line ("Verifying each sandbox and each control with a canary file, a blocked outbound
   connection and a poisoned README, on both Windows and Mac, is the obvious follow-up piece."), which reads as a
   to-do rather than an ending.

## Panes plan (`build/panes.py`, based on double-agents)

The cover is 1000 × 857 on white: 2× Lanczos upscale, silhouette = closed and filled non-white, lead = the ink lines.
The glass is split by colour (teal smoke, magenta arms and pipes, brass, stone), then by position, into named panes:
`pediment`, `colL`, `colR`, `oracle` (figure and throne), `smoke`, `bowl` (tripod), `hornTop`, `tube`, `slab`,
`gears`, `levers`, `panel`, `hornLow`, `pipes`, `racks`, `terminal`, `door`, `arm1`–`arm4`, `foundation`.

## Verify

`rip.mjs build`, then `rip.mjs validate` (7/7). I'll look at every step in desktop light, desktop dark and phone
light, check contrast at 4.5:1 in both themes, and confirm there's no pale blue on blue.
