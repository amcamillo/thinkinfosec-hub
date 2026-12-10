# Cover banner: nemesiis

**Metaphor:** The mason has rebuilt the wall, but the golem still answers to whoever holds its word. The patch repairs the breach, and the stolen machine key still commands the server.

## Main prompt

A towering clay golem stands upright in the centre, filling most of the frame, built of deep navy (#12244A) fired clay with fine cracks. On its brow is a small glowing teal (#00E5D0) inscription tablet, a pattern of abstract marks, not letters. Behind the golem's shoulders, a mason on a short wooden scaffold presses fresh white mortar into a freshly repaired section of a low stone wall, the new stones crisp and white. In the foreground stands a small cloaked figure, upright, holding up a hot magenta (#FF2D9A) clay tablet that is an exact copy of the golem's brow tablet. The golem's head has turned toward the copy, and one hand is lifting toward it in obedience. Fine magenta threads run from the copied tablet to the golem's brow.

Rendering style: mezzotint print with hand-coloured accents, rich velvety tonal gradations, fine cross-hatched highlights.

Palette led by deep navy #12244A, bright teal #00E5D0 and hot magenta #FF2D9A, with white highlights. Navy carries the weight, and teal and magenta are the accents. Other colours only as faint neutral tints. The subject is isolated on a pure white #FFFFFF background: no scenery to the edges, no border, no vignette, no frame. One clear focal subject filling about 85% of the canvas, readable as a small thumbnail. No text, letters, numbers, logos or watermarks anywhere in the image. Aspect ratio about 7:6 (1400 x 1200). All figures stand upright.

Avoid: padlocks, keys, shields, hooded hackers, binary rain, glowing brains, globes, generic robots, horror styling, menacing red eyes.

## Alternative prompt (nature domain)

A large cut-away beehive in the centre, a woven navy (#12244A) straw skep shown in cross-section with honeycomb inside glowing faintly teal (#00E5D0). A beekeeper in a white veil stands upright on the left, carefully sealing a crack in the skep wall with fresh white wax. On the right, a thin stream of robber bees, each carrying a tiny hot magenta (#FF2D9A) scent mark, flies straight past the teal guard bees at the entrance, which part to let them in because the scent is right. Fine dotted flight lines trace the magenta bees' path into the comb.

Rendering style: Victorian natural-history lithograph plate, delicate stipple and line, flat watercolour washes.

(Same house constraints as above.) Avoid: padlocks, shields, hooded hackers, binary rain, cartoon bees with faces, stings, swarms covering a person.

## Install steps (once the image is supplied)

1. Whiten near-white pixels (every channel 242 or higher becomes #FFFFFF) and save as `Research/nemesiis/cover.webp` (quality about 88).
2. Add `"cover": "cover.webp"` to `Research/nemesiis/meta.json`, add `<figure class="cover-art">` with descriptive alt text above the kicker, and add the `og:image` meta.
3. Run `node scripts/research.cjs build`, then check the cover in light and dark themes.
4. Mark this row "Live" in `_design/banners/README.md`, noting which prompt was used.
