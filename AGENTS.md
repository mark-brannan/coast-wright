# AGENTS.md

coast-wright draws GeoJSON coastlines and land onto a canvas, seam-aware,
through whatever projection the caller supplies. It is an npm package with no
runtime dependencies and no projection of its own:

- `lib/`: the library (`limn.js` strokes, `fill.js` fills, `letter.js` names).
- `test/`: the tests; `test/fixtures/` holds copies from `coastlines`, which
  are not edited here.
- `demo/`: the GitHub Pages demo; `scripts/build-demo.mjs` builds `_site/`.
- `docs/decisions.md`: the maintainer's answers.

```shell
npm test               # Node 20.1 or newer; needs no install or network
npm run format:check   # needs npm install; npm run format fixes it
npm run build:demo
```

No `package-lock.json` is committed. Tests assert geometry, not pixels, and a
seam or projection change comes with a case that fails without it. See
[CONTRIBUTING.md](CONTRIBUTING.md); its "rebase onto
`main`" is for human contributors, and an agent merges `main` into a PR branch
instead.

CI also calls shared workflows from
[mark-brannan/.github](https://github.com/mark-brannan/.github). A pull request
is titled `type(area): summary`, which release-please reads from the squash
commit.
