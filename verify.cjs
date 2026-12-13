const fs=require('node:fs')
const vm=require('node:vm')
const assert=require('node:assert/strict')
const load=file=>fs.readFileSync(__dirname+'/'+file,'utf8')
const files=['stories.js','atlas.js','chapters.js','profiles.js','events.js']
const context=vm.createContext({})
vm.runInContext(files.map(load).join('\n'),context)
const {stories,collections,eras,sources,people,profileGroups}=vm.runInContext('({stories,collections,eras,sources,people,profileGroups})',context)
assert.equal(eras.length,collections.length)
assert(stories.filter(s=>!s.art).length>=45)
assert.deepEqual([...profileGroups.flatMap(p=>p.ids)].sort(),Object.keys(people).sort())
const ids=collections.flatMap(c=>c.ids)
assert.equal(new Set(ids).size,stories.length)
assert.equal(ids.length,stories.length)
for(const [i,c] of collections.entries()){
 assert.equal(c.stamp,eras[i][0])
 assert(c.ids.length)
}
for(const [i,s] of stories.entries()){
 assert.equal(s.id,ids[i])
 if(s.art){
  assert(s.size>=100 && s.tags.includes(s.kind) && s.hook.every(Boolean),s.id)
  assert(s.scene&&s.fact&&s.later&&s.note[1],s.id)
 }else assert(s.size>=400,s.id)
 assert(s.choices.length===2&&new Set(s.choices).size===2&&s.choices.every(Boolean),s.id)
 assert([0,1].includes(s.correct)&&s.prompt&&s.reason,s.id)
 assert(s.cast.length&&new Set(s.cast).size===s.cast.length,s.id)
 assert(s.note.length===2&&s.refs.length>0)
 for(const id of s.refs)assert(sources[id]?.[1],id)
 for(const id of s.cast)assert(people[id],id)
 assert(fs.existsSync(__dirname+'/assets/'+(s.art||s.id)+'.webp'))
}
for(const [id,[name,,role,bio,,source]] of Object.entries(people)){
 assert(name&&role&&bio&&sources[source]&&stories.some(s=>s.cast.includes(id)),id)
}
// Run the actual pager with existing per-era selections and without rendering the DOM.
const appCode=load('app.js')
const pager=appCode.slice(appCode.indexOf('const pageSize='),appCode.indexOf('function renderGroup('))
const testPager=vm.runInContext(`
 const story=id=>stories.find(s=>s.id===id)
 const collection=s=>collections.find(c=>c.ids.includes(s.id))
 let current
 const data={byEra:{}}
 function remember(s){current=s}
 function renderGroup(){}
 ${pager}
 ;(id,dir)=>{
  current=story(id)
  for(const c of collections)data.byEra[c.stamp]=c.ids[2]
  turnPage(dir)
  return current.id
 }`,context)
for(const [i,c] of collections.entries()){
 for(const [j,id] of c.ids.entries()){
  const start=j-j%5
  assert.equal(testPager(id,1),c.ids[start+5]??collections[i+1]?.ids[0]??id,id)
  assert.equal(testPager(id,-1),c.ids[start-5]??collections[i-1]?.ids[0]??id,id)
 }
}
console.log(Object.keys(people).length+' profiles, '+stories.length*2+' choice paths.')
const standalone=load('山河纪.html')
const embedded=new Map([...standalone.matchAll(/"portraits\/([^"]+)":"data:image\/webp;base64,([^"]+)"/g)].map(([,id,bytes])=>[id,bytes]))
const portraits=new Set()
for(const id of Object.keys(people)){
 const image=fs.readFileSync(__dirname+'/assets/portraits/'+id+'.webp')
 assert.equal(image.toString('ascii',8,12),'WEBP',id)
 const bytes=image.toString('base64')
 assert(!portraits.has(bytes),'重复画像 '+id)
 assert(embedded.get(id)===bytes,'单文件版画像缺失或过期 '+id)
 portraits.add(bytes)
}
assert.equal(embedded.size,portraits.size)
console.log(portraits.size+' unique portraits embedded.')
assert(!standalone.includes('src="stories.js"')&&!standalone.includes('url(assets/'))
for(const file of files)assert(standalone.includes(load(file)))
assert(standalone.includes(appCode.slice(appCode.indexOf('const artwork='))))
console.log(eras.length+' periods, '+stories.length+' chapters, '+stories.reduce((n,s)=>n+s.size,0)+' Chinese characters, '+new Set(stories.flatMap(s=>s.refs)).size+' readings.')
