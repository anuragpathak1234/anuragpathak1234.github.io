"use strict";
const el = id => document.getElementById(id);

function switcher(id, render) {
  const buttons = [...el(id).querySelectorAll("button")];
  buttons.forEach((button, i) => {
    button.addEventListener("click", () => {
      buttons.forEach(b => b.setAttribute("aria-pressed", String(b === button)));
      render(i);
    });
  });
  render(0);
}

// Project a square raster onto a slanted plane. Each block's height is
// proportional to the original pixel's ink count, from 0 to 16.
function sculpture({ pixels, label }) {
  const u = [48, -10], v = [13, 37];
  function point(i, j, height = 0) {
    return [26 + u[0] * i + v[0] * j, 129 + u[1] * i + v[1] * j - height].join(",");
  }
  function face(points, fill) {
    return '<polygon points="' + points.join(" ") + '" fill="' + fill + '"/>';
  }
  const blocks = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 7; col >= 0; col--) {
      const value = pixels[row * 8 + col];
      const h = 6 + value * 2.8;
      const x = col + .925, y = row + .925;
      const a = point(col, row, h), b = point(x, row, h);
      const c = point(x, y, h), d = point(col, y, h);
      const bottom = point(col, y);
      const tone = [207 - 12*value, 247 - 5*value, 212 - 5*value];
      blocks.push(face([a,d,bottom,point(col,row)], value ? "#075447" : "#b3cbbf"));
      blocks.push(face([d,c,point(x,y),bottom], value ? "#0b382f" : "#96b6ab"));
      blocks.push(face([a,b,c,d], value ? "rgb(" + tone.join(",") + ")" : "#e4efe8"));
    }
  }
  return '<title>Handwritten ' + label + ' · 64 pixels</title>' + blocks.join("");
}

function raster(pixels) {
  return pixels.map((value, i) => {
    const tone = [31 + value * 7, 64 + value * 11, 61 + value * 8];
    return '<rect x="' + i%8 * 10 + '" y="' + Math.floor(i/8) * 10 +
      '" width="9" height="9" rx="1.25" fill="rgb(' + tone.join(",") + ')"/>';
  }).join("");
}

function showDigit(index) {
  const stage = examples.stages[index];
  el("query").innerHTML = raster(stage.pixels);
  const predictions = stage.matches.map(match => match.label);
  const counts = Array(10).fill(0);
  predictions.forEach(d => counts[d]++);
  const count = Math.max(...counts);
  el("prediction").textContent = counts.indexOf(count);
  el("votes").textContent = count + " of 5 votes";
  el("neighbors").innerHTML = stage.matches.map(m =>
    '<div><svg viewBox="0 0 80 80" aria-hidden="true">' + raster(m.pixels) +
    '</svg>' + m.label + '</div>').join("");
}

function pathCells(rows, moves) {
  let x = rows.join("").indexOf("S") % rows[0].length;
  let y = rows.findIndex(row => row.includes("S"));
  const points = [[x,y]];
  for (const move of moves) {
    if (move === "U") y--;
    if (move === "D") y++;
    if (move === "R") x++;
    if (move === "L") x--;
    points.push([x,y]);
  }
  return points;
}

function routeDiagram(rows, moves) {
  const colors = {"#":"#1c3d3c", ".":"#42635f", "~":"#ffad76", "^":"#c3b3ff"};
  const cells = pathCells(rows, moves);
  const line = cells.map(([x,y]) => [10 + x*20, 10 + y*20].join(",")).join(" ");
  const parts = [];
  rows.forEach((row, y) => [...row].forEach((tile, x) => {
    const color = colors[tile] || colors["."];
    parts.push('<rect x="' + (x*20+1) + '" y="' + (y*20+1) + '" rx="3" width="18" height="18" fill="' + color + '"/>');
  }));
  parts.push('<polyline points="' + line + '" fill="none" stroke-width="6" stroke="#9af4bf" stroke-linejoin="round"/>');
  for (const [x, y] of [cells[0],cells.at(-1)]) {
    parts.push('<g transform="translate(' + (x*20+10) + ',' + (y*20+10) +
      ')"><circle r="11" fill="white"/><text text-anchor="middle" y="5" fill="#102d2d" font-size="14" font-weight="bold">' +
      rows[y][x] + '</text></g>');
  }
  return parts.join("");
}

let routeMode = 0;
const controls = ["crowd","stairs","lower"];
function showRoute() {
  const key = controls.map(id => Number(el(id).checked)).join("");
  const sample = examples.routes[key];
  const route = sample.paths[routeMode];
  el("quad").innerHTML = routeDiagram(sample.rows, route.moves);
  el("steps").textContent = route.steps + " steps";
  el("cost").textContent = route.cost + " cost points";
}
switcher("selector", index => {
  const digit = examples.digits[index];
  el("sculpture").innerHTML = sculpture(digit);
  el("sculpture").setAttribute("aria-label", "Handwritten " + digit.label + " by ink density");
});
switcher("stages", showDigit);
switcher("modes", index => { routeMode = index; showRoute(); });
controls.forEach(id => el(id).addEventListener("change", showRoute));
