# Anurag Pathak · Interactive portfolio

[Visit the portfolio](https://anuragpathak1234.github.io/) · [Try the drawing demo](https://anuragpathak1234.github.io/digitlens/) · [Explore the map](https://anuragpathak1234.github.io/#campusroute)

A static GitHub Pages site built with HTML, CSS, JavaScript and SVG. No server-side model or tracking scripts are needed.

## What runs in the browser

- [DigitLens](https://github.com/anuragpathak1234/anuragpathak1234/tree/main/digitlens) classifies drawings in the browser using 1,437 training images. The landing page walks through a recorded example from the same dataset.
- [CampusRoute](https://github.com/anuragpathak1234/2D-ARRAY) renders 24 paths from the C++ solver across three modes and eight combinations of campus conditions. The site replays those exact moves on the map.

## Test and reproduce

Open `index.html` in your browser or serve this folder with `python -m http.server 8000`. Run the checks with Node.js 18 or newer.

```sh
node scripts/test.js
```

To rebuild the examples, compile CampusRoute in a sibling checkout. The Python exporter uses the standard library.

```sh
git clone https://github.com/anuragpathak1234/2D-ARRAY.git ../2D-ARRAY
make -C ../2D-ARRAY
python scripts/examples.py ../2D-ARRAY
node scripts/test.js
```

## Credits

The projects and site were developed with AI assistance. Data adapted from E. Alpaydin and C. Kaynak (1998), [Optical Recognition of Handwritten Digits](https://doi.org/10.24432/C50P49), UCI Machine Learning Repository, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Digit samples are encoded, shifted and rendered as grids and height maps. DM Sans and Space Grotesk are distributed under the [SIL Open Font License](fonts/licenses.txt).
