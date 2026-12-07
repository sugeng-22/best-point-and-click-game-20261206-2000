[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/sugeng-22/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/sugeng-22/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# Mara and the Clockwork Lighthouse

A complete original point-and-click adventure game, built for the
`best-point-and-click-game-20261206-2000` bounty on make.fun. All art is drawn
in code, all sounds are synthesised with WebAudio, and the game runs fully
offline from static files — no network request, no build step.

## The story

Mara, the young keeper of a clockwork lighthouse, wakes to find the great lamp
dark and dawn on its way. Before the sun rises she must gather what the night
needs, feed the cat who guards the stair key, wake the clockwork, turn the
lens mirrors true, and light the lamp — or the ships out on the black sea will
have no light to steer by.

## How to play

- **Click a glowing outline** to walk Mara there and use it. Hotspots pulse
  gold; hovering one shows its name and turns the cursor into a pointer.
- **Click an inventory item**, then click where to use it. The inventory strip
  sits along the bottom of the screen.
- **Talk to the gull** on the cliff path — it remembers what you did, and its
  hints change after the first conversation.
- **P** or **Esc** pauses. **Space** continues a conversation.
- Clicking empty ground just walks Mara there.

## The puzzle chain

1. **The cottage** — take the oil can, the matches and the smoked fish; read
   Old Tomas's note for the keeper's own instructions.
2. **The cliff path** — talk to the gull for the hint about the mirrors.
3. **The workshop** — feed the smoked fish to Brindle the cat to get the brass
   stair key; unlock the stair door; oil the clockwork and wind it three times.
4. **The lamp room** — turn the three lens mirrors (each click turns one 45°)
   until the beam runs straight, then light the great lamp with the matches.

Light the lamp and the dawn comes up gold: the win screen shows your time and
click count, and your fastest finish is kept in the browser.

## Run it

```sh
node serve.ts
```

Then open <http://localhost:8080> in desktop Chrome. Or open `game/index.html`
from any static server — the game loads only files under `game/`.

## Screenshots

The four screenshots in `screenshots/` are real renders of the game in a
browser, staged deterministically with `?shot=start|play|puzzle|end&seed=1`
(see `shots.json`):

| File | Scene |
| --- | --- |
| `1-start.jpg` | Title screen, the dark lighthouse under a night sky |
| `2-play.jpg` | Mid-game on the cliff path: Mara, the talking gull, a dialogue line, oil and fish in the inventory |
| `3-puzzle.jpg` | The lamp room, the mirrors one turn from true |
| `4-end.jpg` | The win screen: the lamp lit, dawn breaking over the sea |

## Layout

```
main.ts            hands the entry in (copies game/ + screenshots/, writes dossier.json)
serve.ts           local static server for game/ on http://localhost:8080
vendor/makefun-game.ts   the kit's vendored library, unchanged
game/
  index.html       the page: one canvas, one module script
  src/config.js    tuning numbers, palette, items
  src/random.js    seeded RNG, so a seed fixes every twinkle
  src/input.js     keyboard and pointer input in logical coordinates
  src/world.js     rooms, hotspots, inventory, dialogue, the puzzle chain
  src/render.js    every pixel: rooms, Mara, the cat, the gull, panels
  src/audio.js     synthesised WebAudio sounds, no audio files
  src/shots.js     deterministic ?shot= staging for screenshots
  src/main.js      boot, the fixed-step loop, screens
shots.json         the query behind each screenshot
```

## License

MIT — see `LICENSE`.
