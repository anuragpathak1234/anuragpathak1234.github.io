// Minimal interaction and data checks. Run with node scripts/test.js.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

function element() {
  return {
    checked: false,
    buttons: [],
    addEventListener(type, callback) { this[type] = callback; },
    setAttribute(name, value) { this[name] = value; },
    querySelectorAll() { return this.buttons; }
  };
}
const src = fs.readFileSync('index.html','utf8');
const elements = Object.fromEntries([...src.matchAll(/ id="(.*?)"/g)].map(m => [m[1], element()]));
for (const name of ["selector", "stages", "modes"]) {
  const group = src.split('id="' + name + '"')[1].split('</div>')[0];
  elements[name].buttons = Array.from(group.matchAll(/<button/g), element);
}
const document = { getElementById: id => elements[id] };
const context = vm.createContext({ document });
const scripts = ['examples.js','portfolio.js'].map(file => fs.readFileSync(file,'utf8'));
const { examples, pathCells } = vm.runInContext(scripts.join('\n') + '\n;({examples, pathCells})', context);
assert.equal(elements.selector.buttons.length, 4);
elements.selector.buttons.forEach((button, i) => {
  button.click();
  assert.equal(elements.sculpture.innerHTML.match(/<polygon/g).length, 64 * 3);
  assert.ok(elements.sculpture.innerHTML.includes('Handwritten ' + examples.digits[i].label));
});
assert.equal(elements.stages.buttons.length, 3);
elements.stages.buttons.forEach((btn, i) => {
  btn.click();
  assert.equal(elements.prediction.textContent, [5,9,5][i]);
  assert.equal(elements.votes.textContent, [5,4,5][i] + ' of 5 votes');
});
assert.equal(elements.modes.buttons.length, 3);
assert.equal(Object.keys(examples.routes).length, 8);
for (const [key, entry] of Object.entries(examples.routes)) {
  ['crowd','stairs','lower'].forEach((id,i) => {
    elements[id].checked = key[i] === '1';
    elements[id].change();
  });
  elements.modes.buttons.forEach((btn,i) => {
    btn.click();
    const route = entry.paths[i];
    const cells = pathCells(entry.rows,route.moves);
    assert.equal(cells.length,route.steps + 1);
    const tiles = cells.map(([x,y]) => entry.rows[y][x]);
    assert.equal(tiles[0], 'S');
    assert.equal(tiles.at(-1), 'G');
    assert.ok(!tiles.includes('#'));
    if (i === 2) assert.ok(!tiles.includes('^'));
    assert.equal(route.cost, route.steps + tiles.filter(c=>c==='~').length * 4);
    assert.equal(elements.cost.textContent, route.cost + ' cost points');
    assert.equal(elements.steps.textContent, route.steps + ' steps');
  });
}
console.log('Passed 4 digit graphics, 3 classification stages and 24 route previews.');
