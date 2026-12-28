// Give each published lesson a title and a canonical URL before JS runs.
// React still enforces the learner's local unlock state when the page opens.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { PUBLISHED_HURDLE_IDS } from '../src/config/release.js'
import { HURDLES } from '../src/data/hurdles.js'
import { hurdlePath } from '../src/utils/hurdleRoute.js'

const base = 'https://tenhurdles.com'
const home = await readFile('dist/index.html','utf8')
const { rewrites } = JSON.parse(await readFile('vercel.json','utf8'))
const esc = v => v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const urls = [base + '/']
await mkdir('dist/lessons', {recursive:true})
for (const id of PUBLISHED_HURDLE_IDS) {
  const path = hurdlePath(id)
  const dest = rewrites.find(r=>r.source===path)?.destination
  if (!dest) throw new Error('Update vercel.json for ' + path)
  const h = HURDLES.find(row => row.id===id)
  const page = home
    .replaceAll('영문법 한 장 지도 · 10 hurdles.', esc(h.title) + ' · 10 hurdles.')
    .replaceAll('여러 이름, 하나의 원리. UK TIGER의 영문법 한 장 지도와 허들 연습.', esc(h.core))
    .replaceAll(base + '/"', base + path + '"')
  await writeFile('dist' + dest, page)
  urls.push(base + path)
}
await writeFile('dist/sitemap.xml', [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(url=>'  <url><loc>' + url + '</loc></url>'),
  '</urlset>',''
].join('\n'))
