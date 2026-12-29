'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const site = path.join(__dirname, '../site');
const root = path.join(site, 'map');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const data = file => JSON.parse(read('data/' + file + '.json'));
const old = JSON.parse(read('data.json'));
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
  const docs = new Set(libraries.map(({repo}) => '/' + repo.split('/')[1] + '/'));
  const explorer = new URL('map/', home).href;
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
});

test('the map includes upstream traces, comparisons, audit source and notices', () => {
  for (const file of ['groups', 'pairs', 'flow', 'foundations']) {
    assert.ok(Object.keys(data(file)).length, file);
  }
  for (const file of ['data/VerifyAudit.lean', 'notices/Apache-2.0.txt', 'notices/Lean4EM.txt', 'notices/MaxwellLean.txt']) {
    assert.ok(read(file).trim(), file);
  }
});

test('all local records, trace edges and upstream counts refer to the same declarations', () => {
  const {rows, modules: sources, kinds} = data('foundations');
  const ids = new Map(rows.map(([name], i) => [name, i]));
  assert.equal(ids.size, rows.length);
  const positions = data('positions');
  assert.equal(new Set(positions.map(p => p.slice(0, 3).join(','))).size, nodes.length);
  const uses = new Map();
  let records;
  for (const [i, [name, lib, kind, m, , , line]] of nodes.entries()) {
    if (i % 180 === 0) records = data('records/' + i / 180);
    if (lib >= 6) continue;
    const record = records[i % 180];
    assert.ok(record.statement.includes(name), name);
    assert.equal(typeof record.ax, 'string', name);
    assert.equal(positions[i][0], lib, name);
    const [, mod, start, type, refs] = rows[ids.get(name)];
    assert.deepEqual(sources[mod], [modules[m], lib], name);
    assert.equal(start, line, name);
    assert.equal(kinds[type], kind, name);
    let dst = 0;
    for (const edge of refs) {
      dst += edge >>> 3;
      const [dep, source] = rows[dst];
      if (sources[source][1] < 6) continue;
      if (!uses.has(dep)) uses.set(dep, Array(6).fill(0));
      uses.get(dep)[lib]++;
    }
  }
  const {mods, targets} = data('flow');
  assert.equal(uses.size, targets.length);
  for (const [name, m, kind, counts] of targets) {
    const [, mod, , type] = rows[ids.get(name)];
    assert.deepEqual(mods[m], sources[mod], name);
    assert.equal(kind, kinds[type], name);
    assert.deepEqual(counts.map(use => use ? use[0] : 0), uses.get(name), name);
    counts.forEach((use, lib) => {
      if (use) assert.equal(nodes[use[1]][1], lib, name);
    });
    uses.delete(name);
  }
  assert.equal(uses.size, 0);
});
