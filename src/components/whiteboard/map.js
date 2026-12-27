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
  limit:{pos:'noun'}, energy:{pos:'adj'}, 3:{slot:'v'}, be:{slot:'v'}, action:{slot:'v'}
}
export const hits = (filter, item) => !!filter && (item?.pos===filter || item?.form===filter)
export function inArea(filter,id) {
  const area=roles[filter]?.places
  return !!area && (area.includes(id)||(id==='o'&&area.includes('c')))
}
