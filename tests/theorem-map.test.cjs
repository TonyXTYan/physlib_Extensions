'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const site = path.join(__dirname, '../site');
const root = path.join(site, 'explorer');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const data = file => JSON.parse(read('data/' + file + '.json'));
const old = JSON.parse(fs.readFileSync(path.join(site, 'map/data.json'), 'utf8'));
const {nodes, modules, edges} = data('index');
const results = nodes.map(([name, lib, , m]) => ({name, module: modules[m], ext: lib >= 6}));
const index = new Map(results.map(({name}, i) => [name, i]));
const resolve = vm.runInNewContext(read('bookmarks.js') + '\nmapBookmark');
const bookmark = key => resolve(encodeURIComponent(key), index, results);
const libraryOf = i => old.libraries[old.areas[old.files[i][0]][0]];

test('the explorer loads scripts, styles and records from the Pages directory', () => {
  for (const [, file] of read('index.html').matchAll(/(?:script defer src|link rel="stylesheet" href)="([^"]+)"/g)) {
    assert.match(file, /^[\w.-]+$/);
    assert.ok(read(file).length);
  }
  assert.equal(data('positions').length, nodes.length);
  assert.equal(data('areas').length, modules.length);
  assert.equal(index.size, nodes.length);
  for (const [i, j] of edges) assert.ok(nodes[i] && nodes[j]);
  for (let i = 0; i < nodes.length; i += 180) {
    const records = data('records/' + i / 180);
    assert.equal(records.length, Math.min(180, nodes.length - i));
    for (const r of records) assert.match(r.path, /\.lean$/);
  }
});

test('every former result opens its declaration or its pinned historical source', () => {
  let retired = 0;
  old.names.forEach((suffix, i) => {
    const lib = libraryOf(old.file[i]);
    const name = lib.root + '.' + suffix;
    const target = bookmark(name);
    assert.ok(target, name);
    if (target.archive) {
      const file = old.files[old.file[i]][1].replaceAll('.', '/');
      assert.equal(target.archive.name, name);
      assert.equal(target.archive.url.split('#')[0],
        'https://github.com/TonyXTYan/' + lib.repo + '/blob/' + lib.commit + '/' + lib.root + '/' + file + '.lean');
      assert.match(target.archive.url, /#L\d+$/);
      retired++;
    } else {
      const expected = index.has(name) ? name : suffix === 'ContDiffAt.twiceDiffAt' ? suffix : 'PhyslibStatisticalMechanics.' + suffix;
      assert.equal(results[target.result]?.name, expected, name);
    }
  });
  assert.equal(retired, 12);
  assert.equal(resolve('%E0', index, results), undefined);
});

test('old library, subject and module bookmarks still select the corresponding results', () => {
  for (const lib of old.libraries) assert.ok(bookmark('library-' + lib.root).items.size);
  for (const [i, area] of old.areas) assert.ok(bookmark('area-' + old.libraries[i].root + '.' + area).items.size);
  old.files.forEach(([, file], i) => {
    const name = libraryOf(i).root + '.' + file;
    const target = bookmark('file-' + name);
    assert.ok(target?.items.size, name);
    for (const entry of target.items) assert.equal(entry.module, target.name);
  });
});

test('the landing page and explorer work below the project prefix', () => {
  const libraries = data('index').repos.slice(0, 6);
  const home = 'https://tonyxtyan.github.io/physlib_Extensions/';
  // Newer than the snapshot: on the landing page, not on the map yet.
  const newer = ['physlib_ClassicalMechanics', 'physlib_MathematicalPhysics'];
  const docs = new Set([...libraries.map(({repo}) => repo.split('/')[1]), ...newer].map(name => '/' + name + '/'));
  const explorer = new URL('explorer/', home).href;
  const sitemap = fs.readFileSync(path.join(site, 'sitemap.xml'), 'utf8');
  const landing = fs.readFileSync(path.join(site, 'index.html'), 'utf8');
  for (const [page, url, next] of [[landing, home, explorer], [read('index.html'), explorer, home]]) {
    assert.ok(page.includes(`<link rel="canonical" href="${url}">`));
    assert.ok(sitemap.includes(`<loc>${url}</loc>`));
    const links = Array.from(page.matchAll(/(?:href|src)="([^"]+)"/g), m => new URL(m[1], url));
    assert.ok(links.some(link => link.href === next));
    for (const link of links) {
      if (link.origin !== new URL(home).origin || link.pathname === '/' || docs.has(link.pathname)) continue;
      assert.ok(link.href.startsWith(home), link.href);
      const target = path.join(site, link.pathname.slice(new URL(home).pathname.length));
      assert.ok(fs.existsSync(link.pathname.endsWith('/') ? path.join(target, 'index.html') : target), link.href);
    }
  }
  for (const lib of libraries) {
    assert.ok(landing.includes('https://github.com/' + lib.repo + '"'), lib.repo);
    assert.match(lib.rev, /^[a-f0-9]{40}$/);
  }
  for (const site of docs) assert.ok(landing.includes(`href="https://tonyxtyan.github.io${site}"`), site);
  for (const name of newer) {
    assert.ok(landing.includes(`https://github.com/TonyXTYan/${name}"`), name);
    assert.ok(landing.includes(`<td>${name}</td><td><code>${name.replace('physlib_', 'Physlib')}</code></td>`), name);
  }
});

test('the map includes upstream traces, comparisons, audit source and notices', () => {
  for (const file of ['groups', 'pairs', 'flow', 'foundations']) {
    assert.ok(Object.keys(data(file)).length, file);
  }
  for (const file of ['data/VerifyAudit.lean', 'notices/Apache-2.0.txt', 'notices/Lean4EM.txt', 'notices/MaxwellLean.txt']) {
    assert.ok(read(file).trim(), file);
  }
});

// The part of the page that reads and writes its address, with what it would open noted instead.
function address(hash) {
  const app = read('app.js'), code = app.slice(app.indexOf('function routeKey'), app.indexOf('function row('));
  const page = {
    URLSearchParams, location: { hash }, nodes: results.map((r, i) => ({ ...r, i, lib: 0 })), idx: index, repos: Array(13).fill({}), pairs: [],
    proofGroups: Array(9).fill({}), history: { replaceState: (a, b, to) => { page.location.hash = to; }, pushState: (a, b, to) => { page.location.hash = to; } },
    state: { view: 'map', method: 'graph', layout: 'grid', trace: -1, area: null, source: -1, compare: 0, sel: -1, towerRoot: '' },
    here: () => page.state.view === 'map' && page.state.method === 'list' ? 'list' : page.state.view,
    foundations: { active: () => page.state.layout === 'foundations' && page.state.view === 'map', query: () => page.asked, open(root, to) { page.asked = '?root=' + root + (to && '&to=' + to); page.state.layout = 'foundations'; } },
    flow: { open(search) { page.asked = String(search || '') && '?' + search; page.state.layout = 'foundations'; } },
    tower: { open(name) { page.state.towerRoot = name; } }, graph: {}, mapBookmark: resolve,
    inspect(i) { page.state.sel = i; }, closeInspector() {}, closeSearch() {}, resetFilters() {}, render() {}, listPage() {}
  };
  vm.runInNewContext(code + '\nthis.route=route;this.updateURL=updateURL;', page);
  page.route();
  const opened = page.location.hash;
  page.updateURL();
  return { ...page.state, opened, kept: page.location.hash };
}

test('every view has a short address, and the older links open the same view', () => {
  const name = results[0].name, tower = '?root=' + encodeURIComponent(name);
  const views = { grid: '', network: '/network', tower: '/tower', paths: '/paths', foundations: '/foundations', list: '/list', 'trace/3': '/trace/3' };
  for (const [now, before] of Object.entries(views)) for (const more of ['', now === 'tower' || now === 'foundations' ? tower : '?result=' + encodeURIComponent(name)]) {
    const fresh = address('#' + now + more), old = address('#map' + before + more);
    assert.equal(fresh.opened, '#' + now + more);
    assert.equal(fresh.kept, '#' + now + more);
    assert.deepEqual(old, fresh);
    assert.equal(fresh.view, 'map');
    assert.equal(now === 'list' ? fresh.method : now.startsWith('trace') ? 'trace' + fresh.trace : fresh.layout, now === 'trace/3' ? 'trace3' : now);
  }
  assert.equal(address('').layout, 'grid');
  assert.equal(address('#compare/2').compare, 2);
  assert.equal(address('#saved').view, 'saved');
  assert.equal(address('#' + encodeURIComponent(name)).sel, 0);
});

test('the old page sends its visitors on with the rest of their address', () => {
  const script = fs.readFileSync(path.join(site, 'map/index.html'), 'utf8').match(/<script>(.*)<\/script>/)[1];
  let to;
  vm.runInNewContext(script, { location: { search: '?a=1', hash: '#map/tower?root=x', replace: url => { to = url; } } });
  const home = 'https://tonyxtyan.github.io/physlib_Extensions/';
  assert.equal(new URL(to, home + 'map/').href, home + 'explorer/?a=1#map/tower?root=x');
});

test('no link in the page uses an older address', () => {
  for (const file of fs.readdirSync(root).filter(f => /\.(js|html)$/.test(f))) assert.doesNotMatch(read(file), /#map\b/, file);
});
