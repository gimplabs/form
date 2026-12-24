// Package Expo's static web export into a portable preview with no server.
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve('dist/web')
const read = (file) => readFileSync(join(root, file), 'utf8')
const page = read('index.html')
  .replace('<title>FORM</title>', '<title>FORM — iOS Preview</title>')
  .replace(/<link rel="preload"[^>]+>/g, '')
  .replace(
    /<link rel="stylesheet" href="([^"]+)">/g,
    (_, path) => '<style>' + read(path) + '</style>',
  )
  .replace(/<script src="([^"]+)" defer><\/script>/g, (_, path) => {
    const js = read(path).replace(
      /"\/assets\/[\w/.-]+\.(webp|jpg|png)"/g,
      (url, ext) => {
        const data = readFileSync(join(root, JSON.parse(url))).toString(
          'base64',
        )
        return JSON.stringify(
          'data:image/' + (ext === 'jpg' ? 'jpeg' : ext) + ';base64,' + data,
        )
      },
    )
    return '<script>' + js.replace(/<\/script/gi, '<\\/script') + '</script>'
  })
if (
  page.includes('src="/_expo/') ||
  !page.includes('data:image/webp;base64,')
) {
  throw new Error(
    'Unexpected Expo web export format. Check the asset URLs before sharing.',
  )
}
const target = resolve(process.argv[2] || 'dist/FORM iOS Preview.html')
writeFileSync(target, page)
console.log('Preview written to ' + target)
