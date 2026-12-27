import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {topics,lesson,levels} from '../src/components/whiteboard/lessons.js'
import {concepts,hits,forms,inArea,roles} from '../src/components/whiteboard/map.js'
import {readings} from '../src/components/whiteboard/reading.js'
const data=JSON.parse(readFileSync(new URL('../src/components/whiteboard/content.json',import.meta.url)))
const rows=(key,l='ms')=>readings(data,{...lesson(concepts[key]?.lesson||key),origin:key},l)
const hints=row=>row.parts.filter(p=>p.hint).map(p=>p.hint)
const fold=row=>row.parts.map(p=>p.hint?'['+roles[p.hint.pos].name+']':p.text).join('')

test('Same captions on both orbits, and only H04 has the two geometry edits',()=>{
 assert.equal(forms.phrase.note,'to 부정사구(명사), 동명사구')
 assert.equal(forms.clause.note,'(명사가 된 문장)')
 assert.match(data[4].body,/단어\(점\) → 구\(선\) → 절\(면\)/)
 assert.match(data[4].summary.ms,/명사 단어\(점\) \| 명사구\(선\) \| 명사절\(면\)/)
 assert.doesNotMatch(JSON.stringify(data),/\((땅|하늘|우주)\)/)
})
test('Role and form are independent; the V cube is not an adverb',()=>{
 for(const [filter,list] of Object.entries({
   noun:['4','word','phrase','subject','object','nounO','nounS','nounJoin','cNoun'],
   adj:['5','participle','adjPhrase','adjClause','cAdj','stateAdj','adjJoin'],
   adv:['6','advWord','advPhrase','advClause','advJoin'],
   word:['word','participle','advWord'],phrase:['phrase','adjPhrase','advPhrase'],
   clause:['nounO','nounS','adjClause','advClause','nounJoin','adjJoin','advJoin']
 }))for(const key of list)assert.ok(hits(filter,concepts[key]),filter+' '+key)
 assert.ok(!hits('adv',concepts[3]))
 assert.ok(!hits('adj',concepts.cNoun))
 assert.ok(!hits('clause',concepts.phrase))
 for(const k of ['noun','adj','adv'])assert.deepEqual(['s','v','o'].filter(slot=>inArea(k,slot)),k==='adv'?['v']:['s','o'])
})
test('H04 clauses are H04 + H07, prioritising the selected slot; phrase tab remains the workbook example',()=>{
 for(const [l] of levels){
   assert.deepEqual(rows('nounS',l).map(r=>r.id),[`4.${l}.2`,`4.${l}.3`,`7.${l}.1`])
   assert.deepEqual(rows('nounO',l).map(r=>r.id),[`4.${l}.3`,`4.${l}.2`,`7.${l}.1`])
   assert.deepEqual(rows('phrase',l).map(r=>r.id),[`4.${l}.1`])
   assert.equal(hints(rows('nounJoin',l)[0])[0].slot,{ms:'o',csat:'real',toeic:'o',abroad:'c'}[l])
 }
})
test('All annotations restore the exact original and mark distinct head spans',()=>{
 for(const key of new Set([...Object.keys(data),...Object.keys(topics),'cNoun','cAdj','stateAdj']))for(const [l] of levels){
   for (const row of rows(key,l)){
     const actual=data[row.id.split('.')[0]].examples.find(r=>r.id===row.id)
     assert.equal(row.parts.map(p=>p.text).join(''),actual.en,row.id)
     assert.equal(row.ko,actual.ko)
     assert.deepEqual(row.parts.filter(p=>p.target).map(p=>p.text),hints(row).map(h=>h.head).filter(Boolean),key+' '+row.id)
     for(const h of hints(row))assert.ok(roles[h.pos]&&forms[h.form])
   }
 }
})
test('A phrase and a clause fold to the same scaffold on the two featured pairs',()=>{
 assert.deepEqual(rows('nounPair').map(r=>r.en),['I know his name.','I know that she is nice.'])
 assert.deepEqual(rows('nounPair').map(fold),Array(2).fill('I know [명사].'))
 assert.deepEqual(rows('adjPair').map(fold),Array(2).fill('the boy [형용사]'))
 for(const [l] of levels)for(const k of ['nounPair','adjPair']){
   assert.deepEqual(rows(k,l).map(r=>hints(r)[0].form),['phrase','clause'])
   if(k==='nounPair')assert.ok(rows(k,l).every(r=>hints(r)[0].slot==='o'))
 }
})
test('Target changes with the example and TOEIC word/phrase order is reversed',()=>{
 for(const [l] of levels)for(const k of ['advWord','advPhrase','advClause','adjPhrase','adjClause','participle']){
   const h=hints(rows(k,l)[0])[0]
   assert.equal(h.form,concepts[k].form)
   assert.equal(h.pos,concepts[k].pos)
   assert.ok(h.head)
 }
 assert.equal(hints(rows('advWord','csat')[0])[0].head,'consistent')
 assert.equal(hints(rows('advWord')[0])[0].head,'runs')
 assert.equal(hints(rows('advClause')[0])[0].head,'I will stay home')
 assert.equal(hints(rows('adjJoin')[0])[0].head,'book')
 assert.equal(hints(rows('cAdj')[0])[0].pos,'adj')
 assert.equal(hints(rows('cNoun')[0])[0].pos,'noun')
})
test('Each workbook row in H02 and H04–07 supports folding, including the two H02 slots',()=>{
  const seen=new Set()
  for(const [l] of levels)for(const key of [2,4,5,6,7]){
    for(const r of rows(String(key),l)){
      assert.ok(hints(r).length>0,r.id)
      if(key===2)assert.deepEqual(hints(r).map(h=>h.slot),['s','o'])
      seen.add(r.id)
    }
  }
  assert.equal(seen.size,76)
})
