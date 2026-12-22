# GodStar · Toon stages and two-eye presentation

The default browser view is mono. The lobby keeps all ten fighters selectable but renders only the chosen one and two neighbors. FIGHT stays centered; the bottom-right gear opens settings. **Stereo: Side by side** in Settings enables the optional horizontal two-eye arena view when WebGL is available. The stereo pass uses two different off-axis scenery projections and the same 2D fighter plane and one simulation. It is not a WebXR or headset build.

## Editable stage source
Luminary Blender Kit 0.0.13, repository revision `6f3ea7122b70ee825773a204bedf6dda5920d66a`, authored the lobby dais, fitted arena lips, arches, monoliths, platforms and foundations. Blender 4.3.2 saved and reopened editable scenes. `tools/toon-source/stages.json` is the editable layout contract. The native scenes can be regenerated rather than hand-edited into the web output:

    python tools/toon-source/author.py /path/to/blender-kit unique-godstar-attempt
    blender -b --factory-startup --disable-autoexec -t 3 --python-exit-code 1 --python tools/toon-source/export_scene.py -- /path/to/blender-kit/out/unique-godstar-attempt "$PWD/assets/toon/stages.mesh.json"

After an intentional art edit, update the approved mesh SHA-256 in `domains/presentation.nexus`. The web compiler verifies that exact digest. The mesh pack contains four authored scenes and the existing collision extents, not a second physics map. Every front lip matches the protected game's coordinates and destructible platform visibility follows live tile state. Native BLEND, GLB and preview images are separate review artifacts; the game itself needs only `index.html`.

## Five passes
1. Protected warm-lobby baseline, three rendered slots, one name and two arrows, centered FIGHT, bottom-right gear, and cached drop glows.
2. Built and rendered a representative Sun Court arch and collision lip with Blender Kit. Corrected the Blood Gate arch to a legal height; confirmed the four editable native outputs and platform front bounds.
3. Warmed mono, left-eye, and right-eye toon-stage textures. Verified distinct eye images and all three arena geometry/collision anchors, with CPU and render screenshots.
4. Connected formerly suspended pillars and distant masses to coherent foundations. Rechecked CPU and local modes, both eyes, fallback, combat parity, and two browser seats through the existing local relay. Direct internet WebRTC and headset validation remain separate.
5. Built the HTML5 store variant and verified the readiness signal and keyboard/local play inside an isolated local player preview. The Nimble Fox archive contains a root index.html only; public online matchmaking is not part of it.

Use `node tools/toon-review.cjs 4`, `node tools/warm-lobby-review.cjs`, `node --test tools/match-queue.test.mjs` and the usual pinned Nexus Engine build for repo validation. To generate the store variant run `node tools/package-nimble.mjs index.html /tmp/godstar-nimble-dist`, then zip the contents of that folder, not the folder itself. `node tools/nimble-review.cjs /tmp/godstar-nimble-dist /tmp/godstar-preview` exercises the packaged variant locally.
