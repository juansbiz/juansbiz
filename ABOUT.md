# How the README works

The moving picture on [my profile](https://github.com/juansbiz) is a dither effect made with SVG filters. No GIF, no JavaScript in the page, no server. GitHub Actions draws it again twice a day.

## The dither

GitHub shows SVG files as images, so scripts, fonts and links to other files don't work in them. CSS animations and SVG filters do, and they are enough:

1. The scene is painted in two channels. **Red** is light: folds of a gradient that slide under still noise, which makes them flow. **Green** is a small tile repeated over the scene that says how much light each spot of a dot needs before it turns on.
2. A color matrix compares them, `alpha = gain * (red - spread * green - at)`, so each dot grows with the light that falls on it.
3. That happens once per tone and the results are stacked: olive, yellow and pale yellow on dark, ink, yellow and pale yellow on white.

The browser calculates every frame. Safari draws filters at one dot per pixel, so the logo gets a plain vector on top while it stands still. See [`src/dither.ts`](src/dither.ts).

## The graph

One dot is one day of the last year, and a bigger dot is a day with more contributions. The scale is logarithmic, so a day with 5 can be seen beside one with 500. A [GitHub Action](.github/workflows/readme.yml) asks GitHub for the numbers twice a day and puts the new pictures on the [`output`](https://github.com/juansbiz/juansbiz/tree/output) branch, so `main` keeps a readable history.

## The rest

- **Layout:** the pictures are as wide as the column and rearrange themselves with media queries.
- **Dark and light:** the `<picture>` elements in the README choose the file. If your system asks for less motion, the pictures stand still.
- **Type:** [Geist](https://github.com/vercel/geist-font) (OFL), baked into outlines with its kerning by [`tools/bake_geist.py`](tools/bake_geist.py).
- **Dependencies:** no npm packages at runtime. Node runs the TypeScript as it is; TypeScript itself is only there to check the types.

```bash
GITHUB_TOKEN=... node src/build.ts   # fetch the numbers, draw everything into dist/
node src/build.ts                    # draw again with the last numbers
node src/readme.ts                   # write README.md
node --test                          # test/
```

The idea of a small website inside a README, with a graph that moves, comes from [Terkel](https://github.com/terkelg/terkelg).
