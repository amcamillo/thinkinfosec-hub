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

## v2 prompt (superseded): recoloured to the new palette, wall reads as the way in

A towering clay golem stands upright in the centre, filling most of the frame, in warm grey-white clay with fine dark ink cracks and crisp navy (#12244A) linework and shading only, not a blue figure. On its brow glows a bright green-teal (#00D98B) inscribed tablet with abstract marks, not letters. To the left, a mason on a short wooden scaffold presses the last white stones into a gap in a low stone wall, closing it. In front of the wall, a small figure in a vivid hot magenta (#FF2D9A) cloak stands upright, having just stepped through before the gap closed, holding up a bold magenta copy of the golem's brow tablet. The golem turns toward it and lifts a hand in obedience; fine magenta threads run from the copy to its brow. Strong magenta versus green-teal contrast. Mezzotint print with hand-coloured accents. Navy only for linework and small shadows, no large blue areas, no overall blue cast. Pure white background, no frame, no text. Avoid cyan or sky blue.

Mapping: golem = the IIS server; brow tablet = the ASP.NET machine key; sealed gap = the NemesIIS hole the patch closes; magenta copy = the stolen key; obedience = forged ViewState accepted. Rotating the key = rewriting the brow tablet, which makes the copy worthless.

## v3 prompt (superseded: forger head reversed against body): the adversary is unmistakable

Same scene and palette as v2, with the intruder cast per the skill's "Cast the adversary" rule: a slender, gender-neutral masked forger in a hooded magenta cloak with a plain white half-mask, glancing sideways back at the unaware mason; one hand holds up the counterfeit magenta tablet, the other hides a forger's stylus and wet magenta clay; a trail of magenta footprints leads from the freshly sealed gap. Colour tells the story: the intruder and what they bring are magenta, what is protected glows green-teal. Avoid hackers at laptops, balaclavas, skulls, weapons, horror styling.

## v4 prompt (live): anatomy resolved

Same as v3, with the pose written per the skill's "Physical fidelity" rule: the forger's chest, hips and feet face the golem in three-quarter view, back partly to the viewer, head turned only slightly over the left shoulder; right hand grips the raised counterfeit tablet, left hand at the side holds the stylus and clay. Added "avoid twisted or reversed heads, extra limbs, glowing eyes".
