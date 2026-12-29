# Physlib Extensions

Explore eight Lean physics libraries in the [project site](https://tonyxtyan.github.io/physlib_Extensions/)
and six of them in the [theorem map](https://tonyxtyan.github.io/physlib_Extensions/map/). The libraries own their Lean
builds and reference manuals. This repository publishes a static snapshot of their relationships.

## Local checks

Use Node.js 22. The site needs no package installation, sibling checkouts or credentials.

```sh
node --test tests/theorem-map.test.cjs tests/tower.test.cjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

Open <http://127.0.0.1:8000/>. Tests check links under the actual project prefix, the proof records,
attribution files and bookmarks from earlier maps. They do not compile Lean or check compatibility
between current branches.

## The Tower

`site/map/tower.js` draws a theorem standing on the results it uses, at `#map/tower?root=<Lean name>`.
`tower-core.js` holds what does not need a page: which results to show, where they stand and how they
fall. A post joins a result to each result it needs. It is left out where a chain of other posts already
implies the use, and dashed where the use passes through results that are not shown. The rigid bodies
come from Box2D, through [planck.js](https://github.com/piqnt/planck.js) 1.4.2 (MIT licence, kept in
`vendor/planck.min.js`), which loads only when the Tower is opened. Falling pieces break when a blow
brings them more energy per unit of mass than `TOUGH * SIZE / d`, so larger pieces are weaker, and the
break keeps mass and momentum. Pieces can break again, down to about 9 px, and sooner where a blow cracked them. `TOUGH` is a chosen number, not a measured one. The towers offered first are the
list `TOWERS` at the top of `tower.js`, picked to be
tall and to have several separate routes from the top to the ground; check their Lean names when the snapshot changes.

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
came from portfolio commit `e9adbec`. The landing page lists all eight libraries. The map footer and
`site/map/data/index.json` record the source revisions of the six on the map.
[physlib_ClassicalMechanics](https://github.com/TonyXTYan/physlib_ClassicalMechanics) and
[physlib_MathematicalPhysics](https://github.com/TonyXTYan/physlib_MathematicalPhysics) are newer than the snapshot and
join the map when its data is next made.

Keep the files under `site/map/data/` together. Positions, edges, traces and records depend on
the same declaration order. Keep the licences and acknowledgements in `site/map/notices/`.
The separate `site/map/data.json` is the earlier four-library export, retained for readers and
bookmark tests. The portfolio's legacy generator produces only that format. This workflow
does not regenerate the six-library snapshot.
