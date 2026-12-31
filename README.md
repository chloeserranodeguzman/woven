# Woven

A yoga class turned into cloth. Mini Chloe moves through a flow on a loom, and her hands and feet each pull a thread. The date picks the flow, so there's a new cloth every day.

**[See it on chloedegucci.com](https://www.chloedegucci.com/#woven)**

![Mini Chloe in tree pose on a loom. Coloured threads run from her hands and feet into a cloth with the word tree woven into it](preview.jpg)

## What you can do

- **The cloths on the rod** are from the past week. Pick one to open it. On a phone, slide the rod to see them all.
- **Save this cloth** makes a picture of the last whole flow, from the first row of a name, with the date on it.
- **Press the loom** to pause it. If your device asks for less motion, each press weaves one pose instead.

## How it works

[Why it is built this way](docs/design.md) has the choices behind it, and [the journey](docs/journey.md) is one drawing of what you can do.

1. **The date is the seed.** It shuffles the poses, mirrors some of them, and picks how each one is woven. Everyone sees the same cloth on the same day.
2. **A pose is nine angles.** Moving between two poses blends the angles, so hands and feet travel in arcs. From the angles it works out where 15 joints are.
3. **A row of cloth is a moment.** There are three rows for each beat, at 104 beats a minute, though there is no sound. Each pose starts with its name, woven in letters five stitches wide, and then its own pattern. Her hands and feet each leave a thread where they were at that moment. A whole flow is 240 to 336 rows. On a holiday in San Francisco or Barcelona, every other band says the holiday instead.
4. **The effort picks the dye.** Calm poses come out green and mint, hard ones berry and yellow. Mountain and reach are all green, tree and triangle mostly green, warrior, crescent and goddess mostly berry, and balance and boat all berry. Where both dyes share a pose, their rows are spread evenly so they never clump.

| File | What it does |
| --- | --- |
| `flow.js` | The poses, how hard each one is, the flow for each day, and where every joint is |
| `holidays.js` | The holidays, when each one is, and what the cloth says that day. The dates of Lunar New Year are a list that ends in 2040 |
| `cloth.js` | The pattern each pose weaves, the letters, the colours, the threads, and drawing the stitches and the hanging cloths |
| `chloe.js` | Mini Chloe, drawn by hand in SVG, and putting her in a pose |
| `app.js` | The loom, the buttons, the week on its rod and the saved picture |

It's plain JavaScript and Canvas, with no libraries and no build step. It only moves while it's on screen, and for people who ask for less motion it stays still until they press it.

## Run it

```bash
npx http-server
```

Then open the address it prints. Opening `index.html` straight from the folder won't work, because browsers only load JavaScript modules from a server.

`npm ci` once and then `npm test` runs the tests. The page itself needs nothing installed.

## Thanks

Inspired by [Alida Sun](https://www.artblocks.io/artists/alida-sun), who codes a new artwork nearly every day and turns some of them into tapestries.
