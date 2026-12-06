# Cover banner: Why AI Gateways after all? (`falcon-ai-gateway-outcomes`)

**Metaphor:** the gateway is Heimdall at the Bifröst. There is one bridge between the world where people and their apps live and the realm of the models, and every crossing passes the watchman. He sees and hears everything that crosses, which is inspection and visibility. He cuts a notch in his tally staff for every traveller, which is metering at the source. One blast of the Gjallarhorn closes the bridge to everyone at once, which is the Kill Switch. Merchants with laden wagons (production) and apprentices pushing a handcart of half-built contraptions (development) cross side by side, on the same bridge and under the same eyes. And "why after all?": there are other ways across, but only the bridge has a watchman.

## Main prompt

A great arching bridge of light spans from a small rocky island of earth on the lower left to a towering cloud citadel on the upper right. The bridge is made of parallel bands of bright teal and white light, translucent and shimmering. At its centre, on a stone gate platform built into the bridge, the watchman Heimdall stands upright and tall, a calm bearded guardian in a long deep navy cloak and helm, gazing out over the travellers. In his left hand he holds a tall wooden tally staff marked with a long neat row of small teal notches. A great curved horn hangs on a strap from his shoulder, polished hot magenta, the only magenta in the image. Two lanes of travellers cross the bridge past him: on one lane, merchants walk beside heavy covered wagons; on the other, two young apprentices push a small handcart carrying a half-built brass contraption of gears. Navy carries the figures, stone and citadel, with white highlights on armour, light and cloud. The whole scene is a compact floating shape whose island, bridge and citadel stop short of the edges.

Style: Art Nouveau poster, flowing decorative ink outlines, flat colour fields and stylised swirling clouds.

Palette led by deep navy #12244A, bright teal #00E5D0 and hot magenta #FF2D9A, with white highlights. Navy carries the weight, and teal and magenta are the accents. Other colours only as faint neutral tints. The rainbow is replaced by teal and white bands. The subject is isolated on a pure white #FFFFFF background, with no sky, landscape or sea to the edges, no border, no ornamental poster frame, no vignette and no frame. One clear focal subject filling about 85% of the canvas, readable as a small thumbnail. No text, letters, runes, numbers, logos or watermarks anywhere, including on the staff, horn, cloak and bridge.

Aspect ratio about 7:6 (1400 x 1200).

Avoid: full rainbow colours, weapons drawn, battle, giants or monsters, horned helmets, anyone falling from the bridge, padlocks, shields, hooded hackers, binary code, glowing globes, humanoid robots, coins or dollar signs.

## Alternative (theatre domain)

A cut-away theatre seen from the side of the wings. In the prompt corner, a stage manager sits upright on a high stool at a slanted desk, an open prompt book lit by a small teal lamp, with a neat column of teal cue lights beside it, one lit for every entrance. The stage is split down the middle: on the left half, a rehearsal under plain work lights, with actors holding scripts among half-painted scenery (development); on the right half, the same scene fully lit and costumed for the live show (production). Above the proscenium hangs a heavy iron safety curtain, its release a single hot magenta lever within the stage manager's reach, the only magenta in the image. The theatre's timber, ropes and seats are deep navy with white highlights. The theatre is a compact cut-away shape that stops short of the edges.

Style: mid-century screen-print poster, flat overlapping colour shapes with slight registration offset.

Palette led by deep navy #12244A, bright teal #00E5D0 and hot magenta #FF2D9A, with white highlights and only faint neutral tints otherwise. Isolated on a pure white #FFFFFF background, with no surrounding street or building to the edges, no border, no vignette and no frame. One clear focal subject filling about 85% of the canvas. No text, letters, numbers, logos or watermarks, including in the prompt book and on the stage. Aspect ratio about 7:6.

Avoid: theatre masks, red velvet curtains, an audience in focus, anyone falling, padlocks, shields, binary code, coins or dollar signs.

## Previous cover (live until replaced)

The installed `cover.webp` came from an earlier prompt: a railway signal box running the single-line token system, as a 1930s railway travel poster. It fitted the old title, "Every train needs a token". A switchboard idea was drafted after the retitle and dropped. The Heimdall prompt replaces both.

## Install, once the image exists

1. Whiten near-white pixels (every channel 242 or higher becomes `#FFFFFF`) and save as `Research/falcon-ai-gateway-outcomes/cover.webp`, quality about 88, replacing the signal-box cover.
2. Update the `<figure class="cover-art">` alt text in `index.html` (and the story's hero art alt text, if it uses the cover) to describe the new image, and set `width` and `height` to its size. `meta.json` already has `"cover": "cover.webp"`, and `og:image` already points at it.
3. Run `node scripts/research.cjs build`, then check the cover in light and dark themes.
4. Update this briefing's row in `_design/banners/README.md` to "Live", noting which prompt was used.
