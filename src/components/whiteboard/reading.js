import {levels,pieces,rowsFor} from './lessons.js'
import {concepts} from './map.js'

// An annotation references a verbatim span; it never rewrites an English or Korean example.
// "slot" records where it occurs. "head" is a *different* span, the expression it modifies.
const byLevel=values=>Object.fromEntries(levels.map(([k],i)=>[k,values[i]]))
const noun=(form,slot)=>({pos:'noun',form,slot})
const adj=(form,head,slot)=>({pos:'adj',form,head,slot})
const adv=(form,head,modifies)=>({pos:'adv',form,head,modifies})
const types=['word','phrase','clause']
const joins=byLevel(['o','real','o','c'])
const nounPairs=byLevel([
 ['ww','pp','wp'],['pp','wp','wp'],['pp','wp','wp'],['pw','pp','wp']
])
const limitTargets=byLevel([
 adj('clause','students'),adj('phrase','theories'),adj('phrase','file'),adj('phrase','applicants')
])
const adjectiveHeads=byLevel([
 ['baby','boy','boy'],['study','policy','policy'],['invoice','employees','candidate'],['variable','methodology','hypothesis']
])
const otherModifiers={
 '5.ms.4':[adj('word',null,'c'),adj('word',null,'c')],
 '5.ms.5':[adj('word','person')],
 '5.csat.4':[adj('phrase','researcher')],
 '5.csat.5':[adj('word',null,'c')],
 '5.toeic.4':[adj('word',null,'c')],
 '5.toeic.5':[adj('phrase','Customers')],
 '5.abroad.4':[adj('phrase','author')],
 '5.abroad.5':[adj('phrase','findings')]
}
const adverbs=byLevel([
 [adv('word','runs','동사'),adv('phrase','speaks','동사')],
 [adv('word','consistent','형용사'),adv('phrase','holds true','동사')],
 [adv('phrase','arrived','동사'),adv('word','under maintenance','형용사구')],
 [adv('word','significant','형용사'),adv('phrase','applies','동사')]
])
const joinHeads=byLevel(['book','mechanism','employee','framework'])
const complements={
 '3.ms.1':noun('phrase','c'),'1.ms.2':adj('word',null,'c'),'4.ms.2':noun('word','c'),
 '3.csat.2':adj('word',null,'c'),'1.csat.1':adj('word',null,'c'),
 '3.toeic.1':noun('phrase','c'),'1.toeic.1':adj('phrase',null,'c'),'4.toeic.2':noun('phrase','c'),
 '3.abroad.2':adj('phrase',null,'c'),'7.abroad.1':noun('clause','c')
}
export function annotations(row,key) {
 const h=+row.id.split('.')[0], {level,no}=row
 if(key==='complement')return [complements[row.id]]
 if(h===2){
   const pair=Array.from(nounPairs[level][no-1],(f,i)=>noun(f==='w'?'word':'phrase',i?'o':'s'))
   return key==='subject'?[pair[0]]:key==='object'||key==='nounPair'?[pair[1]]:pair
 }
 if(h===4){
   if(no===1)return [noun(key==='word'?'word':'phrase')]
   if(no===2||no===3)return [noun('clause',no===2?'s':'o')]
   if(no===4)return [noun('phrase')]
   if(no===5)return [limitTargets[level]]
 }
 if(h===5){
   if(no<=3)return [adj(types[no-1],adjectiveHeads[level][no-1])]
   return otherModifiers[row.id]||[]
 }
 if(h===6&&no<=2)return [adverbs[level][no-1]]
 if((h===6||h===7)&&no===3)return [adv('clause',row.en.slice(row.en.indexOf(',')+1).trim().replace(/\.$/,''),'문장')]
 if(h===7)return [no===1?noun('clause',joins[level]):{...adj('clause',joinHeads[level]),host:'s'}]
 return []
}
export function tokenize(row,key) {
 const hints=annotations(row,key)
 const output=[]
 let index=0
 for(const [text,hit] of pieces(row.en,row.marks)){
   if(hit){output.push({text,hit,hint:hints[index++]});continue}
   // Use the nearest whole head: e.g. the second 'applicants' in a limiting phrase.
   const head=hints[0]?.head
   const at=head?text.lastIndexOf(head):-1
   if(at<0){output.push({text});continue}
   if(at)output.push({text:text.slice(0,at)})
   output.push({text:head,target:true})
   if(at+head.length<text.length)output.push({text:text.slice(at+head.length)})
 }
 return output
}
export function readings(data,node,level,entire=false) {
 const key=entire?String(node.id):node.key
 const rows=rowsFor(data,key,level).map(row=>({...row,parts:tokenize(row,key)}))
 if(key==='complement'){
   const pos=concepts[node.origin]?.pos
   if(pos)rows.sort((a,b)=>Number(complements[b.id].pos===pos)-Number(complements[a.id].pos===pos))
 }
 return rows
}
