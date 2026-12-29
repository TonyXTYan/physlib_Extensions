# Physlib Extensions

Explore six Lean physics libraries in the [project site](https://tonyxtyan.github.io/physlib_Extensions/)
and [theorem map](https://tonyxtyan.github.io/physlib_Extensions/map/). The libraries own their Lean
builds and reference manuals. This repository publishes a static snapshot of their relationships.

## Local checks

Use Node.js 22. The site needs no package installation, sibling checkouts or credentials.

```sh
node --test tests/theorem-map.test.cjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

Open <http://127.0.0.1:8000/>. Tests check links under the actual project prefix, the proof records,
attribution files and bookmarks from earlier maps. They do not compile Lean or check compatibility
between current branches.

## Deployment

The **Physlib Extensions Pages** workflow checks pull requests and pushes to `main`.
Only a manual run from `main` uploads and deploys `site/` through GitHub Pages.
The artifact root contains `index.html` and `map/`. GitHub supplies the `/physlib_Extensions/` prefix.

For the first release, check both public pages and a saved result before redirecting the old
`/lean/` and `/lean/map/` routes. Preserve the query string and fragment. The map keeps the
same browser storage keys on `tonyxtyan.github.io`.

## Snapshot

The original [portfolio pages](https://github.com/TonyXTYan/TonyXTYan.github.io/tree/e9adbeccf02e2e6818f9594f481c348e2114d03b/lean)
and [bookmark tests](https://github.com/TonyXTYan/TonyXTYan.github.io/blob/e9adbeccf02e2e6818f9594f481c348e2114d03b/tests/theorem-map.test.cjs)
came from portfolio commit `e9adbec`. The landing page lists all six libraries. The map footer and
`site/map/data/index.json` record their source revisions.

Keep the files under `site/map/data/` together. Positions, edges, traces and records depend on
the same declaration order. Keep the licences and acknowledgements in `site/map/notices/`.
The separate `site/map/data.json` is the earlier four-library export, retained for readers and
bookmark tests. The portfolio's legacy generator produces only that format. This workflow
does not regenerate the six-library snapshot.

## Refreshing the six-library data

Use Python 3.10 or later, Git and the Lean 4.36.0 environment of the built
[combined project](https://github.com/TonyXTYan/physlib_Electromagnetism/tree/main/interop).
Place clean, trusted checkouts of the six libraries and this repository in one directory.
Build the combined project against those exact checkouts and verify their generated
manuals before refreshing. Each checkout needs the Git history back to the previous
snapshot. From the parent directory run

```sh
(cd physlib_Electromagnetism/interop/combined && \
  lake env python3 ../../../physlib_Extensions/scripts/refresh.py ../../..)
(cd physlib_Extensions && node --test tests/theorem-map.test.cjs)
```

The refresh updates `site/map/data/` incrementally. It reads the compiled manuals
and asks Lean for source lines, axioms and dependencies of new or modified entries.
It also follows new upstream dependencies until they reach the existing trace graph.
The old declaration IDs, proof comparisons and external catalogue are preserved.
Retired names, changed upstream pins and changes to the combined example require
review before reuse of the existing snapshot. No deployment is triggered.
