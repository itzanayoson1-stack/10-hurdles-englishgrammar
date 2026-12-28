// npm run portable creates a single local copy. No remote fonts or app server required.
import {readFile, writeFile, readdir} from 'node:fs/promises'
import {articleLinks} from '../src/components/whiteboard/links.js'
import {HURDLES} from '../src/data/hurdles.js'

const read = file => readFile(file,'utf8')
const inline = async (file,type) => 'data:' + type + ';base64,' + (await readFile(file)).toString('base64')
const safe = obj => JSON.stringify(obj,null,2).replaceAll('<','\\u003c')
const icon = path => inline('dist/'+path,'image/svg+xml')
const icons = {}
for (const {id} of HURDLES)
  icons[id] = await icon('hurdle-icons/hurdle-' + String(id).padStart(2,'0') + '-icon.svg')
let html = await read('dist/index.html')
const cssFile = html.match(/href="(\/assets\/[^"]+\.css)"/)[1]
const jsFile = html.match(/src="(\/assets\/[^"]+\.js)"/)[1]
const js = await read('dist' + jsFile)
let css = await read('dist' + cssFile)
for (const [,url] of css.matchAll(/url\(["']?(\/assets\/[^)'"]+\.woff2)["']?\)/g)) {
  css = css.replaceAll(url,await inline('dist'+url,'font/woff2'))
}
const fonts = 'dist/whiteboard-fonts/'
const licenses = [
  ...(await readdir(fonts)).sort().map(name=>fonts+name),
  ...['react','react-dom','scheduler','@vercel/analytics'].map(name=>'node_modules/'+name+'/LICENSE')
]
const notices = (await Promise.all(licenses.map(read))).join('\n')
const json = '<!-- 블로그 주소 · https로 시작하는 글 주소를 빈 따옴표에 넣으세요. -->\n' +
  '<script id="th-articles" type="application/json">\n'+safe(articleLinks)+'\n</script>'
html = html.replace('/favicon.svg',await icon('favicon.svg'))
  .replace(/<script type="module"[^>]*><\/script>/,'')
  .replace(/<link rel="stylesheet"[^>]*>/,()=>json+'\n<style>'+css+'</style>')
  .replace('</body>',()=>'<script type="module">globalThis.__TH_ICONS__='+safe(icons)+';\n'+
     js.replace(/<\/script/gi,'<\\/script')+'\n</script>\n<script id="licenses" type="text/plain">'+notices+'</script></body>')
if (html.includes('"/assets/') || html.includes('url(/assets/') || !html.includes('data:font/woff2')) {
  throw new Error('Unresolved asset in portable HTML')
}
await writeFile(process.argv[2] || 'dist/TenHurdles-v2.3.html',html)
