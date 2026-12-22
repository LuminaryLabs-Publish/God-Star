# GodStar: five validation and reconciliation loops

**Scope:** sandbox implementation and a single playable HTML export. The public backend, cross-network WebRTC/TURN, hardware controllers, and rendering performance on physical mobile hardware were not qualified. Static hosting supports offline and local modes; it does not start the optional local broker.

## Applied decision guides

- Framework Master and Borg Operating Guide: reloaded via the connected Drive, used verified local Borg; preserve the exact authorized destination, keep the game baseline separate, and verify the result through the real player path.
- GUIDE-140 Production Passes: write the candidate first, reopen it, compare to the strongest baseline, and reconcile the observed problem without changing the game rules.
- GUIDE-200 Agent Spines: separate decisions, versioned evidence and unresolved release boundaries. The active spine is .agent/godstar-spine-v0.0.1.jsonl.
- Nexus Factory at 2b3e3f85bf61306cba5ce73358c48ad7564c842c: use actual typed producer ports and produce receipts. Five domain outputs configure fighters, arenas, presentation, matchmaking, and the protected gameplay contract.
- The player-first overhaul plan supplies the visual and product decisions. PeerJS documents the distinction between signaling and the active game link; the sandbox specifically exercises those conditions separately.

## Review log

1. **Source, startup and menu.** Recovery verified the exact Simple artifact and built a single standalone HTML. Opened it directly, started a CPU duel with no web dependency, and played movement and pause through real keyboard events. The initial menu portrait was cropped because its pixel size was based directly on viewport height. Reconciled the menu and reveal scales, retained a compact menu without hero headlines, and reopened to inspect a complete silhouette.
2. **Gameplay parity and visual readability.** Ran 1,200 identical deterministic input/simulation ticks in the unmodified Simple source and compiled candidate. Actor positions, health, score, stats and stage damage state matched exactly for that trace. Reviewed real 720p gameplay and a reduced-motion compact viewport. Kept the original physics, collision and phase rules; added layered stage art, fighter pose pixels, local accents, and better material edge separation outside the simulation.
3. **Queue, cancellation and recovery.** Tested two independent browser contexts without passing an invite or room code. The first direct PeerJS attempt exchanged offer and answer but this sandbox produced zero ICE candidates, so it was not a direct WebRTC pass. Implemented a same-origin WebSocket fallback with a reserved seat, bounded payloads and rates, and one transport per attempt. Both browsers entered the actual fight over the loopback relay. Signal loss did not terminate the active duel; actually closing the active transport recovered to the reconnect/setup choice. Six queue tests also covered compatibility, idempotence, matching, expiry, cancellation, and invalid or unavailable relay seats.
4. **Full online best-of-three.** The initial scripted aggressor stalled above an upper platform; reconciled the harness to use the game's normal down-plus-jump input instead of editing health or score. Both sides finished a 2–0 match with identical score, health, positions and lockstep tick. This exercised the full-build intermission and paired browser channel, not an award of competitive balance.
5. **Final regression and rematch.** Reopened the exact compiled file offline and in two independent browser contexts. Drove all three rounds with ordinary game controls. Both browsers finished 2–1 at the same tick, with identical health and positions. Rematch waited for both sides and reset score once. Rechecked code-free cancellation, the fighter-first menu, and off-network local play. Verified the repo export deterministically rebuilds from the protected Simple source.

## What is left

The in-game queue is host-configured, not enabled by pushing a static site. The sandbox service binds loopback and is not a public deployment. Direct Internet play, TURN, mobile performance, physical-controller behavior, and broader human balance are separate checks. There is no claim that the art has passed external or roster-wide human review. The new render path uses authored pixel layers rendered via Canvas; WebGL is not required or included in this candidate.

## Divine art pass

The supplied Duels reference and the deployed Pixel look were opened side by side. The Duels fighter, equipment and weapon functions matched the retained Classic source. The new default draws that original art directly, adds restrained directional highlights, and restores the eclipse and sigil over three arena palettes. Attack arcs and burst rings read as effects without changing when moves hit. Classic and Pixel Layers remain selectable. The compact pass corrected the stretched eclipse and moved the portrait above the controls.

The build used the same Nexus Engine pin and one HTML file. Chromium opened the standalone output, exercised all three style states, captured ten fighters across three arenas, checked a compact reduced-motion view and played a keyboard CPU duel. The 1,200-tick legacy trace matched actor stats, positions, tiles and scores, and the six queue unit tests passed. This pass did not add public matchmaking or qualify hardware performance.
