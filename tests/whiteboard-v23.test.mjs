import { readFileSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { tiers, captions, roles, matches, sceneFor, concepts, relativeWords } from '../src/components/whiteboard/map.js'
import { levels } from '../src/components/whiteboard/lessons.js'
import { readings } from '../src/components/whiteboard/reading.js'
import { supplementRows, phrases } from '../src/components/whiteboard/supplements.js'
import { HURDLES } from '../src/data/hurdles.js'
import { pageView } from '../src/utils/metrics.js'

const data = JSON.parse(readFileSync(new URL('../src/components/whiteboard/content.json', import.meta.url)))
const firstHint = row => row.parts.find(p=>p.hint).hint

test('all nine forms use the same ordered set of marks', () => {
  assert.deepEqual(tiers, ['word','phrase','clause'])
  for(const key of Object.keys(roles)) assert.deepEqual(Object.keys(captions[key]), tiers)
  assert.equal(relativeWords,'who/which/that+절')
  for(const id of [1,2,3]) assert.equal(HURDLES[id-1].title, data[id].title)
})
test('relative clauses never light either predicative adjective, for any level or side', () => {
  for(const [level] of levels) for(const origin of ['adjClause','adjJoin']) for(const place of ['s','o']){
    const node = {origin,key:origin,place}
    const scene = sceneFor(node,firstHint(readings(data,node,level)[0]))
    assert.equal(scene.form,'clause')
    assert.equal(scene.target,origin==='adjJoin'?'s':place)
    for (const key of ['cAdj','stateAdj']) assert.equal(matches('adj',scene,concepts[key],key),false)
    assert.equal(matches('adj',scene,concepts.adjClause,'adjClause',scene.target),true)
  }
  const complement = sceneFor({origin:'cAdj'},{pos:'adj',form:'word',slot:'c'})
  assert.equal(matches('adj',complement,concepts.cAdj,'cAdj'),true)
})
test('the pair compares the very same word in an object and a modifier of the subject', () => {
  const scenes = ['nounJoin','adjJoin'].map(key => {
    const row = readings(data,{key},'ms')[0]
    assert.ok(row.parts.find(p=>p.hint).text.startsWith('that '))
    return sceneFor({origin:'thatPair'},firstHint(row))
  })
  assert.deepEqual(scenes.map(s=>[s.pos,s.area,s.target]),[['noun','o',null],['adj',null,'s']])
  assert.equal(scenes[1].head,'book')
})
test('only one basket receives the reading and the opposite side stays available',()=>{
  for(const place of ['s','o']) for(const origin of ['word','phrase','nounS','nounO']){
    const scene=sceneFor({origin,place},{pos:'noun',form:concepts[origin].form,slot:place})
    assert.equal(matches('noun',scene,concepts[origin],origin,place),true)
    assert.equal(matches('noun',scene,concepts[origin],origin,place==='s'?'o':'s'),false)
  }
})
test('TOEIC study examples are separate, attributed, and fold to a noun in O', () => {
  for(const p of phrases){
    const rows=supplementRows(p.key)
    assert.equal(rows.length,1)
    assert.equal(rows[0].parts.map(part=>part.text).join(''),rows[0].en)
    assert.equal(rows[0].parts[1].text,p.text)
    assert.equal(new URL(rows[0].credit).hostname,'flowexam.com')
    const s=sceneFor({origin:p.key},firstHint(rows[0]))
    assert.deepEqual([s.pos,s.form,s.area],['noun','phrase','o'])
  }
})
test('count page visits without URL parameters, private paths, student responses, or preview traffic',()=>{
  const visit = url=>pageView({type:'pageview',url})?.url
  assert.equal(visit('https://tenhurdles.com/?user=demo#practice'),'https://tenhurdles.com/practice')
  assert.equal(visit('https://tenhurdles.com/hurdles/1?q=a#test'),'https://tenhurdles.com/hurdles/1')
  assert.equal(visit('https://demo.vercel.app/'),undefined)
  assert.equal(visit('https://tenhurdles.com/unknown'),undefined)
  assert.equal(pageView({type:'event',url:'https://tenhurdles.com/'}),null)
})
