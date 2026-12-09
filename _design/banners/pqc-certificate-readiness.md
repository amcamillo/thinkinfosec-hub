# Cover banner: No Longer a Drill (`pqc-certificate-readiness`)

**Metaphor:** a royal archive has sealed every letter for centuries with the same signet, and word has come that the old signet can be forged. Before the forger arrives, the archivist has to find every letter that seal ever closed, and tag each one so it can be resealed with a new signet that's still being cast. The inventory is the work, the seal is the certificate, and the cracked signet is RSA and ECC. Wax seals are the original digital signature, which is why the image lands.

## Main prompt

A tall cut-away archive tower, seen from the front like a dollhouse, with floor after floor of shelves packed with rolled scrolls and folded letters, each closed with a small wax seal. An archivist in a long deep navy robe stands upright on a rolling library ladder, holding up a small teal lantern and tying a teal paper tag to one sealed scroll. Many scrolls already carry teal tags, and many more don't. At the foot of the tower, on a wooden lectern, rests a large old signet ring with a hairline crack glowing hot magenta, the only magenta in the image. Beside it, a small forge on a stone bench is casting a new signet in teal-glowing metal. Navy carries the tower, shelves and figure, with white highlights on paper and stone. The tower is a compact shape that stops short of the edges.

Style: medieval illuminated manuscript miniature, flat tempera colour with fine ink outlines and delicate patterned detail.

Palette led by deep navy #12244A, bright teal #00E5D0 and hot magenta #FF2D9A, with white highlights. Navy carries the weight, and teal and magenta are the accents. Other colours only as faint neutral tints, with no gold leaf. Isolated on a pure white #FFFFFF background, with no landscape or sky to the edges, no border, no decorated manuscript margin, no vignette and no frame. One clear focal subject filling about 85% of the canvas, readable as a small thumbnail. No text, letters, runes, numbers, logos or watermarks anywhere, including on the scrolls, tags and seals.

Aspect ratio about 7:6 (1400 x 1200).

Avoid: padlocks, shields, keys, hooded figures, binary code, glowing globes, robots, quantum atoms or orbitals, fire spreading to the shelves, anyone falling from the ladder.

## Alternative (beekeeping domain)

A row of tall wooden beehives on a hillside at the edge of autumn, seen as a compact group. A beekeeper in a pale veil and deep navy coat stands upright beside an open hive, lifting out one honeycomb frame to inspect it, a teal smoker puffing soft white smoke from its spout in the other hand. Inspected hives carry a small teal ribbon on the lid; the rest wait in line. On the last hive sits a single hot magenta frost crystal, the only magenta in the image, a sign the first frost is coming. Navy carries the hives, coat and ground, with white highlights on comb, veil and smoke. The group of hives stops short of the edges.

Style: ligne claire comic panel, clean uniform outlines and flat colour, no hatching.

Palette led by deep navy #12244A, bright teal #00E5D0 and hot magenta #FF2D9A, with white highlights and only faint neutral tints otherwise. Isolated on a pure white #FFFFFF background, with no field or sky to the edges, no border, no vignette and no frame. One clear focal subject filling about 85% of the canvas. No text, letters, numbers, logos or watermarks. Aspect ratio about 7:6.

Avoid: swarms attacking, stings, close-up insects, honey dripping, padlocks, shields, binary code, robots.

## Install, once the image exists

1. Whiten near-white pixels (every channel 242 or higher becomes `#FFFFFF`) and save as `Research/pqc-certificate-readiness/cover.webp`, quality about 88.
2. Update the `<figure class="cover-art">` alt text in `index.html` (it currently reads `COVER-ALT-PENDING`) to describe the image, and set `width` and `height` to its size. `meta.json` already has `"cover": "cover.webp"`, and `og:image` already points at it.
3. Run `node scripts/research.cjs build`, then check the cover in light and dark themes.
4. Update this briefing's row in `_design/banners/README.md` to "Live", noting which prompt was used.
