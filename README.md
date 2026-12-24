# Woven

A yoga class turned into cloth. Mini Chloe moves through a flow on a loom, and her hands, elbows, knees and feet pull the threads. The date picks the flow, so there's a new cloth every day.

**[See it on chloedegucci.com](https://www.chloedegucci.com/#woven)**

![Mini Chloe in triangle pose on a loom. Coloured threads run from her hands and feet into a cloth of trees, diamonds and stripes](preview.jpg)

## What you can do

- **Play the mix** starts two loops that are synthesized live in your browser. There are no audio files here. The bass brightens the rows and the hi-hats add glitter.
- **The crossfader** picks the dye: green and mint for San Francisco, berry and yellow for Barcelona. A sharp cut leaves a hard line in the cloth, and a slow blend alternates the two.
- **The swatches** open the cloths from the past week, or the past four days on a phone.
- **Save this cloth** makes a picture of the last whole flow, with the date on it.
- **Tap the loom** to pause it.

## How it works

1. **The date is the seed.** It shuffles the poses, mirrors some of them, and picks the mix the cloth follows until you touch the crossfader. Everyone sees the same flow on the same day.
2. **A pose is nine angles.** Moving between two poses blends the angles, so hands and feet travel in arcs. From the angles it works out where 15 joints are.
3. **A row of cloth is a moment.** There are three rows for each beat, at 104 beats a minute. Each pose has its own pattern, and eight joints each leave a thread where they were at that moment. The whole flow is 192 rows.
4. **The two cities share the rows.** With the crossfader in the middle, half the rows are dyed in each city's colours, spread evenly so they never clump.

| File | What it does |
| --- | --- |
| `flow.js` | The poses, the flow for each day, and where every joint is |
| `cloth.js` | The pattern each pose weaves, the colours, the threads, and drawing the stitches |
| `chloe.js` | Mini Chloe, drawn by hand in SVG, and putting her in a pose |
| `audio.js` | The mix, and how loud its bass, mids and highs are |
| `app.js` | The loom, the buttons, the swatches and the saved picture |

It's plain JavaScript and Canvas, with no libraries and no build step. It only moves while it's on screen, and it's a still picture for people who ask for less motion.

## Run it

```bash
npx http-server
```

Then open the address it prints. Opening `index.html` straight from the folder won't work, because browsers only load JavaScript modules from a server.

## Thanks

Inspired by [Alida Sun](https://www.artblocks.io/artists/alida-sun), who codes a new artwork nearly every day and turns some of them into tapestries.
