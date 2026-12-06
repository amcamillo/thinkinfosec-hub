# Why AI Gateways after all? Cinematic storyboard

Companion scroll-story to `../index.html`. Source of truth for every number: `.output/deliverables/falcon-ai-gateway-blog/falcon-ai-gateway-outcomes.md`.
Vendor capabilities are attributed to CrowdStrike's documentation; the outcome grouping and the no-man's-land read are Think's own.

## The image is the argument

The cover already holds the whole thesis, so the story never leaves it. It takes it apart.

| In the picture | In the article |
|---|---|
| The signal box on its gantry | Falcon AI Gateway: the one control point |
| Converging tracks | Apps and agents heading to model providers; every track passes under the box |
| Brass instrument, column of teal tokens | Tokenomics: tokens metered at the source, by team, user, app, model, provider |
| Token on a hoop, handed to the driver | Per-app and per-user keys (vaulted provider secrets, Entra ID SCIM personal keys) |
| Lever frame | Guardian's policy engine: 403 block (gateway reports or blocks); budgets and rate caps: 429 |
| Magenta lever + magenta rod to every signal arm | AI Kill Switch: a console action (not a gateway) that writes block rules into every gateway collector policy you select; needs 3 named roles; gateway-only for now |
| Everything off the gantry | The honest limits: only traffic routed through the box is governed |

The cover is on a green/brown poster palette, not navy/teal/magenta. The panes are cut by region and colour (teal tokens, magenta rod and lever each get their own group); the chrome and overlays stay on-brand.

## Running device: the token counter

A gauge that only appears in the tokenomics scene. It reads 0 until the gateway starts counting, then 262 (the lab's AI Gateway Overview figure, max 300).

## Scenes

### 0 · The question (static cover)
- Line: "Look at the signal box. Every track passes under it."
### 0b · The challenge (two beats)
- Image: the converging tracks from scene 2, previewed. Beat 1 is the production challenge statement (keys, guardrails, invoice, no off switch); beat 2 is the development one (coding agents, prototypes, CI evals on personal keys).
- Line: **"Tomorrow's production starts on a laptop."** Give development its own gateway lane.
### 1 · The lab
- Number: 9 requests, 6 prompts alerted, 14 alerts. Image: nine documents cross the tracks; six get a magenta ring.
- Line: **"The policy said alert, so the gateway alerted."** Honesty: nine requests is not a benchmark; no policy, no inspection.
### 2 · One control point
- Image: apps and providers named; four rings and a label column: usage and spend, data protection, identity and keys, incident cutoff.
- Honesty: the grouping is Think's own.
### 3 · Keys
- Image: the token on the hoop; app keys 90 days; Entra ID SCIM personal keys; "user: unknown" in the lab.
### 4 · The lever frame
- Image: levers lit; 403 block; 429 cap; same engine and twelve detectors as the endpoint event.
### 5 · Tokenomics
- Image: grey dots (no neutral meter) turn teal at the instrument (counted at the source); 262 tokens; a 429 card.
- Honesty: no man's land is Think's read; costs are estimates from configured pricing; early-stopped streams are estimated.
### 6 · The Kill Switch
- Image: the magenta rod glows to every arm; third-party gateways named; 3 admin roles; blast radius follows policy grouping.
### 7 · The honest limits
- Image: dashed paths bypass the box (browser ChatGPT, Claude Code on a laptop, Kubernetes pod); then streamed output uninspected, Kong and TrueFoundry the same, Portkey fails open.
### 8 · Close
- Final beat is the closing sentence: the gateway is the best place to govern AI; the rest of the stack finds what isn't going through it yet. Build adds the briefing link.
