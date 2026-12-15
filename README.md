# DIISLAB Motion Studio
Interactive commercial studies. The work is in development. The last confirmed hosted release is the separate Pulse experience. This repository is a source continuation built from the same timeline, camera poses, component profiles and acoustic mechanism. It is not a copy of the complete private deployment.

Serve this directory over HTTP (for instance python3 -m http.server 3000). A modern browser with WebGL 2 and internet access is required. The import map pins Three.js and GSAP. The two licensed GLBs load from the upstream Khronos collection on demand. See [assets and credits](notices/ASSETS.md). Run python3 tests/browser.py with Python Playwright, Pillow and Chromium to test a running server.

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
