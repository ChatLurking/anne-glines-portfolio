// Runs after the client and server builds: puts the rendered page into dist/index.html.
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { render } from './dist-ssr/entry-server.js'

const file = 'dist/index.html'
const template = readFileSync(file, 'utf8')
if (!template.includes('<!--app-html-->')) throw new Error(`${file} has no <!--app-html--> slot`)

writeFileSync(file, template.replace('<!--app-html-->', render()))
rmSync('dist-ssr', { recursive: true, force: true })
console.log('prerendered', file)
