# Ardi · أرضي

An online multiplayer territory trivia game, inspired by the TV floor-battle format and shipped under an original brand. Players each own a tile, duel their neighbors on chess-style clocks in the defender's category, and the winner takes the loser's land. Last player standing owns the floor.

Mobile-first web app, Arabic (RTL) and English (LTR), light and dark themes.

## Run it

```bash
npm install
npm start            # http://localhost:3000
```

Open it on two phones or two browser windows: one creates a game, the other joins with the 5-letter code or the invite link.

Requires Node 18+.

## What's in this MVP

| GDD section | Status |
|---|---|
| Host creates a game: region, player count (2 to 16), clock, answer mode, unique categories | Done |
| Regions: Jordan, Saudi Arabia, UAE, Kuwait, Qatar, Bahrain, Oman, each with its own 2 category packs | Done |
| Invite code + shareable link, live lobby with seats | Done |
| Every player (host included) picks a category; duplicates blocked if the host wants | Done |
| Randomizer picks the challenger (animated) | Done |
| Challenger attacks a neighboring tile, or uses their one pass per game | Done |
| Duel in the defender tile's category, two clocks, correct answer passes the turn | Done |
| Multiple choice (wrong pick costs 2s) or typed answers with fuzzy Arabic/English matching | Done |
| Skip with 3s penalty | Done |
| Winner absorbs all of the loser's tiles; captured tiles keep their category | Done |
| Spectating for eliminated players, emoji reactions, rematch | Done |
| Reconnect after a dropped connection (token saved on the device) | Done |
| Host leaves: host role passes to the next connected player | Done |
| Disconnect mid-duel: the duel pauses for 30 seconds; back in time resumes it, otherwise a forfeit | Done |
| Arabic RTL + English, colorblind-safe palette, keyboard focus, reduced motion | Done |
| Country-shaped maps, audio categories, accounts, public matchmaking, Gulf Cup mode | Next releases |

## Game rules as implemented

1. The grid is sized to the number of players (for example 6 players → 2×3) and players are placed randomly.
2. Each turn the randomizer picks a living player as challenger. They have 30 seconds to pick an adjacent enemy tile (otherwise one is picked for them), or they can pass once per game.
3. The duel uses the category of the attacked tile. The challenger answers first. Each player has their own clock (host sets 30 to 90 seconds).
4. A correct answer passes the turn and shows the next question to the opponent. A wrong choice is disabled and costs 2 seconds. Skip shows a new question and costs 3 seconds.
5. Whoever's clock hits zero loses and is eliminated. The winner takes every tile the loser owned.

## Project layout

```
server/
  index.js      HTTP + Socket.IO server, room registry, cleanup
  game.js       Authoritative game state machine (lobby → spin → choose → duel → result → finished)
  bank.js       Question decks (no repeats), choice building, Arabic/English fuzzy matching
  questions.js  Seed question bank and region list (bilingual)
public/
  index.html, styles.css, i18n.js, app.js   Client (no build step)
test/
  simulate.js   Bots play complete games over real sockets
```

The server is authoritative: answers never reach the client, and clocks are computed on the server.

## Tests

```bash
npm test
```

Checks the reconnect window (pause, resume, forfeit), then runs complete games with 5 bots (multiple choice), 7 bots (typed answers) and 2 bots, and checks the lobby rules, full-game rule, territory transfer, single winner, rematch and reconnect tokens.

## Adding questions

Edit `server/questions.js`. Each question is bilingual:

```js
Q('English question?', 'السؤال بالعربية؟', 'English answer', 'الإجابة',
  W(['Wrong 1', 'خطأ 1'], ['Wrong 2', 'خطأ 2'], ['Wrong 3', 'خطأ 3']),
  { alt: ['other accepted spelling'] })
```

If you leave out the wrong answers, three are drawn from the other answers in the same category, so keep those categories uniform (all cities, all animals…). Image questions take `img` (URL) or `emoji`.

The seed bank has about 270 questions plus unlimited Quick Math. A duel uses roughly 5 to 20 questions, so each category needs a few hundred before launch.

## Game modes

- **Listen & Guess (اسمع واحزر)**: party quiz for solo players or 2 to 4 teams. Phones are buzzers; open `/?board=CODE` on a TV or laptop for the shared screen (it plays the sound, phones stay quiet unless set to "On"). Sound rounds use progressive listening: 1s = 600, 3s = 400, 5s = 200, 10s = 100 points. Every 3 correct in a row adds a +100 streak bonus. A wrong answer locks out that player (or team) for the question.
- **DJ Al-Shilla (DJ الشلة)**: the host's phone privately shows a song title and artist. The host hums it, or plays it from their own music app if they have the right to. Players buzz and answer out loud; the DJ taps Correct or Wrong. Ardi stores only titles and artist names and never plays the songs.
- **Land Battle**: the original territory game.

Accessibility: every sound question has a text clue, so players can switch on "Play without sound".

## Content and copyright

All bundled audio is original: synthesized by `tools/gen_audio.py` and `tools/gen_audio2.py` (needs numpy and ffmpeg). Melodies are public-domain compositions played by our own synth. Music trivia and DJ cards contain only song titles and artist names.

The content studio is at `/admin.html`. It is off until you set `ADMIN_PASSWORD`. For each audio or image question it records source URL, owner, license type, commercial use, modification rights, attribution, allowed regions, expiry date, a private proof-of-permission file, music composition and recording rights, and an approval status.

Rules the server enforces:
- Media cannot be published until its copyright status is "approved".
- Modified clips (reversed, mashups) need a license that allows modification.
- CC BY assets need attribution text, which players see on the answer screen and the final screen.
- Music needs both composition and sound-recording rights cleared.
- Region-restricted assets only play in rooms set to an allowed region.
- Expired assets are unpublished automatically (checked hourly and at start-up).

**Storage:** studio content lives in `DATA_DIR` (default `./data`). Render's free disk is wiped on every deploy, so attach a persistent disk and set `DATA_DIR` to its mount path before adding real content.

This is a product safeguard, not legal advice. Get a professional legal review before launching commercially.

## Settings you can change

| Setting | Where | Default |
|---|---|---|
| Reconnect window during a duel | `FLOOR_RECONNECT_MS` env var (also in `render.yaml`) | 30000 (30 s) |
| Time to pick a target | `FLOOR_CHOOSE_MS` env var | 30000 |
| Wrong-choice and skip penalties | `T` at the top of `server/game.js` | 2 s / 3 s |

Ties: with chess-style clocks only one clock can be running, so a duel always has a loser and no tie-break is needed.

## Deploying on Render

The repo includes `render.yaml`, so Render sets everything up:

1. Sign in at dashboard.render.com with GitHub.
2. New → Blueprint → pick this repository → Apply.
3. When it shows "Live", open the `onrender.com` link and share it.

Every push to `main` redeploys automatically. On the free plan the server sleeps after 15 minutes without visitors and takes about a minute to wake, and games in progress are lost when it sleeps or redeploys. A paid instance stays awake.

Any other Node host with WebSocket support also works: set `PORT` if needed and run `npm start`.

Games are kept in memory, so run a single instance. To scale out later, move room state to Redis and use the Socket.IO Redis adapter.

## Branding note

"Ardi" is a working title. Using the TV show's name, logo or look requires a license from its rights holders.
