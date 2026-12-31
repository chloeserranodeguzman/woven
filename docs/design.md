# Woven: why it is built this way

Written on December 26, 2026, from the code. The [README](../README.md) says what Woven does and how. This page has the choices behind it: what was picked, where it is in the code, which test shows it, and where it stops. Where nobody wrote a reason down, the problem named here is Claude's reading of the code, so correct it if it's wrong.

```mermaid
flowchart LR
  DAY["The date"] -->|"seed"| PLAN["flow.js: plan()<br/>ten to fourteen poses and<br/>how hard each one is"]
  PLAN --> BODY["flow.js: body()<br/>where her joints are"]
  BODY --> CHLOE["chloe.js<br/>Mini Chloe, in SVG"]
  BODY -->|"hands and feet"| WEAVE["cloth.js: weave()<br/>one row of colours"]
  PLAN -->|"dye"| WEAVE
  WEAVE --> LOOM["app.js<br/>the loom"]
  WEAVE --> ROD["The week on its rod"]
  WEAVE --> SAVE["The saved picture"]
```

| Choice | Tested | Gaps |
| --- | --- | --- |
| [1. The date is the only seed](#1-the-date-is-the-only-seed) | Yes | The website has its own copy |
| [2. Work out, then draw](#2-work-out-then-draw) | Yes | Looks are checked by eye |
| [3. A pose is nine angles](#3-a-pose-is-nine-angles) | Partly | Whether a pose looks right is checked by eye |
| [4. Every row can be woven again](#4-every-row-can-be-woven-again) | Yes | No test changes the size of the window |
| [5. The effort picks the dye](#5-the-effort-picks-the-dye) | Yes | None known |
| [6. Stillness is a full version](#6-stillness-is-a-full-version) | Yes | None known |
| [7. It never fails silently](#7-it-never-fails-silently) | Yes | None known |
| [8. No libraries and no build step](#8-no-libraries-and-no-build-step) | Yes | None known |

## 1. The date is the only seed

**Problem.** A new cloth every day usually needs a server that picks it and remembers it.

**Choice.** The date is turned into a number, and that number decides everything: how many poses the flow has, which ones follow mountain and reach, which are mirrored, how each is woven, and how long the cloth on the rod is. On a holiday, every other band says its name instead of the pose's. Everyone sees the same cloth on the same day, and last week's cloths can be made again without saving them.

**Code.** `dice` and `plan` in [flow.js](../flow.js), `turnOver` in [app.js](../app.js).

**Tests.** "everyone sees the same cloth on the same day", "another day gives another cloth, and yesterday is today a day later", "a page left open past midnight keeps each cloth with its own day".

**Limits.** The day is the visitor's own, so a new cloth starts at midnight where they are. A page that is open then moves the rod on a day, and keeps the cloth on the loom under its own date. Changing the poses or their order changes every past cloth too. The version on chloedegucci.com is a separate copy, and a change here doesn't reach it. Both copies test for the same flow on one fixed day.

## 2. Work out, then draw

**Problem.** Drawing code is hard to test, and the same cloth is drawn in three places: on the loom, on the rod and in the saved picture.

**Choice.** `weave` only works out a row, as one colour for each stitch. `stitch` only draws it. So all three places show the same cloth at any size, and the rules can be tested without a browser.

**Code.** `weave`, `stitch` and `hang` in [cloth.js](../cloth.js). [app.js](../app.js) handles the page and holds none of the rules.

**Tests.** "every name and pattern can be woven, and both dyes show", "rows are drawn from edge to edge, and a hanging cloth has a fringe".

**Limits.** No test compares pictures of the page. How it looks is checked by eye.

## 3. A pose is nine angles

**Problem.** Moving a hand in a straight line between two poses makes an arm shrink and stretch.

**Choice.** A pose is nine angles: the back, two for each arm and two for each leg. Moving between poses blends the angles, so hands and feet travel in arcs and her arms and legs keep their length. Her lowest part always rests on the cloth. She moves at twelve poses a second, like clay, while the cloth moves smoothly.

**Code.** `POSES` and `body` in [flow.js](../flow.js), `draw` in [app.js](../app.js).

**Tests.** "her lowest part rests on the cloth, and her threads stay on the loom".

**Limits.** No test says that tree looks like tree. A new pose also needs a pattern, and any new letter in its name, in [cloth.js](../cloth.js).

## 4. Every row can be woven again

**Problem.** When the window changes size, the cloth has to be woven again, and it should come out the same. The saved picture is another size too.

**Choice.** A row depends only on the day and its own number, so nothing has to be remembered to make it again. The page only keeps how far each day's flow was, so a day goes on where you left it. The saved picture has whole poses only, starting at the first row of a name.

**Code.** `kept`, `again` and `picture` in [app.js](../app.js), `wholeFlow` in [cloth.js](../cloth.js).

**Tests.** "each day has its own cloth, and today is as it was left", "the saved picture holds whole poses, wherever the loom is".

**Limits.** Closing the page forgets how far you were. No test changes the size of the window.

## 5. The effort picks the dye

**Problem.** A cloth in one colour is dull. A random wave from the date gave each day its own colours, but nobody could see why a row was green or berry.

**Choice.** Since December 31, 2026, how hard a pose is decides how much of its cloth is berry. Mountain and reach have none, tree and triangle a quarter, warrior, crescent and goddess three quarters, and balance and boat are all berry. The rest is green. Where both dyes share a pose, their rows are spread evenly, so they don't clump.

**Code.** `EFFORT` and `mix` in [flow.js](../flow.js), `spread` and `weave` in [cloth.js](../cloth.js).

**Tests.** "the harder the pose, the more berry its cloth has", "everyone sees the same cloth on the same day".

**Limits.** Every flow has mountain, reach and most of the other poses. So days differ in where the berry comes, not much in how much there is.

## 6. Stillness is a full version

**Problem.** For people who ask their device for less motion, a frozen page would leave out the best part.

**Choice.** Nothing moves by itself, and each press weaves one whole pose. For everyone else, it only runs while it is on screen, and pressing the loom pauses it.

**Code.** `still`, `run` and `pause` in [app.js](../app.js).

**Tests.** "with less motion nothing moves, and each press weaves one pose". "today’s cloth is on the loom, and nothing is wrong" also runs an automatic accessibility check, at laptop and phone size.

**Limits.** None known.

## 7. It never fails silently

**Problem.** A browser can refuse to make a picture, and JavaScript can be off.

**Choice.** If a picture can't be saved, the line under the loom says so. Without JavaScript the page shows a picture of the loom, and one line saying why.

**Code.** `sorry` in [app.js](../app.js), the `noscript` part of [index.html](../index.html).

**Tests.** "it says so when the picture fails, or the loom can’t start".

**Limits.** None known.

## 8. No libraries and no build step

**Problem.** Every library and tool is something that has to be updated, also for a small piece like this.

**Choice.** Plain JavaScript, Canvas and SVG. The font is in the repository. Only the tests need something installed.

**Code.** The whole repository. [package.json](../package.json) lists only test tools.

**Tests.** They open the page as it is, and fail on any missing file.

**Limits.** None known.

## How it looks

- **No mixer, December 28, 2026:** Play the mix and the crossfader are gone. Chloe found that they did little. There is no sound.
- **Fewer threads:** her hands and feet pull four threads. The first version had eight, with elbows and knees too.
- **Names in the cloth:** each pose starts with its name, five stitches wide, so you can read the flow in the cloth.
- **Two dyes:** green and mint for calm poses, berry and yellow for hard ones.
- **The week on a rod:** seven cloths, with today at the end.

## Still open

- **Two copies.** This repository and the portfolio each have the code. A fix has to be made twice.
