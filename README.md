# Physlib Extensions

Explore eight Lean physics libraries in the [project site](https://tonyxtyan.github.io/physlib_Extensions/)
and six of them in the [theorem explorer](https://tonyxtyan.github.io/physlib_Extensions/explorer/). The libraries own their Lean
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

## Two looks

The circle at the top right of both pages opens a menu with the colours (System, Light, Dark) and the style (Modern,
Academic). `site/view.js` is that menu, and the same file as `scripts/docs_site.js` in physlib_ColdAtoms. `site/look.css`
and `site/explorer/look.css` have what a choice changes. In the dark the explorer is its light page turned over,
because the maps are drawn in fixed colours.

## The Tower

`site/explorer/tower.js` draws a theorem standing on the results it uses, at `#tower?root=<Lean name>`.
`tower-core.js` holds what does not need a page: which results to show, where they stand and how they
fall. A post joins a result to each result it needs. It is left out where a chain of other posts already
implies the use, and dashed where the use passes through results that are not shown. Falling pieces break when a blow
brings them more energy per unit of mass than `TOUGH * SIZE / d`, so larger pieces are weaker, and the
break keeps mass and momentum. Pieces can break again, and sooner where a blow cracked them.

The rigid bodies come from [Rapier](https://rapier.rs) 0.36.1, a physics engine in Rust. `tower-physics/` wraps it in a
few plain functions and compiles it to `site/explorer/vendor/tower-physics.wasm`; run `tower-physics/build.sh` after a change
there, and commit both. The **Tower physics** workflow then builds it again and compares. `tower-physics.js` calls it. A browser that cannot run it, or has not fetched it yet, uses Box2D
through [planck.js](https://github.com/piqnt/planck.js) 1.4.2 (MIT licence, in `vendor/planck.min.js`) and
`tower-planck.js`, which has the same functions. What breaks, and what a lost support brings down, is decided in
`tower-core.js` for both, and the tests hold both to the same checks. Neither is loaded before the Tower is opened.
Where the physics has to run in the page itself, it is always Box2D.

The physics runs in `tower-worker.js`, a thread of its own, and in the page where a browser has no workers. The page
only draws the latest positions it was sent. Each piece is drawn once and then only moved, and what stands still is
drawn once per collapse. How finely the stone splits follows the
computer, down to pieces about 3 px across: `limit` in `tower.js` sets how many pieces may move at once, by what it can manage without its pictures
coming late. The worker times a small heap of blocks when it starts, and every collapse corrects that. Rubble at rest is
set in place and costs nothing until something strikes it or what it lies on gives way. While there is time to spare,
cracked pieces go on coming apart, as cracked stone does under load, up to 4,000 pieces.

`TOUGH`, and the pace of that later cracking, are chosen numbers, not measured ones. The towers offered first are the
list `TOWERS` at the top of `tower.js`, picked to be
tall and to have several separate routes from the top to the ground; check their Lean names when the snapshot changes.

## Deployment

The **Physlib Extensions Pages** workflow checks pull requests and pushes to `main`.
Only a manual run from `main` uploads and deploys `site/` through GitHub Pages.
The artifact root contains `index.html`, `explorer/` and `map/`. GitHub supplies the `/physlib_Extensions/` prefix.
The explorer used to be at `map/`, which now only sends old links on. Links with `#map/` in them still open the same view.

For the first release, check both public pages and a saved result before redirecting the old
`/lean/` and `/lean/map/` routes. Preserve the query string and fragment. The map keeps the
same browser storage keys on `tonyxtyan.github.io`.

## Snapshot

The original [portfolio pages](https://github.com/TonyXTYan/TonyXTYan.github.io/tree/e9adbeccf02e2e6818f9594f481c348e2114d03b/lean)
and [bookmark tests](https://github.com/TonyXTYan/TonyXTYan.github.io/blob/e9adbeccf02e2e6818f9594f481c348e2114d03b/tests/theorem-map.test.cjs)
came from portfolio commit `e9adbec`. The landing page lists all eight libraries. The map footer and
`site/explorer/data/index.json` record the source revisions of the six on the map.
[physlib_ClassicalMechanics](https://github.com/TonyXTYan/physlib_ClassicalMechanics) and
[physlib_MathematicalPhysics](https://github.com/TonyXTYan/physlib_MathematicalPhysics) are newer than the snapshot and
join the map when its data is next made.

Keep the files under `site/explorer/data/` together. Positions, edges, traces and records depend on
the same declaration order. Keep the licences and acknowledgements in `site/explorer/notices/`.
The separate `site/map/data.json` is the earlier four-library export, retained for readers and
bookmark tests. The portfolio's legacy generator produces only that format. This workflow
does not regenerate the six-library snapshot.
