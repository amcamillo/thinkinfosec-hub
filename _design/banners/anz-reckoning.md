# Cover banner: anz-reckoning

**Metaphor:** One masked puppeteer, one hijacked crossbar, twenty shops dancing at once. December's wave looked like a hundred attacks, but most of it was a single shared upstream supplier (Yotpo, Bazaarvoice, a union M365 connector) moving every downstream business on the same strings. The fix is to cut your string to the shared bar, not to blame each puppet.

**Adversary:** the masked puppeteer on the high bridge, working the crossbar. Magenta marks the puppeteer and the strings they control; green-teal marks the shops being protected and the stagehand cutting them free.

Checked against `README.md`: no earlier banner uses a theatre, marionettes, a comet or pochoir. The nemesiis alternative used a beehive, so the apiary idea was dropped. The last two covers were Norse (the-herald) and folklore (nemesiis), so this one moves to performance/stagecraft.

## Main prompt

A cut-away marionette theatre seen from the front, filling the frame. High on a narrow wooden bridge at the top, a stylised gender-neutral puppeteer in a hot magenta #FF2D9A cloak and a smooth half-mask stands upright, body facing the viewer, head tilted slightly down toward the stage, both hands gripping one long magenta crossbar. From the crossbar, twenty thin magenta strings fall to twenty small wooden marionette shopfronts (tiny storefronts with striped awnings and doors) hanging in two loose rows, painted in green-teal #00D98B. A faint trail of magenta footprints leads along the bridge from a small open side door to the puppeteer. On the stage floor at the right, a small upright stagehand in a green-teal apron stands with both feet on the boards, both hands on a pair of long-handled shears, cutting the single string above the nearest shopfront, which rests safely on the floor. Deep navy #12244A only for linework, the bridge's wood grain and small shadows.

Rendering style: 1920s French pochoir (hand-stencilled print), flat layered colour, crisp stencil edges, slight ink-registration texture.

House constraints: palette led by hot magenta #FF2D9A and green-teal #00D98B in strong contrast; deep navy #12244A sparingly, for linework, shading and small dark accents only, never large blue fills or a blue cast; white highlights; other colours only as faint neutral tints. Subject isolated on pure white #FFFFFF: no scenery to the edges, no border, no vignette, no frame. One clear focal subject filling about 85% of the canvas, readable as a thumbnail. No text, letters, numbers, logos or watermarks. Aspect ratio about 7:6 (1400 x 1200).

Avoid: padlocks, shields, hooded hackers, binary rain, glowing brains, globes, robots, maps or flags of Australia or New Zealand, human puppets, strings attached to any person, red or magenta liquid, crouching or kneeling figures, a second puppeteer.

## Alternative prompt (celestial domain)

A celestial-atlas plate: two small clusters of green-teal #00D98B stars joined by faint dotted constellation lines, one larger cluster on the left and a smaller one on the right, like two neighbouring constellations. One bright comet sweeps across both clusters from the upper left, its long tail a fan of hot magenta #FF2D9A streams; every star the tail touches carries a small magenta halo. Riding the comet's head, a small stylised masked trickster figure in a magenta cloak sits upright on the comet as on a saddle, both hands holding a long brass steering rod. At the lower right, a small upright astronomer in a green-teal coat stands beside a brass armillary sphere, one hand on the sphere and the other pointing a short brass pointer at the comet's path. Deep navy #12244A for the fine engraved ring lines and stipple only.

Rendering style: hand-coloured 18th-century celestial atlas plate, fine copperplate stipple, delicate flat watercolour.

(Same house constraints as above.) Avoid: zodiac creatures, globes, planets with rings (used on kernel-access-redesigned), the Southern Cross drawn literally, text or star names, glowing eyes.

## Model and checks

Nano Banana 3 (`model: nano_banana_3`, `thinking_level: high`, `resolution: 2k`, one image per run) at 4:3, cropped to 7:6. Never `model: auto`. At full size, check: the puppeteer has two hands on the crossbar and a head facing the same way as the body; the stagehand has two hands on the shears and both feet on the floor; strings run only from the crossbar to the shopfronts (no string touches a person); no stray letters on the awnings or shop signs.

## Status

Live, 21 Dec 2026: the **alternative prompt** (celestial atlas), in a variant with the rider standing on the comet instead of seated. Raw file `anz-reckoning-celestial-surfing-raw.jpg` (1152 x 864) is kept in `content/research/anz-agentic-threat-landscape-2026/`; installed as `Research/anz-reckoning/cover.webp` after whitening (channels 242+ to #FFFFFF) and a centre crop to 1008 x 864 (7:6). Full-size check passed: both figures have two hands each doing one thing, heads facing the same way as their bodies, and feet on the comet or the ground.

## Install steps (once the image is supplied)

1. Whiten near-white pixels (every channel 242 or higher becomes #FFFFFF) and save as `Research/anz-reckoning/cover.webp` (quality about 88).
2. Add `"cover": "cover.webp"` to `Research/anz-reckoning/meta.json`, replace the cover-art comment in `index.html` with `<figure class="cover-art cover-art-wide"><img src="cover.webp" width="…" height="…" alt="…"></figure>`, and replace the og:image comment with the `og:image` meta tag.
3. Run `node scripts/research.cjs build`, then check the cover in light and dark themes.
4. Mark this briefing's row in `README.md` as "Live", noting which prompt was used.
