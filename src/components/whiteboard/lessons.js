// A lesson has one source hurdle and optional ways of reading the same material.
// Stable keys are <hurdle>.<level>.<example_no>. Never infer roles from a row number alone.
export const levels = [
  ['ms','🌱','중학생','Explorer'],['csat','🚀','수능','Challenger'],
  ['toeic','💼','토익','Professional'],['abroad','🌍','유학','Global']
]
export const two = n => String(n).padStart(2,'0')
const keys = levels.map(l => l[0])
const byLevel = values => Object.fromEntries(keys.map((key,i) => [key,values[i]]))
const numberSets = numbers => byLevel(numbers.map(list => [...list].map(n => +n)))
const topic = (id,label,...numbers) => ({id,label,numbers: numberSets(numbers.length===1?Array(4).fill(numbers[0]):numbers)})
export const topics = {
  be:          topic(1,'BE 동사','12','13','13','13'),
  action:      topic(1,'DO 동사','3','2','2','2'),
  subject:     topic(2,'S · 주어','123'),
  object:      topic(2,'O · 목적어','123'),
  complement:  {id:3,label:'C · 보어',refs:byLevel([
    ['3.ms.1','1.ms.2','4.ms.2'],['3.csat.2','1.csat.1'],
    ['3.toeic.1','1.toeic.1','4.toeic.2'],['3.abroad.2','7.abroad.1']
  ])},
  word:        topic(4,'단어','1'),
  phrase:      topic(4,'구','1'),
  nounS:       {id:4,label:'명사절',refs:byLevel(keys.map(l=>[`4.${l}.2`,`4.${l}.3`,`7.${l}.1`]))},
  nounO:       {id:4,label:'명사절',refs:byLevel(keys.map(l=>[`4.${l}.3`,`4.${l}.2`,`7.${l}.1`]))},
  nounPair:    {id:4,label:'구·절 비교',refs:byLevel(keys.map(l=>[`2.${l}.3`,`4.${l}.3`]))},
  adjPair:     topic(5,'구·절 비교','23'),
  limit:       topic(4,'한정','45'),
  participle:  topic(5,'분사','1'),
  adjPhrase:   topic(5,'형용사구','2'),
  adjClause:   topic(5,'형용사절','3'),
  energy:      topic(5,'-ing / p.p','45','45','45','45'),
  advWord:     topic(6,'부사 단어','1','1','2','1'),
  advPhrase:   topic(6,'부사구','2','2','1','2'),
  advClause:   topic(6,'부사절','3'),
  nounJoin:    topic(7,'명사절 접속사','1'),
  adjJoin:     topic(7,'형용사절 접속사','2'),
  advJoin:     topic(7,'부사절 접속사','3'),
  perfect:     topic(8,'현재완료','2','1','1','1'),
  passive:     topic(9,'p.p','123'),
  progressive: topic(9,'-ing','4')
}
export function lesson(k) {
  if (topics[k]) return {key:k, ...topics[k]}
  return {key:String(k),id:+k,label:''}
}
// Each phrase below is a verbatim substring, used solely for underlining.
// Where O is followed by an adjunct its span deliberately ends before the adjunct.
const sentenceParts = {
  ms:[['Tom','pizza'],['My dog','the cat'],['I','his name']],
  csat:[['The government','a new policy'],['Researchers','a significant change'],['I','the argument that the author makes']],
  toeic:[['The company','a new product'],['Management','the quarterly report'],['We','your prompt response']],
  abroad:[['The committee','applicants'],['The university','extensive research opportunities'],['I','the challenges that studying abroad presents']]
}
const marked = {
  1:[['am','is','plays'],['remains','reviews','is becoming'],['is','handles','is scheduled'],['are expected','evaluates','is taken']],
  3:[['is','treats','runs'],['challenges','remains','functions'],['is','delivers','requires'],['examines','remains','argues']],
  4:[['my best friend','What I like','that she is nice','the red pencil on my desk','who wear glasses'],
     ['a widespread phenomenon','What the author implies','that the correlation is weak','growing evidence that sleep affects memory','proposed in the 1990s'],
     ['a detailed proposal','What the client wants','that the shipment has arrived','international orders placed after May 1','attached to this email'],
     ['a testable hypothesis','What the findings reveal',"that the applicant's background is unique",'recent research on bilingual education','with research experience']],
  5:[['sleeping','playing soccer','who plays soccer',['boring','bored'],'interesting'],
     ['cited','aimed at reducing emissions','that experts have long debated','Standing at the crossroads','surprising'],
     ['attached','working overtime','who impressed the panel','confusing','satisfied with the service'],
     ['overlooked','grounded in qualitative analysis','that subsequent research has confirmed','Drawing on prior studies','viewed in context']],
  6:[['fast','in a soft voice','If it rains'],['unexpectedly','under most conditions','Although the data was limited'],
     ['earlier than expected','currently','Once the payment is confirmed'],['statistically','broadly across disciplines','Given that resources were constrained']],
  7:[['that she is smart','that I read','If it rains'],['whether the trend will continue','by which the process occurs','Even though the sample was small'],
     ['whether you will attend','who submitted the report','As soon as the invoice is paid'],['whether the model generalizes','upon which this study builds','Insofar as the sample is representative']],
  8:[['is / was / will be','have lived','had already left'],['has undergone','had already been disproven','will likely confirm'],
     ['has expanded','had already shipped','will take effect'],['have long debated','had already been abandoned','will need']],
  9:[['was broken','is spoken','was surprised','is running','am used to'],['were widely criticized','is often perceived','was rejected','are rising','are becoming used to'],
     ['was delayed','are reviewed','is expected','is preparing','is used to'],['was subsequently disproven','are made','is often underestimated','is evolving','get used to']]
}
const complements = {
  '3.ms.1':'a doctor','1.ms.2':'kind','4.ms.2':'music',
  '3.csat.2':'inconclusive','1.csat.1':'unproven',
  '3.toeic.1':'a leading provider of logistics services','1.toeic.1':'subject to approval by the board','4.toeic.2':'a faster turnaround',
  '3.abroad.2':'consistent across all case studies','7.abroad.1':'whether the model generalizes'
}
export function marks(row,key){
  const h = Number(row.id.split('.')[0])
  if (key==='complement') return [complements[row.id]]
  if (h===2) {
    const pair=sentenceParts[row.level][row.no-1]
    return key==='subject' ? [pair[0]] : key==='object'||key==='nounPair' ? [pair[1]] : pair
  }
  if (key==='word') return [row.en.split(' / ')[0]]
  if (h===10) return []
  return [marked[h]?.[keys.indexOf(row.level)]?.[row.no-1]].flat()
}
export function rowsFor(data,key,level) {
  const node=lesson(key)
  const rows=node.refs ? node.refs[level].map(ref => data[ref.split('.')[0]].examples.find(r=>r.id===ref))
    : data[node.id].examples.filter(row => row.level===level && (!node.numbers || node.numbers[level].includes(row.no)))
  return rows.map(row => ({...row, marks:marks(row,node.key)}))
}
export function pieces(text,highlights) {
  let from=0
  const parts=[]
  for (const m of highlights) {
    if (!m) continue
    let at=text.indexOf(m,from)
    // A short verb such as "is" must not match a syllable inside "hypothesis".
    while(at>=0 && (/[a-z]/i.test(text[at-1]||'') || /[a-z]/i.test(text[at+m.length]||''))) at=text.indexOf(m,at+1)
    if(at<0) continue
    if (at>from) parts.push([text.slice(from,at),false])
    parts.push([m,true])
    from=at+m.length
  }
  if (from<text.length) parts.push([text.slice(from),false])
  return parts
}
