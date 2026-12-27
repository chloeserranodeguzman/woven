# Woven: why it is built this way

Written on December 26, 2026, from the code. The [README](../README.md) says what Woven does and how. This page has the choices behind it: what was picked, where it is in the code, which test shows it, and where it stops. Where nobody wrote a reason down, the problem named here is Claude's reading of the code, so correct it if it's wrong.

```mermaid
flowchart LR
  DAY["The date"] -->|"seed"| PLAN["flow.js: plan()<br/>eight poses and<br/>the day's own mix"]
  PLAN --> BODY["flow.js: body()<br/>where her joints are"]
  BODY --> CHLOE["chloe.js<br/>Mini Chloe, in SVG"]
  BODY -->|"hands and feet"| WEAVE["cloth.js: weave()<br/>one row of colours"]
  FADER["The crossfader"] -->|"dye"| WEAVE
  FADER --> MIX["audio.js<br/>two loops"]
  MIX -->|"bass and highs"| WEAVE
  WEAVE --> LOOM["app.js<br/>the loom"]
  WEAVE --> ROD["The week on its rod"]
  WEAVE --> SAVE["The saved picture"]
```

| Choice | Tested | Gaps |
| --- | --- | --- |
| [1. The date is the only seed](#1-the-date-is-the-only-seed) | Yes | The website has its own copy |
| [2. Work out, then draw](#2-work-out-then-draw) | Yes | Looks are checked by eye |
| [3. A pose is nine angles](#3-a-pose-is-nine-angles) | Partly | Whether a pose looks right is checked by eye |
| [4. The cloth remembers what you did](#4-the-cloth-remembers-what-you-did) | Yes | Only until the page closes, and the page says so |
| [5. The day mixes until you take over](#5-the-day-mixes-until-you-take-over) | Yes | None known |
| [6. The sound is made live](#6-the-sound-is-made-live) | Partly | Nobody checks the notes automatically |
| [7. Stillness is a full version](#7-stillness-is-a-full-version) | Yes | None known |
| [8. It never fails silently](#8-it-never-fails-silently) | Yes | None known |
| [9. No libraries and no build step](#9-no-libraries-and-no-build-step) | Yes | None known |

## 1. The date is the only seed

**Problem.** A new cloth every day usually needs a server that picks it and remembers it.

**Choice.** The date is turned into a number, and that number decides everything: which six of the seven other poses follow mountain and reach, which ones are mirrored, and the day's own mix. Everyone sees the same flow on the same day, and last week's cloths can be made again without saving them.

**Code.** `dice` and `plan` in [flow.js](../flow.js), `turnOver` in [app.js](../app.js).

**Tests.** "everyone sees the same cloth on the same day", "another day gives another cloth, and yesterday is today a day later", "a page left open past midnight keeps each cloth with its own day".

**Limits.** The day is the visitor's own, so a new cloth starts at midnight where they are. A page that is open then moves the rod on a day, and keeps the cloth on the loom under its own date. Changing the poses or their order changes every past cloth too. The version on chloedegucci.com is a separate copy, and a change here doesn't reach it. Both copies test for the same flow on one fixed day.

## 2. Work out, then draw

**Problem.** Drawing code is hard to test, and the same cloth is drawn in three places: on the loom, on the rod and in the saved picture.

**Choice.** `weave` only works out a row, as one colour for each stitch. `stitch` only draws it. So all three places show the same cloth at any size, and the rules can be tested without a browser.

**Code.** `weave`, `stitch` and `hang` in [cloth.js](../cloth.js). [app.js](../app.js) handles the page and holds none of the rules.

**Tests.** "every name and pattern can be woven, also with sound, and the two cities dye it", "rows are drawn from edge to edge, and a hanging cloth has a fringe".

**Limits.** No test compares pictures of the page. How it looks is checked by eye.

## 3. A pose is nine angles

**Problem.** Moving a hand in a straight line between two poses makes an arm shrink and stretch.

**Choice.** A pose is nine angles: the back, two for each arm and two for each leg. Moving between poses blends the angles, so hands and feet travel in arcs and her arms and legs keep their length. Her lowest part always rests on the cloth. She moves at twelve poses a second, like clay, while the cloth moves smoothly.

**Code.** `POSES` and `body` in [flow.js](../flow.js), `draw` in [app.js](../app.js).

**Tests.** "her lowest part rests on the cloth, and her threads stay on the loom".

**Limits.** No test says that tree looks like tree. A new pose also needs a pattern, and any new letter in its name, in [cloth.js](../cloth.js).

## 4. The cloth remembers what you did

**Problem.** When the window changes size, the cloth has to be woven again. The part you mixed would be lost.

**Choice.** Each row keeps the mix and the sound it was woven with, so it can be made again at another size. Each day keeps its own cloth while the page is open. The saved picture is woven again too, from whole poses only, starting at the first row of a name.

**Code.** `how`, `kept`, `again` and `picture` in [app.js](../app.js), `wholeFlow` in [cloth.js](../cloth.js).

**Tests.** "the crossfader dyes the cloth, each day keeps its own, and the day can have it back", "the saved picture holds whole poses, wherever the loom is", "the cloth fits again when the window changes size or moves to a sharper screen".

**Limits.** Closing the page forgets it. Nothing is stored in the browser, and the line under the mixer says so.

## 5. The day mixes until you take over

**Problem.** An untouched crossfader would make every cloth one colour. If the cloth changed while the crossfader stood still, the two would disagree.

**Choice.** Each day has its own mix, and the crossfader moves along with it. Touching it takes over from where the dye is. "Let the day mix" hands it back. Halfway, the rows are shared evenly between the two cities, so they don't clump.

**Code.** `mix` in `plan` in [flow.js](../flow.js), `point` and `take` in [app.js](../app.js), `turn` in [cloth.js](../cloth.js).

**Tests.** "the crossfader dyes the cloth, each day keeps its own, and the day can have it back".

**Limits.** None known.

## 6. The sound is made live

**Problem.** The cloth should follow the music, and the crossfader should blend two songs that stay in time. Audio files would also make the page heavier.

**Choice.** Both loops are played by the browser, note by note, at 104 beats a minute. The crossfader works like the one on a DJ mixer: the middle has both at full volume, and each end has one alone. The bass brightens the rows and the highs add glitter. On phones, higher copies of the bass notes are added, because small speakers can't play deep bass.

**Code.** `Mix` in [audio.js](../audio.js).

**Tests.** "the mix plays and stops, and waits while the loom is paused". Rows with sound are in "every name and pattern can be woven, also with sound, and the two cities dye it".

**Limits.** The tests run without sound, so only a person can say whether it sounds right.

## 7. Stillness is a full version

**Problem.** For people who ask their device for less motion, a frozen page would leave out the best part.

**Choice.** Nothing moves by itself, and each press weaves one whole pose. The crossfader dyes the cloth at once. For everyone else, it only runs while it is on screen, and pressing the loom, or Pause the loom under it, pauses it, with its music.

**Code.** `still`, `run` and `pause` in [app.js](../app.js).

**Tests.** "with less motion nothing moves, and each press weaves one pose". "today’s cloth is on the loom, and nothing is wrong" also runs an automatic accessibility check, at laptop and phone size.

**Limits.** None known.

## 8. It never fails silently

**Problem.** A browser can refuse to play sound or to make a picture, and JavaScript can be off.

**Choice.** The button only says the mix is playing once it is. If the sound doesn't start in four seconds, or a picture can't be saved, the line under the mixer says so. Without JavaScript the page shows a picture of the loom, and one line saying why.

**Code.** `music`, `heard` and `sorry` in [app.js](../app.js), the `noscript` part of [index.html](../index.html).

**Tests.** "it says so when the sound or the picture fails, or the loom can’t start".

**Limits.** None known.

## 9. No libraries and no build step

**Problem.** Every library and tool is something that has to be updated, also for a small piece like this.

**Choice.** Plain JavaScript, Canvas and SVG. The font is in the repository. Only the tests need something installed.

**Code.** The whole repository. [package.json](../package.json) lists only test tools.

**Tests.** They open the page as it is, and fail on any missing file.

**Limits.** None known.

## How it looks

- **Fewer threads:** her hands and feet pull four threads. The first version had eight, with elbows and knees too.
- **Names in the cloth:** each pose starts with its name, five stitches wide, so you can read the flow in the cloth.
- **Two cities:** green and mint for San Francisco, berry and yellow for Barcelona.
- **The week on a rod:** seven cloths, with today at the end.

## Still open

- **Two copies.** This repository and the portfolio each have the code. A fix has to be made twice.
