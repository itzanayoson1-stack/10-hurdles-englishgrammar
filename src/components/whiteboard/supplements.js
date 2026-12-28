// Short, attributed Part 5 practice examples, outside the original workbook.
export const sourceURL='https://flowexam.com/gb/blog/gerund-infinitive-rules-toeic/'
export const phrases=[
 {key:'infinitive',label:'to 부정사구(명사)',start:'The company decided ',text:'to expand its operations in Asia',ko:'회사는 아시아 사업을 확장하기로 결정했다.'},
 {key:'gerund',label:'동명사구',start:'The manager suggested ',text:'postponing the meeting until next week',ko:'관리자는 회의를 다음 주로 미루자고 제안했다.'}
]
export function supplementRows(key){
 return phrases.filter(p=>key==='phrase'||key===p.key).map(p=>({
  id:'4.practice.'+p.key,en:p.start+p.text+'.',ko:p.ko,credit:sourceURL,
  parts:[{text:p.start},{text:p.text,hint:{pos:'noun',form:'phrase',slot:'o',label:p.label}},{text:'.'}]
 }))
}
export function extraLesson(key) {
 const phrase=phrases.find(p=>p.key===key)
 if(phrase)return {key,id:4,label:phrase.label}
 if(key==='thatPair')return {key,id:7,label:'that'}
}
