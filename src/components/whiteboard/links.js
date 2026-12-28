// 글이 공개되면 해당 키에 URL만 넣습니다. 비어 있는 항목은 노출되지 않습니다.
// 세부 주제의 URL을 우선 사용합니다. 없으면 해당 허들의 대표 글을 사용합니다.
export const articleLinks = {
  1:'', 2:'', 3:'', 4:'', 5:'', 6:'', 7:'', 8:'', 9:'', 10:'',
  subject:'', object:'', be:'', action:'', complement:'', word:'', phrase:'',
  infinitive:'', gerund:'', thatPair:'',
  nounS:'', nounO:'', nounPair:'', adjPair:'', limit:'', participle:'', adjPhrase:'', adjClause:'',
  energy:'', advWord:'', advPhrase:'', advClause:'', nounJoin:'', adjJoin:'',
  advJoin:'', perfect:'', passive:'', progressive:''
}
// The portable, single-file edition exposes the same table as editable JSON above the styles.
if (typeof document !== 'undefined') {
  const record=document.getElementById('th-articles')
  if (record) {
    try {
      const local=JSON.parse(record.textContent)
      for (const k of Object.keys(articleLinks)) {
        if (typeof local?.[k]==='string') articleLinks[k]=local[k]
      }
    } catch { /* Preserve the built-in table if a local edit was incomplete. */ }
  }
}
export function articleFor(id, topic, urls = articleLinks) {
  for (const value of [urls[topic], urls[id]]) {
    if (!value) continue
    try {
      const url = new URL(value)
      if (['https:', 'http:'].includes(url.protocol) && url.hostname && !url.username && !url.password) return url.href
    } catch { /* Invalid or incomplete URLs remain hidden. */ }
  }
  return ''
}

export const videoLinks = {
  participle: 'https://youtu.be/lznfyQZkqHg'
}
