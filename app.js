const $=selector=>document.querySelector(selector)
const app=$('#app'), modal=$('#modal')
const paths={
 arrow:'M3 12h17m-7-7 7 7-7 7', right:'m9 5 7 7-7 7', left:'m15 5-7 7 7 7',
 down:'m5 9 7 7 7-7', close:'M5 5l14 14M5 19 19 5',
 book:'M12 6C9 4 6 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
 mark:'M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z',
 shelf:'M3 20h18M4 20V5h4v15m3 0V8h3v12m2-13 3-1 3 13-3 1Z',
 search:'M16 10.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0Zm-1.5 4L20 20',
 person:'M15.5 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM5 20v-1a7 7 0 0 1 14 0v1',
 sound:'M3 10v4m4-7v10m5-14v18m5-14v10m4-7v4',
 music:'M9 17V5l11-2v12M9 17c0 3-6 5-6 1.5S9 14 9 17Zm11-2c0 3-6 5-6 1.5S20 12 20 15Z',
 scroll:'M5 4h14a2 2 0 0 1 2 2v3h-4M5 4a2 2 0 0 0-2 2v11m14 1V6a2 2 0 0 1 2-2M1 16h12v2a2 2 0 0 0 4 0m-2 2H4a3 3 0 0 1-3-3v-1Zm6-8h6m-6 4h4',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 link:'M14 4h6v6m0-6L9 15m1-10H4v15h15v-6',check:'m4 13 5 5L20 6',
 pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
}
const icon=(key,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`
const asset=key=>'assets/'+key+'.webp'
const artwork=s=>asset(s.art||s.id)
const cover=s=>s.id==='chibi'?asset('fire'):artwork(s)
const story=id=>stories.find(s=>s.id===id)
const face=(id,loading='lazy')=>`<img class="face" loading="${loading}" decoding="async" alt="" src="${asset('portraits/'+id)}">`
const paragraphs=str=>str.split('\n').map(t=>'<p>'+t+'</p>').join('')
const ref=id=>`<a href="${sources[id][1].startsWith('https://')?sources[id][1]:'https://zh.wikisource.org/wiki/'+sources[id][1]}" target="_blank" rel="noopener">${sources[id][0]}${icon('link',14)}</a>`
const closeButton='<button class="circle close" data-action="close" aria-label="关闭">'+icon('close')+'</button>'
const key='shanhe-v1'
let data={saves:[],progress:{},current:null,byEra:{}}
try{Object.assign(data,JSON.parse(localStorage.getItem(key))||{})}catch{}
data.saves=data.saves.filter(story)
if(data.byEra.元)data.byEra.蒙古与元??=data.byEra.元
let current=story(data.current)||story('chibi'), page=null, timer
function save(){
  try{localStorage.setItem(key,JSON.stringify(data))}catch{toast('浏览器未允许存储，本次进度仅在当前页面有效')}
}
function toast(msg){
  clearTimeout(timer);$('#toast').textContent=msg;$('#toast').classList.add('show')
  timer=setTimeout(()=>$('#toast').classList.remove('show'),2100)
}
const saved=s=>data.saves.includes(s.id)
const progress=s=>data.progress[s.id]
const label=s=>progress(s)?.done?'再读一次':progress(s)?'继续故事':'进入故事'
function mark(s){
 return `<button class="secondary mark" data-action="mark" data-id="${s.id}" aria-pressed="${saved(s)}">${icon('mark',19)} ${saved(s)?'已收藏':'收藏故事'}</button>`
}
function heading(name,tag){
 return `<div class="page-heading"><small>${tag}</small><h1>${name}</h1></div>`
}
function tile(s){
 return `<button data-action="choose" data-id="${s.id}" aria-pressed="${s===current}" class="tile" title="单击预览，双击阅读《${s.name}》">
 <img alt="" src="${cover(s)}">
 ${progress(s)?.done?'<b>已读</b>':''}
 <span><small>${s.date}</small><strong>${s.name}</strong></span>
 </button>`
}
const collection=s=>collections.find(c=>c.ids.includes(s.id))
data.byEra[collection(current).stamp]=current.id
// Keep a single selection for Explore and the timeline. Browsing never marks a story read.
function remember(s){
 current=s
 data.current=s.id
 data.byEra[collection(s).stamp]=s.id
 save()
}
function lastStory(group){
 if(group===collection(current))return current
 const id=data.byEra[group.stamp]
 return story(group.ids.includes(id)?id:group.ids[0])
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
function home(){
 app.innerHTML=`<section id="hero">
  <div class="sky"></div><div class="intro"></div>
  <button class="cast" data-action="cast" aria-label="查看登场人物"><span class="cast-stack" aria-hidden="true"><span class="cast-portraits"><span class="face portrait-placeholder">${icon('person',19)}</span></span></span><span class="cast-label">登场人物</span>${icon('right',16)}</button>
 </section>
  <section class="collection">
   <div class="stripHead"><h2 aria-live="polite">${icon('scroll',27)}<span></span></h2><span class="duration"></span>
    <span class="pages"></span><span class="stretch"></span><span class="card-help">单击预览 · 双击阅读</span>
    <button class="all" data-action="all" title="全部篇章">${icon('grid',16)}全部篇章</button>
   </div>
   <div class="rail">
    <button class="circle" data-action="earlier" aria-controls="strip">${icon('left',17)}</button>
    <div id="strip"></div>
    <button class="circle" data-action="later" aria-controls="strip">${icon('right',17)}</button>
   </div>
  </section>`
 const strip=$('#strip')
 let touch
 strip.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true})
 strip.addEventListener('touchend',e=>{
  if(!touch)return
  const dx=e.changedTouches[0].clientX-touch.clientX, dy=e.changedTouches[0].clientY-touch.clientY
  touch=null
  if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(dy))turnPage(dx<0?1:-1)
 },{passive:true})
 renderGroup()
}
// Every period starts on its own page and has five fixed card slots.
const pageSize=5
function storyPage(direction=0){
 const size=pageSize
 let group=collection(current)
 let first=(Math.floor(group.ids.indexOf(current.id)/size)+direction)*size
 if(first<0||first>=group.ids.length){
  group=collections[collections.indexOf(group)+direction]
  if(!group)return null
  // 跨时期一律从首篇开始，忽略历史长河保存的上次选择。
  first=0
 }
 return {group,ids:group.ids.slice(first,first+size)}
}
function turnPage(direction){
 const target=storyPage(direction)
 if(!target)return
 const crossing=target.group!==collection(current)
 remember(story(target.ids[0]))
 renderGroup(direction,crossing)
}
function renderGroup(direction=0,crossing=false){
 const group=collection(current)
 if(!direction||crossing){
  document.title='山河纪 · '+group.title
  $('.stripHead h2 span').textContent=group.title
  $('.duration').textContent=group.span
  if(crossing&&!reducedMotion.matches){
   for(const el of [$('.stripHead h2'),$('.duration')]){
    el.animate([{opacity:0,transform:'translateX('+direction*16+'px)'},{opacity:1,transform:'none'}],{duration:480,easing:'ease-out'})
   }
  }
 }
 renderCards(direction,crossing)
 hero(direction)
}
function renderCards(direction=0,crossing=false){
 const strip=$('#strip'), old=strip.querySelector('.chapter-page')
 const {group,ids}=storyPage()
 const count=Math.ceil(group.ids.length/pageSize)
 $('.pages').textContent=count>1?(1+group.ids.indexOf(ids[0])/pageSize)+' / '+count:''
 const cards=document.createElement('div')
 cards.className='chapter-page'
 cards.style.setProperty('--slots',pageSize)
 cards.innerHTML=ids.map(story).map(tile).join('')
 strip.replaceChildren(cards)
 for(const [action,delta] of [['earlier',-1],['later',1]]){
  const arrow=$('[data-action='+action+']'), target=storyPage(delta)
  arrow.hidden=!target
  if(!target)continue
  const label=delta<0?'上':'下'
  arrow.title=label+(target.group===group?'一页':'一个时期 · '+target.group.stamp)
  arrow.setAttribute('aria-label',arrow.title)
 }
 if(!old||!direction||reducedMotion.matches)return
 old.inert=true
 old.classList.add('leaving')
 strip.append(old)
 const slide=x=>'translateX('+x+'%)'
 const timing={duration:420,easing:'cubic-bezier(.22,.72,.18,1)'}
 const exit=old.animate([{transform:'none',opacity:1},{transform:slide(-direction*(crossing?28:100)),opacity:0}],crossing?260:timing)
 exit.onfinish=()=>old.remove()
 if(crossing){
  const tiles=[...cards.children]
  if(direction<0)tiles.reverse()
  tiles.forEach((el,i)=>el.animate([
   {opacity:0,transform:'translate('+direction*52+'px, 7px)'},
   {opacity:1,transform:'none'}
  ],{...timing,delay:90+42*i,fill:'backwards'}))
 }else{
  cards.animate([{transform:slide(direction*100),opacity:.65},{transform:'none',opacity:1}],timing)
 }
}
let pendingPortraits
async function showCast(ids,direction){
 const button=$('.cast'), stack=$('.cast-stack'), key=ids.join(' ')
 if(button.dataset.portraits===key)return
 button.dataset.portraits=key
 stack.hidden=!ids.length
 button.dataset.action=ids.length?'cast':'eras'
 button.querySelector('.cast-label').textContent=ids.length?'登场人物':'历史长河'
 button.setAttribute('aria-label',ids.length?'查看登场人物':'历史长河')
 if(!ids.length){
  pendingPortraits=null
  return
 }

 // Decode the next portraits while the current group remains visible.
 const incoming=document.createElement('span')
 incoming.className='cast-portraits'
 incoming.innerHTML=ids.map(id=>face(id,'eager')).join('')
 pendingPortraits=incoming
 await Promise.all([...incoming.children].map(async image=>{
  try{await image.decode()}
  catch{image.outerHTML=`<span class="face portrait-placeholder">${icon('person',19)}</span>`}
 }))
 if(pendingPortraits!==incoming||!stack.isConnected)return
 pendingPortraits=null

 const previous=stack.lastElementChild
 if(!previous||reducedMotion.matches){
  stack.replaceChildren(incoming)
  return
 }
 // Finish an interrupted change before starting the next one.
 previous.getAnimations().forEach(animation=>animation.cancel())
 while(stack.firstElementChild!==previous)stack.firstElementChild.remove()
 stack.append(incoming)
 const offset=direction?'translateX('+direction*9+'px)':'translateY(4px)'
 const timing={duration:280,easing:'cubic-bezier(.22,.72,.18,1)'}
 previous.animate([{opacity:1},{opacity:1,offset:.35},{opacity:0}],{...timing,fill:'forwards'})
 incoming.animate([{opacity:0,transform:offset},{opacity:1,transform:'none'}],timing)
  .onfinish=()=>previous.remove()
}
function hero(direction=0){
 const s=current, sky=$('.sky'), previous=sky.lastElementChild
 sky.innerHTML=`<img src="${artwork(s)}" alt="">`
 $('.intro').outerHTML=`<div class="intro">
  <div class="year"><i></i>${s.date}<span></span>${s.era}</div>
  <h1 class="${s.name.length>6?'long extended':s.name.length>4?'long':''}">${s.name}<em>${collection(s).seal}</em></h1>
  <div class="hook">${s.hook.join('<br>')}</div>
  <div class="actions"><button class="primary" data-action="start" data-id="${s.id}"><span>${label(s)}</span>${icon('arrow',23)}</button>${mark(s)}</div>
 </div>`
 showCast(s.cast.slice(0,3),direction)
 if(previous&&!reducedMotion.matches){
  const image=sky.firstElementChild
  previous.getAnimations().forEach(animation=>animation.cancel())
  image.before(previous)
  image.animate([{opacity:0},{opacity:1}],{duration:580,easing:'ease-in-out'}).onfinish=()=>previous.remove()
 }
}
function rows(list,mode=''){
 return list.map(s=>`<div class="row"><button data-action="start" data-id="${s.id}"><img alt="" src="${cover(s)}"><span><small>${s.date.replace("公元 ","")} · ${s.location}</small><strong>${s.name}</strong></span>
 <span class="hint">${progress(s)?.done?'已读':progress(s)?'继续阅读':''}</span>${icon('right',16)}</button>${mode==='saved'?`<button class="remove" aria-label="取消收藏${s.name}" data-action="mark" data-id="${s.id}">${icon('mark')}</button>`:''}</div>`).join('')
}
function peopleGrid(ids){
 return `<div class="portraits">${ids.map(id=>`<button data-action="person" data-id="${id}">${face(id)}<div><strong>${people[id][0]}</strong><small>${people[id][2]}</small></div></button>`).join('')}</div>`
}
let shelfTab='recent'
function shelf(){
 const list=shelfTab==='saved'?data.saves.map(story):stories.filter(progress).sort((a,b)=>progress(b).time-progress(a).time)
 app.innerHTML=`<section class="inner library">${heading('我的书架','已读完 '+stories.filter(s=>progress(s)?.done).length+' / '+stories.length+' 篇')}
 <div class="tabs"><button data-action="recent" aria-pressed="${shelfTab==='recent'}">阅读足迹</button><button data-action="saved" aria-pressed="${shelfTab==='saved'}">我的收藏 · ${data.saves.length}</button></div>
 ${list.length?rows(list,shelfTab):`<div class="nothing">${icon('book',38)}<p>${shelfTab==='saved'?'点一下「收藏故事」，把想读的篇章放在这里。':'从一场江东的议事开始，留下你的第一段足迹。'}</p><button class="primary" data-action="home">去探索故事 ${icon('arrow')}</button></div>`}
 <p class="tip">足迹和收藏保存在当前浏览器。</p></section>`
}
const statusText=s=>progress(s)?.done?'已读':progress(s)?'续读':Math.ceil(s.size/300)+' 分钟'
function cards(list){
 return list.map(s=>`<button class="entry" data-action="start" data-id="${s.id}">
 <img src="${cover(s)}" alt="" loading="lazy">
 <span><small>${s.date} · ${s.kind}${s.art?' · 短篇':''}${({ju:" · 破釜沉舟",fei:" · 草木皆兵",chen:" · 黄袍加身"})[s.id]||""}</small><strong>${s.name}</strong><span>${s.hook[0]}</span></span>
 <small class="readstatus">${statusText(s)}</small>${icon('right',16)}</button>`).join('')
}
function timeline(){
 app.innerHTML=`<section class="inner river">${heading('历史长河','中国 · '+eras.length+' 个时期　/　'+stories.length+' 篇故事')}
 <div class="browse">
 <label>${icon('search',19)}<input type="search" id="keyword" placeholder="搜索朝代、人物、典故或战役" aria-label="搜索历史故事"></label>
 <button class="random" data-action="random">随机一篇 ${icon('arrow',17)}</button>
 </div>
 <div class="filters">${['全部','典故','战役','转折','人物','其他'].map((v,i)=>`<button data-action="filter" aria-pressed="${i===0}" data-id="${v}">${v}</button>`).join('')}<button data-action="expand">展开全部</button></div>
 <div id="chapters"></div>
 <div class="tip">为便于浏览，部分并立政权合并展示，起止年份有重叠。先秦早期年代为约数。<br>年表参考 <a href="https://afe.easia.columbia.edu/timelines/china_timeline.htm" rel="noopener" target="_blank">哥伦比亚大学中国历史年表 ${icon('link',13)}</a> · <a href="https://pages.ucsd.edu/~dkjordan/chin/chinahistory/PeriodsOfChineseHistory.pdf" rel="noopener" target="_blank">中国朝代纪年表 ${icon('link',13)}</a> · <a href="https://www.zlb.gov.cn/2014-01/04/c_125956418.htm" rel="noopener" target="_blank">中国历史纪年简表 ${icon('link',13)}</a></div></section>`
}

// 典故别名、人物别称和朝代俗称也可以作为入口。
const aliases={
  cheng:'晋国 晋文公 重耳 城濮之战',bi:'和氏璧',jing:'将相和 刎颈之交 渑池之会',
  ju:'破釜沉舟 作壁上观 项羽 项王',hong:'项庄舞剑 意在沛公 项王',ge:'垓下之战 霸王别姬 乌江自刎 西楚霸王 项王',
  qian:'张骞出使西域 丝绸之路',kun:'王莽新朝 刘秀 光武帝',sangu:'三顾草庐 隆中对 如鱼得水',
  chibi:'火烧赤壁 孙刘联盟 借东风',jingzhou:'大意失荆州 走麦城',beifa:'失街亭 挥泪斩马谡 五丈原',
  fei:'草木皆兵 风声鹤唳',wei:'孝文帝迁都 洛阳 北魏',canal:'隋朝 京杭大运河 隋炀帝',
  gate:'唐朝 李世民 唐太宗',xt:'唐朝 唐僧 西天取经',an:'唐朝 马嵬坡 杨玉环 安禄山',
  chen:'黄袍加身 后周 赵匡胤 宋朝',wu2:'纳土归宋 钱弘俶 宋朝',ya:'南宋 崖山之战 宋朝 元朝',
  tu:'北京保卫战 土木堡之变 于谦',navy:'甲午海战 甲午中日战争 邓世昌',tai:'台儿庄战役 抗日战争 抗战',
  exam:'七七级 高考恢复',moon:'嫦娥六号 月球背面 探月工程'
}
const dynasties=['远古','夏朝 商朝 西周 周朝','东周 周朝','秦朝 楚汉','汉朝','汉末三国','两晋 南北朝','隋唐','五代十国','宋朝 宋代','元朝','明朝','清朝','中华民国','新中国 中华人民共和国']
const turningPoints=new Set(['ze','ge','kun','huangjin','guandu','chibi','jin','fei','wei','gate','an','chen','wu2','yuan','jk','ya','tu','navy','may','found','exam'])
const storyIndex=stories.map(s=>{
 const group=collection(s)
 const terms=[aliases[s.id],s.keywords,dynasties[collections.indexOf(group)],group.stamp,s.name,s.date,s.era,s.era.length===1?s.era+'朝':'',s.location,s.title,s.scene,s.fact,s.later,...s.note,...s.hook,
  ...s.cast.flatMap(id=>[people[id][0],people[id][1],otherNames[id]])]
 const tags=new Set([s.kind,...(s.tags||[])])
 if(['ju','fei','chen','sangu'].includes(s.id))tags.add('典故')
 if(turningPoints.has(s.id))tags.add('转折')
 if(!['典故','战役','人物','转折'].some(t=>tags.has(t)))tags.add('其他')
 return {s,group,terms:terms.join(' ').toLowerCase(),tags}
})
function showChapters(){
 const q=$('#keyword').value.trim().toLowerCase()
 const cat=$('.filters [aria-pressed=true]').dataset.id
 const active=q||cat!=='全部'
 const choices=storyIndex.filter(row=>row.terms.includes(q)&&(cat==='全部'||row.tags.has(cat)))
 const el=$('#chapters')
 const selected=data.current?collection(current):collections[0]
 el.innerHTML=eras.map(([name,period,question,body],i)=>{
 const items=choices.filter(row=>row.group===collections[i]).map(row=>row.s)
 if(!items.length)return ''
 return `<details class="epoch" data-era="${i}" ${active||collections[i]===selected?'open':''}>
 <summary><span>${period}</span><strong>${name}</strong><b>${items.length} 篇</b>
 <small>${items.map(s=>s.name).join(' · ')}</small>${icon('down',17)}</summary>
 <div>${active?'':`<h3>${question}</h3><p>${body}</p>`}${cards(items)}</div></details>`
 }).join('')||'<div class="nothing">没有找到相关故事，换个词试试。<br><button class="reset" data-action="reset">重新浏览</button></div>'
 const expand=$('[data-action=expand]')
 expand.hidden=!choices.length
 $('[data-action=random]').disabled=!choices.length
 const update=()=>expand.textContent=el.querySelector('details:not([open])')?'展开全部':'收起全部'
 el.querySelectorAll('details').forEach(d=>d.ontoggle=update)
 update()
}
function restoreEpoch(){
 const epoch=$('.epoch[open]')
 if(!epoch||epoch.dataset.era==='0')return
 const top=$('header').offsetHeight+14
 if(epoch.getBoundingClientRect().top>innerHeight*.52){
  window.scrollBy(0,epoch.getBoundingClientRect().top-top)
 }
}
function navigate(name){
 const hadModal=modal.open
 if(modal.open)modal.close()
 if(name===page&&!hadModal){
  if(name!=='home')window.scrollTo(0,0)
  return
 }
 if((name==='eras')!==(location.hash==='#river')){
  const url=new URL(location.href)
  url.hash=name==='eras'?'river':''
  try{history.replaceState(null,'',url)}catch{}
 }
 page=name
 document.body.classList.toggle('inside',page!=='home')
 document.querySelectorAll('header button:not(.logo)').forEach(btn=>{btn.classList.toggle('on',btn.dataset.action===page)})
 if(name==='home')home()
 if(name==='people'||name==='shelf')document.title='山河纪 · '+(name==='people'?'人物志':'我的书架')
 if(name==='eras'){document.title="山河纪 · 历史长河";timeline();showChapters();$('#keyword').oninput=showChapters}
 if(name==='people')directory()
 if(name==='shelf')shelf()
 window.scrollTo(0,0)
 if(name==='eras')restoreEpoch()
}
function popup(content,kind=''){
 modal.className=kind
 modal.innerHTML=closeButton+content
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 modal.querySelector('h2').focus({preventScroll:true})
}
function panel(title,content,eyebrow='',back=''){
 popup(`<div class="panel">${back?`<button class="back" data-action="${back}">${icon('left',14)}返回</button>`:''}<small>${eyebrow}</small><h2 id="modalTitle" tabindex="-1">${title}</h2>${content}</div>`)
}
function directory(){
 const total=Object.keys(people).length
 app.innerHTML=`<section class="inner directory">
  ${heading('人物志',collections.length+' 个时期　/　'+total+' 则小传与群像')}
  <div class="browse">
   <label>${icon('search',19)}<input type="search" id="who" placeholder="搜姓名、别称、身份或故事" aria-label="搜索人物"></label>
   <select id="when" aria-label="筛选时期"><option value="">全部时期</option>${collections.map(g=>`<option>${g.stamp}</option>`).join('')}</select>
  </div>
  <div id="portraits"></div></section>`
 $('#who').oninput=$('#when').onchange=listProfiles
 listProfiles()
}
function listProfiles(){
 const q=$('#who').value.trim(), period=$('#when').value
 const result=profileGroups.map(({group,ids})=>{
  if(period&&period!==group.stamp)return ''
  const matches=ids.filter(id=>!q||[group.stamp,...people[id].slice(0,3),otherNames[id],
   ...stories.filter(s=>s.cast.includes(id)).map(s=>s.name)].some(field=>field?.includes(q)))
  if(!matches.length)return ''
  return `<section class="period"><h2>${group.stamp}<small>${group.span}</small></h2>${peopleGrid(matches)}</section>`
 }).join('')
 $('#portraits').innerHTML=result||'<div class="nothing">这个范围里没有找到人物。<br><button class="reset" data-action="clearPeople">查看全部人物</button></div>'
}
let fromCast=false
function person(id){
 const [name,alias,job,bio,tie,source]=people[id]
 const subjects=stories.filter(s=>s.cast.includes(id))
 const info=[alias?'字'+alias:'',otherNames[id]?.split(' ').filter(v=>v!==alias&&v!==job).join(' '),job].filter(Boolean).join(' · ')
 const refs=atlasPeople.has(id)?[source]:primaryStory[id].refs
 panel(name,`<div class="bio">${face(id)}<div><h3>${info}</h3><p>${bio}</p></div></div>${tie?'<p>'+tie+'</p>':''}
  <div class="bio-refs">${refs.map(ref).join('')}</div>
  <h3>相关故事 · ${subjects.length}</h3>${rows(subjects)}`,profileGroups.find(p=>p.ids.includes(id)).group.stamp,fromCast?'cast':'')
}
function comparison(s){
 const match=decision===s.correct
 const basis=s.kind==='传说'?'传说记载':s.kind==='考古'?'考古证据':'史实'
 const option=i=>'甲乙'[i]+' · '+s.choices[i]
 return `<aside class="comparison ${match?'match':'different'}" role="status">
  <strong>${icon(match?'check':'arrow',19)}与${basis}${match?'一致':'不一致'}</strong>
  <div><span>你的选择</span><b>${option(decision)}</b></div>
  <div><span>${s.kind==='传说'?'传说所述':s.kind==='考古'?'证据指向':'史实对照'}</span><b>${option(s.correct)}</b></div>
  ${s.art?'':paragraphs(s.reason)}</aside>`
}
let reading,step,decision
function start(s,whole=false){
 reading=s
 const p=progress(s)
 // Old opinion choices cannot be graded against a different question.
 step=whole?3:p&&!p.done&&p.question===s.prompt&&p.step===1&&[0,1].includes(p.decision)?1:0
 decision=step===1?p.decision:null
 read()
}
function read(){
 const s=reading, next=stories[stories.indexOf(s)+1], whole=step===3
 const p=progress(s)
 data.progress[s.id]={step,decision,question:s.prompt,done:p?.done||step>=2,time:Date.now()}
 const newStory=s!==current
 remember(s)
 if(page==='home'){
  if(!$('#strip .chapter-page:first-child [data-id="'+s.id+'"]'))renderGroup()
  else {
   document.querySelectorAll('#strip .chapter-page:first-child .tile').forEach(el=>{
    el.setAttribute('aria-pressed',el.dataset.id===s.id)
    if(progress(story(el.dataset.id))?.done&&!el.querySelector('b'))el.insertAdjacentHTML('beforeend','<b>已读</b>')
   })
   if(newStory)hero()
   else $('.intro [data-action=start] span').textContent=label(s)
  }
 }else if(page==='shelf')shelf()
 else if(page==='eras'){
  const tag=$('#chapters [data-id="'+s.id+'"] .readstatus')
  if(tag)tag.textContent=statusText(s)
 }
 const parts=['来龙去脉','关键转折','后来怎样']
 const nextBtn=(action,title,id='')=>`<button class="primary" data-action="${action}" data-id="${id}">${title} ${icon('arrow')}</button>`
 const intro=`<small>${s.role?'假如你是'+s.role:s.kind+' · '+s.date}</small><h2 id="modalTitle" tabindex="-1">${s.title}</h2>${paragraphs(s.scene)}`
 const turn=`<small>${s.kind==='传说'?'传说中的转折':s.kind==='考古'?'考古发现':s.art?s.name:'故事转折'}</small><h2 ${step===1?'id="modalTitle" tabindex="-1"':''}>${s.answer}</h2>${paragraphs(s.fact)}`
 const after=`<h2 ${step===2?'id="modalTitle" tabindex="-1"':''}>${s.kind==='考古'?'物证留下的线索':'后来发生了什么？'}</h2>${paragraphs(s.later)}
 <aside><h3>${s.note[0]}</h3><p>${s.note[1]}</p></aside>
 <details class="references" open><summary>${icon('book',17)}史料与延伸阅读${icon('down',14)}</summary>${s.refs.map(ref).join('')}<div class="tip">正文为资料转述与解读。插画为艺术想象，短篇共用主题配图。点击资料名可联网阅读。</div></details>
 <div class="reader-actions">${whole?'<button data-action="close">结束阅读</button>':'<button data-action="back">'+icon('left',15)+'上一步</button>'}${next?nextBtn(whole?'whole':'start','下一篇 · '+next.name,next.id):nextBtn('eras','回看历史长河')}</div>`
 let content
 if(step===0)content=`${intro}
 <h3>${s.prompt}</h3><div class="choices">${s.choices.map((name,i)=>`<button data-action="decide" data-id="${i}"><span>${'甲乙'[i]}</span>${name}${icon('right',16)}</button>`).join('')}</div><div class="tip">选一个答案，看看${s.kind==='传说'?'传说里怎么讲':s.kind==='考古'?'出土物留下了哪些线索':'当时究竟发生了什么'}。</div>`
 if(step===1)content=`${comparison(s)}${turn}
 <div class="reader-actions"><button data-action="back">${icon('left',15)}重新选</button>${nextBtn('after','后来呢？')}</div>`
 if(step===2)content=after
 if(whole)content=intro+'<hr>'+turn+'<hr>'+after
 popup(`<div class="reader-top"><img alt="" src="${step&&s.id==='chibi'?cover(s):artwork(s)}"><div><small>${s.era} · ${s.location}</small><strong>${s.name}</strong></div><button aria-label="${saved(s)?'取消收藏':'收藏故事'}" class="circle reader-mark" aria-pressed="${saved(s)}" data-action="mark" data-id="${s.id}">${icon('mark',18)}</button></div>
 <div class="mode"><small>${s.kind}${s.art?" · 短篇":""}　·　约 ${Math.ceil(s.size/300)} 分钟</small><button data-action="${whole?'play':'whole'}" data-id="${s.id}">${icon('book',16)}${whole?'换成互动阅读':'直接读全文'}${icon('right',14)}</button><button data-action="close" aria-label="关闭阅读">${icon('close',18)}</button></div>
 ${whole?'':`<div class="steps">${parts.map((part,i)=>`<span class="${i===step?'active':''}">0${i+1}　${part}</span>`).join('')}</div>`}<article>${content}</article>`,'reader')
}

let context,musicLoop,master
function sound(){
 const btn=$('#audio')
 if(musicLoop){
  clearInterval(musicLoop);musicLoop=null
  master.gain.setTargetAtTime(0,context.currentTime,.2)
 }else{
  context??=new AudioContext(); context.resume()
  master=context.createGain(); master.gain.value=.22;master.connect(context.destination)
  let i=0
  const melody=[0,7,12,14,16,14,12,null,7,9,7,4,2,null,0,null,4,7,9,12,9,7,4,2,0,null,-3,0,2,4,2,null]
  function tick(){
    const t=context.currentTime
    function note(k,d,v){
      const osc=context.createOscillator(),g=context.createGain()
      osc.frequency.value=196*Math.pow(2,k/12);osc.type='sine'
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.04)
      g.gain.exponentialRampToValueAtTime(.0001,t+d);osc.connect(g).connect(master)
      osc.start(t);osc.stop(t+d)
    }
    if(i%8===0){note(-12,7,.47);note(-5,6,.25)}
    if(melody[i]!=null){note(melody[i],3.6,.35);note(melody[i]+12,1.2,.08)}
    i=(i+1)%melody.length
  }
  tick(); musicLoop=setInterval(tick,680)
 }
 const title=musicLoop?'关闭背景音乐':'开启背景音乐'
 btn.title=title;btn.setAttribute('aria-label',title);btn.setAttribute('aria-pressed',!!musicLoop)
 btn.innerHTML=icon(musicLoop?'sound':'music')
 toast(musicLoop?'背景音乐已开启':'背景音乐已关闭')
}
document.addEventListener('keydown',event=>{
 const tile=event.target.closest('#strip .tile')
 if(tile&&!modal.open&&(event.key==='Enter'||event.key===' ')){
  event.preventDefault()
  if(!event.repeat)start(story(tile.dataset.id))
 }
})
document.addEventListener('dblclick',event=>{
 const tile=event.target.closest('#strip .tile')
 if(tile&&!modal.open&&!tile.closest('[inert]'))start(story(tile.dataset.id))
})
document.addEventListener('click',event=>{
 const epoch=event.target.closest('.epoch > summary')?.parentElement
 if(epoch&&!epoch.open)remember(lastStory(collections[epoch.dataset.era]))
 const btn=event.target.closest('button[data-action]')
 if(!btn){
  if(event.target===modal){
   const r=modal.getBoundingClientRect()
   if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)modal.close()
  }
  return
 }
 const {action,id}=btn.dataset, s=story(id)
 switch(action){
 case 'home':case 'eras':case 'shelf':case 'people':navigate(action);break
 case 'clearPeople':directory();break
 case 'reset':
  $('#keyword').value=''
  $('.filters button').click()
  break
 case 'saved':case 'recent':shelfTab=action;shelf();break
 case 'filter':
  document.querySelectorAll('.filters [data-id]').forEach(b=>b.setAttribute('aria-pressed',btn===b))
  showChapters();break
 case 'expand':{
  const open=!!$('#chapters details:not([open])')
  document.querySelectorAll('#chapters details').forEach(d=>d.open=open)
  btn.textContent=open?'收起全部':'展开全部';break
 }
 case 'random':{
  const results=[...document.querySelectorAll('#chapters .entry')]
  if(results.length)start(story(results[Math.floor(Math.random()*results.length)].dataset.id));break
 }
 case 'whole':start(s,true);break
 case 'play':step=0;decision=null;read();break
 case 'start':start(s);break
 case 'decide':decision=Number(id);step=1;read();break
 case 'after':step=2;read();break
 case 'back':step--;read();break
 case 'close':modal.close();break
 case 'audio':sound();break
 case 'all':{const c=collection(current);panel(c.title,rows(c.ids.map(story)),c.span+' · 全部篇章');break}
 case 'cast':panel('登场人物',peopleGrid(current.cast),current.name);break
 case 'person':fromCast=!!btn.closest('dialog');person(id);break
 case 'choose':
  if(s!==current){
   remember(s);hero()
   document.querySelectorAll('#strip .chapter-page:first-child .tile').forEach(el=>el.setAttribute('aria-pressed',el===btn))
  }
  break
 case 'earlier':case 'later':turnPage(action==='later'?1:-1);break
 case 'mark':
  data.saves=saved(s)?data.saves.filter(k=>k!==id):[id,...data.saves]
  toast(saved(s)?'已加入我的书架':'已取消收藏');save()
  if(page==='shelf')shelf()
  if(page==='home'&&s===current)$('.mark').outerHTML=mark(s)
  if(modal.open){
    btn.setAttribute('aria-pressed',saved(s));btn.setAttribute('aria-label',saved(s)?'取消收藏':'收藏故事')
  }
 }
})
$('#audio').innerHTML=icon('music',21)
$('#shelf').innerHTML=icon('shelf',20)+'<span>我的书架</span>'
history.scrollRestoration='manual'
navigate(location.hash==='#river'?'eras':'home')
