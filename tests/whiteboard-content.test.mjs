import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {levels,topics,rowsFor,lesson,pieces} from '../src/components/whiteboard/lessons.js'
import {articleFor,articleLinks} from '../src/components/whiteboard/links.js'
const data = JSON.parse(readFileSync(new URL('../src/components/whiteboard/content.json',import.meta.url)))
test('10 theories, 40 level summaries and all 144 workbook entries reachable',()=>{
  const entries=Object.values(data)
  assert.equal(entries.length,10)
  const rows=entries.flatMap(e=>e.examples)
  assert.equal(new Set(rows.map(row=>row.id)).size,144)
  for(const d of entries){
    assert.ok(d.title&&d.core&&d.body)
    for(const [level] of levels) {
      assert.ok(d.summary[level])
      assert.equal(rowsFor(data,d.id,level).length,[4,5,9].includes(d.id)?5:3)
    }
  }
})
test('All focus spans are verbatim and in reading order. No topic/level is empty.',()=>{
  for(const key of [...Object.keys(data),...Object.keys(topics)]) for(const [l] of levels) {
    const results=rowsFor(data,key,l)
    assert.ok(results.length)
    for(const r of results){
      assert.equal(l,r.level)
      const tokens=pieces(r.en,r.marks)
      assert.equal(tokens.map(([text])=>text).join(''),r.en)
      assert.deepEqual(tokens.filter(t=>t[1]).map(t=>t[0]),r.marks,key+' / '+r.id)
      if (lesson(key).id!==10) assert.ok(r.marks.length>0)
    }
  }
})
test('BE/DO, S/O, TOEIC adverbs and clause roles are not conflated',()=>{
  for(const [l] of levels){
    for (const r of rowsFor(data,'be',l)) assert.match(r.ko,/BE 동사/)
    for (const r of rowsFor(data,'action',l)) assert.match(r.ko,/DO 동사/)
    assert.notDeepEqual(rowsFor(data,'subject',l),rowsFor(data,'object',l))
    for (const [k,v] of [['nounJoin','명사절'],['adjJoin','형용사절'],['advJoin','부사절']]) assert.ok(rowsFor(data,k,l)[0].ko.includes(v))
    assert.ok(rowsFor(data,'perfect',l)[0].ko.includes('현재완료'))
  }
  assert.equal(rowsFor(data,'advWord','toeic')[0].marks[0],'currently')
  assert.equal(rowsFor(data,'advPhrase','toeic')[0].marks[0],'earlier than expected')
})
test('Only configured HTTP(S) article links are rendered',()=>{
  for(const key of Object.keys(topics)) assert.ok(Object.hasOwn(articleLinks,key))
  assert.equal(articleFor(1,'be',{be:'javascript:alert(0)'}),'')
  assert.equal(articleFor(1,'be',{1:'https://example.org/1'}),'https://example.org/1')
  assert.equal(articleFor(1,'be',{1:'https://example.org/1',be:'https://example.org/be'}),'https://example.org/be')
})
test('same phrase record, precise word/phrase highlighting; H03 complement matches the source across levels',()=>{
  assert.deepEqual(rowsFor(data,'word','ms')[0].marks,['friend'])
  assert.deepEqual(rowsFor(data,'phrase','ms')[0].marks,['my best friend'])
  assert.deepEqual(rowsFor(data,'complement','ms').map(r=>r.marks[0]),['a doctor','kind','music'])
  assert.deepEqual(rowsFor(data,'complement','csat').map(r=>r.marks[0]),['inconclusive','unproven'])
  assert.deepEqual(rowsFor(data,'object','ms').map(r=>r.marks[0]),['pizza','the cat','his name'])
  assert.deepEqual(rowsFor(data,'subject','ms').map(r=>r.marks[0]),['Tom','My dog','I'])
})
