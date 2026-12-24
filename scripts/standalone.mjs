import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { build } from 'vite'
import { mkdirSync } from 'node:fs'

const target = resolve(process.argv[2] || 'dist/FORM Preview.html')
const asset = (file, mime) => 'data:' + mime + ';base64,' + readFileSync('public/' + file).toString('base64')
const images = {}
for (const folder of ['collection', 'images']) {
  for (const name of readdirSync('public/' + folder)) {
    const ext = name.split('.').pop().toLowerCase()
    if (!['jpeg','jpg','webp','png','avif'].includes(ext)) continue
    const file = folder + '/' + name
    images['/' + file] = asset(file, 'image/' + (ext === 'jpg' ? 'jpeg' : ext))
  }
}

// Only change media at render time, so saved boards keep their small image paths.
function previewSource(code, id) {
  if (!id.includes('/src/') || !/\.tsx?$/.test(id)) return
  if (id.endsWith('/App.tsx')) {
    code = code.replaceAll('BrowserRouter', 'HashRouter')
      .replace('href="#main"', 'href="#main" onClick={e=>{e.preventDefault();document.getElementById("main")?.focus()}}')
      .replace('<main id="main">', '<main id="main" tabIndex={-1}>')
  }
  code = code.replaceAll('window.location.origin', '(window.location.href.split("#")[0]+"#")')
    .replace(/((?:image|img)\.src = )(\w+)$/gm, '$1window.formImage($2)')
  if (!id.endsWith('.tsx') || !code.includes('src=')) return code
  return code.replace(/\bsrc=\{([^{}]+)\}/g, 'src={window.formImage($1)}')
}
const result = await build({
  base: './',
  logLevel: 'error',
  plugins: [{name:'local-preview', enforce:'pre', transform:previewSource}],
  build: {
    write:false, copyPublicDir:false, cssCodeSplit:false, assetsInlineLimit:1000000,
    modulePreload:false, rolldownOptions:{output:{codeSplitting:false}},
  },
})
const files = [result].flat().flatMap(r=>r.output)
const chunks = files.filter(f=>f.type==='chunk')
if (chunks.length !== 1) throw Error('Expected one script, got ' + chunks.length)
const js = chunks[0].code.replace(/<\/script/gi, '<\\/script')
const css = files.find(f=>f.fileName.endsWith('.css')).source
  .replaceAll(/url\(["']?[^)]*dm-sans-latin\.woff2["']?\)/g, ()=>'url('+asset('fonts/dm-sans-latin.woff2','font/woff2')+')')
const html = readFileSync('index.html','utf8')
  .replace('/favicon.svg',asset('favicon.svg','image/svg+xml'))
  .replace('</head>',()=>'<style>'+css+'</style></head>')
  .replace('<script type="module" src="/src/main.tsx"></script>',()=>
    '<script>const photos='+JSON.stringify(images)+';window.formImage=v=>photos[v]??v;</script>\n<script type="module">'+js+'</script>')
mkdirSync(resolve(target, '..'), {recursive:true})
writeFileSync(target, html)
console.log(target, html.length, 'bytes;',Object.keys(images).length,'images')