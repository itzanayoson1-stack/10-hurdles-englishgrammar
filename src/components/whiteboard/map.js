// Every concept has a role and/or a form, independent of its place on the paper.
export const roles = {
  noun: {name:'명사', places:['s','o','c']},
  adj:  {name:'형용사', places:['s','o','c']},
  adv:  {name:'부사', places:['v']}
}
export const forms = {
  word:   {name:'단어', sign:'점'},
  phrase: {name:'구', sign:'선', note:'to 부정사구(명사), 동명사구'},
  clause: {name:'절', sign:'면', note:'(명사가 된 문장)'}
}
export const positions = {s:'S 주어',o:'O 목적어',c:'C 보어',v:'V 동사',real:'진주어'}
export const concepts = {
  4:{pos:'noun'}, 5:{pos:'adj'}, 6:{pos:'adv'},
  subject:{pos:'noun',slot:'s'}, object:{pos:'noun',slot:'o'},
  cNoun:{pos:'noun',slot:'c',lesson:'complement'}, cAdj:{pos:'adj',slot:'c',lesson:'complement'},
  complement:{slot:'c'}, stateAdj:{pos:'adj',lesson:'9'},
  word:{pos:'noun',form:'word'}, phrase:{pos:'noun',form:'phrase'},
  nounPair:{pos:'noun',slot:'o'}, adjPair:{pos:'adj'},
  nounS:{pos:'noun',form:'clause',slot:'s'}, nounO:{pos:'noun',form:'clause',slot:'o'},
  participle:{pos:'adj',form:'word'}, adjPhrase:{pos:'adj',form:'phrase'}, adjClause:{pos:'adj',form:'clause'},
  advWord:{pos:'adv',form:'word'}, advPhrase:{pos:'adv',form:'phrase'}, advClause:{pos:'adv',form:'clause'},
  nounJoin:{pos:'noun',form:'clause'}, adjJoin:{pos:'adj',form:'clause'}, advJoin:{pos:'adv',form:'clause'},
  infinitive:{pos:'noun',form:'phrase',slot:'o'}, gerund:{pos:'noun',form:'phrase',slot:'o'},
  limit:{pos:'noun'}, energy:{pos:'adj'}, 3:{slot:'v'}, be:{slot:'v'}, action:{slot:'v'}
}
export const hits = (filter, item) => !!filter && (item?.pos===filter || item?.form===filter)
export function inArea(filter,id) {
  const area=roles[filter]?.places
  return !!area && (area.includes(id)||(id==='o'&&area.includes('c')))
}

// One vocabulary for the full board, the flying figure and the mobile strip.
export const tiers=Object.keys(forms)
export const captions={
 noun:{word:'명사 단어',phrase:'명사구',clause:'명사절(문장)'},
 adj:{word:'형용사(분사) 단어',phrase:'형용사구(분사구)',clause:'형용사절(문장 - 관계사절)'},
 adv:{word:'부사 단어',phrase:'부사구',clause:'부사절'}
}
export const relativeWords='who/which/that+절'
export const adverbs=['advWord','advPhrase','advClause']

// A specific reading is more precise than the general part-of-speech filter.
export function sceneFor(node,reading){
 if(!node)return null
 const concept=concepts[node.origin]||{}
 const {pos,form,slot,modifies,head}=reading||concept
 const area=slot==='real'?'s':slot||(pos==='noun'?node.place:null)
 const target=pos==='adj'&&area!=='c'
   ? (reading?.host||node.place||'both') : null
 return {pos,form,area,target,modifies,head}
}
export function matches(active,scene,item,key,place){
 if(!hits(active,item))return false
 if(!scene?.pos)return true
 if(scene.form&&item?.form&&item.form!==scene.form)return false
 if(key==='cAdj'||key==='stateAdj')return scene.form!=='clause'&&!scene.target
 if(key==='cNoun')return !scene.area||scene.area==='c'
 if(scene.area==='c'&&place)return false
 if(place&&scene.pos==='noun'&&scene.area&&scene.area!==place)return false
 if(place&&scene.pos==='adj'&&scene.target&&scene.target!=='both'&&scene.target!==place)return false
 return true
}
