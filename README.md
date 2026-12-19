# JoZo Games

The static English website for JoZo Games, a studio focused on puzzle games.

Website: https://jozo.games/
Contact: hello@jozo.games

## Publishing

GitHub Pages publishes the root of the main branch with no build step. The CNAME file sets jozo.games; DNS is managed in Cloudflare. Preserve the app-ads.txt file and existing game privacy/terms routes when updating the studio home page.

## Current presentation

- Up to Eat?, Marble Tracks and the award-winning board game Orbito.
- High-resolution Jozee medal dance in the hero, at the approved 15% smaller size.
- Current native idle gestures beside Up to Eat? and a continuous vector star/marble illustration beside Marble Tracks.
- No animation beside the contact section. Footer year: 2027.
- Native scrolling, responsive layout, reduced-motion support and animation suspension in hidden tabs or outside the viewport.

## Files and assets

index.html contains the content, style.css the layout, main.js the sprite player, marble-motion.js the vector simulation, and assets/jozee-clips.js the animation metadata. Runtime assets are local; there are no external scripts, analytics, cookies or backend.

The studio wordmark and Jozee artwork are original game assets. The high-resolution dance was rendered from the original vector animation at 620x710 and padded to 620x712, preserving the original 72-frame timing. The sprite sheet packs occupied pixels with transparent padding. The Up to Eat? board is an actual introductory puzzle presented with the game's renderer. Orbito uses a generated transparent illustration. The Fredoka font is distributed under the included SIL Open Font License.

Local checks: node --check main.js; node --check marble-motion.js; node --check assets/jozee-clips.js; git diff --check. Verify local asset references and the deployed asset bytes when publishing. Historical review and rendering tools are kept outside this production repository.
