# Woven

A yoga class turned into cloth. Mini Chloe moves through a flow on a loom, and her hands and feet each pull a thread. The date picks the flow, so there's a new cloth every day.

**[See it on chloedegucci.com](https://www.chloedegucci.com/#woven)**

![Mini Chloe in tree pose on a loom. Coloured threads run from her hands and feet into a cloth with the word tree woven into it](preview.jpg)

## What you can do

- **Play the mix** starts two loops that are synthesized live in your browser. There are no audio files here. The bass brightens the rows and the hi-hats add glitter.
- **Let the day mix** hands the crossfader back, and the day goes on with its own mix.
- **The crossfader** picks the dye: green and mint for San Francisco, berry and yellow for Barcelona. A sharp cut leaves a hard line in the cloth, and a slow blend alternates the two.
- **The cloths on the rod** are from the past week. Pick one to open it. What you mixed into a day stays there until you close the page. On a phone, slide the rod to see them all.
- **Save this cloth** makes a picture of the last whole flow, from the first row of a name, with the date on it.
- **Press the loom**, or **Pause the loom** under it, to pause it. If your device asks for less motion, each press weaves one pose instead.

## How it works

[Why it is built this way](docs/design.md) has the choices behind it, and [the journey](docs/journey.md) is one drawing of what you can do.

1. **The date is the seed.** It shuffles the poses, mirrors some of them, and picks the mix the cloth follows until you touch the crossfader. Everyone sees the same flow on the same day.
2. **A pose is nine angles.** Moving between two poses blends the angles, so hands and feet travel in arcs. From the angles it works out where 15 joints are.
3. **A row of cloth is a moment.** There are three rows for each beat, at 104 beats a minute. Each pose starts with its name, woven in letters five stitches wide, and then its own pattern. Her hands and feet each leave a thread where they were at that moment. The whole flow is 192 rows.
4. **The two cities share the rows.** With the crossfader in the middle, half the rows are dyed in each city's colours, spread evenly so they never clump.

| File | What it does |
| --- | --- |
| `flow.js` | The poses, the flow for each day, and where every joint is |
| `cloth.js` | The pattern each pose weaves, the letters, the colours, the threads, and drawing the stitches and the hanging cloths |
| `chloe.js` | Mini Chloe, drawn by hand in SVG, and putting her in a pose |
| `audio.js` | The mix, and how loud its bass, mids and highs are |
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
