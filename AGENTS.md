# Pele Studio

## Development

Edit the app in `src/`. With Node.js 24, run `npm ci` on a fresh checkout and `npm run dev` to preview changes. Keep interface copy focused on editing, previewing, and exporting diagrams.

## Updating the hosted app

GitHub Pages serves the root of `main` directly. The root `index.html` is the generated, standalone app.

1. After changing the app or its dependencies, run `npm run build` from the repository root.
2. Open the generated `index.html` in a browser and test the change.
3. Commit the source changes together with any updates to `index.html` and `THIRD-PARTY-LICENSES.md`. Push to `main` to publish.
4. Once the Pages deployment finishes, verify the change on the [live editor](https://bothomas.github.io/pele-studio/).

Documentation-only changes can be committed directly. Keep hosting instructions here and the **Use it** button in the README.
