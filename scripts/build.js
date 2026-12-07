import { copyFile } from 'node:fs/promises'
import { build } from 'vite'

await build()

// GitHub Pages serves the committed files at the root of main.
await copyFile('dist/index.html', 'index.html')
await copyFile('dist/THIRD-PARTY-LICENSES.md', 'THIRD-PARTY-LICENSES.md')
