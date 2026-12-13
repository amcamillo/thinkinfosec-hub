# Cover banner: the-herald

**Metaphor:** In the Norse myth told in Snorri's *Skáldskaparmál*, Thor wades the river Vimur on his way to the giant Geirröd, and the giantess Gjálp, upstream, makes the river swell into a flood that nearly sweeps him away. He survives in two ways: he grips a rowan tree on the bank, and he hurls a stone upstream to stop the flood at its source. The proverb he speaks there, "at its source must a river be stemmed", is the briefing's thesis. December's agentic attacks are the flood. The giantess is the adversary, one operator pouring from many identical jars the way an agentic framework runs one intrusion many times at once. Survival comes from what was rooted in advance (decisions taken before the warning) and from stemming the flood upstream (patching and shrinking exposure), not from wading faster. Ragnarök stays held back for a later briefing.

## Main prompt

A river in full flood fills the lower two-thirds of the frame, drawn as rolling bands of hot magenta (#FF2D9A) water with white foam crests. In the centre, Thor, a broad bearded god in a belted knee-length tunic, wades chest-deep. His body is in three-quarter view toward the upper left, and his head faces the same way. His left hand grips the trunk of a small rowan tree on the near bank, its leaves and berries green-teal (#00D98B). His right arm is drawn back, the hand holding a round river stone, about to throw it upstream. Behind him his young human companion Thialfi, in a plain tunic, holds Thor's belt with both hands, head clear of the water. Upstream at the top left, a towering giantess in an ankle-length robe, her hood half-shadowing her face, stands upright on a rock ledge, tipping a large stone jar held at waist height. Magenta water pours from it into the river, and a row of identical jars waits behind her. Deep navy (#12244A) is used only for outlines and shading.

Rendering style: Viking-age woven tapestry in the manner of the Oseberg and Överhogdal textiles, with flat stylised figures, visible weave texture and wool-thread colour.

Palette: hot magenta #FF2D9A and green-teal #00D98B carry the colour, in strong contrast. Deep navy #12244A is used sparingly, only for linework and shading, never for large fills or an overall blue cast. White highlights. The subject is isolated on a pure white #FFFFFF background, with no scenery to the edges, no border, no vignette and no frame. One clear focal subject fills about 85% of the canvas and reads as a small thumbnail. No text, letters, runes, numbers, logos or watermarks anywhere. Aspect ratio about 7:6 (1400 x 1200).

Avoid: Thor's hammer, lightning, fire, wolves, serpents, burning skies or anything apocalyptic (no Ragnarök imagery); water that reads as blood; padlocks, shields, hooded hackers, binary rain, globes and robots.

## Alternative prompt (sea instead of river, bronze plate instead of tapestry)

Rán, the Norse sea goddess, rises upright from the sea on the left, waist-deep, in layered magenta (#FF2D9A) sea-cloth robes, her face half-veiled by long hair. Both hands cast a wide net forward. Beneath the net, nine identical wave crests roll toward the shore in disciplined ranks, each crest shaped as the hooded head of one of her nine wave-daughters, all with the same calm face. On the right is a small coastal village of turf-roofed longhouses behind a timber sea wall. Three villagers in green-teal (#00D98B) cloaks stand upright on the wall, each doing one thing. One turns a large wooden wheel that lowers a sluice gate. One drives a timber stake with a mallet held in both hands. One raises a cow horn to warn the next village along the coast. Deep navy (#12244A) is used only for outlines and shading.

Rendering style: embossed bronze repoussé plate in the manner of the Vendel-era Torslunda helmet plates, hand-tinted with enamel colour.

Palette and house constraints: as in the main prompt.

Avoid: a burning sky, drowning figures, anything apocalyptic, Heimdall or his horn Gjallarhorn, padlocks, shields used as a security symbol, globes and robots.

## Notes

- Earlier draft (Ratatoskr the squirrel, Urnes-style carved relief) was rejected by Think on 13 Dec 2026: he wanted Norse humans and gods, and the flood made more explicit.
- Norse is also the domain of the falcon-ai-gateway-outcomes prompt (Heimdall at the Bifröst). The overlap is at Think's request. Heimdall, Gjallarhorn, Garmr and the Ragnarök heralds are all left out.
- Water channels appeared in openai-medicare-portal (a paper boat at a sluice gate) and a flood of scrolls in context-vs-mcp. The main prompt's focal subject is a wading god holding a rooted tree and throwing upstream, not a channel or a gate. The alternative's sluice gate is a minor motif, so prefer the main prompt.
- Generate with Nano Banana 3 (`thinking_level: high`, `resolution: 2k`, 4:3 then crop to 7:6), never `model: auto`. At full size, check that Thor has one gripping hand on the tree and one holding the stone, with his head facing the same way as his torso; that Thialfi has two hands on the belt; that the giantess is standing upright, both hands on the jar and the water pouring from the jar only; and that the water reads as magenta water, not blood.

## Install steps, once the image is supplied

1. Whiten near-white pixels (every channel 242 or higher becomes `#FFFFFF`) and save as `Research/the-herald/cover.webp` (quality about 88).
2. Add `"cover": "cover.webp"` to `Research/the-herald/meta.json`, add a `<figure class="cover-art">` with descriptive alt text above the kicker, and point `og:image` at it (it currently points at the timeline PNG).
3. Run `node scripts/research.cjs build`, then check the cover in light and dark themes.
4. Mark this briefing's row in `_design/banners/README.md` as "Live", noting which prompt was used.
