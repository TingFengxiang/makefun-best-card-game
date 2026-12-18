# SALT & SEXTANT — Duel of the Tide Charts

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/TingFengxiang/makefun-best-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/TingFengxiang/makefun-best-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Captain Vale has marked a course across your chart. Read her face-up hand, follow the changing tides, and spend ink to claim Harbour, Reef, and Open Sea. A card stays for two clashes, so a modest play now can swing the next round. This single-player game runs entirely offline with original SVG illustrations and synthesized sound.

## Run locally

From the repository root, run

```sh
python3 -m http.server 8080 --directory game
```

Open [the game](http://localhost:8080/) in a modern browser. Choose Cadet, Captain, or Admiral and press **Start Duel**. Admiral considers possible replies from your visible hand before committing to a plan.

## Controls

| Action | Mouse | Keyboard |
| --- | --- | --- |
| Pick a card | Click it in your lower hand | 1–7 |
| Aim and play | Click a chart row | Arrow keys, then Enter |
| Preview a clash | Click Forecast | F |
| Resolve the round | Click End Turn | Space |
| Help | Click the question mark | H |
| Pause or return | Click pause or close | Esc |
| Restart | Pause, then Restart Duel | R |
| Toggle sound | Click the speaker | M |

Click a row without a selection to inspect its cards. Click a pile to see its contents or the round number to review past clashes. With a card selected, Forecast includes that card at the highlighted row. Esc cancels the selection.

## Rules

- Both cartographers start with 20 life, five cards, and 3 ink. Ink refills every round and its limit rises by one to 7. Draw back to five cards each round. Card abilities can take a hand to seven. An empty deck recycles its discards.
- Pay the blue drop cost to play a card. Its shield shows base strength. Each row holds three cards per side. Vale plays the announced cards in order after you end your turn.
- A row's matching suit gets +2 strength. Tides cycle through gold Compass (diamond), teal Anchor, blue Wave, and violet Star. The chart shows adjusted strength.
- Win a row by 1–3 to deal 2 damage or by 4 or more to deal 3. A tied row deals none. Shields block row damage. Life drain bypasses shields. Healing, drain, and damage resolve together.
- Pull moves the strongest ally from the row above if space remains. Harbour pulls from Open Sea. Clear tide, shield, double Stars, drain, and healing apply only on arrival. Cards wash into the discard after their second clash.
- The duel ends at zero life or after round 12. Higher life wins, counting damage below zero. Ties go to the most rows won, then to you.

## Replays and checks

Use `?seed=7` for a repeatable shuffle. The four settled views are `?shot=table&seed=7`, `?shot=title&seed=7`, `?shot=win&seed=7`, and `?shot=loss&seed=7`. The table resumes in round five.

Run `node test/simulate.mjs` with Node 22.18+ to exercise the rules, opponent plans, and complete seeded duels.
