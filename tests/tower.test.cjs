'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const map = path.join(__dirname, '../site/map');
const read = file => fs.readFileSync(path.join(map, file), 'utf8');
const core = require('../site/map/tower-core.js');
const planck = require('../site/map/vendor/planck.min.js');
const towerPlanck = require('../site/map/tower-planck.js');
const towerPhysics = require('../site/map/tower-physics.js');
const wasm = () => fs.readFileSync(path.join(map, 'vendor/tower-physics.wasm'));
const data = JSON.parse(read('data/index.json'));

const nodes = data.nodes.map(([name, lib, kind, m, summary], i) => ({
  i, name, lib, kind, summary, ext: lib >= 6, type: kind === 'theorem' ? 0 : ['def', 'abbrev'].includes(kind) ? 1 : 2,
  headline: /^\*\*(.+?)\*\*/.exec(summary)?.[1] || '', out: [], inc: []
}));
for (const [a, b] of data.edges) { nodes[a].out.push(nodes[b]); nodes[b].inc.push(nodes[a]); }
const idx = new Map(nodes.map(n => [n.name, n.i]));
const { reach, supports, falls, choose, layout, world, collapse, random, area, shatter, UNIT, G, ROW, BLOCK } = core;

// Whatever is asked of the falling blocks is asked of both engines.
const script = towerPlanck(planck), rust = towerPhysics(wasm());
const engines = (name, check) => { for (const [kind, E] of [['Box2D', script], ['Rapier', rust]]) test(name + ' (' + kind + ')', async () => check(await E)); };

const WIDE = { width: 1060, label: i => Math.max(104, nodes[i].name.split('.').pop().length * 7 + 48) };
const NARROW = { ...WIDE, width: 340, taller: 4 };

// ---- The page's own view, with the few pieces of a document that it touches ----
function page(width = 1100, { still = false } = {}) {
  const parts = new Map();
  const element = key => {
    if (parts.has(key)) return parts.get(key);
    const classes = new Set(), on = {};
    const node = {
      key, hidden: false, innerHTML: '', textContent: '', value: 'normal', style: {}, dataset: {}, disabled: false,
      clientWidth: width, clientHeight: 500, width: 0, height: 0, on,
      classList: { add: c => classes.add(c), remove: c => classes.delete(c), contains: c => classes.has(c), toggle() {} },
      addEventListener: (type, f) => { on[type] = f; }, setPointerCapture() {}, focus() {}, scrollIntoView() {},
      querySelector: selector => element(key + ' ' + selector),
      getBoundingClientRect: () => ({ left: 0, top: 0 }),
      getContext: () => new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? s => ({ width: String(s).length * 7 }) : () => {}, set: (t, k, v) => { t[k] = v; return true; } })
    };
    parts.set(key, node);
    return node;
  };
  let clock = 0, queue = [];
  const context = {
    console, Promise, planck, towerPlanck, nodes, idx, repos: data.repos, colors: data.repos.map(() => '#000'),
    state: { view: 'map', layout: 'tower', method: 'graph', towerRoot: '', sel: -1 },
    motion: { media: { matches: still } }, el: element,
    document: { body: element('body'), createElement: element, head: { append() {} } },
    window: { innerWidth: width, devicePixelRatio: 1 }, performance: { now: () => clock },
    requestAnimationFrame: f => { queue.push(f); return queue.length; }, cancelAnimationFrame() { queue = []; },
    esc: String, fmt: String, short: n => n.name.split('.').pop(), dot: () => '', kindLabel: String,
    resultLink: (n, text) => text, inspected: [], inspect(i) { context.inspected.push(i); }, closeInspector() {}, updateURL() {},
    mapBookmark: vm.runInNewContext(read('bookmarks.js') + '\nmapBookmark')
  };
  vm.runInNewContext(read('tower-core.js') + '\n' + read('tower.js') + '\nthis.tower=tower;this.TOWERS=TOWERS', context);
  const { tower } = context, canvas = element('towercanvas');
  const event = extra => ({ button: 0, pointerId: 1, pointerType: 'mouse', preventDefault() {}, stopPropagation() {}, ...extra });
  return {
    context, tower, view: tower.view, element,
    // The clock here stands still while the physics runs, so hold the pieces to an ordinary number.
    frames(k, ms = 1000 / 60, most = 260) { while (k-- && queue.length) { tower.view.drawn = Math.min(tower.view.drawn, most); clock += ms; const now = queue; queue = []; now.forEach(f => f(clock)); } return queue.length; },
    where(i) { const v = tower.view, s = v.plan.slabs.find(b => b.id === i); return { clientX: v.w / 2 + v.panX + s.x * v.z, clientY: v.h - 26 - s.y * v.z }; },
    send(type, extra) { canvas.on[type](event(extra)); },
    key(k) { tower.key(event({ key: k })); }
  };
}
const { TOWERS } = page().context;
// How many blocks go when the suggested one is pulled, worked out from the graph alone.
const goes = t => t.shown.filter(i => reach(nodes, i).has(idx.get(t.pull))).length;
const presets = TOWERS.map(t => ({ ...t, shown: [...t.tops, ...t.show].map(n => idx.get(n)) }));

test('every chosen tower exists in the snapshot and its pull has an effect', () => {
  assert.ok(presets.length >= 8);
  const libraries = new Set();
  for (const t of presets) {
    assert.ok(t.shown.every(i => i >= 0), t.title);
    assert.equal(new Set(t.shown).size, t.shown.length, t.title);
    const cone = new Set(t.tops.flatMap(n => [...reach(nodes, idx.get(n))]));
    for (const i of t.shown) { assert.ok(cone.has(i), t.title + ' ' + nodes[i].name); assert.ok(t.names[nodes[i].name], nodes[i].name); }
    assert.ok(falls(supports(nodes, t.shown).below, t.shown, idx.get(t.pull)).length >= 4, t.title);
    libraries.add(nodes[t.shown[0]].lib);
  }
  assert.ok(libraries.size >= 4);
});

const pick = random(20);
const local = nodes.filter(n => !n.ext && n.out.length > 2);
const samples = Array.from({ length: 36 }, () => local[Math.floor(pick() * local.length)].i);

test('what falls is exactly what depends on the pulled result in the full graph', () => {
  for (const shown of [...presets.map(t => t.shown), ...samples.map(i => choose(nodes, [i], 14).shown)]) {
    const { below } = supports(nodes, shown);
    for (const i of shown) {
      const down = falls(below, shown, i).sort((a, b) => a - b);
      assert.deepEqual(down, shown.filter(u => reach(nodes, u).has(i)).sort((a, b) => a - b));
    }
  }
});

test('posts are the uses that no longer chain implies, and dashed ones skip hidden results', () => {
  for (const shown of [...presets.map(t => t.shown), ...samples.map(i => choose(nodes, [i], 14).shown)]) {
    const { edges, below } = supports(nodes, shown), all = new Set(edges.map(e => e.user + ' ' + e.used));
    for (const e of edges) {
      assert.equal(e.direct, nodes[e.user].out.some(v => v.i === e.used));
      assert.ok(!shown.some(w => w !== e.user && w !== e.used && below.get(e.user).has(w) && below.get(w).has(e.used)));
    }
    for (const u of shown) for (const v of nodes[u].out) if (shown.includes(v.i) && !all.has(u + ' ' + v.i)) {
      assert.ok(shown.some(w => below.get(u).has(w) && below.get(w).has(v.i)), 'a direct use without a post is implied by a chain');
    }
  }
});

test('a small proof is shown whole and a large one is a sample with its top', () => {
  for (const i of samples) {
    const { shown, cone } = choose(nodes, [i], 14), whole = reach(nodes, i);
    assert.equal(cone, whole.size);
    assert.ok(shown.length <= 14 && shown[0] === i || shown.includes(i));
    assert.ok(shown.every(v => whole.has(v)));
    if (whole.size <= 14) assert.equal(shown.length, whole.size);
  }
});

function eachPlan(check) {
  for (const size of [WIDE, NARROW]) for (const shown of [...presets.map(t => t.shown), ...samples.map(i => choose(nodes, [i], size.width < 500 ? 9 : 14).shown)]) {
    const links = supports(nodes, shown);
    check(layout(shown, links.edges, size), links, shown);
  }
}

test('blocks never touch, and a post meets exactly the two results it joins', () => {
  eachPlan(({ slabs, posts, clash }, { edges }) => {
    assert.equal(clash, 0);
    const at = new Map(slabs.map(s => [s.id, s]));
    slabs.forEach((a, k) => { for (const b of slabs.slice(k + 1)) {
      assert.ok(Math.abs(a.y - b.y) >= ROW - 1e-6 || Math.abs(a.x - b.x) > (a.w + b.w) / 2 + 8, 'two blocks touch');
    } });
    assert.equal(posts.length, edges.length);
    for (const p of posts) {
      const u = at.get(p.user), v = at.get(p.used);
      assert.ok(Math.abs(p.y + p.h / 2 - (u.y - BLOCK / 2)) < 1e-6 && Math.abs(p.y - p.h / 2 - (v.y + BLOCK / 2)) < 1e-6);
      for (const s of [u, v]) assert.ok(p.x - p.w / 2 >= s.x - s.w / 2 - .01 && p.x + p.w / 2 <= s.x + s.w / 2 + .01, 'a post overhangs its block');
      const crossed = slabs.filter(s => s !== u && s !== v && Math.abs(s.x - p.x) < (s.w + p.w) / 2 && s.y < u.y && s.y > v.y).map(s => s.id);
      assert.deepEqual([...p.behind].sort(), crossed.sort(), 'a post that passes behind a block is marked');
    }
  });
});

engines('free fall and tipping agree with mechanics', E => {
  const lone = { slabs: [{ id: 1, x: 0, y: 900, w: 120, h: BLOCK }], posts: [] };
  const drop = world(E, lone);
  for (let k = 0; k < 24; k++) drop.step(1 / 60);
  const expected = 900 - .5 * G * UNIT * .4 ** 2;
  assert.ok(Math.abs(drop.pose(drop.parts[0]).y - expected) < 4, 'free fall');
  // A block on one post stands while its middle is over the post, and tips when it is not.
  const on = offset => {
    const plan = { slabs: [{ id: 1, x: 0, y: 19, w: 200, h: BLOCK }, { id: 2, x: offset, y: 89, w: 120, h: BLOCK }], posts: [{ user: 2, used: 1, x: 0, y: 54, w: 24, h: 32, behind: [] }] };
    const sim = world(E, plan);
    for (let k = 0; k < 180; k++) sim.step(1 / 60);
    return sim.moved(sim.slab.get(2));
  };
  assert.ok(on(9) < 1.5);
  assert.ok(on(17) > 20);
});

test('both engines answer alike: where things touch, what they weigh, and what a push does', async () => {
  const box = [{ x: -1, y: -.5 }, { x: 1, y: -.5 }, { x: 1, y: .5 }, { x: -1, y: .5 }], ends = [];
  for (const E of [script, await rust]) {
    const e = E.world(G), put = (x, y, more) => e.add({ poly: box, x, y, friction: .5, kind: 1, meets: 3, ...more }), at = i => Array.from(e.state.slice(7 * i, 7 * i + 7));
    const floor = put(0, 0, { fixed: true }), low = put(0, 1.001), top = put(.2, 2.002), shut = put(0, 1.5, { kind: 4, meets: 0 }), behind = put(9, 5, { key: 3, fixed: true });
    for (let k = 0; k < 120; k++) e.step(1 / 240, .02, 1);
    assert.deepEqual(e.touching(low).sort(), [floor, top]); assert.deepEqual(e.touching(top), [low]);
    assert.ok(at(shut)[1] < 0, 'what meets nothing falls through');
    // A blow is felt with its closing speed, and with the impulse that stops it.
    const down = put(-6, 1.2), slab = put(-6, -.1, { fixed: true }); e.push(down, 0, -6, 0);
    let hits = []; for (let k = 0; k < 60 && !hits.length; k++) hits = e.step(1 / 240, .02, 1);
    assert.deepEqual([hits[0].a, hits[0].b].sort(), [down, slab].sort());
    assert.ok(hits[0].close > 5.9 && hits[0].close < 7.5, 'closing at ' + hits[0].close); assert.ok(Math.abs(hits[0].J / 2 / hits[0].close - 1) < .1, 'impulse ' + hits[0].J);
    assert.ok(Math.abs(Math.abs(hits[0].ny) - 1) < 1e-3);
    // A piece set behind another no longer meets it; one let go of falls; one that is held follows.
    const back = put(9, 8); e.hide(back, 3); for (let k = 0; k < 160; k++) e.step(1 / 240, .02, 1);
    assert.ok(at(back)[1] < at(behind)[1] - 1, 'it passes behind');
    const held = put(20, 5); e.hold(held, 20.5, 5); e.drag(23, 6); for (let k = 0; k < 240; k++) e.step(1 / 240, .02, 1);
    const [x, y, a] = at(held), px = x + .5 * Math.cos(a), py = y + .5 * Math.sin(a);
    assert.ok(Math.hypot(px - 23, py - 6) < .1, 'held at ' + [px, py]);
    e.release(); for (let k = 0; k < 60; k++) e.step(1 / 240, .02, 1); assert.ok(at(held)[1] < y - .1);
    e.remove(low); for (let k = 0; k < 240; k++) e.step(1 / 240, .02, 1); assert.ok(at(top)[1] < 1.1, 'what it held comes down');
    ends.push(at(top).slice(0, 3));
  }
  assert.ok(Math.hypot(ends[0][0] - ends[1][0], ends[0][1] - ends[1][1]) < .05, JSON.stringify(ends));
});

engines('every tower stands by itself, with nothing pinned', E => {
  eachPlan(plan => {
    const sim = world(E, plan);
    for (let k = 0; k < 120; k++) sim.step(1 / 60);
    for (const q of sim.parts) assert.ok(sim.moved(q) < 5, 'drift ' + sim.moved(q));
  });
});

engines('after any pull the dependents are down and the rest has not moved', E => {
  let byRule = 0, all = 0;
  for (const t of presets) {
    const links = supports(nodes, t.shown), plan = layout(t.shown, links.edges, WIDE);
    for (const i of t.shown) {
      const sim = collapse(E, plan, t.shown, i, links.below, { wall: 545, auto: 1 });
      const down = new Set(falls(links.below, t.shown, i));
      const up = () => [...sim.slab].some(([id, q]) => down.has(id) && id !== i && !q.gone && q.home.y - sim.pose(q).y <= 15);
      // At most 4.5 s, and less once every dependent is down.
      for (let k = 0; k < 270 && (k < 60 || k % 10 || up()); k++) sim.step(1 / 60);
      assert.deepEqual([...sim.fallen].sort(), [...down].sort());
      for (const [id, q] of sim.slab) {
        if (!down.has(id)) assert.ok(sim.moved(q) < 1e-3, 'a standing block moved');
        else if (id !== i && !q.gone) assert.ok(q.home.y - sim.pose(q).y > 15, nodes[id].name + ' is still up after ' + nodes[i].name + ': ' + JSON.stringify([q.home, sim.pose(q)]));
      }
      assert.ok(sim.broken.every(q => down.has(q.kind === 'slab' ? q.s.id : q.s.user)), 'a standing block broke');
      byRule += sim.knocked.length; all += down.size - 1;
    }
  }
  assert.ok(byRule < all * .6, 'gravity alone should bring down a good part: ' + byRule + ' of ' + all);
});

test('the cells of a break tile the piece exactly', () => {
  const rnd = random(5), inside = (p, x, y) => p.every((a, k) => { const b = p[(k + 1) % p.length]; return (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x) >= 0; });
  for (const [w, h] of [[160, 38], [500, 38], [14, 300], [40, 32]]) for (let k = 0; k < 40; k++) {
    const p = [{ x: -w / 2, y: -h / 2 }, { x: w / 2, y: -h / 2 }, { x: w / 2, y: h / 2 }, { x: -w / 2, y: h / 2 }];
    const cells = shatter(p, { x: (rnd() - .5) * w, y: -h / 2 }, 2 + k % 8, rnd);
    assert.ok(Math.abs(cells.reduce((a, c) => a + area(c), 0) - w * h) < 1e-6 * w * h + 1e-3 * cells.length);
    for (const c of cells) assert.ok(c.length >= 3 && c.length <= 8);
    for (let m = 0; m < 20; m++) { const x = (rnd() - .5) * w, y = (rnd() - .5) * h; assert.ok(cells.filter(c => inside(c, x, y)).length <= 1); }
  }
});

engines('a low drop leaves a block whole, a high one breaks it, and mass and momentum are kept', E => {
  const plan = (y, w = 160) => ({ slabs: [{ id: 1, x: 0, y: BLOCK / 2 + y, w, h: BLOCK }], posts: [] });
  const broken = (y, w) => { const sim = world(E, plan(y, w), { breaks: true }); for (let k = 0; k < 180; k++) sim.step(1 / 60); return sim.broken.length; };
  assert.equal(broken(12), 0); assert.ok(broken(100) > 0);
  // Larger pieces are weaker.
  assert.equal(broken(18, 90), 0); assert.ok(broken(18, 500) > 0);
  // Two blocks that meet in mid air, far above the floor: only gravity changes the total.
  const pair = { slabs: [{ id: 1, x: 0, y: 6000, w: 160, h: BLOCK }, { id: 2, x: 50, y: 6100, w: 200, h: BLOCK }], posts: [] };
  const sim = world(E, pair, { breaks: true }), live = () => sim.parts.filter(q => !q.gone);
  const total = () => live().reduce((a, q) => { const v = sim.at(q), m = q.mass; return [a[0] + m, a[1] + m * v.vx, a[2] + m * v.vy]; }, [0, 0, 0]);
  const energy = () => live().reduce((a, q) => { const v = sim.at(q); return a + q.mass * ((v.vx ** 2 + v.vy ** 2) / 2 + G * v.y) + q.turn * v.spin ** 2 / 2; }, 0);
  sim.engine.push(sim.slab.get(2).i, 0, -12, 0);
  const [m, px, py] = total(), e = energy();
  for (let k = 0; k < 60; k++) sim.step(1 / 60);
  assert.ok(sim.broken.length > 0);
  const [m2, px2, py2] = total();
  assert.ok(Math.abs(m2 - m) < 2e-3 * m, 'mass ' + m2 / m);
  assert.ok(Math.abs(px2 - px) < .02 * Math.abs(py), 'sideways'); assert.ok(Math.abs(py2 - (py - m * G * sim.time)) < .02 * Math.abs(py), 'downwards');
  assert.ok(energy() < e * 1.001, 'a break releases no energy');
});

engines('a piece caught between two others is not flung when it breaks', E => {
  // A small block lies on a wide one, and a third, forty times as heavy, comes down on it.
  const plan = { slabs: [{ id: 1, x: 0, y: 19, w: 300, h: BLOCK }, { id: 2, x: 0, y: 43, w: 12, h: 10 }, { id: 3, x: 0, y: 150, w: 500, h: BLOCK }], posts: [] };
  const sim = world(E, plan, { breaks: true, most: 3000, loose: s => s.id > 1 }); let top = 0;
  sim.engine.push(sim.slab.get(3).i, 0, -12, 0); for (const q of [1, 3]) sim.slab.get(q).whole = true;
  for (let k = 0; k < 60; k++) { sim.step(1 / 60); for (const q of sim.parts) if (q.shard && !q.gone) top = Math.max(top, Math.hypot(sim.at(q).vx, sim.at(q).vy)); }
  assert.ok(sim.broken.length > 0 && top > 0); assert.ok(top < 60, 'at most ' + top);
});

engines('a tall post that only turns still breaks where its end strikes the ground', E => {
  const w = 16, h = 382, lean = 1.2, foot = Math.abs(Math.cos(lean)) * h / 2 + Math.sin(lean) * w / 2;
  const plan = { slabs: [], posts: [{ user: 2, used: 1, x: 0, y: foot + .2, w, h, behind: [] }] };
  const sim = world(E, plan, { breaks: true, lean }), post = sim.parts[0];
  sim.engine.push(post.i, 0, 0, -3);
  for (let k = 0; k < 6 && !sim.broken.length; k++) sim.step(1 / 60);
  assert.ok(post.worn > 1 && sim.broken.length > 0, 'worn ' + post.worn);
});

engines('the same pull breaks the same way each time', E => {
  const t = presets[1], links = supports(nodes, t.shown), plan = layout(t.shown, links.edges, WIDE);
  const run = () => { const sim = collapse(E, plan, t.shown, idx.get(t.pull), links.below, { wall: 545, auto: 1 }); for (let k = 0; k < 120; k++) sim.step(1 / 60); return sim.parts.map(q => q.gone ? 0 : Math.round(sim.pose(q).x * 100)); };
  const a = run(); assert.ok(a.includes(0)); assert.deepEqual(run(), a);
});

engines('broken pieces break again, several times over, and stay within the limit', E => {
  for (const t of [presets[0], presets[5]]) {
    const links = supports(nodes, t.shown), plan = layout(t.shown, links.edges, WIDE);
    const sim = collapse(E, plan, t.shown, idx.get(t.pull), links.below, { wall: 545, auto: 1 });
    let most = 0;
    for (let k = 0; k < 200; k++) { sim.step(1 / 60); most = Math.max(most, sim.bodies()); }
    assert.ok(Math.max(...sim.broken.map(q => q.age || 0)) >= 4, 'at least five breaks in a row');
    assert.ok(most <= 330, most + ' bodies');
    const whole = sim.parts.filter(q => !q.shard).reduce((a, q) => a + area(q.poly), 0);
    const left = sim.parts.filter(q => !q.gone).reduce((a, q) => a + area(q.poly), 0);
    assert.ok(Math.abs(left / whole - 1) < 1e-3, 'nothing is lost');
  }
});

test('click, Undo and Reset work during and after a collapse', () => {
  const p = page(), { view, tower } = p;
  tower.show();
  const t = presets[0], pull = idx.get(t.pull), n = view.shown.length;
  assert.equal(view.root, t.tops[0]);
  p.send('pointermove', p.where(pull));
  assert.equal(view.hover, pull);
  p.send('pointerdown', p.where(pull)); p.send('pointerup', p.where(pull));
  assert.equal(view.standing.length, n - goes(presets[0]));
  p.frames(20); p.key('u');
  assert.equal(view.standing.length, n);
  p.frames(400);
  assert.ok(!view.sim); assert.ok(!view.back);
  tower.pull(pull); p.frames(30); p.key('r');
  assert.equal(view.standing.length, n);
  p.frames(400);
  // Down to nothing, and all the way back.
  for (let k = 0; k < 30 && view.standing.length; k++) { tower.pull(view.standing[view.standing.length - 1]); p.frames(600); }
  assert.equal(view.standing.length, 0);
  p.key('u'); p.frames(400); assert.ok(view.standing.length);
  p.key('r'); p.frames(400); assert.equal(view.standing.length, n); assert.equal(view.past.length, 0);
});

test('a block can be dragged out, and one let go too soon goes back', () => {
  const p = page(), { view, tower } = p;
  tower.show();
  const pull = idx.get(presets[0].pull), n = view.shown.length, at = p.where(pull);
  const to = dx => ({ clientX: at.clientX + dx, clientY: at.clientY - 4 });
  p.send('pointerdown', at); p.send('pointermove', to(9)); p.frames(6); p.send('pointerup', to(9));
  p.frames(300);
  assert.equal(view.standing.length, n); assert.equal(view.past.length, 0); assert.ok(!view.sim);
  p.send('pointerdown', at);
  for (let k = 1; k <= 20; k++) { p.send('pointermove', to(k * 9)); p.frames(2); }
  assert.equal(view.standing.length, n - goes(presets[0]));
  p.send('pointerup', to(180)); p.frames(600);
  assert.ok(!view.sim); assert.equal(view.past.length, 1);
});

test('a block let go between an answer from the worker and the next picture is pulled, once', () => {
  const p = page(), { view, tower } = p;
  tower.show();
  const at = p.where(idx.get(presets[0].pull)), to = dx => ({ clientX: at.clientX + dx, clientY: at.clientY });
  p.send('pointerdown', at); p.send('pointermove', to(260));
  // The answer that says the block is out comes after the picture is drawn, so nothing has been counted yet.
  const { sim } = view, take = sim.take; sim.take = m => take({ ...m, out: false }); p.frames(30);
  assert.equal(sim.out, false); sim.take = take; p.frames(0); sim.out = true;
  p.send('pointerup', to(260));
  assert.equal(view.past.length, 1); assert.equal(view.standing.length, view.shown.length - goes(presets[0]));
  p.frames(700); assert.equal(view.past.length, 1); assert.ok(!view.sim, 'it has come to rest');
  p.key('u'); assert.equal(view.standing.length, view.shown.length);
});

test('on a touch screen the first tap looks and the second pulls', () => {
  const p = page(358), { view, tower } = p;
  tower.show();
  const pull = idx.get(presets[0].pull), n = view.standing.length, tap = { ...p.where(pull), pointerType: 'touch' };
  assert.ok(view.shown.includes(pull)); assert.ok(view.z > .75, 'names stay readable');
  p.send('pointerdown', tap); p.send('pointerup', tap);
  assert.equal(view.target, pull); assert.equal(view.standing.length, n);
  p.send('pointerdown', tap); p.send('pointerup', tap);
  assert.ok(view.standing.length < n);
});

test('arrow keys reach blocks, Enter pulls and I opens the statement', () => {
  const p = page(), { view, tower, context } = p;
  tower.show(); p.key('ArrowDown');
  assert.ok(view.tops.includes(view.target));
  const seen = new Set();
  for (let k = 0; k < 40; k++) { p.key(['ArrowDown', 'ArrowRight', 'ArrowDown', 'ArrowLeft'][k % 4]); seen.add(view.target); }
  for (let k = 0; k < 40; k++) { p.key(['ArrowUp', 'ArrowRight', 'ArrowRight', 'ArrowUp'][k % 4]); seen.add(view.target); }
  assert.ok(seen.size >= view.shown.length / 2);
  p.key('i'); assert.equal(context.inspected.at(-1), view.target);
  const n = view.standing.length; p.key('Enter'); assert.ok(view.standing.length < n);
});

test('after a pull the table counts only what can still fall', () => {
  const p = page(1100, { still: true }), { view } = p;
  p.tower.show(); p.tower.pull(idx.get(presets[0].pull));
  const html = p.element('towerdock').querySelector('tbody').innerHTML;
  for (const i of view.shown) {
    const row = html.split('<tr ').find(r => r.startsWith(`data-row="${i}"`)), last = row.match(/<td class="num">([^<]*)<\/td><\/tr>/)[1];
    if (!view.standing.includes(i)) { assert.equal(last, 'fallen'); continue; }
    const left = core.falls(view.uses.below, view.standing, i).length - 1;
    assert.equal(last, left ? String(left) : 'nothing');
  }
  assert.ok(view.standing.some(i => core.falls(view.uses.below, view.shown, i).length > core.falls(view.uses.below, view.standing, i).length));
});

test('there are as many pieces as the computer can move, and what it managed is remembered', () => {
  // `ms` between pictures once there are more than `most` pieces, and `heap` as `weigh` gives it.
  const run = (heap, most = Infinity, ms = 40) => {
    const p = page(), { view, tower } = p, peaks = [];
    tower.show(); view.heap = heap; view.gauge = null;
    for (let k = 0; k < 2; k++) {
      let peak = 0; tower.pull(idx.get(presets[0].pull));
      const take = view.sim.take; view.sim.take = m => take({ ...m, cost: heap * m.moving ** view.power * view.sim.span * 60 });
      for (let t = 0; t < 2000 && view.sim;) { const d = view.sim.bodies > most ? ms : 1000 / 60; t += Math.min(d, 34); p.frames(1, d, Infinity); if (view.sim) peak = Math.max(peak, view.sim.bodies); }
      peaks.push(peak); tower.reset(); for (let n = 0; n < 300 && view.back; n++) p.frames(1, 1000 / 60, Infinity);
    }
    return peaks;
  };
  const quick = run(.0004), heavy = run(.0016), late = run(.0004, 350);
  assert.ok(quick[0] > 500, 'quick ' + quick);
  assert.ok(heavy[0] < 330 && heavy[1] < 330, 'heavy ' + heavy);
  assert.ok(late[1] < quick[1] * .8, 'late ' + late + ' against ' + quick);
  assert.ok(core.weigh(script) > 0);
});

// A worker whose answers wait until they are fetched, as they do in a browser.
function threaded(p) {
  const { context } = p, mail = [];
  context.setTimeout = () => 0; context.clearTimeout = () => {};
  context.Worker = function (file) {
    const inside = { postMessage: data => mail.push(() => this.onmessage({ data })), performance, fetch: async () => ({ ok: false }),
      importScripts: (...f) => { for (const k of f) if (k.includes('planck.min')) inside.planck = context.planck; else vm.runInContext(read(k), inside); } };
    vm.createContext(inside); this.terminate = () => {};
    this.postMessage = m => mail.push(() => inside.onmessage({ data: structuredClone(m) }));
    vm.runInContext(read(file), inside);
  };
  return async () => { while (mail.length) mail.shift()(); for (let k = 0; k < 5; k++) await null; };
}

test('a block let go while a step is on its way is judged by the answer to it', async () => {
  const run = async (dx, frames) => {
    const p = page(), { view, tower } = p, deliver = threaded(p); tower.show(); await deliver();
    const at = p.where(idx.get(presets[0].pull)), to = x => ({ clientX: at.clientX + x, clientY: at.clientY });
    p.send('pointerdown', at); p.send('pointermove', to(dx));
    for (let k = 0; k < frames; k++) { p.frames(1); await deliver(); }
    // One more step goes out, and the pointer is let go before anything comes back.
    p.frames(1); assert.ok(view.sim.busy); const out = view.sim.out;
    p.send('pointerup', to(dx)); if (!out) assert.ok(view.sim, 'nothing is decided yet');
    await deliver(); return { out, pulled: view.past.length, back: !!view.back };
  };
  assert.deepEqual(await run(12, 12), { out: false, pulled: 0, back: true });
  // Somewhere along a long drag the block comes out in exactly that last step.
  let met = false;
  for (let k = 0; k < 40 && !met; k++) { const r = await run(260, k); assert.equal(r.pulled === 1, !r.back); met = !r.out && r.pulled === 1; if (r.out) break; }
  assert.ok(met);
});

test('physics that answers every second picture is not taken for slow drawing', async () => {
  const p = page(), { view, tower } = p, deliver = threaded(p); tower.show(); await deliver();
  tower.pull(idx.get(presets[0].pull)); view.drawn = 400;
  for (let k = 0; k < 420 && view.sim; k++) { p.frames(1, 1000 / 120, Infinity); if (k < 60 || k % 2) await deliver(); }
  assert.ok(view.sim && view.sim.bodies > 100); assert.ok(view.drawn >= 400, 'drawn ' + view.drawn);
});

test('a collapse that is cut short still corrects the estimate, and zooming starts new sheets', () => {
  const p = page(), { view, tower } = p; tower.show(); tower.pull(idx.get(presets[0].pull)); p.frames(80);
  const sheets = view.sim.atlas; assert.ok(sheets); view.z *= 1.1; p.frames(1); assert.notEqual(view.sim.atlas, sheets);
  view.peak = view.heap * 1.5; const peak = view.peak; tower.undo(); assert.equal(view.heap, peak);
});

engines('rubble is set in place only on what cannot slip away', E => {
  const plan = { slabs: [{ id: 1, x: 0, y: 19, w: 200, h: BLOCK }, { id: 2, x: 0, y: 57, w: 120, h: BLOCK }], posts: [] };
  const sim = world(E, plan, { breaks: true }), [low, top] = sim.parts; top.front = true;
  for (let k = 0; k < 90; k++) sim.step(1 / 60);
  assert.ok(!low.set && !top.set, 'the one below can still move');
  low.front = true; for (let k = 0; k < 90; k++) sim.step(1 / 60);
  assert.ok(low.set && top.set); assert.ok(sim.still());
});

// A worker whose answers wait until they are fetched, as they do in a browser.
function threaded(p) {
  const { context } = p, mail = [];
  context.setTimeout = () => 0; context.clearTimeout = () => {};
  context.Worker = function (file) {
    const inside = { postMessage: data => mail.push(() => this.onmessage({ data })), performance, fetch: async () => ({ ok: false }),
      importScripts: (...f) => { for (const k of f) if (k.includes('planck.min')) inside.planck = context.planck; else vm.runInContext(read(k), inside); } };
    vm.createContext(inside); this.terminate = () => {};
    this.postMessage = m => mail.push(() => inside.onmessage({ data: structuredClone(m) }));
    vm.runInContext(read(file), inside);
  };
  return async () => { while (mail.length) mail.shift()(); for (let k = 0; k < 5; k++) await null; };
}

test('a block let go while a step is on its way is judged by the answer to it', async () => {
  const run = async (dx, frames) => {
    const p = page(), { view, tower } = p, deliver = threaded(p); tower.show(); await deliver();
    const at = p.where(idx.get(presets[0].pull)), to = x => ({ clientX: at.clientX + x, clientY: at.clientY });
    p.send('pointerdown', at); p.send('pointermove', to(dx));
    for (let k = 0; k < frames; k++) { p.frames(1); await deliver(); }
    // One more step goes out, and the pointer is let go before anything comes back.
    p.frames(1); assert.ok(view.sim.busy); const out = view.sim.out;
    p.send('pointerup', to(dx)); if (!out) assert.ok(view.sim, 'nothing is decided yet');
    await deliver(); return { out, pulled: view.past.length, back: !!view.back };
  };
  assert.deepEqual(await run(12, 12), { out: false, pulled: 0, back: true });
  // Somewhere along a long drag the block comes out in exactly that last step.
  let met = false;
  for (let k = 0; k < 40 && !met; k++) { const r = await run(260, k); assert.equal(r.pulled === 1, !r.back); met = !r.out && r.pulled === 1; if (r.out) break; }
  assert.ok(met);
});

test('physics that answers every second picture is not taken for slow drawing', async () => {
  const p = page(), { view, tower } = p, deliver = threaded(p); tower.show(); await deliver();
  tower.pull(idx.get(presets[0].pull)); view.drawn = 400;
  for (let k = 0; k < 420 && view.sim; k++) { p.frames(1, 1000 / 120, Infinity); if (k < 60 || k % 2) await deliver(); }
  assert.ok(view.sim && view.sim.bodies > 100); assert.ok(view.drawn >= 400, 'drawn ' + view.drawn);
});

test('a collapse that is cut short still corrects the estimate, and zooming starts new sheets', () => {
  const p = page(), { view, tower } = p; tower.show(); tower.pull(idx.get(presets[0].pull)); p.frames(80);
  const sheets = view.sim.atlas; assert.ok(sheets); view.z *= 1.1; p.frames(1); assert.notEqual(view.sim.atlas, sheets);
  view.peak = view.heap * 1.5; const peak = view.peak; tower.undo(); assert.equal(view.heap, peak);
});

test('rubble is set in place only on what cannot slip away', () => {
  const plan = { slabs: [{ id: 1, x: 0, y: 19, w: 200, h: BLOCK }, { id: 2, x: 0, y: 57, w: 120, h: BLOCK }], posts: [] };
  const sim = world(planck, plan, { breaks: true }), [low, top] = sim.parts; top.front = true;
  for (let k = 0; k < 90; k++) sim.step(1 / 60);
  assert.ok(!low.set && !top.set, 'the one below can still move');
  low.front = true; for (let k = 0; k < 90; k++) sim.step(1 / 60);
  assert.ok(low.set && top.set); assert.ok(sim.still());
});

test('the physics runs in a worker, and in the page where there is none', async () => {
  const run = async (broken, load) => {
    const p = page(), { view, tower, context } = p, mail = [];
    const planckHere = context.planck; let ended = false, worker;
    context.setTimeout = () => 0; context.clearTimeout = () => {};
    context.Worker = function (file) {
      worker = this;
      const post = data => mail.push(() => { if (!ended) this.onmessage({ data }); });
      const inside = { postMessage: post, performance, importScripts: (...f) => { for (const k of f) if (k.includes('planck.min')) inside.planck = planckHere; else vm.runInContext(read(k), inside); }, WebAssembly, fetch: load };
      vm.createContext(inside);
      this.postMessage = m => mail.push(() => inside.onmessage({ data: structuredClone(m) }));
      this.terminate = () => { ended = true; };
      if (broken) mail.push(() => this.onerror({}));
      else vm.runInContext(read(file), inside);
    };
    const deliver = async () => { while (mail.length) mail.shift()(); for (let k = 0; k < 5; k++) await null; };
    tower.show();
    tower.pull(idx.get(presets[0].pull)); // nothing to run it yet, so it is immediate
    assert.ok(!view.sim); tower.undo();
    await deliver();
    // The engine in Rust is a larger file. Until it is there, and where it cannot run, the other one serves.
    if (!broken) assert.equal(view.gauge.name, 'planck');
    for (let k = 0; k < 400 && !broken && load === arrives && view.gauge.name !== 'rapier'; k++) { await new Promise(r => setTimeout(r, 10)); await deliver(); }
    tower.pull(idx.get(presets[0].pull));
    assert.ok(view.sim); assert.equal(view.engine, load === arrives && !broken ? 'rapier' : 'planck');
    if (load !== arrives) return;
    // Whole pictures from the first one on, also before the worker has answered.
    assert.equal([...view.sim.now.at].filter(x => x === x).length, 3 * view.sim.parts.filter(q => q.loose).length);
    for (let k = 0; k < 70; k++) { p.frames(1); await deliver(); }
    assert.ok(view.sim.bodies > 60 && view.sim.out);
    assert.equal(view.sim.now.at.length, 3 * view.sim.parts.length);
    if (!broken) {
      // Late answers do not hold up the page, and a worker that stops is replaced.
      const time = view.sim.time; p.frames(3); assert.equal(view.sim.time, time);
      await deliver();
      worker.onerror({}); assert.ok(!view.sim); assert.ok(ended);
      tower.reset(); for (let k = 0; k < 200 && view.back; k++) p.frames(1);
      tower.pull(idx.get(presets[0].pull)); p.frames(1); assert.ok(view.sim.time > 0, 'goes on in the page');
    }
    for (let k = 0; k < 400 && view.sim; k++) { p.frames(1); await deliver(); }
    assert.ok(!view.sim);
    assert.match(view.last, /It broke into [\d,]+ pieces\.$/);
    return view;
  };
  const arrives = async () => ({ ok: true, arrayBuffer: async () => wasm() }), missing = async () => ({ ok: false, status: 404 }), garbled = async () => ({ ok: true, arrayBuffer: async () => new Uint8Array(9) });
  for (const [broken, load] of [[false, arrives], [false, missing], [false, garbled], [true, arrives]]) { const view = await run(broken, load); if (view) assert.equal(view.standing.length, view.shown.length - goes(presets[0])); }
});

engines('rubble at rest is set in place, wakes when it is struck, and goes on breaking while there is time', E => {
  const t = presets[2], links = supports(nodes, t.shown), plan = layout(t.shown, links.edges, WIDE);
  const run = (total, seconds) => {
    const sim = collapse(E, plan, t.shown, idx.get(t.pull), links.below, { wall: 545, auto: 1, total }), at = [];
    let most = 0;
    for (let k = 0; k < 60 * seconds; k++) { sim.step(1 / 60); most = Math.max(most, sim.moving()); if (k % 60 === 59) at.push(sim.bodies()); }
    // The count kept is the true one, and nothing that has been set hangs in the air.
    const live = sim.parts.filter(q => q.loose && !q.gone);
    assert.equal(sim.moving(), live.filter(q => !q.set).length);
    const before = live.filter(q => q.set).map(q => [q, sim.pose(q).y]);
    assert.ok(before.length > 100, 'set ' + before.length);
    for (const [q] of before) if (q.set) sim.wake(q);
    for (let k = 0; k < 30; k++) sim.step(1 / 60);
    const sunk = before.filter(([q, y]) => !q.gone && y - sim.pose(q).y > 12).length;
    assert.ok(sunk < before.length * .03, sunk + ' of ' + before.length + ' were left hanging');
    return { at, most, sim };
  };
  const free = run(2000, 7), full = run(260, 4);
  assert.ok(free.at[6] > free.at[2] * 1.3, 'it goes on: ' + free.at);
  assert.ok(free.most < 260 * 1.3, 'moving at once: ' + free.most);
  assert.ok(full.sim.bodies() < 275, 'in all: ' + full.sim.bodies());
});

engines('nothing sinks through the ground, or out past the walls', E => {
  for (const [t, most] of E.name === 'rapier' ? [[presets[0], 260], [presets[2], 260], [presets[6], 2500]] : [[presets[0], 260], [presets[2], 260]]) {
    const links = supports(nodes, t.shown), plan = layout(t.shown, links.edges, WIDE);
    const sim = collapse(E, plan, t.shown, idx.get(t.pull), links.below, { wall: 545, auto: 1, most, total: 4000 });
    for (let k = 0; k < 230; k++) {
      sim.step(1 / 60); if (k % 5) continue;
      // A splinter that strikes at full speed can be a few px in for one step before it is pushed out.
      for (const q of sim.parts) if (q.loose && !q.gone) { const at = sim.pose(q); assert.ok(at.y > -5 && Math.abs(at.x) < 550, at.x + ', ' + at.y); }
    }
  }
});

test('with reduced motion a pull is immediate', () => {
  const p = page(1100, { still: true });
  p.tower.show(); p.tower.pull(idx.get(presets[0].pull));
  assert.ok(!p.view.sim); assert.equal(p.view.standing.length, p.view.shown.length - goes(presets[0]));
  p.key('u'); assert.equal(p.view.standing.length, p.view.shown.length);
});

test('with reduced motion a block dragged clear is pulled at once, and a short drag does nothing', () => {
  const p = page(1100, { still: true }), { view, tower } = p;
  tower.show();
  const at = p.where(idx.get(presets[0].pull)), n = view.shown.length, to = dx => ({ clientX: at.clientX + dx, clientY: at.clientY });
  const drag = (dx, end) => { p.send('pointerdown', at); p.send('pointermove', to(dx / 2)); p.send('pointermove', to(dx)); p.send(end, to(dx)); };
  drag(12, 'pointerup'); assert.equal(view.standing.length, n);
  drag(100, 'pointercancel'); assert.equal(view.standing.length, n);
  drag(100, 'pointerup');
  assert.ok(!view.sim); assert.equal(view.past.length, 1);
  assert.equal(view.standing.length, n - goes(presets[0]));
});

test('only the results shown have numbers, however narrow the page', () => {
  const p = page(320), { view, tower } = p;
  for (const t of [presets[0], presets[3]]) {
    tower.open(t.tops[0]); tower.show();
    assert.ok(view.shown.length < t.shown.length, 'some are left out');
    assert.deepEqual([...view.no.keys()].sort((a, b) => a - b), [...view.shown].sort((a, b) => a - b), t.title);
    for (const i of view.shown) for (const m of tower.note(i).match(/\d+/g) || []) assert.ok(+m <= view.shown.length || /more/.test(tower.note(i)));
  }
});

test('drawing the controls again keeps the keyboard where it was', () => {
  const p = page(1100, { still: true }), { tower, context } = p, dock = p.element('towerdock'), seen = [];
  const control = (act, disabled) => ({ tagName: 'BUTTON', dataset: { tower: act }, disabled, getAttribute: () => null, focus() { seen.push(act); } });
  let now = [];
  tower.show();
  dock.contains = q => now.includes(q); dock.querySelectorAll = () => now;
  p.element('towercanvas').focus = () => seen.push('tower');
  const press = (act, after) => { context.document.activeElement = control(act, false); let first = true;
    dock.contains = () => first && !(first = false); now = [control('pull', true), control('undo', after)]; tower.select(-1); };
  press('undo', false); assert.deepEqual(seen, ['undo']);
  press('undo', true); assert.deepEqual(seen, ['undo', 'tower'], 'a button that is off hands over to the tower');
});

test('a tower keeps its state when the reader leaves and comes back, and any result can be a root', () => {
  const p = page(), { tower, view, context } = p;
  tower.show(); tower.pull(idx.get(presets[0].pull)); p.frames(20);
  const left = view.standing.length;
  tower.hide(); context.state.layout = 'grid'; assert.ok(!view.sim);
  context.state.layout = 'tower'; tower.show(); assert.equal(view.standing.length, left);
  tower.open('PhyslibColdAtoms.hasSum_log');
  assert.equal(view.shown.length, 1); assert.equal(view.past.length, 0);
  assert.match(p.element('heading').innerHTML, /one result, which uses nothing else/);
  tower.open('No.such.result');
  assert.equal(view.missing, 'No.such.result'); assert.equal(view.shown.length, 0);
  assert.match(p.element('heading').innerHTML, /No result named/);
  tower.open(presets[1].tops[0]);
  assert.match(p.element('heading').innerHTML, new RegExp('a sample: ' + view.shown.length + ' of the'));
});

test('the page loads the view, and the physics only when it is opened', () => {
  const html = read('index.html');
  assert.ok(html.indexOf('tower-core.js') < html.indexOf('"tower.js"') && html.indexOf('"tower.js"') < html.indexOf('"app.js"'));
  assert.doesNotMatch(html, /planck/);
  assert.doesNotMatch(html, /tower-physics/);
  assert.match(read('vendor/planck.min.js').slice(0, 2500), /MIT license/);
  assert.match(read('notices/tower-physics.txt'), /rapier2d/);
  assert.match(read('proofs.js'), /\['tower','Tower'\]/);
  // The dots of the other views must not be drawn over the tower while the tabs change.
  assert.match(read('motion.js'), /chart=!el\('board'\)\.hidden&&state\.layout!=='tower'/);
});

test('a pull brings the foot of a tall tower into view, and a drag does not scroll', () => {
  const p = page(), { tower, context } = p, moves = [];
  tower.show();
  const stage = context.el('stage');
  stage.getBoundingClientRect = () => ({ left: 0, top: 400, bottom: 1300, right: 1100 });
  context.window.innerHeight = 900; context.window.scrollBy = o => moves.push(o.top);
  tower.pull(idx.get(presets[0].pull));
  assert.deepEqual(moves, [392]);
  p.key('r'); p.frames(400);
  stage.getBoundingClientRect = () => ({ left: 0, top: 20, bottom: 700, right: 1100 });
  tower.pull(idx.get(presets[0].pull));
  assert.equal(moves.length, 1);
});
