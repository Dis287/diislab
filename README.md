# DIISLAB Motion Studio
Interactive commercial studies. The release contains seven independent commercial concepts and a gateway to Diis’s Suomi Horizons case study.

Use Node 24, npm, curl, FFmpeg with libwebp and Python 3.12. Run npm ci, npm run build and npm run preview. The build downloads the two upstream Khronos assets if missing and bundles the modules, textures and models into dist/. This is the deployable directory. Use a current browser with WebGL 2. The optional development entry uses a CDN import map. For browser checks run python3 tests/browser.py and python3 tests/interaction.py with Playwright, Pillow and Chrome or Chromium installed. The latter prepares no mail and sends nothing.

## Interaction
Start with the vehicle, then choose Work for the continuous reel. The range and vertical scroll set absolute time. Apex, Pulse and Ember scrub H.264 footage through a GSAP timeline. Use Inspect wheel or Inspect driver for a separate WebGL study. Drag across the canvas to rotate or pan. Tap a named mesh to identify it. Index opens direct project routes. The Studio section scrubs the construction steps. Contact prepares a local mail draft using the collaboration address listed on the original Suomi case. Nothing is submitted to a server.

## Source
* engine/world.js contains the GSAP camera tracks, material helpers and absolute pivot solver.
* engine/acoustic.js rebuilds the speaker from the Pulse lathe profiles with a continuous helical winding. It has no dependency on the laptop.
* engine/car.js isolates the front wheel of the Khronos concept and moves four groups along the axle. It has no geometric relationship to the filmed car.
* engine/shoe.js groups the Shopify shoe by connected components. The sole includes its cushioning. No proprietary cushioning internals were available.
* engine/taste.js composites the Bitter tumbler with a procedural splash mesh and ballistic drops. The glass, condensation and ice are part of the image. No offline fluid solver or filmed footage.
* engine/objects.js contains the bespoke dial, layered movement, hand tracks, fluted glass and atomizer. These are illustrative designs. No original NOIR production files were accessible.
* engine/collection.js links the original Suomi case and introduces it with a procedural sky.
* engine/audio.js synthesizes optional sound cues.

## Release gate
Check phone crop, glass sorting, part intersections, transparent layers, WebGL resource use and scene changes on representative hardware before commercial release. No claims of manufacturer accuracy or third-party commissions.

## Production notes
Run blender -b -t 2 -P production/pulse.py from an empty output directory to regenerate the original 12-part GLB and Cycles reference still. The browser version uses the corresponding lathe profiles with an upgraded helix. Renders and model outputs are not needed by the runtime. FFmpeg encodes the Bitter sheet to WebP at build time. The WORK routes are #work, #project/apex, #project/pulse, #project/ember, #project/bitter, #project/stride, #project/calibre, #project/noir and #project/suomi. Press Index to open attribution and route navigation. See [rights and credits](notices/ASSETS.md).

## Cinema review
Run npm run preview for HTTP byte ranges. Run python3 tests/cinema.py to verify forward and reverse seeks at two viewport sizes. The production build includes three graded films and an 18-second scored edit. The packaged MP4s suffice to build the site.

Optional reproduction from licensed sources, from the repository root

1. See production/film/sources.txt. Confirm terms on the source pages. Store the matching original clips outside this repository as ID.mp4. Run python3 production/film/conform.py /absolute/path/to/clips apex ember.
2. In an empty render directory run blender -b -t 2 -P /absolute/path/to/production/macro.py -- proof. Inspect before repeating with render. Run python3 /absolute/path/to/production/clean.py with NumPy and oidn 0.2.1 installed and the OIDN shared libraries on LD_LIBRARY_PATH. From the repository run sh production/film/encode.sh /absolute/path/to/render-directory.
3. The included production/film/ident.mp4 is rendered with HyperFrames 0.10.45. To regenerate, copy production/film/bumper into scratch space, place gsap.min.js from gsap/dist in the copy and run hyperframes render bumper -o ident.mp4 -w 1 --fps 24 --no-browser-gpu using Chrome. Copy the output into production/film.
4. For internal timing review only, install remotion 4.0.550 in a separate tooling environment, create proofs/ and run node production/film/review.cjs. It uses Remotion interpolation to sample each shot and FFmpeg for the contact sheet. Check [Remotion licensing](https://www.remotion.dev/license) before commercial use. No Remotion runtime or review graphic ships on the site.
5. Run python3 production/reel.py with SciPy, NumPy and FFmpeg installed. Then npm run build.

The short Cycles study is 832 × 468 upscaled in the review edit. Stock cuts are 1280 × 720. All three are 24 fps. The trackside pass has no matched vehicle CAD. Food is a montage across kitchens. Pulse uses illustrative profiles, including stacked winding turns in Cycles and a continuous helix in WebGL. All are independent studies for review.
