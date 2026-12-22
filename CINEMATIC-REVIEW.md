# GodStar cinematic entrance · sandbox candidate

Open `index.html` and choose Play. Without a broker this uses the computer duel, including the cinematic entrance and grounded Ready. Choose **Settings → Play mode → Local duel** to test two humans on one machine. To reproduce the two-browser recording, install the bundled server dependencies with `npm ci --prefix tools --omit=dev`, run `node tools/server.mjs`, and open the printed loopback address in two browser windows. Select a fighter on each seat, hit Play, then press Ready after landing. A one-seat Ready cannot trigger the match. Protocol 6 requires both clients and the same broker from this packet; do not mix it with the Pages build.

## Five passes

| Pass | Implemented | Observed before advancing |
| --- | --- | --- |
| 1. Roster | Center-open, fixed shallow lineup, camera rail tied to the name reel | Ten fighters, five rapid keyboard inputs settled on the right god, reel scrolled, compact/reduced-motion view remained selectable. |
| 2. Launch | One Play, honest mode selection, vertical charge, black transition and parallax side flight | Captured launch and side shot, actual queue held without fabricating a rival, Cancel returned to selection, offline mode remained playable. |
| 3. Contact | Confirmed rival approach and one clang, shared fall, real arena anchor and two Ready inputs | Two browser seats agreed on match 1 and tick 145 after both confirmed. First consent alone held. Three arena floors, mirror Orra, and disconnect recovery were exercised. Both sound cues fired once with running audio. |
| 4. Settings | Global persistence, secondary match setup, local non-pausing overlay | Volume and reduced-effects survived reload. Player 2 kept moving while Player 1's menu was open, simulation advanced, and held input did not leak. Protected trace and six queue checks passed. |
| 5. Reconciliation | Matched readiness packet scope, stable rematch, sequential record, narrowed approach blades | Real two-browser relay, in-match options with advancing ticks, mutual rematch reset, independent local keyboard Ready, final source build, and no gameplay deltas in the protected 1,200-tick trace. The result-screen rematch probe seeded a completed match to isolate consent; it is not evidence of a new full best-of-three manual playthrough. |

The screen-space camera and ceremony never change combat hitboxes, physics, damage, or scoring. The renderer draws the verified original Divine fighter art and uses the real selected arena platform in the landing. Ordinary settings never send pause packets or switch the simulation into a pause state. The distinct legacy safety path for a disconnected controller remains. The public broker, cross-network web connectivity, and real hardware controllers were not qualified here. No change to main, GitHub Pages, or any hosted configuration.

## Reproduce

Build from this folder with dependencies installed as above (include development dependencies if running the browser checks). Use the same Nexus Engine checkout pin listed in README.md. Set `NEXUS_ENGINE` and run `node tools/build.mjs`. Each review pass was run separately while developing. For the integrated end-to-end check run `node tools/cinematic-review.cjs 5` with `GODSTAR_BROWSER` pointing to Chromium, and run `node --test tools/match-queue.test.mjs`. Earlier tests and wheel documentation describe the earlier UI and are not the acceptance harness for this build. The uncut recording uses the two browser inputs and the game Web Audio mix. The artifact zip includes receipts and screenshots in `evidence/cinematic/`.
