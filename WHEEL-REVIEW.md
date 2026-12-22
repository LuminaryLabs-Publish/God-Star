# GodStar fighter wheel and sword salute — sandbox candidate

Open `index.html` for a CPU match, or select **Match options → Opponent: Local player** to see the two-player Ready ceremony on one machine. The top wheel selects Player 1; Match options can switch the same wheel to Player 2 or the computer rival. No controls or game rules changed.

To exercise the real two-client flow locally: `npm ci --prefix tools --omit=dev`, then `node tools/server.mjs`. Open the terminal's loopback URL in two browser windows, choose different fighters, and choose **Find online match** in both. When the actual opponent is found, each player clicks **Ready**. The blades meet once, with a synthesized clang, then the combat countdown starts. This build uses protocol 5; do not mix it with the Pages release or an older broker. The standalone HTML cannot start a public match service.

Verified with Chromium: desktop and narrow/reduced-motion roster, keyboard selection, canceling a search, real two-client matching via loopback relay, no start after one Ready, once-only clang with audio contexts running, matching fight ticks, local two-player Ready, CPU start, all six queue tests, exact 1,200-tick gameplay trace, zero JS errors. Wide-area multiplayer and physical controllers were not tested. Main and Pages were not changed.

`evidence/wheel-review.json` is the test receipt; `evidence/wheel-review.png` is a set of actual sandbox frames. Rebuild and rerun requirements: see README.md, and run `GODSTAR_ARTIFACTS=/tmp/godstar-wheel-evidence GODSTAR_BROWSER=/path/to/chromium node tools/wheel-review.cjs` after installing development dependencies and building index.html.
