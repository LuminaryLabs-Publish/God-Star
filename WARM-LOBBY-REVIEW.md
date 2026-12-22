# GodStar: warm boot, three-fighter lobby, and Nexus multiplayer

## Play the private candidate
Open `index.html` and choose **FIGHT**. Offline defaults to a computer duel. The top arrows, keyboard directions, and controller directions cycle all ten fighters. Only the selected fighter and their two neighbors are rendered. Settings still offers Local duel. Nothing was pushed or deployed for this pass.

## Cold start and rendering
The boot cover remains opaque while all three embedded arena images decode, built-in font metrics are ready, all existing fighter sprite poses are warmed, and both desktop and portrait backdrop variants are generated. The WebGL lighting program compiles and links one time, renders three arena-lighting textures, and releases its context after the textures are baked into the Canvas scenery. A Canvas gradient supplies equivalent basic lighting when WebGL is unavailable. Shader compilation is not done in combat. Synthesized audio has no assets to download and honors the browser's gesture requirement.

The lobby prepares all 60 portrait variants offline during boot (ten fighters, three styles, focus and neighbor), then uses only three cached raster draws whenever the camera is moving. After the camera settles, it skips canvas redraws until selection, settings, display size, or scene state changes. The brighter arena key light, lower ambient fill, and controlled figure contrast keep the middle fighter readable. The benchmark measures draw work in sandbox Chromium, not physical hardware FPS.

## Test the online lobby
Install dependencies, then run `node tools/server.mjs` and open the terminal's loopback URL in two browser windows. Select a fighter in both and press **FIGHT**, then wait for the confirmed rival, landing and Ready prompt. Each player confirms separately. After both Ready inputs the blades unlock and combat begins.

The pinned NexusEngine Network Domain supplies portable transport validation, session transitions (creating → waiting → connecting → syncing → ready), and monotonic input-frame acceptance. PeerJS opens the two signaling peers and exchanges the WebRTC descriptions; an available DataConnection uses the direct path. This sandbox's browser pair produced no usable ICE candidates, so the successful complete duel used the existing same-origin loopback relay. The direct-only attempt is not marked as passed. That is not proof of direct WebRTC, WAN connections, a public broker, or a production TURN deployment. Current Pages is unchanged and does not provide matchmaking. Protocol 7 needs the matching client and broker.

## Reproduce and inspect
`npm ci --prefix tools`, then build with the repository's pinned `NEXUS_ENGINE` checkout as described in README. The generated HTML embeds the pinned PeerJS and Nexus contracts and has no runtime CDN dependencies. The checks are `node tools/warm-lobby-review.cjs`, `node tools/lobby-render-review.cjs`, `node --test tools/match-queue.test.mjs`, and the three pinned NexusEngine multiplayer tests. Set `GODSTAR_BROWSER` and `GODSTAR_ARTIFACTS` if necessary. The render benchmark expects `baseline.html` from GodStar main at commit 2f1662be94d6abda1ac21846126b4248693b0ab8 in the evidence directory. Its purpose is relative render work, not an FPS claim. The `--direct` test intentionally disables the relay and only qualifies if both real DataConnections carry gameplay.

The working sandbox route was checked with actual two-browser input, the locked first Ready and multiplayer tick advancement, disconnect cleanup, offline solo startup, and matching protected combat state after 1,200 scripted ticks. Browser/controller qualification on other hardware and public cross-network gameplay remain open.
