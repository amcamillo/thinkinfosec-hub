# Cover banner prompts: falcon-api-mcp (Greek mythology)

**Status (2026-12-24):** Think chose the **alternative (Talos)**, generated as `cover.webp` (1354x1161, about 7:6). The generator put a **bronze key** in the ankle instead of a nail. It was kept, because it reads directly as the credential. Full-size figure check passed: Talos has two hands and two feet and wears a kilt and belt; Medea has one hand on her cloak and one on the hooked rod; Hephaestus has both hands on the tongs. No text, no drips, white background. Source PNG: `cover-source.png`.

**Alt text:** A bronze giant, Talos, strides along a rocky shore with a cut-away showing one glowing green vein running from his neck to a key set in his ankle. A masked figure in a magenta cloak reaches for the key with a hooked rod, while his maker, Hephaestus, works at a bench with a blueprint of the automaton behind him.

Checked against `content/thinkinfosec-hub/_design/banners/README.md`. Greek covers already live:
- the Delphic oracle (where-agents-run)
- Lethe and Mnemosyne (context-vs-mcp)

Both myths below are new to the log, and so are both rendering styles. The log hasn't used red-figure vase painting or a Renaissance engineering codex.

Both are Greek, as Think asked. That knowingly bends the skill's rule that the alternative must come from a different domain.

Generate with **Nano Banana 3** (`thinking_level: high`, `resolution: 2k`, 7:6, or 4:3 cropped to 7:6), one image per run, never `model: auto`. Check every figure at full size for head direction, hand count and decorum before accepting.

---

## Main: Aeolus' bag of winds

**The metaphor in one sentence.** Aeolus gives Odysseus one gentle wind to sail home on, and every other wind tied up in a single bag stowed on board. A crewman, sure the bag holds gold, unties it within sight of home. That's an assistant carrying a credential (or one `execute_tool`) that holds every action when the trip needed one. The fix is to never carry the bag: issue only the wind the voyage needs.

**The adversary.** The curious crewman, untying the bag. He's the trusted insider: a crew member, or an agent talked into opening the bag by a story that it holds gold. He carries the magenta, and so do the winds escaping the bag. What's protected (the ship's course, the one free wind, the island of home) carries the green-teal.

**Prompt:**

> A Greek ship on a stylised sea, shown as a free-standing vignette. A single smooth green-teal wind ribbon (#00D98B) fills the square sail and points the bow toward a small green-teal island on the right. At the stern, Odysseus stands upright, body facing right toward the island, both hands gripping the steering oar, unaware. Amidships, a large leather wind-bag is lashed to the mast with a silver cord. A crewman stands beside it, body in three-quarter view toward the bag, head turned slightly over his left shoulder in a sly backward glance at Odysseus, both hands loosening the knot. The first hot-magenta (#FF2D9A) gusts curl out of the bag's mouth as small puffed-cheek wind faces swirling up into the rigging. Rendered as an Attic red-figure vase painting: flat figures with fine, confident line drawing, meander and wave borders only as ornament on the sea, figures in magenta and green-teal with deep navy (#12244A) linework and sparse shading, white highlights. Subject isolated on pure white #FFFFFF, no vase shape, no border, no vignette or frame. One clear focal scene filling about 85% of the canvas, readable as a thumbnail. Everyone upright and clothed in chitons. No text, letters, numbers or logos. Aspect ratio 7:6.
>
> Avoid: padlocks, shields, hooded hackers, binary rain, robots, terracotta or orange tones, blue water fills, anyone lying down or sleeping, weapons.

---

## Alternative: Talos and the single nail

**The metaphor in one sentence.** Talos, the bronze automaton, walks the shore of Crete three times a day and does exactly what he was built to do. That's programmatic automation at its best. But all his life runs through one vein sealed by a single bronze nail at the ankle, and Medea needs only that nail. The credential is the vein: guard the one secret everything depends on.

**The adversary.** Medea, masked and cloaked in magenta. She stands on a shoreline rock beside the ankle with a slender hooked pin raised toward the nail, glancing sideways. The protected system is Talos's glowing green-teal vein. Hephaestus, his maker, stands back at a workbench, in green-teal accents.

**Prompt:**

> A giant bronze automaton, Talos, striding along a rocky shoreline in profile toward the right, body facing right, both arms at his sides, wearing a carved bronze belt and kilt. A cut-away panel along his body reveals a single glowing green-teal (#00D98B) vein running from neck to ankle, sealed at the left ankle by one bronze nail. Beside the ankle, on a low rock, stands Medea: upright, body in three-quarter view toward the nail, head turned slightly sideways in a furtive glance at the viewer, face half-covered by a magenta mask, wrapped in a hot-magenta (#FF2D9A) cloak, her right hand raising a slender hooked pin toward the nail and her left hand holding her cloak closed. Behind, smaller, Hephaestus stands at a stone workbench, both hands on a set of tongs, green-teal apron. Rendered as a Renaissance engineering-codex drawing: fine deep-navy (#12244A) ink hatching and cross-hatching, cut-away anatomy-of-the-machine detail, magenta and green-teal watercolour washes, white highlights. Subject isolated on pure white #FFFFFF, no parchment tone, no border, no frame, no handwriting. One clear focal subject filling about 85% of the canvas. No text, letters, numbers or logos. Aspect ratio 7:6.
>
> Avoid: generic humanoid robots, padlocks, shields, hooded hackers, red liquid or drips anywhere near the nail or the pin, nudity, crouching figures, sepia or blue casts.

---

## Log row to add on publish (`_design/banners/README.md`)

| falcon-api-mcp | Aeolus' bag of winds: one wind given for the voyage, every other wind tied up in a bag carried on board; a trusted crewman opens it within sight of home. Carry only the wind you need (alt: Talos, the bronze automaton whose whole life runs through one vein sealed by a single nail) | A Greek ship with one teal wind ribbon in the sail, Odysseus at the steering oar, a leather wind-bag lashed to the mast, a crewman untying it with a backward glance as magenta wind faces escape (alt: Talos striding the shore with a cut-away teal vein, masked Medea at the ankle nail, Hephaestus at a workbench) | Greek mythology (third Greek cover, by request) | Attic red-figure vase painting (alt: Renaissance engineering-codex drawing) | Chosen: alternative (Talos), generated with a key in the ankle in place of the nail. Live once the page ships |

## Install steps, once the image arrives

1. Whiten near-white pixels (every channel 242 or higher becomes #FFFFFF), then save as `Research/falcon-api-mcp/cover.webp` at about quality 88.
2. Set `"cover": "cover.webp"` in `meta.json`. Add `<figure class="cover-art">` with alt text above the kicker, and point `og:image` at it.
3. Run `node scripts/research.cjs build`, then check the cover in the light and dark themes.
4. Add the log row above and mark it "Live", noting which prompt was used.
