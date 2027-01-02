"""Refresh the explorer's compiled library data without changing existing bookmark IDs."""

import argparse
import csv
import json
import math
from pathlib import Path
import re
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
DATA = HERE.parent / 'site/explorer/data'
CHUNK = 180
EXTERNAL = {
    'Physlib': 6, 'PhyslibAlpha': 6, 'QuantumInfo': 6, 'TauCeti': 7,
    'MaxwellLean': 8, 'MaxwellHelmholtz': 9, 'Mathlib': 12,
    'Init': 13, 'Lean': 13, 'Std': 13, 'Batteries': 14, 'Aesop': 15,
}


def local(index):
    """The IDs of our own libraries, in the order of the counts in flow.json."""
    return [i for i, r in enumerate(index['repos']) if r['status'] == 'Local']


def read(key):
    return json.loads((DATA / f'{key}.json').read_text(encoding='utf-8'))


def write(dest, key, data):
    path = dest / f'{key}.json'
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, separators=(',', ':'), ensure_ascii=False), encoding='utf-8')


def git(repo, *args):
    return subprocess.check_output(['git', '-C', repo, *args], text=True).strip()


def collect(parent, index, chosen):
    """Take the public declaration list from each chosen library's compiled manual."""
    entries = {}
    changed = set()
    for lib in chosen:
        repo = index['repos'][lib]
        root = parent / repo['repo'].split('/')[1]
        if git(root, 'status', '--porcelain', '--', 'docs', '*.lean', 'lean-toolchain',
               'lake-manifest.json', 'lakefile.toml'):
            raise ValueError(f'Uncommitted inputs in {root}')
        if (root / 'lean-toolchain').read_text().strip().split(':v')[-1] != repo['lean']:
            raise ValueError(f'Unexpected Lean toolchain in {root}')
        versions = {p['name']: p.get('rev') for p in
                    json.loads((root / 'lake-manifest.json').read_text())['packages']}
        if not {'Physlib', 'mathlib'} <= versions.keys():
            raise ValueError(f'Missing shared dependency pins in {root}')
        for package, i in [('Physlib', 6), ('mathlib', 12), ('TauCeti', 7),
                           ('MaxwellLean', 8), ('maxwell_helmholtz', 9)]:
            if package in versions and versions[package] != index['repos'][i]['rev']:
                raise ValueError(f'Review upstream {package} changes before refreshing {root}')
        for path, sha in repo['reviewed'].items():
            if git(root, 'rev-parse', 'HEAD:' + path) != sha:
                raise ValueError(f'Review the new licence for {root}')
        # A library that is new to the map has no earlier revision to compare with.
        if repo['rev']:
            diff = git(root, 'diff', '--name-only', repo['rev'], 'HEAD', '--', '*.lean', 'docs/*.md')
            changed.update((lib, f) for f in diff.splitlines())
        repo['rev'] = git(root, 'rev-parse', 'HEAD')
        with (root / 'docs/declarations.tsv').open(encoding='utf-8') as file:
            for row in csv.DictReader(file, delimiter='\t', quoting=csv.QUOTE_NONE):
                name = row['name']
                if name in entries:
                    raise ValueError(f'Duplicate declaration: {name}')
                entries[name] = (lib, root, row)
    for name, lib, _, m, *_ in index['nodes']:
        if lib in chosen and index['modules'][m] != 'Combined' and name not in entries:
            raise ValueError(f'{name} retired: review its bookmarks before refreshing')
    if (5, 'interop/combined/Combined.lean') in changed:
        raise ValueError('Review the curated Combined records before refreshing')
    return entries, changed


def export(names, known, modules):
    """Read lines, axioms and dependency edges from the built project."""
    if not names:
        return {}
    with tempfile.TemporaryDirectory() as tmp:
        wanted, baseline, output = (Path(tmp) / f for f in ('wanted', 'baseline', 'records'))
        wanted.write_text(''.join(n + '\n' for n in names), encoding='utf-8')
        baseline.write_text(''.join(n + '\n' for n in known), encoding='utf-8')
        subprocess.run(['lean', '--run', HERE / 'Export.lean', wanted, baseline, output,
                        *modules], check=True)
        with output.open(encoding='utf-8') as file:
            return {row[0]: row[1:] for row in map(json.loads, file)}


def details(page, name, kind):
    """AgentDocs prints a declaration's signature and explicit hypotheses."""
    section = page.split(f'### `{name}`\n', 1)[1].split('\n### ', 1)[0]
    prefix = f'{kind} {name}'
    for code in section.split('```lean\n')[1:]:
        signature, marker, after = code.partition('\n```')
        if marker and signature.startswith(prefix) and signature[len(prefix):][:1] in ' .:{\n':
            block = after.split('\nHypotheses:\n', 1)
            hyps = re.findall(r'^- `(.*)`$', block[1].strip().split('\n\n')[0], re.M) if len(block) > 1 else []
            return signature, hyps
    raise ValueError(f'Missing Lean statement for {name}')


def area(module):
    field = module.split('.')[1]
    return {'BoseGas': 'Ideal Bose gas', 'AtomicPhysics': 'Atomic physics',
            'Dynamics': 'Quantum dynamics' if module.startswith('PhyslibQuantumMechanics') else 'Dynamics',
            'FrequencyComb': 'Frequency combs', 'Ensembles': 'Statistical ensembles',
            'Condensate': 'Condensates', 'DiluteGas': 'Dilute gases',
            'TimeOfFlight': 'Time of flight', 'ManyParticles': 'Many-particle states',
            'Quantum': 'Quantum thermodynamics', 'Sources': 'Photon statistics',
            'LinearOptics': 'Linear optics', 'LinearAlgebra': 'Linear algebra',
            'NumericalAnalysis': 'Numerical analysis'}.get(field, field)


def add_entries(index, records, areas, positions, entries, wanted, exported):
    """Keep earlier IDs stable, so all curated proof groups keep their meaning."""
    modules, nodes = index['modules'], index['nodes']
    ids = {n[0]: i for i, n in enumerate(nodes)}
    counts = {lib: sum(p[0] == lib for p in positions) for lib in local(index)}
    occupied = {tuple(p[:3]) for p in positions}
    pages = {}
    for name in wanted:
        lib, root, entry = entries[name]
        mod, line, kind, _, axioms = exported[name]
        if not line or mod.replace('.', '/') + '.lean' != entry['source'] or kind != entry['kind']:
            raise ValueError(f'Documentation disagrees with the compiled module for {name}')
        if mod not in modules:
            modules.append(mod)
            areas.append(area(mod))
        path = root / entry['page']
        if path not in pages:
            pages[path] = path.read_text(encoding='utf-8')
        sig, hyps = details(pages[path], name, kind)
        if name not in ids:
            ids[name] = len(nodes)
            nodes.append([name, lib, kind, 0, '', '', line, False])
            records.append({})
            # A low-discrepancy sequence fills each existing library's unit disc.
            rank = counts[lib]
            radius = 990 * math.sqrt((rank * math.sqrt(2)) % 1)
            angle = rank * math.pi * (3 - math.sqrt(5))
            point = (lib, round(radius * math.cos(angle)), round(radius * math.sin(angle)))
            while point in occupied:
                point = (lib, point[1] + 1, point[2])
            occupied.add(point)
            positions.append([*point, rank])
            counts[lib] += 1
        i = ids[name]
        nodes[i][2:5] = [kind, modules.index(mod), entry['summary']]
        nodes[i][6] = line
        records[i].update(path=entry['source'], statement=sig, ax=','.join(axioms))
        records[i].pop('hypotheses', None)
        if hyps:
            records[i]['hypotheses'] = hyps
    return ids


def update_foundations(foundation, exported, owners):
    rows, modules, kinds = (foundation[k] for k in ('rows', 'modules', 'kinds'))
    ids = {r[0]: i for i, r in enumerate(rows)}
    mids = {m: i for i, (m, _) in enumerate(modules)}
    for name in exported:
        if name not in ids:
            ids[name] = len(rows)
            rows.append(None)
    for name, (module, line, kind, refs, _) in exported.items():
        if module not in mids:
            mids[module] = len(modules)
            modules.append([module, owners[module.split('.')[0]]])
        edges = []
        prev = 0
        for dst, mode in sorted((ids[n], mode) for n, mode in refs):
            edges.append(((dst - prev) << 3) | mode)
            prev = dst
        rows[ids[name]] = [name, mids[module], line, kinds.index(kind), edges]
    return ids


def graph(index, ids, foundation, fids, changed, previous):
    """Rebuild the library counts from the same direct references used by traces."""
    rows, modules, kinds = (foundation[k] for k in ('rows', 'modules', 'kinds'))
    edges = [e for e in index['edges'] if e[0] not in changed]
    place = {lib: k for k, lib in enumerate(local(index))}
    targets = {}
    shown = {(name, lib): use[1] for name, _, _, uses in previous['targets']
             for lib, use in zip(place, uses) if use}
    for i, (name, lib, kind, *_) in enumerate(index['nodes']):
        if lib not in place:
            continue
        j = 0
        links = {}
        for edge in rows[fids[name]][4]:
            j += edge >> 3
            dep, m, _, k, _ = rows[j]
            if modules[m][1] not in place:
                uses = targets.setdefault(dep, [m, kinds[k], [0] * len(place)])[2]
                # The example for a link stays as published while it still uses the target.
                # A new one is the first theorem, or the first entry without one.
                use = uses[place[lib]]
                if not use:
                    use = uses[place[lib]] = [0, i]
                elif i == shown.get((dep, lib)) or (kind == 'theorem' and use[1] != shown.get((dep, lib))
                                                    and index['nodes'][use[1]][2] != 'theorem'):
                    use[1] = i
                uses[place[lib]][0] += 1
            if i not in changed:
                continue
            if dep not in ids and kinds[k] in ('constructor', 'projection'):
                dep = dep.rpartition('.')[0]
            if dep in ids and ids[dep] != i:
                links[ids[dep]] = links.get(ids[dep], 0) | (edge & 3 if kind == 'theorem' else 1)
        edges.extend([i, j, bits] for j, bits in links.items())
    index['edges'] = sorted(edges)
    mods = sorted({m for m, _, _ in targets.values()}, key=lambda m: (modules[m][1], modules[m][0]))
    lookup = {m: i for i, m in enumerate(mods)}
    return {'mods': [modules[m] for m in mods],
            'targets': [[name, lookup[m], k, uses] for name, (m, k, uses) in
                        sorted(targets.items(), key=lambda item: (lookup[item[1][0]], item[0]))]}


def refresh(parent, dest, names, modules):
    index, areas, positions, foundation = map(read, ('index', 'areas', 'positions', 'foundations'))
    records = [r for i in range(0, len(index['nodes']), CHUNK) for r in read(f'records/{i // CHUNK}')]
    repos = {index['repos'][i]['repo'].split('/')[1]: i for i in local(index)}
    if set(names) - repos.keys():
        raise ValueError(f'Not a library on the map: {", ".join(set(names) - repos.keys())}')
    entries, changed = collect(parent, index, [repos[n] for n in names] or list(repos.values()))
    old = {n[0] for n in index['nodes']}
    wanted = [n for n, (lib, _, row) in entries.items()
              if n not in old or (lib, row['source']) in changed or (lib, row['page']) in changed]
    print(f'Refreshing {len(wanted)} of {len(entries)} documented declarations', flush=True)
    # Projections and constructors also carry source lines in the trace graph.
    companions = []
    for name, m, *_ in foundation['rows']:
        module, lib = foundation['modules'][m]
        if name not in entries and (lib, module.replace('.', '/') + '.lean') in changed:
            companions.append(name)
    exported = export(wanted + companions, (row[0] for row in foundation['rows']), modules)
    ids = add_entries(index, records, areas, positions, entries, wanted, exported)
    owners = {row['source'].split('/')[0]: lib for lib, _, row in entries.values()}
    fids = update_foundations(foundation, exported, {**EXTERNAL, **owners})
    flow = graph(index, ids, foundation, fids, {ids[n] for n in wanted}, read('flow'))
    for name, (lib, _, row) in entries.items():
        node = index['nodes'][ids[name]]
        if (node[1:3] != [lib, row['kind']] or records[ids[name]]['path'] != row['source']
                or name not in fids):
            raise ValueError(f'Stale entry for {name}')
    for name, data in (('index', index), ('positions', positions), ('areas', areas),
                       ('foundations', foundation), ('flow', flow)):
        write(dest, name, data)
    for i in range(0, len(records), CHUNK):
        write(dest, f'records/{i // CHUNK}', records[i:i + CHUNK])
    print(f"{len(ids)} nodes, {len(index['edges'])} links, {len(fids)} trace entries")


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('parent', type=Path, help='Parent of the compiled library checkouts')
    parser.add_argument('libraries', nargs='*', help='Repositories to refresh, all by default')
    parser.add_argument('--module', action='append', help='Built module to read, Combined by default')
    parser.add_argument('--dest', type=Path, default=DATA)
    args = parser.parse_args()
    refresh(args.parent, args.dest, args.libraries, args.module or ['Combined'])
