import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

// A second entry point for file://. No server, dynamic imports, CDN or service
// worker is required. Vite still processes the exact same shaders and CSS.
const root = fileURLToPath(new URL('../', import.meta.url))
const read = (name, encoding='utf8') => readFile(root + name, encoding)
const [bundle, template, icon, license, font] = await Promise.all([
  build({
    root,
    configFile: false,
    base: '/',
    build: {
      write: false,
      target: 'es2022',
      lib: {entry: 'src/main.ts', name: 'Luojia', formats: ['iife']},
      cssCodeSplit: false,
      minify: 'esbuild',
    },
  }),
  read('index.html'), read('public/mark.svg','base64'),
  read('node_modules/three/LICENSE'), read('public/font-license.txt'),
])
const output = (Array.isArray(bundle) ? bundle[0] : bundle).output
const script = output.find(chunk => chunk.type === 'chunk').code
let css = output.find(chunk => chunk.type === 'asset' && chunk.fileName.endsWith('.css')).source

const resources = ['campus.json','relief.bin','raster.wasm']
const files = await Promise.all(resources.map(async name => {
  const data = await read('public/data/' + name,'base64')
  return '<script id="embedded-' + name + '" type="application/octet-stream">' + data + '</script>'
}))
const types = {ttf:'font/ttf',webp:'image/webp',svg:'image/svg+xml'}
for(const [,path,ext] of css.matchAll(/url\(["']?\/?([\w.-]+\.(ttf|webp|svg))["']?\)/g)) {
  const b64=await read('public/'+path,'base64')
  css=css.replaceAll('/'+path,'data:'+types[ext]+';base64,'+b64)
}
if([...css.matchAll(/url\(["']?([^"')]+)/g)].some(match=>!match[1].startsWith('data:'))) {
  throw Error('发现未内嵌的样式资源')
}
const credits = '<script type="text/plain" id="licenses">Three.js\n' + license + '\n\nMa Shan Zheng\n' + font + '</script>'
const html = template
  .replace('./mark.svg','data:image/svg+xml;base64,'+icon)
  .replace('</head>',()=>'<style>'+css+'</style></head>')
  .replace(/<script type="module" src="\/src\/main.ts"><\/script>/,() =>
    files.join('\n')+'\n'+credits+'\n<script>'+script.replace(/<\/script/gi,'<\\/script')+'</script>')
if(!html.includes('embedded-raster.wasm')||html.includes('src="/src/main.ts"'))throw Error('离线入口生成失败')
await mkdir(root+'release',{recursive:true})
await writeFile(root+'release/Luojia.html',html)
console.log('已生成 release/Luojia.html（'+(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB）')
