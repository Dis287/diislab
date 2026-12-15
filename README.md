# DIISLAB Motion Studio
Interactive commercial studies. The release contains seven independent commercial concepts and a gateway to Diis’s Suomi Horizons case study.

Use Node 24, npm, curl, FFmpeg with libwebp and Python 3.12. Run npm ci, npm run build and npm run preview. The build downloads the two upstream Khronos assets if missing and bundles the modules, textures and models into dist/. This is the deployable directory. Use a current browser with WebGL 2. The optional development entry uses a CDN import map. For browser checks run python3 tests/browser.py and python3 tests/interaction.py with Playwright, Pillow and Chrome or Chromium installed. The latter prepares no mail and sends nothing.

## Interaction
Start with the vehicle, then choose Work for the continuous reel. The range and vertical scroll set absolute time. Drag across the canvas to rotate or pan. Tap a named mesh to identify it. Index opens direct project routes. The Studio section scrubs the construction steps. Contact prepares a local mail draft using the collaboration address listed on the original Suomi case. Nothing is submitted to a server.

## Source
* engine/world.js contains the GSAP camera tracks, material helpers and absolute pivot solver.
* engine/acoustic.js rebuilds the speaker from the Pulse lathe profiles with a continuous helical winding. It has no dependency on the laptop.
* engine/car.js separates Khronos vehicle assemblies along world axes. The road and wheels follow scroll position.
* engine/shoe.js groups the Shopify shoe by connected components. The sole includes its cushioning. No proprietary cushioning internals were available.
* engine/taste.js composites AI cutouts with steam, a procedural splash mesh and ballistic drops. The glass, condensation and ice are part of the image. No offline fluid solver or filmed footage.
* engine/objects.js contains the bespoke dial, layered movement, hand tracks, fluted glass and atomizer. These are illustrative designs. No original NOIR production files were accessible.
* engine/collection.js links the original Suomi case and introduces it with a procedural sky.
* engine/audio.js synthesizes optional sound cues.

## Release gate
Check phone crop, glass sorting, part intersections, transparent layers, WebGL resource use and scene changes on representative hardware before commercial release. No claims of manufacturer accuracy or third-party commissions.

## Production notes
Run blender -b -t 2 -P production/pulse.py from an empty output directory to regenerate the original 12-part GLB and Cycles reference still. The browser version uses the corresponding lathe profiles with an upgraded helix. Renders and model outputs are not needed by the runtime. FFmpeg encodes the two transparent AI sheets to WebP at build time. The WORK routes are #work, #project/apex, #project/pulse, #project/ember, #project/bitter, #project/stride, #project/calibre, #project/noir and #project/suomi. Press Index to open attribution and route navigation. See [rights and credits](notices/ASSETS.md).

## Short motion export
Start the production build locally, then run python3 production/reel.py. This captures 270 WebGL frames into proofs/reel and encodes a 960 × 540, 24 fps H.264 cut in dist. Run python3 production/score.py with NumPy and SciPy to synthesize and mux the stereo score. The interactive routes do not depend on the video or autoplay its sound. An optional release includes the reel beside the website.

After the optional score export, run npm run build once more to add the reel link to the index. The source ZIP excludes derived visual assets and the rendered film. Keep a copy of the pinned models for offline rebuilds.
