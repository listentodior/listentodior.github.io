'use strict';
// One renderer for the tour card and timeline. Partial lists never inherit the reference order.
function tourSetlists(en,esc,modal){
 const t=(zh,english)=>en?english:zh;
 const num=n=>String(n).padStart(2,'0');
 const external=(url,name)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)} <span aria-hidden="true">↗</span></a>`;
 function row(title,index,mark='',url='',badge=''){
  const clip=/youtube\.com|\/reel\/|\/videos\//.test(url);
  return `<li><span class="set-num" aria-hidden="true">${index?num(index):'✦'}</span>
   <div class="set-name">${title==='27' ? t('《27》','“27”') : esc(title)}${mark?`<small>${esc(mark)}</small>`:''}${badge?`<em>${badge}</em>`:''}</div>
   ${url?external(url,clip?t('现场','Watch'):t('记录','Post')):''}</li>`;
 }
 function render(e){
  const {guest,story,full,picks,marks,links,refs,basis,klNight}=e.concert;
  const caption=klNight===1?t('只在首晚唱的四首歌','Four songs only on night one'):klNight===2?t('只在次晚唱的四首歌','Four songs only on night two'):t('当晚特别曲','Show highlights');
  const selected=`<div class="set-guest">${guest?`${guest===t('没有正式嘉宾','No billed guest')?'':t('嘉宾','Guest lineup')} <strong>${esc(guest)}</strong>`:t('现场选曲','Live selections')}</div>
   <ul class="set-picks">${picks.map(i=>row(e.setlist[i-1],full?i:0,marks[i],links[i])).join('')}</ul>`;
  const button=klNight?t(`查看${klNight===1?'首':'次'}晚完整歌单`,`Full setlist · Night ${klNight}`):t('查看完整歌单','Full setlist');
  const list=full?`<details class="set-full"><summary>${button} <b>${e.setlist.length} ${e.concert.segments?t('段','segments'):t('首','songs')}</b></summary>
    <div class="set-inner"><p>${esc(basis)}</p><ol class="set-rows">${e.setlist.map((s,k)=>row(s,k+1,marks[k+1],links[k+1],picks.includes(k+1)?klNight?t('当晚限定','Night exclusive'):t('特别曲','Highlight'):'')).join('')}</ol></div></details>`:'';
  const sources=`<div class="set-sources">${refs.map(r=>external(r.url,r.name)).join('')}</div>`;
  const card=`<div class="set-kicker">${e.date.replaceAll('-','.')}　/　${klNight?'KL · DAY '+num(klNight):full?t('完整歌单','Full setlist'):t('仅收录已确认的特别曲','Confirmed highlights only')}</div>`;
  return {caption,card,selected,story:`<p class="set-story">${esc(story)}</p>`,list,sources,
    detail:`<div class="set-detail"><h4>${caption}</h4>${selected}${list}${sources}</div>`};
 }
 function guide(){
  const songs=['Kampung Girl 普通人','你最近过得好吗？','如果那通电话有接通','爱自己更深','泪桥','最后一次','在加纳共和国离婚','过了几天','人的这一生','靠关系','大人的快乐','节约用爱','人醒着不过一万多天','LOUISE','Proud of Myself','我要发疯','阿呆','给我的 CRUSH','花期不同','Kampung Girl 普通人','有天会再相见'];
  const notes={6:t('本轮唱至香港第二晚','Last sung on Hong Kong night two'),10:t('部分场次','Selected shows'),18:t('部分场次','Selected shows'),20:t('安可','Encore')};
  const parts=[[t('开场','Opening'),0,3],[t('前段','First set'),3,8],[t('中段','Middle set'),8,13],[t('后段','Final set'),13,17],[t('安可与尾段','Encore and closing songs'),17,21]];
  modal(t('巡演常用歌单','Tour staples'),`<div class="set-guide"><p>${t('这份参考曲序来自云顶、美里、新加坡、台北两晚和槟城的歌迷记录与演后报道。各站会穿插限定曲和嘉宾表演，吉隆坡周年场另有编排。','This guide draws on fan notes and reports from Genting, Miri, Singapore, both Taipei nights and Penang. Special songs and guest appearances varied. The Kuala Lumpur anniversary shows had a different running order.')}</p>
   ${parts.map(([label,start,end])=>`<h3>${label}</h3><ol class="set-rows" start="${start+1}">${songs.slice(start,end).map((song,i)=>row(song,start+i+1,notes[start+i+1])).join('')}</ol>`).join('')}</div>`);
 }
 return {render,guide};
}


function runChinese({events,songs,instagramIndex,videos},prior){
 const controller=new AbortController()
 const listen=(el,name,fn,opts={})=>el.addEventListener(name,fn,{...opts,signal:controller.signal})
'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const icons={
 search:'<circle cx="10.8" cy="10.8" r="7.7"/><path d="m17 17 4.3 4.3"/>',
 heart:'<path d="M20.84 4.61a5.48 5.48 0 0 0-7.8 0L12 5.7l-1.05-1.09a5.51 5.51 0 0 0-7.8 7.78L12 21l8.84-8.61a5.48 5.48 0 0 0 0-7.78Z"/>',
 history:'<path d="M3 11a9 9 0 1 1 2.1 7M3 5v6h5m4-4v5l3.5 2"/>',
 shuffle:'<path d="M3 6h2C11 6 13 18 19 18h2m-3-3 3 3-3 3M3 18h2c2 0 3.5-1.5 5-3.2M14 9c1.4-1.8 3-3 5-3h2m-3-3 3 3-3 3"/>',
 next:'<path fill="currentColor" d="m5 5 11 7-11 7zM18 5h1v14h-1z"/>',
 prev:'<path fill="currentColor" d="m19 5-11 7 11 7zM5 5h1v14H5z"/>',
 play:'<path d="M6 4.5Q6 3.3 7.3 4L20 11.4Q21 12 20 12.6L7.3 20Q6 20.7 6 19.5Z" fill="currentColor" stroke-width=".8"/>',
 pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',
 queue:'<path d="M3 5h18M3 11h10M3 17h7m10-7v7m0-7 2-1"/><ellipse cx="17.2" cy="18.5" rx="2.9" ry="2.4"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q3 4 0 8m3-11q5 7 0 14"/>',
 muted:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6"/>',
 more:'<path d="M5 12h14m-7-7v14"/>',filter:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
 sort:'<path d="M7 4v16m-4-4 4 4 4-4M17 20V4m-4 4 4-4 4 4"/>',
 down:'<path d="m6 9 6 6 6-6"/>',x:'<path d="m5 5 14 14M5 19 19 5"/>',
 link:'<path d="m10 14 4-4M8 11l-2.6 2.6a4 4 0 0 0 5.7 5.7L14 16M10 8l3-3a4.2 4.2 0 0 1 6 6l-3 3"/>',
 menu:'<path d="M3 7h18M3 16h18"/>',
 film:'<rect x="2.5" y="4" width="19" height="16" rx="3"/><path fill="currentColor" d="m10 9 5 3-5 3z"/>',
 yt:'<rect x="2" y="5" width="20" height="14" rx="4"/><path fill="currentColor" d="m10 9 5 3-5 3z"/>',
 ig:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".6"/>',
 chevron:'<path d="m15 5-7 7 7 7"/>',
 back:'<path d="M3 5v6h6M4 10a9 9 0 1 1 2 8"/>'
};
const ic=n=>`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]}</svg>`;
all('i[data-icon]').forEach(i=>i.outerHTML=ic(i.dataset.icon));
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const link=(name,url,icon='link')=>`<a target="_blank" rel="noreferrer" href="${esc(url)}">${ic(icon)}${esc(name)}</a>`;
function date(x){return ['2012','2013'].includes(x)?'约 '+x+' 年':x.length===4?x+' 年':x.replaceAll('-','.')}
const eBy=id=>events.find(e=>e.id===id),onDate=d=>events.find(e=>e.date===d&&e.kind==='舞台');
const aud=$('#audio'),pop=$('#pop'),inside=$('#inside');
const order=musicOrder(songs);
let current=4,muteMini=false,started=false,autoToast,timelineYear='',descending=false,timelinePage=0,tab='original';
let saved=new Set;try{saved=new Set(JSON.parse(localStorage.getItem('hearDior.love')||'[]'))}catch{}
const music=musicLibrary({songs,events,order,modal,$,all,link,ic,esc,date,smallEvent,songRow,clip,fav,norm,listen,updateControls,choose,current:()=>current,english:document.documentElement.lang==='en'});
function toast(msg){const el=$('#toast');(pop.open?inside:document.body).append(el);el.innerHTML=msg;el.classList.add('on');clearTimeout(autoToast);autoToast=setTimeout(()=>{el.classList.remove('on');$("#site").append(el)},3600)}
function fav(id){return `<button class="round ${saved.has(id)?'loved':''}" data-save="${id}" aria-label="${saved.has(id)?'取消收藏':'加入收藏'}" aria-pressed="${saved.has(id)}">${ic('heart')}</button>`}
function flipSave(id){
 saved.has(id)?saved.delete(id):saved.add(id);
 try{localStorage.setItem('hearDior.love',JSON.stringify([...saved]))}catch{toast('此窗口只会临时保留收藏')}
 all('[data-save="'+id+'"]').forEach(b=>b.outerHTML=fav(id));
 updateControls();
 if($('#favList'))paintFaves();
}
const dur=t=>Number.isFinite(t)?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):'–:––';
function wave(){
 let html='',seed=current+3,rand=()=>((seed=(seed*16807)%2147483647)/2147483647);
 for(let i=0;i<230;i++)html+=`<b style="height:${Math.round(3+Math.abs(Math.sin(i*.128)*17+Math.cos(i*.03)*6)*rand()+rand()*12)}px"></b>`;
 $('#wave').innerHTML=html;sync();
}
function sync(){
 let d=aud.duration,t=aud.currentTime||0,p=(!d?0:t/d);
 $('#position').textContent=dur(t);$('#duration').textContent=dur(d||30);
 $('#seek').value=Math.round(p*1000);$('#seek').setAttribute('aria-valuetext',dur(t));
 const w=$('#wave');let total=w.clientWidth*p;
 for(let b of w.children)b.classList.toggle('lit',b.offsetLeft<total);
}
function updButton(b,icon,label){b.innerHTML=ic(icon);b.setAttribute('aria-label',label);b.title=label}
function updateControls(){
 let playing=!aud.paused;
 all('[data-action=play]').forEach(b=>updButton(b,playing?'pause':'play',playing?'暂停':'播放试听'));
 all('[data-track]').forEach(b=>{let sel=Number(b.dataset.track)===current;b.classList.toggle('active',sel);updButton(b,sel&&playing?'pause':'play',(sel&&playing?'暂停':'试听')+'《'+songs[b.dataset.track].title+'》');if(b.closest('.byline'))b.append(sel&&playing?'暂停':'试听')});
 let heart=$('[data-action=nowheart]'),yes=saved.has('s'+current);
 heart.classList.toggle('loved',yes);heart.setAttribute('aria-pressed',yes);heart.setAttribute('aria-label',yes?'取消收藏当前歌曲':'收藏当前歌曲');
 updButton($('[data-action=mute]'),aud.muted?'muted':'sound',aud.muted?'打开声音':'静音');
 music.draw();checkMini()
}
function checkMini(){$('.mini').hidden=!started||muteMini||aud.paused||$('#deck').getBoundingClientRect().bottom>72}
function fail(){if(controller.signal.aborted)return;if(started&&!music.isCurrentVideo())toast('暂时无法试听　'+link('在 '+music.service(songs[current])+' 打开',songs[current].url));updateControls()}
function choose(id,play=true,audioOnly=false){
 current=Number(id);let s=songs[current];$('#cover').src='img/'+s.img+'.jpg';$('#playing').textContent=$('#miniName').textContent=s.title;$('#by').textContent=s.artist;music.deck(s,audioOnly);
 if(music.isVideo(s)){
   aud.pause();started=false;
   if(aud.hasAttribute('src')){aud.removeAttribute('src');aud.load()}
   if(play)music.showVideo(s);
   updateControls();return;
 }
 if($('#songVideo'))pop.close();
 if(aud.getAttribute('src')!==s.src)aud.src=s.src;
 wave();if(play){started=true;muteMini=false;aud.muted=false;aud.play().catch(e=>{if(e.name!=='AbortError')fail()})}updateControls()
}
function toggle(){if(music.isCurrentVideo()){music.showVideo(songs[current]);return}if(!aud.paused){aud.pause();return}started=true;muteMini=false;if(aud.error){choose(current,true,music.audioOnly());return}aud.play().catch(fail)}
for(let type of ['play','pause','volumechange','ended'])listen(aud,type,updateControls)
for(let type of ['timeupdate','loadedmetadata','durationchange'])listen(aud,type,sync)
listen(aud,'ended',()=>{aud.currentTime=0;started=false;checkMini()})
$('#seek').oninput=e=>{if(aud.duration)aud.currentTime=aud.duration*e.target.value/1000};
function clip(id){return `<button class="round clip" data-track="${id}" aria-label="试听">${ic('play')}</button>`}
function eventImg(e){return e.photos[0]?.key||e.clips[0]?.key||(e.song!=null?songs[e.song].img:null)}
function row(e){let img=eventImg(e);return `<article class="event"><div class="date">${date(e.date)}<small>${e.kind}</small></div>
<div class="story">${img?`<img ${e.uncropped?'style="object-fit:contain"':''} src="img/${img}.jpg" loading="lazy" alt="">`:''}<div><h3><button data-event="${e.id}">${esc(e.title)}</button></h3><p>${esc(e.summary)}</p><div class="byline">${link(e.sources[0].name,e.sources[0].url)} ${order.includes(e.song)?`<button data-track="${e.song}">${ic('play')}试听</button>`:''}
<button data-event="${e.id}">查看详情 ${ic('more')}</button></div></div></div>${fav(e.id)}</article>`}
const years=['',...new Set(events.map(e=>e.date.slice(0,4)))];
const perPage=8, historyToggle=$('#toggleHistory'), historyBody=$('#historyBody')
let totalPages=1
function showHistory(open){
 historyBody.hidden=!open
 historyToggle.setAttribute('aria-expanded',String(open))
 historyToggle.querySelector('span').textContent=open?'收起时光轴':`展开 ${events.length} 条记录`
}
function goPage(number){
 timelinePage=Math.max(0,Math.min(totalPages-1,number))
 timeline()
 $('#amount').focus({preventScroll:true})
 $('.pageInfo').scrollIntoView({block:'start',behavior:'instant'})
}
function pager(position){
 if(totalPages<=1)return ''
 return `<button data-page-step="-1" ${timelinePage===0?'disabled':''}>上一页</button>
 <label class="choosePage"><select aria-label="${position}跳到时光轴页码">${Array.from({length:totalPages},(_,i)=>`<option value="${i}" ${i===timelinePage?'selected':''}>${i+1} / ${totalPages}</option>`).join('')}</select>${ic('down')}</label>
 <button data-page-step="1" ${timelinePage+1>=totalPages?'disabled':''}>下一页</button>`
}
function timeline(reset=false){
 if(reset)timelinePage=0
 const kind=$('#kind').value
 const list=events.filter(e=>!kind||kind===e.kind)
 const ys=years.filter(y=>list.some(e=>e.date.startsWith(y)))
 if(!ys.includes(timelineYear))timelineYear=''
 $('#years').innerHTML=ys.map(y=>`<button aria-pressed="${timelineYear===y}" data-year="${y}">${y||'全部'}</button>`).join('')
 let view=list.filter(e=>e.date.startsWith(timelineYear))
 if(descending)view.reverse()
 totalPages=Math.max(1,Math.ceil(view.length/perPage))
 timelinePage=Math.min(totalPages-1,timelinePage)
 const start=timelinePage*perPage,end=Math.min(start+perPage,view.length)
 $('#feed').innerHTML=view.slice(start,end).map(row).join('')
 $('#amount').textContent=`第 ${start+1}–${end} 条，共 ${view.length} 条`
 $('#clearHistory').hidden=!(timelineYear||kind)
 $('#topPager').innerHTML=pager('顶部')
 $('#bottomPager').innerHTML=pager('底部')
 updateControls()
}
historyToggle.onclick=()=>{
 const open=historyBody.hidden
 showHistory(open)
 if(!open&&location.hash==='#timeline')history.replaceState(null,'',location.pathname+location.search)
 if(open)$('#timeline').scrollIntoView({block:'start'})
}
$('#kind').onchange=()=>timeline(true)
$('#clearHistory').onclick=()=>{
 $('#kind').value=timelineYear=''
 timeline(true)
 $('#years').scrollLeft=0
 $('#years button').focus({preventScroll:true})
}
listen(historyBody,'change',ev=>{
 if(ev.target.matches('.choosePage select'))goPage(Number(ev.target.value))
})
listen(historyBody,'click',ev=>{
 const step=ev.target.closest('[data-page-step]')
 if(step)goPage(timelinePage+Number(step.dataset.pageStep))
})
showHistory(location.hash==='#timeline')

function renderMusic(){music.shelf(tab,next=>{tab=next;renderMusic()})}
const tour=[['云顶','云星剧场','2025-12-13'],['美里','美里室内体育馆','2026-03-14'],['新加坡','The Star Theatre','2026-03-28'],['台北','Zepp New Taipei','2026-04-16','2026-04-17'],['巴厘岛','Lotus Pond, GWK','2026-06-06'],['槟城','Setia SPICE Arena','2026-06-27'],['悉尼','Roundhouse','2026-08-25'],['墨尔本','Forum Melbourne','2026-08-27'],['伦敦','Clapham Grand','2026-09-02'],['香港','麦花臣场馆','2026-10-03','2026-10-04'],['吉隆坡','Unifi Arena','2026-12-12','2026-12-13']];
const tourImages=['gent69','show211_09','sp24','show179_04','show149_05','pcyp58','show93_02','show88_06','show84_01','show66_03','kl5']
let activeCity=0,night=0,photoAt=0
function paintTourPicture(){
 const [,venue,...dates]=tour[activeCity],e=onDate(dates[night])
 const ps=e.photos,p=ps[photoAt], flag=p.portrait?'narrow':/海报|宣传照|座区|安排/.test(p.caption)?'poster':''
 $('#venuePic').innerHTML=`<button class="showMain ${flag}" data-zoom="${e.id}" data-pos="${photoAt}" aria-label="打开巡演照片 · ${esc(p.caption)}"><img src="${photoURL(p.key)}" alt="${esc(p.caption)}"><span>${ic('more')} ${photoAt+1} / ${ps.length}</span></button><div class="photoText">${esc(p.caption)}　·　${link(p.by,p.url)}</div>`
 $('#thumbs').innerHTML=ps.map((p,i)=>`<button data-tourpic="${i}" aria-label="巡演照片 ${i+1} · ${esc(p.caption)}" aria-pressed="${i===photoAt}"><img src="${photoURL(p.key)}" loading="lazy" alt=""></button>`).join('')
 const focus=$('#thumbs [aria-pressed=true]')
 if(focus){let strip=$('#thumbs');strip.scrollLeft=focus.offsetLeft-(strip.clientWidth-focus.offsetWidth)/2}
}
const sets=tourSetlists(false,esc,modal);
function renderTour(i,n=0){
 activeCity=i;night=n
 let [city,venue,...dates]=tour[i],e=onDate(dates[n]),ps=e.photos
 photoAt=n?Math.max(0,ps.findIndex(p=>p.key===(i===10?'pckl4':i===3?'show179_06':'vucORFtd7KsU'))):Math.max(0,ps.findIndex(p=>p.key===tourImages[i]))
 $('#cities').innerHTML=tour.map(([c],j)=>`<button data-city="${j}" aria-pressed="${j===i}">${c}</button>`).join('')
 $('#nights').innerHTML=`<span>${city} · ${venue}</span><div>${dates.map((d,k)=>dates.length===1?`<time>${date(d)}</time>`:`<button data-city="${i}" data-night="${k}" aria-pressed="${n===k}">${date(d)} · 第${k?'二':'一'}晚</button>`).join('')}</div>`
 let video=e.clips.find(v=>!v.name.includes('MV')&&!v.post)
 const set=sets.render(e)
 $('#tourSet').innerHTML=set.list+set.sources
 $('#pass').innerHTML=`${set.card}<div class="showHead"><h3>${set.caption}</h3>${fav(e.id)}</div>${set.selected}${set.story}
 <div class="moreLive"><button class="simple" data-event="${e.id}">${ic('more')}完整故事与影像</button>${video?link(video.url.includes('instagram.com')?'看相关短片':'看演出片段',video.url,video.url.includes('instagram.com')?'ig':'yt'):link('读大颖的巡演手记','https://www.instagram.com/p/DgferdrGoEx/','ig')}</div>`
 paintTourPicture()
}

function songRow(id){const s=songs[id];return `<div class="row">${clip(id)}<button class="result" data-song="${id}"><img src="img/${s.img}.jpg" alt="" loading="lazy"><span>${esc(s.title)}<small>${esc(s.artist)} · ${s.date.slice(0,4)} · ${esc(music.descriptors(s).join(" · ")||music.label(s))}</small></span></button>${fav('s'+id)}</div>`}
function smallEvent(e){return `<div class="row"><button class="result" data-event="${e.id}"><span><small>${date(e.date)} · ${e.kind}</small>${esc(e.title)}</span></button>${fav(e.id)}</div>`}
let stack=[],page=null;
function modal(title,body,load){
 if($('#toast'))$('#site').append($('#toast'));
 if(!pop.open)stack=[];
 if(pop.open&&page&&!$("#songVideo"))stack.push({...page,scroll:pop.scrollTop,term:$('#query')?.value});
 page={title,body,load};
 inside.innerHTML=`<div class="modalHead">${stack.length?`<button class="round" aria-label="返回" data-action="back">${ic('back')}</button>`:''}<h2 id="popTitle">${title}</h2><button class="round" aria-label="关闭" data-action="close">${ic('x')}</button></div><div class="modalBody">${body}</div>`;
 inside.querySelectorAll('[data-save]').forEach(el=>el.outerHTML=fav(el.dataset.save));
 clearTimeout(rotationTimer);if(!pop.open)pop.showModal();else inside.querySelector('[data-action=close]').focus({preventScroll:true});
 pop.scrollTop=0;if(load)load();updateControls()
}
function back(){let p=stack.pop();if(!p)return pop.close();page=null;modal(p.title,p.body,p.load);if($('#query')){$('#query').value=p.term||'';search()}pop.scrollTop=p.scroll}
listen(pop,'close',()=>{if(pop.open)return;stack=[];page=null;$('#site').append($('#toast'))})
listen(pop,'click',e=>{if(e.target===pop){let r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pop.close()}})
const photoURL=k=>'img/'+k+'.jpg'
const isPortrait=k=>k==='dec22mic'||k==='sh4x1'||k==='sh0x1'||k==='sh1x1'||k.startsWith('goody')||k.startsWith('dec21look')||k.startsWith('ig')&&!['ig4','ig102'].includes(k)
function media(e){
 const ps=e.photos,cs=e.clips.filter(v=>!v.post||!ps.some(p=>p.url===v.url));
 const pictures=ps.length?`<div class="filmstrip ${ps.length===1?'single':''}">${ps.slice(0,6).map((p,i)=>`<button class="frame ${e.artwork?'chartArt ':''}${(p.portrait||isPortrait(p.key))?'portrait':''}" data-zoom="${e.id}" data-pos="${i}" aria-label="放大图片 ${i+1} · ${esc(p.caption)}"><img src="${photoURL(p.key)}" alt="${esc(p.caption)}" ${i?'loading="lazy"':''}><span>${ic('more')}</span></button>`).join('')}</div><div class="piclabel">${ps.length>6?`<button data-zoom="${e.id}" data-pos="0" class="moreSet">浏览全部 ${ps.length} 幅影像 ${ic("more")}</button><br>`:""}${esc(ps[0].caption)}　·　${ps.length} ${ps.some(p=>p.still)?'幅，含短片封面':'张'}，点图放大</div>`:'';
 const films=cs.length?`<div class="cinema">${cs.map((v,i)=>`<a class="viewclip ${(v.post||isPortrait(v.key))?'shortvideo':''}" href="${esc(v.url)}" rel="noreferrer" target="_blank"><span class="still"><img src="${photoURL(v.key)}" alt="" ${i?'loading="lazy"':''}><b>${ic(v.post?'ig':'play')}</b></span><span>${esc(v.name)}<small>${v.url.includes('instagram.com')?'Instagram':'YouTube'}　${v.post?'查看原帖':'观看原片'} ↗</small></span></a>`).join('')}</div>`:'';
 return {pictures,films}
}
const teamStories=[['huataipei','台北重逢'],['huaxuan','Huaxuan 加入团队'],['lostcontrolfound','成立公司'],['lostcontrol','跨年官宣'],['lcstudio','实体工作室'],['lcgolf','团队日常'],['lostfive','五人的全女班']]
function personalPath(id){
 const routes={e7118decd3:[['may23','为什么是 5 点 23 分？'],['gentingletter','开票后的信'],['ee9d4a46e3','首场个唱现场与歌单']],e0be0736ca:[['twowishes','2023 年的拍戏日记'],['e1fab31232','电影《半斤百两》'],['e95b7ca9d2','电影《老婆，我爱你！》']],taiwantrip:[['surprisetrip','在台下找一位旅伴'],['taiwanbooth','在台湾拍大头贴']],eightysen:[['gala2026','第二年的春晚'],['redpacket','新年的红包']],gala2026:[['redpacket','新年的红包']],feb26:[['birthday21','21 岁的蛋糕'],['eb24bfa3ae','生日专场'],['onevoice24','第一位听众']],may23:[['e16e5c3b16','第一块应援牌'],['ecba1a3a8c','梦里的妈妈'],['e76fca57c5','没有接通的电话'],['e7118decd3','为什么在云顶开唱']],eadb757556:[['may23','5 月 23 日的思念']]}
 return routes[id]?'<div class="teamPath" role="group" aria-label="相关故事">'+routes[id].map(([key,name])=>'<button data-event="'+key+'">'+name+'</button>').join('')+'</div>':''
}
function teamPath(id){
 if(!teamStories.some(([key])=>key===id))return ''
 return `<div class="teamPath" role="group" aria-label="大颖和她的团队">${teamStories.map(([key,label])=>`<button data-event="${key}" aria-pressed="${key===id}" ${key===id?'disabled':''}>${label}</button>`).join('')}</div>`
}
const momentIDs=['e19518ce13','ecba1a3a8c','ed283fa208','ee9d4a46e3','e6b65b5249','ea8f07676d']
function momentControls(id){
 const current=momentIDs.indexOf(id)
 return `<div class="momentControls" role="group" aria-label="浏览高光时刻">
 <button data-moment="${momentIDs[(current+momentIDs.length-1)%momentIDs.length]}" data-rotate-moment>上一则</button>
 <span>${current+1} / ${momentIDs.length}</span>
 <button data-moment="${momentIDs[(current+1)%momentIDs.length]}" data-rotate-moment>下一则</button>
 </div>`
}


function detail(id,moment=false){
 let e=eBy(id);if(!e)return;
 let {pictures,films}=media(e),next=eBy(e.see),index=events.indexOf(e),other=events[index+1];
 let credits=e.sources.filter(a=>!e.clips.some(v=>v.url===a.url)||e.photos.some(p=>p.url===a.url));
 modal(moment?'高光时刻':'时光轴 · '+e.kind,`<div class="reading articleFull ${e.feature||e.id==='popup'?'shStory':''}">
 <div class="sectionTop"><span class="date">${date(e.date)}${e.storyPart?'　·　创作日记 0'+e.storyPart:''}</span>${fav(id)}</div>
 <h3>${esc(e.title)}</h3><p>${esc(e.body)}</p>${id==='airport'?films:''}${pictures}
 ${e.onStage?`<p>${esc(e.onStage)}</p>`:''}<p>${esc(e.more).replaceAll('\n\n','</p><p>')}</p>${e.concert?sets.render(e).detail:e.setlist?.length?`<p class="setSummary">现场选曲　${e.setlist.map(esc).join(' · ')}</p>`:''}${e.note?`<small class="basis">${esc(e.note)}</small>`:''}
 ${teamPath(id)}${personalPath(id)}${id==='airport'?'':films}${e.feature?`<button class="toSH" data-action="shanghai">回看上海时装周手记 ${ic('more')}</button>`:''}${[e.song,...(e.also||[])].filter(n=>order.includes(n)).map(songRow).join('')}
 ${credits.length?`<div class="credits">${credits.map(a=>link(a.name,a.url,a.url.includes('instagram.com')?'ig':a.url.includes('youtube.com')?'yt':'link')).join('')}</div>`:''}
 ${moment?momentControls(id):next||other?`<div class="moreStory"><small>${next?'沿着故事读下去':'下一条记录'}</small>${smallEvent(next||other)}</div>`:''}
 </div>`)
}
const quoteIDs=[12, 1, 3, 13, 4, 5, 6, 7, 8, 9, 10, 11]
const quotes=[
 ['只要你覺得你不只是這樣\n妳就不止這樣✨','大颖 · 10 月 11 日 RUI 造型短片','shrui','sh3x6','https://www.instagram.com/p/DeWV9k9GrW2/'],
 ['勇敢比不會更重要。','歌迷珍藏 · 逐字出处待考','ig6','bella64'],
 ['因為缺憾，我完整。','快闪展览 · 投影墙上的原句','starhill','d10096','https://www.instagram.com/p/DepBUxxGh0f/'],
 ['不依附誰 便能自由如風','大颖 · 上海街拍手记','shwind','sh5x3','https://www.instagram.com/p/DeYsQygGhTX/'],
 ['人醒著不過一萬多天，\n顧慮太多就太浪費。','歌词 ·《人醒着不过一万多天》','e51175e044','starhill2','https://www.youtube.com/watch?v=1GlGeaQ4UE8'],
 ['未来之所以叫未来，\n因为它还 未 来。','她在武吉免登快闪演出中分享的读书摘句','starhill','starhill5','https://www.orientaldaily.com.my/news/entertainment/2026/10/19/856199'],
 ['比起犯错，我更怕错过。','新加坡演唱会 · 8world 现场记录','ea664bf6be','sp24','https://vibes.8world.com/music/dior-da-ying-concert-singapore-3100601'],
 ['每写一首歌，\n我都更认识自己一点。','《都会佳人》二月封面专访','bella','bella62','https://cittabella.my/2026/02/cover-story-dior/'],
 ['路要走才知道，想做就去做。','新加坡演唱会 · 8world 现场记录','ea664bf6be','sp27','https://vibes.8world.com/music/dior-da-ying-concert-singapore-3100601'],
 ['我總是相信這個世界上，\n萬事都有發生的可能。','大颖写在家中饭桌前的长信','ig0','gent61','https://www.instagram.com/p/DRkLF2NEnaW/'],
 ['感受到真心就相信。','大颖 · Instagram 随笔','ig26','profile26','https://www.instagram.com/p/DgHFsb2miSu/'],
 ['做就對了，萬一成功了呢？','台北演唱会 · Hit FM 现场记录','e1edb4d240','tourpic5','https://www.hitoradio.com/newweb/82972hitonews']
].map(([words,credit,event,pic,url],i)=>({words,credit,event,pic,url,id:'quote'+quoteIDs[i]}))
const quoteSynonyms={quote12:'只要你相信你不只是这样那你就不止这样',quote3:'因为遗憾我完整'}
for(const [oldKey,newKey] of [['quote0','quote12'],['quote2','quote3']]){
 if(saved.delete(oldKey)){saved.add(newKey);try{localStorage.setItem('hearDior.love',JSON.stringify([...saved]))}catch{}}
}
function quoteRow(q){
 return `<div class="row"><button class="result" data-quote="${q.id}"><span>${esc(q.words)}<small>${esc(q.credit)}</small></span></button>${fav(q.id)}</div>`
}
let quoteIndex=0
function quoteContent(q){
 return `<div class="quoteCard"><img class="quotePortrait" loading="lazy" src="${photoURL(q.pic)}" alt=""><div class="quoteWrite"><div class="quoteTop"><span>DIOR　/　摘句</span>${fav(q.id)}</div>
 <blockquote>${esc(q.words)}</blockquote><div class="qcredit">${q.url?link(q.credit,q.url):esc(q.credit)}</div>
 <div class="qfoot"><button class="goStory" data-event="${q.event}">${ic('history')}${q.url?'读当时的故事':'延伸阅读'}</button>
 <button data-copyq="${q.id}" aria-label="复制这句话"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V4Q16 3 15 3H4Q3 3 3 4V15Q3 16 5 16"/></svg>复制</button></div></div></div>`
}
function paintQuote(i){
 quoteIndex=(i+quotes.length)%quotes.length
 $('#quoteCard').innerHTML=quoteContent(quotes[quoteIndex])
 $('#qNum').textContent=(quoteIndex+1)+' / '+quotes.length
}
function quotesPage(){modal('语录手记',`<div class="footnote">点开摘句可读当天的故事。优先采用原帖与现场文字。歌迷常用的另一种写法也能搜到同一张卡片。</div>`+quotes.map(quoteRow).join(''))}
function quotePage(q){modal('语录手记',quoteContent(q))}
async function copyQuote(q){
 let words=q.words.replaceAll('\n','')
 try{await navigator.clipboard.writeText(words);toast('已复制这句话')}
 catch{modal('选中并复制',`<textarea readonly class="manualCopy">${esc(words)}</textarea>`,()=>$('.manualCopy').select())}
}
function feedIG(initialQuery=''){
 // This closure is saved by modal() so Back restores both filters and the current page.
 const state={query:typeof initialQuery==='string'?initialQuery:'',year:'',month:'',format:'all',oldest:false,page:0}
 const batch=18
 let rows,years,latest,monthNow
 const normalize=s=>norm(String(s).normalize('NFKC')).replace(/(\d{4})[年.\/-](\d{1,2})(?:[月.\/-](\d{1,2})日?|月)?/g,(_,y,m,d)=>y+m.padStart(2,'0')+(d||'').padStart(d?2:0,'0'))
 function indexPosts(){
  const stories=new Map(events.map(e=>[e.id,e]))
  rows=instagramIndex.map((p,index)=>{
   const e=p.id?stories.get(p.id):null
   const d=String(p.d||'').trim().replace(/[/.]/g,'-')
   const year=/^\d{4}/.test(d)?d.slice(0,4):''
   const month=year?d.slice(5,7):''
   const title=String(p.name||e?.title||'大颖的手记')
   const excerpt=String(p.excerpt||'').trim()
   const text=normalize([d,title,excerpt,p.co,p.tags,e?.summary,e?.kind,e?.feature,e?.id==='lostcontrolfound'?'失控':'',e?.id==='huaxuan'?'叶骅萱 Huaxuan Hua Xuan':''].join(' '))
   return {p,index,e,d,year,month,title,excerpt,text}
  })
  years=[...new Set(rows.map(r=>r.year).filter(Boolean))].sort().reverse()
  latest=rows.filter(r=>r.month).map(r=>r.d.slice(0,7)).sort().at(-1)||''
  monthNow=new Date(Date.now()+8*3600000).toISOString().slice(0,7)
 }
 function draw(){
  if(!rows)indexPosts()
  const root=$('#igBrowser')
  const year=$('#igYear'),month=$('#igMonth'),sort=$('#igSort'),query=$('#igQuery')
  const quick=$('#igLatest'),clear=$('#igReset'),status=$('#igStatus')
  const cards=$('#igEntries'),pager=$('#igPager')
  const opt=(v,t)=>`<option value="${esc(v)}">${esc(t)}</option>`
  year.innerHTML=opt('','全部年份')+years.map(y=>opt(y,y+' 年')).join('')
  year.value=state.year
  query.value=state.query
  sort.value=state.oldest?'old':'new'
  quick.hidden=!latest
  quick.textContent=latest===monthNow?'本月':'最近一月'
  quick.title=latest?latest.slice(0,4)+' 年 '+Number(latest.slice(5,7))+' 月':''
  function updateMonths(){
   const choices=[...new Set(rows.filter(r=>!state.year||r.year===state.year).map(r=>r.month).filter(Boolean))].sort()
   if(!choices.includes(state.month))state.month=''
   month.innerHTML=opt('','全部月份')+choices.map(m=>opt(m,Number(m)+' 月')).join('')
   month.value=state.month
  }
  function card(r){
   const {p,index,e,d,title}=r
   const label=d?d.replaceAll('-','.'): '日期待核'
   const name=p.pinned?'置顶 · ':''
   const cover=p.k?`<img loading="lazy" decoding="async" src="${esc(photoURL(p.k))}" alt="">`:
    `<span class="igPaper paper${index%4}" aria-hidden="true"><i>DIOR</i><b>${esc(d.length===10?d.slice(-2):'✧')}</b><i>${esc(d.length===10?label.slice(0,7):label)}</i></span>`
   const target=e?`data-event="${esc(e.id)}"`:`data-ig-post="${index}"`
   return `<div class="igEntry"><button ${target}><span class="igCover">${cover}${p.video?`<span class="igBadge" aria-hidden="true">${ic('play')}</span>`:''}</span><small>${name}${esc(label)}</small><span class="igTitle">${esc(title)}</span></button>${link(p.video?'看原片':'原帖',p.url,'ig')}</div>`
  }
  function render(){
   const terms=state.query.trim().split(/\s+/).map(normalize).filter(Boolean)
   const format=state.format
   root.querySelectorAll('[data-format]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.format===format)))
   const matches=rows.filter(r=>(format==='all'||format==='story'&&!!r.e||format==='video'&&r.p.video||format==='co'&&r.p.co||format==='post'&&!r.p.video)&&(!state.year||r.year===state.year)&&(!state.month||r.month===state.month)&&terms.every(w=>r.text.includes(w)))
   matches.sort((a,b)=>{
    if(!a.d||!b.d)return Number(!!b.d)-Number(!!a.d)
    return state.oldest?a.d.localeCompare(b.d):b.d.localeCompare(a.d)
   })
   const total=matches.length,pages=Math.ceil(total/batch)
   state.page=Math.max(0,Math.min(state.page,pages-1))
   const start=batch*state.page,end=Math.min(total,start+batch)
   const selected=!!(state.format!=='all'||state.year||state.month||state.query.trim())
   status.textContent=total?(selected?'找到 ':'已收录 ')+total+' 篇'+(pages>1?'　·　第 '+(start+1)+'–'+end+' 篇':''):'没有符合条件的手记'
   clear.disabled=!selected&&!state.oldest&&!state.page
   quick.setAttribute('aria-pressed',String(!!latest&&state.year+'-'+state.month===latest))
   cards.innerHTML=total?matches.slice(start,end).map(card).join(''):'<div class="igEmpty">换个关键词或月份试试。<button data-ig-reset>查看全部手记</button></div>'
   pager.hidden=pages<=1
   pager.innerHTML=pages<=1?'':`<button data-ig-step="-1" ${state.page===0?'disabled':''}>${ic('chevron')}上一页</button>
     <select id="igPage" aria-label="跳到手记页码">${Array.from({length:pages},(_,i)=>opt(i,(i+1)+' / '+pages)).join('')}</select>
     <button data-ig-step="1" ${state.page+1===pages?'disabled':''}>下一页${ic('chevron')}</button>`
   if(pages>1)$('#igPage').value=String(state.page)
  }
  function go(n){
   state.page=n
   render()
   pop.scrollTop=0
   status.focus({preventScroll:true})
  }
  root.oninput=ev=>{
   if(ev.target!==query||ev.isComposing)return
   state.query=query.value;state.page=0;render()
  }
  query.oncompositionend=()=>{state.query=query.value;state.page=0;render()}
  root.onchange=ev=>{
   const t=ev.target
   if(t.id==='igPage')return go(+t.value)
   if(t===year){state.year=t.value;updateMonths()}
   else if(t===month)state.month=t.value
   else if(t===sort)state.oldest=t.value==='old'
   else return
   state.page=0;render()
  }
  root.onclick=ev=>{
   const b=ev.target.closest('button')
   if(!b)return
   const data=b.dataset
   if(data.format){state.format=data.format;return go(0)}
   if(data.igStep!=null)return go(state.page+Number(data.igStep))
   if(data.igPost!=null){
    const {p,d,title,excerpt}=rows[+data.igPost]
    return modal('Instagram 手记',`<article class="reading igReading"><span class="date">${d?esc(d.replaceAll('-','.')):'日期未注明'}</span>
       <h3>${esc(title)}</h3><span class="igBy">${p.video?'Instagram Reels':'Instagram'} · @${esc(p.co||'diorlying')}</span>${p.k?`<img class="igFull" src="${esc(photoURL(p.k))}" alt="">`:''}
       ${excerpt&&excerpt!==title?`<p>${esc(excerpt)}</p>`:''}
       <a class="openIG" target="_blank" rel="noreferrer" href="${esc(p.url)}">${ic(p.video?'play':'ig')}${p.video?'在 Instagram 看完整短片':'在 Instagram 查看原帖'}</a></article>`)
   }
   if(b===quick){
    const active=quick.getAttribute('aria-pressed')==='true'
    state.year=year.value=active?'':latest.slice(0,4)
    state.month=active?'':latest.slice(5,7)
   }else if(data.igReset!=null){
    state.format='all';state.year=state.month=state.query=year.value=query.value=''
    state.oldest=false;sort.value='new'
   }else return
   updateMonths();go(0)
  }
  updateMonths();render()
 }
 modal('大颖的 Instagram',`<div id="igBrowser">
  <label class="search igFind">${ic('search')}<input id="igQuery" type="search" aria-label="搜索 Instagram 手记" placeholder="搜索手记、地点、歌名或日期" autocomplete="off"></label>
  <div class="igTypes" role="group" aria-label="筛选手记"><button data-format="all">全部</button><button data-format="story">有故事的帖文</button><button data-format="video">Reels 短片</button><button data-format="post">其他帖文</button><button data-format="co">合作帖</button></div>
  <div class="igFilters"><select id="igYear" aria-label="手记年份"></select><select id="igMonth" aria-label="手记月份"></select><select id="igSort" aria-label="手记时间顺序"><option value="new">最新在前</option><option value="old">最早在前</option></select></div>
  <div class="igBar"><span id="igStatus" role="status" aria-live="polite" tabindex="-1"></span><button id="igLatest" aria-pressed="false"></button><button id="igReset" data-ig-reset>重置</button></div>
  <div id="igEntries" class="igTiles"></div><div id="igPager" aria-label="手记分页" hidden></div>
  <p class="igNote">按 Instagram 显示的发帖日整理。能查到具体时刻的帖文已换算为马来西亚时间，部分日期可能因时区相差一天。活动当天的记录请看时光轴。合作帖由其他账号首发。短片和多图相册可从原帖打开。</p>
 </div>`,draw)
}

const albums=[
 ['时尚写真','bx2i6 bella62 tiffany m_amb1 m_cm1 bella65 bella69 m_cm5 bella63 lsa m_amb3 m_cm4 bella66 m_cm2 bella64 m_amb4 bella67 m_cm3 bella68 m_cm6 bx2i7 m_amb lsa4 lsa5 lsa6 lsa7'],
 ['巡演现场','gent61 show211_09 show211_07 show211_02 show179_04 show179_03 show179_01 show179_02 show179_06 show149_05 show149_01 show149_03 show149_02 show149_07 show149_10 show149_11 show93_02 show93_03 show93_01 show93_04 show93_05 show93_07 show88_06 show88_09 show88_01 show88_04 show88_05 show88_08 show84_01 show84_07 show84_02 show84_03 show84_06 show84_08 show66_01 show66_02 show66_03 show66_04 show66_05 show66_06 gent56 gent69 gent60 gent64 gent66 gent71 x143a6 ig143 sp24 sp30 p146_0a3 sp27 tourpic2 tourpic3 tourpic0 tourpic1 tourpic5 pn23 kl6 kl4 kl5 igFirstKL igKL x180a8 klwings p181_1a1 gent58 gent63 gent65 igGenting gent62 gent70 x143a7 x143a8 sp26 sp28 sp31 sp29 pn25 pn24 kl3'],
 ['日常与舞台','dec21xuan lostfive ixCLwWNyAHqwg sh7x1 show144_03 show144_01 show144_04 show144_08 show65_08 gala260 gala261 gala262 show414_01 show863_01 show948_01 DP1Po_YEpj0embed DP1Po_YEpj0_3 DegVwUhmplq DPwQvJyEide_3 DPwQvJyEide_5 DPwQvJyEide_6 DPwQvJyEide_4 DPwQvJyEide_7 show684_02 show684_01 show684_03 show684_04 igCr0SV0UPAzF thailand8 thailand10 igCsiaiJ1vyVY igCx5lWO1vEub DQzL5JNEgTG sh7x2 pavilionlook starhill5 starhill2 starhill3 m_stage flowerlive p47_0a9 p47_0a10 p2_2a5 p89_0a3 x105a46 p98_0a7 bx5i38 bx5i39 london p171_1a3 p174_1a2 profile22 profile7 profile12 profile19 profile26 profile34 d10096 musicbolehIG goodymaxres2'],
 ['上海时装周','sh2x9 sh3x6 sh5x3 sh6x6 sh2x5 sh3x1 sh5x8 sh6x8 sh2x8 sh3x8 sh2x13 sh5x6 sh3x12 sh5x11 sh2x10 sh3x2 sh5x1 airport48 airport139 airport148 airport30 sh2x1 sh2x2 sh2x3 sh2x4 sh2x6 sh2x7 sh2x11 sh2x15 sh2x17 sh3x3 sh3x5 sh3x7 sh3x10 sh3x11 sh3x13 sh3x14 sh3x15 sh5x5 sh5x9 sh5x12 sh5x13'],
 ['主办方供图','dec21ck01 dec21ck07 dec21ck08 dec21ck10 pcmiri3 pcmiri4 pcmiri5 pcmiri6 pcmiri7 pcmiri8 pcyp57 pcyp58 pcyp59 pcyp60 pcyp62 pcyp63 pcyp64 pcyp65 pcyk63 pcyk65 pcyk66 pcyk68 pcyk69 pcyk62 pckl4 pcgtn3x2']
]
const album=albums.flatMap(([cat,keys])=>keys.split(' ').map(k=>{let e=events.find(t=>t.photos.some(p=>p.key===k));return e?{...e.photos.find(p=>p.key===k),event:e.id,cat}:null}).filter(Boolean))
const subset=id=>id==='album'?album:id.startsWith('shelf')?album.filter(p=>p.cat===albums[+id.slice(5)][0]):eBy(id).photos
function albumPage(group=-1,replace=false){
 if(replace)page=null
 let set=group<0?'album':'shelf'+group,collection=subset(set);
 modal('大颖的相册',`<div class="tabs photoTabs">${['全部',...albums.map(a=>a[0])].map((label,i)=>`<button data-group="${i-1}" aria-pressed="${i-1===group}">${label}</button>`).join('')}</div><div class="photoWall">${collection.map((p,i)=>`<button data-zoom="${set}" data-pos="${i}" aria-label="${esc(p.caption)}"><img class="${p.portrait?'narrowThumb':''}" src="${photoURL(p.key)}" loading="lazy" alt="${esc(p.caption)}"><span>${esc(['上海时装周','主办方供图'].includes(p.cat)?p.caption:eBy(p.event).title)}</span></button>`).join('')}</div>`)
}



const shEvents=['airport','staffonly','shblack','shrui','shwind','shsuit','story54']
function shPage(){
 modal('上海时装周',`<div class="shInfo"><small>SHANGHAI　·　07 — 15 OCT 2026</small><p>歌迷举着粉色海报等她，大颖一手捧着花，一手找笔签名。两天后，在太平湖公园，她第一次坐进时装周的观众席。</p><div><button class="simple" data-action="shphotos">${ic('more')}上海相册 · ${subset('shelf3').length} 张</button>${link('官方日程','https://shanghaifashionweek.com/page/shfw/schedule')}</div></div>
 <div class="fashionGrid shGrid">${shEvents.map((id,i)=>{const e=eBy(id),labels=['两支接机短片','STAFFONLY','COMME MOI · 黑裙','RUI · 造型短片','Chundie Zhu','COMME MOI · 看秀','motoguo 与 PRONOUNCE'],keys=['airport48','sh2x9','sh3x1','sh4x1','sh5x3','sh6x6','DegVwUhmplq'];return `<button data-event="${id}"><img src="${photoURL(keys[i])}" alt="" loading="lazy"><span><small>${date(e.date)}　·　${e.photos.length?e.photos.length+' 幅':'视频'}</small>${labels[i]}</span></button>`}).join('')}</div>
 <div class="lead"><small>两场秀，同一天</small><h3>10 月 10 日 · 太平湖公园</h3>下午两点半是 Chundie Zhu，晚上八点半是 Comme Moi。大颖在 12 日分别发了两篇回顾。11 月 2 日，品牌也发布了她的街拍。${smallEvent(eBy('commemoi'))}</div>`)
}
function fashionPage(){
 const es=events.filter(e=>e.kind==='时尚'||e.id==='lsa100').reverse()
 modal('时尚影集',`<button class="toSH" data-action="shanghai">上海时装周与接机手记 ${ic('more')}</button><div class="fashionGrid">${es.map(e=>`<button data-event="${e.id}"><img src="${photoURL(eventImg(e))}" loading="lazy" alt=""><span><small>${date(e.date)}　/　${e.photos.length?e.photos.length+' 幅':'短片'}</small>${esc(e.title)}</span></button>`).join('')}</div>`)
}
function zoom(id,pos,replace=false){
 const pics=subset(id)
 let i=(pos+pics.length)%pics.length,p=pics[i];
 if(replace)page=null
 modal('相片　'+(i+1)+' / '+pics.length,`<div class="zoomPage" data-set="${id}" data-index="${i}"><img class="fullPhoto ${(p.portrait||p.key.startsWith('goody'))?'centreShot':''}" alt="${esc(p.caption)}" src="${photoURL(p.key)}"><div class="zoomTools">${pics.length>1?`<button class="round" aria-label="上一张" data-shift="-1">${ic('chevron')}</button>`:''}<div>${esc(p.caption)}<br>${link('图片出处 · '+p.by,p.url)}</div>${pics.length>1?`<button data-shift="1" class="round forward" aria-label="下一张">${ic('chevron')}</button>`:''}</div>${p.event?smallEvent(eBy(p.event)):''}</div>`)
}
function shiftPhoto(by){const g=$('.zoomPage');if(g&&pop.open)zoom(g.dataset.set,+g.dataset.index+by,true)}
listen(document,'keydown',ev=>{if(ev.key==='ArrowLeft')shiftPhoto(-1);if(ev.key==='ArrowRight')shiftPhoto(1)})
let touchStart;
listen(pop,'touchstart',e=>{touchStart=e.touches[0].clientX},{passive:true})
listen(pop,'touchend',e=>{if(e.target.matches('.fullPhoto')&&Math.abs(e.changedTouches[0].clientX-touchStart)>55)shiftPhoto(e.changedTouches[0].clientX>touchStart?-1:1)},{passive:true})

function songPage(id){if(order.includes(id))music.songPage(id);else detail(music.historyFor(id).id)}
function paintFaves(){
 let rows=[...saved].reverse().map(id=>id[0]==='s'&&songs[id.slice(1)]?music.savedSong(Number(id.slice(1))):quotes.some(q=>q.id===id)?quoteRow(quotes.find(q=>q.id===id)):eBy(id)?smallEvent(eBy(id)):'').join('');
 $('#favList').innerHTML=rows||`<div class="empty">${ic('heart')}<br>点亮爱心，把喜欢的歌曲、语录和故事留在这里。<br><button data-action="find">去看看她的作品</button></div>`;
 updateControls()
}
function norm(t){return t.toLowerCase().replaceAll('記','记').replaceAll('詩','诗').replaceAll('驊萱','骅萱').replaceAll('團隊','团队').replaceAll('錄音','录音').replaceAll('倫敦','伦敦').replaceAll('臺北','台北').replaceAll('雲頂','云顶').replaceAll('檳城','槟城').replaceAll('發行','发行').replaceAll('創作','创作').replace(/[\s·，。“”‘’！《》？?]/g,'').replaceAll('穎','颖').replaceAll('納','纳').replaceAll('體','体').replaceAll('樂','乐').replaceAll('電話','电话').replaceAll('愛','爱').replaceAll('節約','节约').replaceAll('會','会').replaceAll('離','离').replaceAll('國','国').replaceAll('為','为').replaceAll('與','与').replaceAll('妳','你').replaceAll('過','过').replaceAll('嗎','吗').replaceAll('萬','万').replaceAll('見','见').replaceAll('臺','台').replaceAll('顧','顾').replaceAll('慮','虑').replaceAll('費','费').replaceAll('時','时').replaceAll('裝','装').replaceAll('週','周').replaceAll('機','机').replaceAll('著','着').replaceAll('這','这').replaceAll('遺','遗').replaceAll('來','来').replaceAll('寫','写').replaceAll('覺','觉').replaceAll('風','风').replaceAll('誰','谁')}
function search(){
 let q=norm($('#query').value.trim());
 let posts=q?instagramIndex.filter(p=>!p.id&&norm([p.name,p.d,p.excerpt,p.tags,p.co].join(' ')).includes(q)).length:0;
 let lines=q?quotes.filter(s=>norm(s.words+s.credit+(quoteSynonyms[s.id]||"")).includes(q)):[];
 let lead=q&&norm('上海时装周 上海接机 上海fashion week Shanghai Fashion Week').includes(q);
 let evs=q?events.filter(e=>norm([e.title,e.body,e.more,e.onStage,e.setlist,e.concert?.guest,e.concert?.story,...Object.values(e.concert?.marks||{}),e.feature,...e.photos.map(v=>v.by+' '+v.caption),...e.clips.map(v=>v.name),e.date,date(e.date),e.kind,e.note,...e.sources.map(i=>i.name)].join(' ')).includes(q)):[];
 let ids=q?order.filter(id=>norm([songs[id].title,songs[id].original,songs[id].artist,songs[id].alias||'',songs[id].date].join(' ')).includes(q)):order.slice(0,5);
 $('#results').innerHTML=`<div class="footnote">${q?ids.length+' 首歌曲 · '+evs.length+' 条记录 · '+lines.length+' 条语录'+(lead?' · 1 个专题':''):'从这几首歌开始'}</div>`+(posts?`<button class="result" data-findposts="${esc($('#query').value)}"><span>${ic('ig')} Instagram 手记<small>还有 ${posts} 篇相关帖文</small></span></button>`:'')+(lead?`<button class="result"  data-action="shanghai"><span>上海时装周与歌迷接机<small>专题 · 10 月 7 日至 15 日</small></span></button>`:'')+lines.map(quoteRow).join('')+ids.map(songRow).join('')+evs.map(smallEvent).join('')+(posts||lead||lines.length+ids.length+evs.length?'':'<div class="empty">没有匹配的记录，试试歌名、年份或城市。</div>');updateControls()
}
function credits(){
 modal('关于这份档案',`<div class="reading"><h3>听见大颖</h3><div class="archiveMaker">网站制作 <a class="creatorLink" target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/xiaojing_0919?utm_source=ig_web_button_share_sheet&amp;cnvx=ZDNlZDc0MzIxNw==">@xiaojing_0919</a></div>
 <p>非官方歌迷站，整理至 2026 年 12 月 26 日。本站收录 ${events.length} 条公开记录、${order.length} 首曲目和 ${videos.length} 条本人频道影像。时光轴附有 ${new Set(events.flatMap(e=>e.sources.map(s=>s.url))).size} 个来源链接，涵盖大颖本人的分享、节目、音乐平台、主办方及媒体采访。</p>
 <p>约 2012 年来自她的回忆。加入频道、上传影像和正式发歌分别记载。没有具体日期的事情只写到年或月。采访、回忆和预告按页面提示阅读，平台之间可能存在时区差异。未公开、已删除或未能核实的发帖可能没有收录。</p>
 <div class="links">${link('大颖本人频道','https://www.youtube.com/@Diorlying/about') }${link('NUYOU 专访','https://www.nuyou.com.sg/celebs/exclusive-interview-diorlying-kampung-girl-ordinary-tour-singapore')}${link('《访问》人物特写','https://theinterview.asia/topic/217837/')}</div>
 <h3>音乐与影像</h3><p>试听和唱片封面由 Apple Music 或 Spotify 提供。现场、翻唱和合作也可通过 YouTube 观看，歌迷录像单独标记。试听需要网络，曲目可用性因地区而异。巡演照片按场次或城市标注，个别城市配有演出海报。主办方供图选自官方相册及明确署名的媒体图集。歌手、工作室与 CK Star 发布的原片可以在各场详情中打开。Instagram 手记收录了主页上的 1,327 篇个人账号帖文、18 篇合作帖，以及一篇由当年报道保留入口的合唱。核对时主页显示 1,346 篇，逐项取到的不同链接为 1,345 条。另收的合唱是否对应差额，尚无法确认。部分原帖只能查看链接，配图、视频与正文仍可能有遗漏。点击详情内的照片可放大并查看出处。早期经历如无当年录像，会标明回顾时间，或配上相关作品和活动海报。视频封面连接到发布者的原片，个别平台可能需要登录。吉隆坡演唱会首夜组图由 CK Star Entertainment 提供。作品与影像版权归原权利人。</p>
 <div class="links">${link('吉隆坡 · 东方日报','https://www.orientaldaily.com.my/news/entertainment/2026/12/13/870078')}${link('云顶 · YesBoss','https://yes-boss.asia/entertainment/94016/')}${link('新加坡 · 8world','https://vibes.8world.com/music/dior-da-ying-concert-singapore-3100601')}${link('槟城 · 东方日报','https://www.orientaldaily.com.my/news/entertainment/2026/06/28/828961')}</div><p>收藏只存于当前浏览器和设备。全站无需注册。</p></div>`)
}
const actions={setguide:sets.guide,promoter:()=>albumPage(4),instagram:feedIG,quotes:quotesPage,fashion:fashionPage,shanghai:shPage,shphotos:()=>albumPage(3),
 play:toggle,next:()=>music.advance(1),prev:()=>music.advance(-1),random:music.audioShuffle,mute:()=>aud.muted=!aud.muted,nowheart:()=>flipSave('s'+current),now:()=>songPage(current),
 hide:()=>{muteMini=true;aud.pause();checkMini()},sort:()=>{descending=!descending;$('[data-action=sort] span').textContent=descending?'从晚到早':'从早到晚';timeline(true)},
 search:()=>modal('搜索档案',`<label class="search">${ic('search')}<input type="search" id="query" aria-label="输入搜索词" placeholder="搜索歌名、语录、品牌、城市或日期" autocomplete="off"></label><div id="results"></div>`,()=>{$('#query').oninput=search;$('#query').focus();search()}),
 favorites:()=>modal('我的收藏','<div class="footnote">保存在此设备的浏览器中</div><div id="favList"></div>',paintFaves),
 videos:()=>modal('频道影像 · '+videos.length+' 条',`<div class="footnote">按大颖 YouTube 频道所示发布日期排列，点击前往原片。</div>`+videos.map(v=>`<a class="result" href="https://www.youtube.com/watch?v=${v.id}" rel="noreferrer" target="_blank">${ic('yt')}<span><small>${date(v.date)}</small>${esc(v.title)}</span></a>`).join('')),
 audioShuffle:music.audioShuffle,queue:music.queue,latest:music.latest,recentTimeline:()=>{
   pop.close();descending=true;timelineYear='';$('#kind').value='';
   $('[data-action=sort] span').textContent=document.documentElement.lang==='en'?'Newest first':'从晚到早';
   showHistory(true);timeline(true);$('#years').scrollLeft=0;$('#timeline').scrollIntoView();
 },
 credits,close:()=>pop.close(),back,find:()=>{pop.close();$('#music').scrollIntoView()},menu:()=>menu(!$('#navMenu').classList.contains('open'))
};
function menu(expanded){$('#navMenu').classList.toggle('open',expanded);let btn=$('.menu');btn.setAttribute('aria-expanded',expanded);updButton(btn,expanded?'x':'menu',expanded?'收起导航':'展开导航')}
listen(document,'click',ev=>{
 let el=ev.target.closest('button,a');if(!ev.target.closest('.menu')&&$('#navMenu').classList.contains('open'))menu(false);
 if(!el)return;let d=el.dataset;
 if(d.action&&actions[d.action])actions[d.action]();
 if(d.save)flipSave(d.save);
 if(el.getAttribute('href')==='#timeline')showHistory(true);
 if(d.moment){if(d.rotateMoment!=null)page=null;detail(d.moment,true)}
 if(d.event)detail(d.event);
 if(d.findposts)feedIG(d.findposts)
 if(d.gallery)albumPage()
 if(d.zoom)zoom(d.zoom,d.gallerykey?album.findIndex(p=>p.key===d.gallerykey):Number(d.pos||0))
 if(d.shift)shiftPhoto(Number(d.shift))
 if(d.song!=null)songPage(Number(d.song));
 if(d.track!=null){let n=Number(d.track);n===current?toggle():choose(n)}
 if(d.year!=null){timelineYear=d.year;timeline(true);$('#years [aria-pressed=true]').scrollIntoView({block:'nearest',inline:'center'})}
 if(d.city!=null){
  renderTour(+d.city,+(d.night||0));
  const current=$('#cities [aria-pressed=true]');
  const strip=$('#cities');
  if(strip.scrollWidth>strip.clientWidth)strip.scrollLeft=current.offsetLeft-strip.firstElementChild.offsetLeft-(strip.clientWidth-current.offsetWidth)/2;
  (d.night!=null?$('#nights [aria-pressed=true]'):current)?.focus({preventScroll:true});
 }
 if(d.tourpic!=null){photoAt=+d.tourpic;paintTourPicture();$('#thumbs [aria-pressed=true]').focus({preventScroll:true})}
 if(d.group!=null)albumPage(+d.group,true)
 if(d.turn)paintQuote(quoteIndex+ +d.turn)
 if(d.copyq)copyQuote(quotes.find(q=>q.id===d.copyq))
 if(d.quote)quotePage(quotes.find(q=>q.id===d.quote))
 if(d.pic!=null)changeSlide(+d.pic)
});
listen(document,'keydown',e=>{if(e.key==='Escape')menu(false);if(e.key==='/'&&!pop.open&&!e.metaKey&&!e.ctrlKey){e.preventDefault();actions.search()}});
function scrollUpdate(){
 $('header').classList.toggle('scrolled',scrollY>24);
 const links=all('#navMenu a');
 let target=links.filter(a=>document.getElementById(a.dataset.section||a.hash.slice(1))?.getBoundingClientRect().top<window.innerHeight*.33).pop();
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-5)target=links.at(-1);
 links.forEach(a=>a.classList.toggle('active',a===target));checkMini()
}
function sky(){
 const canvas=$('#sky'),ctx=canvas.getContext('2d'),width=canvas.clientWidth,height=canvas.clientHeight,scale=Math.min(2,devicePixelRatio||1);
 canvas.width=width*scale;canvas.height=height*scale;ctx.scale(scale,scale);
 let seed=184,rand=()=>((seed=(seed*48271)%2147483647)/2147483647);
 for(let i=0;i<width*.25;i++){let x=width*rand(),y=height*rand(),r=.23+rand()**4*1.2;if((x>width*.59&&x<width*.88&&y<height*.65)||y>height*.84)continue;
 ctx.fillStyle='rgba(255,226,239,'+(.19+rand()*.58)+')';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
 for(let [x,y,r] of [[.065,.28,4],[.26,.17,3.7],[.545,.54,5],[.493,.74,3],[.91,.28,4.5],[.95,.61,3],[.11,.73,3],[.43,.59,2.5]]){
 x*=width;y*=height;ctx.fillStyle='#ffdef1bf';ctx.shadowBlur=9;ctx.shadowColor='#ffb4d2';ctx.beginPath();ctx.moveTo(x-r,y);ctx.quadraticCurveTo(x,y,x,y-r*1.5);ctx.quadraticCurveTo(x,y,x+r,y);ctx.quadraticCurveTo(x,y,x,y+r*1.5);ctx.quadraticCurveTo(x,y,x-r,y);ctx.fill()
 }}
const slides=all('.photos img'),slideBtns=all('[data-pic]'),rotationButton=$('#rotation')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let slideAt=0,rotationTimer,rotatePhotos=!motion.matches,heroInView=false
function nextSlideWhenVisible(){
 clearTimeout(rotationTimer)
 if(!rotatePhotos||!heroInView||document.hidden||pop.open)return
 rotationTimer=setTimeout(()=>{if(!document.hidden&&heroInView&&!pop.open)changeSlide((slideAt+1)%slides.length)},5000)
}
function changeSlide(n){
 if(!slides[n])return
 if(slides[n].complete&&!slides[n].naturalWidth&&slides.some(x=>x.naturalWidth)){
  const valid=slides.map((x,i)=>i).filter(i=>slides[i].naturalWidth)
  n=valid.find(i=>i>n)??valid[0]
 }
 slideAt=n
 slides.forEach((x,i)=>x.classList.toggle('active',i===n))
 slideBtns.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
 nextSlideWhenVisible()
}
function toggleRotation(enabled){
 rotatePhotos=enabled
 updButton(rotationButton,enabled?'pause':'play',enabled?'暂停照片轮播':'开始照片轮播')
 nextSlideWhenVisible()
}
rotationButton.onclick=()=>toggleRotation(!rotatePhotos)
const heroVisible=new IntersectionObserver(([entry])=>{heroInView=entry.isIntersecting;nextSlideWhenVisible()},{threshold:0.1})
heroVisible.observe($('#home'))
listen(motion,'change',()=>toggleRotation(!motion.matches))
listen(document,'visibilitychange',nextSlideWhenVisible)
listen(pop,'close',nextSlideWhenVisible)
toggleRotation(rotatePhotos)


if(prior){
 current=prior.current;started=prior.started;muteMini=prior.muteMini;
 tab=prior.tab;timelineYear=prior.timelineYear;timelinePage=prior.timelinePage;
 $('#kind').selectedIndex=prior.kind;
 if(prior.descending){descending=true;$('[data-action=sort] span').textContent='从晚到早'}
 showHistory(prior.expanded);
 saved=prior.saved;
 changeSlide(prior.slideAt);toggleRotation(prior.rotatePhotos);
}
paintQuote(prior?.quoteIndex||0);
timeline();renderTour(prior?.activeCity||0,prior?.night||0);
if(prior?.setOpen&&$('#tourSet details'))$('#tourSet details').open=true;
if(prior){photoAt=prior.photoAt;paintTourPicture();$('#years').scrollLeft=prior.yscroll}
renderMusic();choose(current,false,prior?.audioOnly);sky();scrollUpdate();

listen(window,'scroll',scrollUpdate,{passive:true});listen(window,'resize',()=>{sky();sync();scrollUpdate()});


function openDeepLink(){
 const ref=location.hash.slice(1);
 if(ref==='timeline')showHistory(true);
 let id=ref==='pavilion'?'e219423618':ref;
 if(ref==='latest')music.latest();else if(ref==='songs')music.queue();else if(/^song-\d+$/.test(ref)&&songs[ref.slice(5)])songPage(+ref.slice(5));else if(ref==='stagephotos')albumPage(4);else if(ref==='shanghai')shPage();else if(ref==='photos')albumPage();else if(ref==='instagram')feedIG();else if(ref==='fashion')fashionPage();else if(eBy(id))detail(id)
}
listen(window,'hashchange',openDeepLink)
listen(pop,'close',()=>{let ref=location.hash.slice(1);if(eBy(ref)||/^song-\d+$/.test(ref)||['latest','songs','photos','pavilion','instagram','fashion','shanghai','stagephotos'].includes(ref))history.replaceState(null,'',location.href.split('#')[0])})
if(!prior)openDeepLink()

return function stop(){
 const snapshot={audioOnly:music.audioOnly(),setOpen:!!$('#tourSet details')?.open,current,muteMini,started,tab,timelineYear,timelinePage,kind:$('#kind').selectedIndex,descending,quoteIndex,saved,activeCity,night,photoAt,expanded:!historyBody.hidden,yscroll:$('#years').scrollLeft,slideAt,rotatePhotos};
 controller.abort();heroVisible.disconnect();
 clearTimeout(rotationTimer);clearTimeout(autoToast);
 $('#toast')?.remove();
 return snapshot;
};
}

function runEnglish({events,songs,instagramIndex,videos},prior){
 const controller=new AbortController()
 const listen=(el,name,fn,opts={})=>el.addEventListener(name,fn,{...opts,signal:controller.signal})
'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const icons={
 search:'<circle cx="10.8" cy="10.8" r="7.7"/><path d="m17 17 4.3 4.3"/>',
 heart:'<path d="M20.84 4.61a5.48 5.48 0 0 0-7.8 0L12 5.7l-1.05-1.09a5.51 5.51 0 0 0-7.8 7.78L12 21l8.84-8.61a5.48 5.48 0 0 0 0-7.78Z"/>',
 history:'<path d="M3 11a9 9 0 1 1 2.1 7M3 5v6h5m4-4v5l3.5 2"/>',
 shuffle:'<path d="M3 6h2C11 6 13 18 19 18h2m-3-3 3 3-3 3M3 18h2c2 0 3.5-1.5 5-3.2M14 9c1.4-1.8 3-3 5-3h2m-3-3 3 3-3 3"/>',
 next:'<path fill="currentColor" d="m5 5 11 7-11 7zM18 5h1v14h-1z"/>',
 prev:'<path fill="currentColor" d="m19 5-11 7 11 7zM5 5h1v14H5z"/>',
 play:'<path d="M6 4.5Q6 3.3 7.3 4L20 11.4Q21 12 20 12.6L7.3 20Q6 20.7 6 19.5Z" fill="currentColor" stroke-width=".8"/>',
 pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',
 queue:'<path d="M3 5h18M3 11h10M3 17h7m10-7v7m0-7 2-1"/><ellipse cx="17.2" cy="18.5" rx="2.9" ry="2.4"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q3 4 0 8m3-11q5 7 0 14"/>',
 muted:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6"/>',
 more:'<path d="M5 12h14m-7-7v14"/>',filter:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
 sort:'<path d="M7 4v16m-4-4 4 4 4-4M17 20V4m-4 4 4-4 4 4"/>',
 down:'<path d="m6 9 6 6 6-6"/>',x:'<path d="m5 5 14 14M5 19 19 5"/>',
 link:'<path d="m10 14 4-4M8 11l-2.6 2.6a4 4 0 0 0 5.7 5.7L14 16M10 8l3-3a4.2 4.2 0 0 1 6 6l-3 3"/>',
 menu:'<path d="M3 7h18M3 16h18"/>',
 film:'<rect x="2.5" y="4" width="19" height="16" rx="3"/><path fill="currentColor" d="m10 9 5 3-5 3z"/>',
 yt:'<rect x="2" y="5" width="20" height="14" rx="4"/><path fill="currentColor" d="m10 9 5 3-5 3z"/>',
 ig:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".6"/>',
 chevron:'<path d="m15 5-7 7 7 7"/>',
 back:'<path d="M3 5v6h6M4 10a9 9 0 1 1 2 8"/>'
};
const ic=n=>`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]}</svg>`;
all('i[data-icon]').forEach(i=>i.outerHTML=ic(i.dataset.icon));
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const link=(name,url,icon='link')=>`<a target="_blank" rel="noreferrer" href="${esc(url)}">${ic(icon)}${esc(name)}</a>`;
function date(x){return ['2012','2013'].includes(x)?'c. '+x:x.length===4?x:x.replaceAll('-','.')}
const eBy=id=>events.find(e=>e.id===id),onDate=d=>events.find(e=>e.date===d&&e.kind==='Live');
const aud=$('#audio'),pop=$('#pop'),inside=$('#inside');
const order=musicOrder(songs);
let current=4,muteMini=false,started=false,autoToast,timelineYear='',descending=false,timelinePage=0,tab='original';
let saved=new Set;try{saved=new Set(JSON.parse(localStorage.getItem('hearDior.love')||'[]'))}catch{}
const music=musicLibrary({songs,events,order,modal,$,all,link,ic,esc,date,smallEvent,songRow,clip,fav,norm,listen,updateControls,choose,current:()=>current,english:document.documentElement.lang==='en'});
function toast(msg){const el=$('#toast');(pop.open?inside:document.body).append(el);el.innerHTML=msg;el.classList.add('on');clearTimeout(autoToast);autoToast=setTimeout(()=>{el.classList.remove('on');$("#site").append(el)},3600)}
function fav(id){return `<button class="round ${saved.has(id)?'loved':''}" data-save="${id}" aria-label="${saved.has(id)?'Remove from saved':'Save'}" aria-pressed="${saved.has(id)}">${ic('heart')}</button>`}
function flipSave(id){
 saved.has(id)?saved.delete(id):saved.add(id);
 try{localStorage.setItem('hearDior.love',JSON.stringify([...saved]))}catch{toast('Your picks will only be saved for this session.')}
 all('[data-save="'+id+'"]').forEach(b=>b.outerHTML=fav(id));
 updateControls();
 if($('#favList'))paintFaves();
}
const dur=t=>Number.isFinite(t)?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):'–:––';
function wave(){
 let html='',seed=current+3,rand=()=>((seed=(seed*16807)%2147483647)/2147483647);
 for(let i=0;i<230;i++)html+=`<b style="height:${Math.round(3+Math.abs(Math.sin(i*.128)*17+Math.cos(i*.03)*6)*rand()+rand()*12)}px"></b>`;
 $('#wave').innerHTML=html;sync();
}
function sync(){
 let d=aud.duration,t=aud.currentTime||0,p=(!d?0:t/d);
 $('#position').textContent=dur(t);$('#duration').textContent=dur(d||30);
 $('#seek').value=Math.round(p*1000);$('#seek').setAttribute('aria-valuetext',dur(t));
 const w=$('#wave');let total=w.clientWidth*p;
 for(let b of w.children)b.classList.toggle('lit',b.offsetLeft<total);
}
function updButton(b,icon,label){b.innerHTML=ic(icon);b.setAttribute('aria-label',label);b.title=label}
function updateControls(){
 let playing=!aud.paused;
 all('[data-action=play]').forEach(b=>updButton(b,playing?'pause':'play',playing?'Pause':'Play preview'));
 all('[data-track]').forEach(b=>{let sel=Number(b.dataset.track)===current;b.classList.toggle('active',sel);updButton(b,sel&&playing?'pause':'play',(sel&&playing?'Pause':'Preview')+' '+songs[b.dataset.track].title);if(b.closest('.byline'))b.append(sel&&playing?'Pause':'Preview')});
 let heart=$('[data-action=nowheart]'),yes=saved.has('s'+current);
 heart.classList.toggle('loved',yes);heart.setAttribute('aria-pressed',yes);heart.setAttribute('aria-label',yes?'Unsave current song':'Save current song');
 updButton($('[data-action=mute]'),aud.muted?'muted':'sound',aud.muted?'Unmute':'Mute');
 music.draw();checkMini()
}
function checkMini(){$('.mini').hidden=!started||muteMini||aud.paused||$('#deck').getBoundingClientRect().bottom>72}
function fail(){if(controller.signal.aborted)return;if(started&&!music.isCurrentVideo())toast('Preview unavailable '+link('Open in '+music.service(songs[current]),songs[current].url));updateControls()}
function choose(id,play=true,audioOnly=false){
 current=Number(id);let s=songs[current];$('#cover').src='img/'+s.img+'.jpg';$('#playing').textContent=$('#miniName').textContent=s.title;$('#by').textContent=s.artist;music.deck(s,audioOnly);
 if(music.isVideo(s)){
   aud.pause();started=false;
   if(aud.hasAttribute('src')){aud.removeAttribute('src');aud.load()}
   if(play)music.showVideo(s);
   updateControls();return;
 }
 if($('#songVideo'))pop.close();
 if(aud.getAttribute('src')!==s.src)aud.src=s.src;
 wave();if(play){started=true;muteMini=false;aud.muted=false;aud.play().catch(e=>{if(e.name!=='AbortError')fail()})}updateControls()
}
function toggle(){if(music.isCurrentVideo()){music.showVideo(songs[current]);return}if(!aud.paused){aud.pause();return}started=true;muteMini=false;if(aud.error){choose(current,true,music.audioOnly());return}aud.play().catch(fail)}
for(let type of ['play','pause','volumechange','ended'])listen(aud,type,updateControls)
for(let type of ['timeupdate','loadedmetadata','durationchange'])listen(aud,type,sync)
listen(aud,'ended',()=>{aud.currentTime=0;started=false;checkMini()})
$('#seek').oninput=e=>{if(aud.duration)aud.currentTime=aud.duration*e.target.value/1000};
function clip(id){return `<button class="round clip" data-track="${id}" aria-label="Preview">${ic('play')}</button>`}
function eventImg(e){return e.photos[0]?.key||e.clips[0]?.key||(e.song!=null?songs[e.song].img:null)}
function row(e){let img=eventImg(e);return `<article class="event"><div class="date">${date(e.date)}<small>${e.kind}</small></div>
<div class="story">${img?`<img ${e.uncropped?'style="object-fit:contain"':''} src="img/${img}.jpg" loading="lazy" alt="">`:''}<div><h3><button data-event="${e.id}">${esc(e.title)}</button></h3><p>${esc(e.summary)}</p><div class="byline">${link(e.sources[0].name,e.sources[0].url)} ${order.includes(e.song)?`<button data-track="${e.song}">${ic('play')}Preview</button>`:''}
<button data-event="${e.id}">Read more ${ic('more')}</button></div></div></div>${fav(e.id)}</article>`}
const years=['',...new Set(events.map(e=>e.date.slice(0,4)))];
const perPage=8, historyToggle=$('#toggleHistory'), historyBody=$('#historyBody')
let totalPages=1
function showHistory(open){
 historyBody.hidden=!open
 historyToggle.setAttribute('aria-expanded',String(open))
 historyToggle.querySelector('span').textContent=open?'Close timeline':`Browse ${events.length} events`
}
function goPage(number){
 timelinePage=Math.max(0,Math.min(totalPages-1,number))
 timeline()
 $('#amount').focus({preventScroll:true})
 $('.pageInfo').scrollIntoView({block:'start',behavior:'instant'})
}
function pager(position){
 if(totalPages<=1)return ''
 return `<button data-page-step="-1" ${timelinePage===0?'disabled':''}>Previous</button>
 <label class="choosePage"><select aria-label="${position} page selector">${Array.from({length:totalPages},(_,i)=>`<option value="${i}" ${i===timelinePage?'selected':''}>${i+1} / ${totalPages}</option>`).join('')}</select>${ic('down')}</label>
 <button data-page-step="1" ${timelinePage+1>=totalPages?'disabled':''}>Next</button>`
}
function timeline(reset=false){
 if(reset)timelinePage=0
 const kind=$('#kind').value
 const list=events.filter(e=>!kind||kind===e.kind)
 const ys=years.filter(y=>list.some(e=>e.date.startsWith(y)))
 if(!ys.includes(timelineYear))timelineYear=''
 $('#years').innerHTML=ys.map(y=>`<button aria-pressed="${timelineYear===y}" data-year="${y}">${y||'All'}</button>`).join('')
 let view=list.filter(e=>e.date.startsWith(timelineYear))
 if(descending)view.reverse()
 totalPages=Math.max(1,Math.ceil(view.length/perPage))
 timelinePage=Math.min(totalPages-1,timelinePage)
 const start=timelinePage*perPage,end=Math.min(start+perPage,view.length)
 $('#feed').innerHTML=view.slice(start,end).map(row).join('')
 $('#amount').textContent=`${start+1}–${end} of ${view.length}`
 $('#clearHistory').hidden=!(timelineYear||kind)
 $('#topPager').innerHTML=pager('Top')
 $('#bottomPager').innerHTML=pager('Bottom')
 updateControls()
}
historyToggle.onclick=()=>{
 const open=historyBody.hidden
 showHistory(open)
 if(!open&&location.hash==='#timeline')history.replaceState(null,'',location.pathname+location.search)
 if(open)$('#timeline').scrollIntoView({block:'start'})
}
$('#kind').onchange=()=>timeline(true)
$('#clearHistory').onclick=()=>{
 $('#kind').value=timelineYear=''
 timeline(true)
 $('#years').scrollLeft=0
 $('#years button').focus({preventScroll:true})
}
listen(historyBody,'change',ev=>{
 if(ev.target.matches('.choosePage select'))goPage(Number(ev.target.value))
})
listen(historyBody,'click',ev=>{
 const step=ev.target.closest('[data-page-step]')
 if(step)goPage(timelinePage+Number(step.dataset.pageStep))
})
showHistory(location.hash==='#timeline')

function renderMusic(){music.shelf(tab,next=>{tab=next;renderMusic()})}
const tour=[['Genting','Arena of Stars','2025-12-13'],['Miri','Miri Indoor Stadium','2026-03-14'],['Singapore','The Star Theatre','2026-03-28'],['Taipei','Zepp New Taipei','2026-04-16','2026-04-17'],['Bali','Lotus Pond, GWK','2026-06-06'],['Penang','Setia SPICE Arena','2026-06-27'],['Sydney','Roundhouse','2026-08-25'],['Melbourne','Forum Melbourne','2026-08-27'],['London','Clapham Grand','2026-09-02'],['Hong Kong','MacPherson Stadium','2026-10-03','2026-10-04'],['Kuala Lumpur','Unifi Arena','2026-12-12','2026-12-13']];
const tourImages=['gent69','show211_09','sp24','show179_04','show149_05','pcyp58','show93_02','show88_06','show84_01','show66_03','kl5']
let activeCity=0,night=0,photoAt=0
function paintTourPicture(){
 const [,venue,...dates]=tour[activeCity],e=onDate(dates[night])
 const ps=e.photos,p=ps[photoAt], flag=p.portrait?'narrow':/poster|promotion|seating|schedule/i.test(p.caption)?'poster':''
 $('#venuePic').innerHTML=`<button class="showMain ${flag}" data-zoom="${e.id}" data-pos="${photoAt}" aria-label="Open concert photo · ${esc(p.caption)}"><img src="${photoURL(p.key)}" alt="${esc(p.caption)}"><span>${ic('more')} ${photoAt+1} / ${ps.length}</span></button><div class="photoText">${esc(p.caption)} · ${link(p.by,p.url)}</div>`
 $('#thumbs').innerHTML=ps.map((p,i)=>`<button data-tourpic="${i}" aria-label="Concert photo ${i+1} · ${esc(p.caption)}" aria-pressed="${i===photoAt}"><img src="${photoURL(p.key)}" loading="lazy" alt=""></button>`).join('')
 const focus=$('#thumbs [aria-pressed=true]')
 if(focus){let strip=$('#thumbs');strip.scrollLeft=focus.offsetLeft-(strip.clientWidth-focus.offsetWidth)/2}
}
const sets=tourSetlists(true,esc,modal);
function renderTour(i,n=0){
 activeCity=i;night=n
 let [city,venue,...dates]=tour[i],e=onDate(dates[n]),ps=e.photos
 photoAt=n?Math.max(0,ps.findIndex(p=>p.key===(i===10?'pckl4':i===3?'show179_06':'vucORFtd7KsU'))):Math.max(0,ps.findIndex(p=>p.key===tourImages[i]))
 $('#cities').innerHTML=tour.map(([c],j)=>`<button data-city="${j}" aria-pressed="${j===i}">${c}</button>`).join('')
 $('#nights').innerHTML=`<span>${city} · ${venue}</span><div>${dates.map((d,k)=>dates.length===1?`<time>${date(d)}</time>`:`<button data-city="${i}" data-night="${k}" aria-pressed="${n===k}">${date(d)} · Night ${k?2:1}</button>`).join('')}</div>`
 let video=e.clips.find(v=>!v.name.includes('MV')&&!v.post)
 const set=sets.render(e)
 $('#tourSet').innerHTML=set.list+set.sources
 $('#pass').innerHTML=`${set.card}<div class="showHead"><h3>${set.caption}</h3>${fav(e.id)}</div>${set.selected}${set.story}
 <div class="moreLive"><button class="simple" data-event="${e.id}">${ic('more')}Story and photos</button>${video?link(video.url.includes('instagram.com')?'Watch the clip':'Watch live',video.url,video.url.includes('instagram.com')?'ig':'yt'):link('Tour journal','https://www.instagram.com/p/DgferdrGoEx/','ig')}</div>`
 paintTourPicture()
}

function songRow(id){const s=songs[id];return `<div class="row">${clip(id)}<button class="result" data-song="${id}"><img src="img/${s.img}.jpg" alt="" loading="lazy"><span>${esc(s.title)}<small>${esc(s.artist)} · ${s.date.slice(0,4)} · ${esc(music.descriptors(s).join(" · ")||music.label(s))}</small></span></button>${fav('s'+id)}</div>`}
function smallEvent(e){return `<div class="row"><button class="result" data-event="${e.id}"><span><small>${date(e.date)} · ${e.kind}</small>${esc(e.title)}</span></button>${fav(e.id)}</div>`}
let stack=[],page=null;
function modal(title,body,load){
 if($('#toast'))$('#site').append($('#toast'));
 if(!pop.open)stack=[];
 if(pop.open&&page&&!$("#songVideo"))stack.push({...page,scroll:pop.scrollTop,term:$('#query')?.value});
 page={title,body,load};
 inside.innerHTML=`<div class="modalHead">${stack.length?`<button class="round" aria-label="Back" data-action="back">${ic('back')}</button>`:''}<h2 id="popTitle">${title}</h2><button class="round" aria-label="Close" data-action="close">${ic('x')}</button></div><div class="modalBody">${body}</div>`;
 inside.querySelectorAll('[data-save]').forEach(el=>el.outerHTML=fav(el.dataset.save));
 clearTimeout(rotationTimer);if(!pop.open)pop.showModal();else inside.querySelector('[data-action=close]').focus({preventScroll:true});
 pop.scrollTop=0;if(load)load();updateControls()
}
function back(){let p=stack.pop();if(!p)return pop.close();page=null;modal(p.title,p.body,p.load);if($('#query')){$('#query').value=p.term||'';search()}pop.scrollTop=p.scroll}
listen(pop,'close',()=>{if(pop.open)return;stack=[];page=null;$('#site').append($('#toast'))})
listen(pop,'click',e=>{if(e.target===pop){let r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pop.close()}})
const photoURL=k=>'img/'+k+'.jpg'
const isPortrait=k=>k==='dec22mic'||k==='sh4x1'||k==='sh0x1'||k==='sh1x1'||k.startsWith('goody')||k.startsWith('dec21look')||k.startsWith('ig')&&!['ig4','ig102'].includes(k)
function media(e){
 const ps=e.photos,cs=e.clips.filter(v=>!v.post||!ps.some(p=>p.url===v.url));
 const pictures=ps.length?`<div class="filmstrip ${ps.length===1?'single':''}">${ps.slice(0,6).map((p,i)=>`<button class="frame ${e.artwork?'chartArt ':''}${(p.portrait||isPortrait(p.key))?'portrait':''}" data-zoom="${e.id}" data-pos="${i}" aria-label="Enlarge photo ${i+1} · ${esc(p.caption)}"><img src="${photoURL(p.key)}" alt="${esc(p.caption)}" ${i?'loading="lazy"':''}><span>${ic('more')}</span></button>`).join('')}</div><div class="piclabel">${ps.length>6?`<button data-zoom="${e.id}" data-pos="0" class="moreSet">View all ${ps.length} images ${ic("more")}</button><br>`:""}${esc(ps[0].caption)} · ${ps.length} ${ps.length===1?(ps[0].still?'still':'photo'):ps.some(p=>p.still)?'images and video stills':'photos'} · Tap to enlarge</div>`:'';
 const films=cs.length?`<div class="cinema">${cs.map((v,i)=>`<a class="viewclip ${(v.post||isPortrait(v.key))?'shortvideo':''}" href="${esc(v.url)}" rel="noreferrer" target="_blank"><span class="still"><img src="${photoURL(v.key)}" alt="" ${i?'loading="lazy"':''}><b>${ic(v.post?'ig':'play')}</b></span><span>${esc(v.name)}<small>${v.url.includes('instagram.com')?'Instagram':'YouTube'} ${v.post?'View post':'Watch video'} ↗</small></span></a>`).join('')}</div>`:'';
 return {pictures,films}
}
const teamStories=[['huataipei','Taipei reunion'],['huaxuan','Huaxuan joins the team'],['lostcontrolfound','Starting the company'],['lostcontrol','New Year announcement'],['lcstudio','The studio'],['lcgolf','Team life'],['lostfive','The five women']]
function personalPath(id){
 const routes={e7118decd3:[['may23','Why 5.23 pm?'],['gentingletter','A letter after ticket sales'],['ee9d4a46e3','First concert and setlist']],e0be0736ca:[['twowishes','Acting diary, 2023'],['e1fab31232','Money Game'],['e95b7ca9d2','3 Good Guys']],taiwantrip:[['surprisetrip','Finding a travel companion'],['taiwanbooth','A Taiwan photo booth']],eightysen:[['gala2026','The second New Year show'],['redpacket','Red packets']],gala2026:[['redpacket','Red packets']],feb26:[['birthday21','21 birthday cakes'],['eb24bfa3ae','Birthday concert'],['onevoice24','The first listener']],may23:[['e16e5c3b16','Her first fan sign'],['ecba1a3a8c','A dream about Mum'],['e76fca57c5','The missed call'],['e7118decd3','Why Genting']],eadb757556:[['may23','Remembering Mum on 23 May']]}
 return routes[id]?'<div class="teamPath" role="group" aria-label="Related stories">'+routes[id].map(([key,name])=>'<button data-event="'+key+'">'+name+'</button>').join('')+'</div>':''
}
function teamPath(id){
 if(!teamStories.some(([key])=>key===id))return ''
 return `<div class="teamPath" role="group" aria-label="DIOR and her team">${teamStories.map(([key,label])=>`<button data-event="${key}" aria-pressed="${key===id}" ${key===id?'disabled':''}>${label}</button>`).join('')}</div>`
}
const momentIDs=['e19518ce13','ecba1a3a8c','ed283fa208','ee9d4a46e3','e6b65b5249','ea8f07676d']
function momentControls(id){
 const current=momentIDs.indexOf(id)
 return `<div class="momentControls" role="group" aria-label="Browse highlights">
 <button data-moment="${momentIDs[(current+momentIDs.length-1)%momentIDs.length]}" data-rotate-moment>Previous</button>
 <span>${current+1} / ${momentIDs.length}</span>
 <button data-moment="${momentIDs[(current+1)%momentIDs.length]}" data-rotate-moment>Next</button>
 </div>`
}


function detail(id,moment=false){
 let e=eBy(id);if(!e)return;
 let {pictures,films}=media(e),next=eBy(e.see),index=events.indexOf(e),other=events[index+1];
 let credits=e.sources.filter(a=>!e.clips.some(v=>v.url===a.url)||e.photos.some(p=>p.url===a.url));
 modal(moment?'Highlights':'Timeline · '+e.kind,`<div class="reading articleFull ${e.feature||e.id==='popup'?'shStory':''}">
 <div class="sectionTop"><span class="date">${date(e.date)}${e.storyPart?' · Songwriting diary 0'+e.storyPart:''}</span>${fav(id)}</div>
 <h3>${esc(e.title)}</h3><p>${e.standaloneBody?'':esc(e.summary)+' '}${esc(e.body)}</p>${id==='airport'?films:''}${pictures}
 ${e.onStage?`<p>${esc(e.onStage)}</p>`:''}<p>${esc(e.more).replaceAll('\n\n','</p><p>')}</p>${e.concert?sets.render(e).detail:e.setlist?.length?`<p class="setSummary">Selected songs ${e.setlist.map(esc).join(' · ')}</p>`:''}${e.note?`<small class="basis">${esc(e.note)}</small>`:''}
 ${teamPath(id)}${personalPath(id)}${id==='airport'?'':films}${e.feature?`<button class="toSH" data-action="shanghai">Shanghai Fashion Week journal ${ic('more')}</button>`:''}${[e.song,...(e.also||[])].filter(n=>order.includes(n)).map(songRow).join('')}
 ${credits.length?`<div class="credits">${credits.map(a=>link(a.name,a.url,a.url.includes('instagram.com')?'ig':a.url.includes('youtube.com')?'yt':'link')).join('')}</div>`:''}
 ${moment?momentControls(id):next||other?`<div class="moreStory"><small>${next?'Continue the story':'Next event'}</small>${smallEvent(next||other)}</div>`:''}
 </div>`)
}
const quoteIDs=[12, 1, 3, 13, 4, 5, 6, 7, 8, 9, 10, 11]
const quotes=[
 ['If you believe there’s more to you,\nyou won’t stop here. ✨','DIOR · RUI styling reel, 11 October','shrui','sh3x6','https://www.instagram.com/p/DeWV9k9GrW2/'],
 ['Courage matters more than knowing how.','Fan favourite · Exact source unconfirmed','ig6','bella64'],
 ['My imperfections make me whole.','Pop-up exhibition · Words on the wall','starhill','d10096','https://www.instagram.com/p/DepBUxxGh0f/'],
 ['Depend on no one and you can be\nas free as the wind.','DIOR · Shanghai street style','shwind','sh5x3','https://www.instagram.com/p/DeYsQygGhTX/'],
 ['We get just over 10,000 days awake.\nWhy waste them worrying?','Lyrics · 人醒着不过一万多天','e51175e044','starhill2','https://www.youtube.com/watch?v=1GlGeaQ4UE8'],
 ['We call it the future\nbecause it’s yet to come.','A line DIOR shared from a book at her Bukit Bintang pop-up','starhill','starhill5','https://www.orientaldaily.com.my/news/entertainment/2026/10/19/856199'],
 ['I fear missing out more than making mistakes.','Singapore concert · 8world','ea664bf6be','sp24','https://vibes.8world.com/music/dior-da-ying-concert-singapore-3100601'],
 ['Every song I write brings me\na little closer to myself.','Città Bella · February cover interview','bella','bella62','https://cittabella.my/2026/02/cover-story-dior/'],
 ['You only learn by going.\nIf you want to do it, go for it.','Singapore concert · 8world','ea664bf6be','sp27','https://vibes.8world.com/music/dior-da-ying-concert-singapore-3100601'],
 ['I’ve always believed that\nanything can happen in this world.','DIOR’s letter from the family table','ig0','gent61','https://www.instagram.com/p/DRkLF2NEnaW/'],
 ['Trust it when you feel it’s real.','DIOR · Instagram journal','ig26','profile26','https://www.instagram.com/p/DgHFsb2miSu/'],
 ['Just go for it.\nWhat if it works out?','Taipei concert · Hit FM','e1edb4d240','tourpic5','https://www.hitoradio.com/newweb/82972hitonews']
].map(([words,credit,event,pic,url],i)=>({words,credit,event,pic,url,id:'quote'+quoteIDs[i]}))
const quoteSynonyms={quote12:'believe more',quote3:'regrets complete me'}
for(const [oldKey,newKey] of [['quote0','quote12'],['quote2','quote3']]){
 if(saved.delete(oldKey)){saved.add(newKey);try{localStorage.setItem('hearDior.love',JSON.stringify([...saved]))}catch{}}
}
function quoteRow(q){
 return `<div class="row"><button class="result" data-quote="${q.id}"><span>${esc(q.words)}<small>${esc(q.credit)}</small></span></button>${fav(q.id)}</div>`
}
let quoteIndex=0
function quoteContent(q){
 return `<div class="quoteCard"><img class="quotePortrait" loading="lazy" src="${photoURL(q.pic)}" alt=""><div class="quoteWrite"><div class="quoteTop"><span>DIOR / QUOTES</span>${fav(q.id)}</div>
 <blockquote>${esc(q.words)}</blockquote><div class="qcredit">${q.url?link(q.credit,q.url):esc(q.credit)}</div>
 <div class="qfoot"><button class="goStory" data-event="${q.event}">${ic('history')}${q.url?'Read the story':'Read more'}</button>
 <button data-copyq="${q.id}" aria-label="Copy this quote"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V4Q16 3 15 3H4Q3 3 3 4V15Q3 16 5 16"/></svg>Copy</button></div></div></div>`
}
function paintQuote(i){
 quoteIndex=(i+quotes.length)%quotes.length
 $('#quoteCard').innerHTML=quoteContent(quotes[quoteIndex])
 $('#qNum').textContent=(quoteIndex+1)+' / '+quotes.length
}
function quotesPage(){modal('Quotes',`<div class="footnote">Select a quote for its story. These English translations draw on original posts, live reports and fan recollections.</div>`+quotes.map(quoteRow).join(''))}
function quotePage(q){modal('Quotes',quoteContent(q))}
async function copyQuote(q){
 let words=q.words.replaceAll('\n',' ')
 try{await navigator.clipboard.writeText(words);toast('Quote copied')}
 catch{modal('Select and copy',`<textarea readonly class="manualCopy">${esc(words)}</textarea>`,()=>$('.manualCopy').select())}
}
function feedIG(initialQuery=''){
 // This closure is saved by modal() so Back restores both filters and the current page.
 const state={query:typeof initialQuery==='string'?initialQuery:'',year:'',month:'',format:'all',oldest:false,page:0}
 const batch=18
 let rows,years,latest,monthNow
 const normalize=s=>norm(String(s).replace(/(\d{4})[.\/-](\d{1,2})(?:[.\/-](\d{1,2}))?/g,(_,y,m,d)=>y+m.padStart(2,'0')+(d||'').padStart(d?2:0,'0')))
 function indexPosts(){
  const stories=new Map(events.map(e=>[e.id,e]))
  rows=instagramIndex.map((p,index)=>{
   const e=p.id?stories.get(p.id):null
   const d=String(p.d||'').trim().replace(/[/.]/g,'-')
   const year=/^\d{4}/.test(d)?d.slice(0,4):''
   const month=year?d.slice(5,7):''
   const title=String(p.name||e?.title||'DIOR’s journal')
   const excerpt=String(p.excerpt||'').trim()
   const text=normalize(withTitles([d,title,excerpt,p.co,p.tags,e?.summary,e?.kind,e?.feature,e?.id==='lostcontrolfound'?'LOSTCONTROL':'',e?.id==='huaxuan'?'Huaxuan Hua Xuan':''].join(' ')))
   return {p,index,e,d,year,month,title,excerpt,text}
  })
  years=[...new Set(rows.map(r=>r.year).filter(Boolean))].sort().reverse()
  latest=rows.filter(r=>r.month).map(r=>r.d.slice(0,7)).sort().at(-1)||''
  monthNow=new Date(Date.now()+8*3600000).toISOString().slice(0,7)
 }
 function draw(){
  if(!rows)indexPosts()
  const root=$('#igBrowser')
  const year=$('#igYear'),month=$('#igMonth'),sort=$('#igSort'),query=$('#igQuery')
  const quick=$('#igLatest'),clear=$('#igReset'),status=$('#igStatus')
  const cards=$('#igEntries'),pager=$('#igPager')
  const opt=(v,t)=>`<option value="${esc(v)}">${esc(t)}</option>`
  year.innerHTML=opt('','All years')+years.map(y=>opt(y,y)).join('')
  year.value=state.year
  query.value=state.query
  sort.value=state.oldest?'old':'new'
  quick.hidden=!latest
  quick.textContent=latest===monthNow?'This month':'Latest month'
  quick.title=latest?latest:''
  function updateMonths(){
   const choices=[...new Set(rows.filter(r=>!state.year||r.year===state.year).map(r=>r.month).filter(Boolean))].sort()
   if(!choices.includes(state.month))state.month=''
   month.innerHTML=opt('','All months')+choices.map(m=>opt(m,new Date(2020,Number(m)-1,1).toLocaleString('en',{month:'long'}))).join('')
   month.value=state.month
  }
  function card(r){
   const {p,index,e,d,title}=r
   const label=d?d.replaceAll('-','.'): 'Date unconfirmed'
   const name=p.pinned?'Pinned · ':''
   const cover=p.k?`<img loading="lazy" decoding="async" src="${esc(photoURL(p.k))}" alt="">`:
    `<span class="igPaper paper${index%4}" aria-hidden="true"><i>DIOR</i><b>${esc(d.length===10?d.slice(-2):'✧')}</b><i>${esc(d.length===10?label.slice(0,7):label)}</i></span>`
   const target=e?`data-event="${esc(e.id)}"`:`data-ig-post="${index}"`
   return `<div class="igEntry"><button ${target}><span class="igCover">${cover}${p.video?`<span class="igBadge" aria-hidden="true">${ic('play')}</span>`:''}</span><small>${name}${esc(label)}</small><span class="igTitle">${esc(title)}</span></button>${link(p.video?'Watch reel':'Post',p.url,'ig')}</div>`
  }
  function render(){
   const terms=state.query.trim().split(/\s+/).map(normalize).filter(Boolean)
   const format=state.format
   root.querySelectorAll('[data-format]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.format===format)))
   const matches=rows.filter(r=>(format==='all'||format==='story'&&!!r.e||format==='video'&&r.p.video||format==='co'&&r.p.co||format==='post'&&!r.p.video)&&(!state.year||r.year===state.year)&&(!state.month||r.month===state.month)&&terms.every(w=>r.text.includes(w)))
   matches.sort((a,b)=>{
    if(!a.d||!b.d)return Number(!!b.d)-Number(!!a.d)
    return state.oldest?a.d.localeCompare(b.d):b.d.localeCompare(a.d)
   })
   const total=matches.length,pages=Math.ceil(total/batch)
   state.page=Math.max(0,Math.min(state.page,pages-1))
   const start=batch*state.page,end=Math.min(total,start+batch)
   const selected=!!(state.format!=='all'||state.year||state.month||state.query.trim())
   status.textContent=total?`${total.toLocaleString('en')} ${total===1?'post':'posts'}${pages>1?' · '+(start+1)+'–'+end:''}`:'No matching posts'
   clear.disabled=!selected&&!state.oldest&&!state.page
   quick.setAttribute('aria-pressed',String(!!latest&&state.year+'-'+state.month===latest))
   cards.innerHTML=total?matches.slice(start,end).map(card).join(''):'<div class="igEmpty">Try another keyword or month.<button data-ig-reset>Show all posts</button></div>'
   pager.hidden=pages<=1
   pager.innerHTML=pages<=1?'':`<button data-ig-step="-1" ${state.page===0?'disabled':''}>${ic('chevron')}Previous</button>
     <select id="igPage" aria-label="Jump to a page">${Array.from({length:pages},(_,i)=>opt(i,(i+1)+' / '+pages)).join('')}</select>
     <button data-ig-step="1" ${state.page+1===pages?'disabled':''}>Next${ic('chevron')}</button>`
   if(pages>1)$('#igPage').value=String(state.page)
  }
  function go(n){
   state.page=n
   render()
   pop.scrollTop=0
   status.focus({preventScroll:true})
  }
  root.oninput=ev=>{
   if(ev.target!==query||ev.isComposing)return
   state.query=query.value;state.page=0;render()
  }
  query.oncompositionend=()=>{state.query=query.value;state.page=0;render()}
  root.onchange=ev=>{
   const t=ev.target
   if(t.id==='igPage')return go(+t.value)
   if(t===year){state.year=t.value;updateMonths()}
   else if(t===month)state.month=t.value
   else if(t===sort)state.oldest=t.value==='old'
   else return
   state.page=0;render()
  }
  root.onclick=ev=>{
   const b=ev.target.closest('button')
   if(!b)return
   const data=b.dataset
   if(data.format){state.format=data.format;return go(0)}
   if(data.igStep!=null)return go(state.page+Number(data.igStep))
   if(data.igPost!=null){
    const {p,d,title,excerpt}=rows[+data.igPost]
    return modal('Instagram journal',`<article class="reading igReading"><span class="date">${d?esc(d.replaceAll('-','.')):'Date unknown'}</span>
       <h3>${esc(title)}</h3><span class="igBy">${p.video?'Instagram Reels':'Instagram'} · @${esc(p.co||'diorlying')}</span>${p.k?`<img class="igFull" src="${esc(photoURL(p.k))}" alt="">`:''}
       ${excerpt&&excerpt!==title?`<p>${esc(excerpt)}</p>`:''}
       <a class="openIG" target="_blank" rel="noreferrer" href="${esc(p.url)}">${ic(p.video?'play':'ig')}${p.video?'Watch the full reel on Instagram':'View the original post on Instagram'}</a></article>`)
   }
   if(b===quick){
    const active=quick.getAttribute('aria-pressed')==='true'
    state.year=year.value=active?'':latest.slice(0,4)
    state.month=active?'':latest.slice(5,7)
   }else if(data.igReset!=null){
    state.format='all';state.year=state.month=state.query=year.value=query.value=''
    state.oldest=false;sort.value='new'
   }else return
   updateMonths();go(0)
  }
  updateMonths();render()
 }
 modal('DIOR on Instagram',`<div id="igBrowser">
  <label class="search igFind">${ic('search')}<input id="igQuery" type="search" aria-label="Search Instagram posts" placeholder="Search posts" autocomplete="off"></label>
  <div class="igTypes" role="group" aria-label="Filter posts"><button data-format="all">All</button><button data-format="story">With stories</button><button data-format="video">Reels</button><button data-format="post">Other posts</button><button data-format="co">Collabs</button></div>
  <div class="igFilters"><select id="igYear" aria-label="Year"></select><select id="igMonth" aria-label="Month"></select><select id="igSort" aria-label="Sort by date"><option value="new">Newest first</option><option value="old">Oldest first</option></select></div>
  <div class="igBar"><span id="igStatus" role="status" aria-live="polite" tabindex="-1"></span><button id="igLatest" aria-pressed="false"></button><button id="igReset" data-ig-reset>Reset</button></div>
  <div id="igEntries" class="igTiles"></div><div id="igPager" aria-label="Post pages" hidden></div>
  <p class="igNote">Dates follow Instagram and use Malaysian time where available. Local dates may differ by one day. See the timeline for event dates. Collaborations first appeared on other accounts. Open a post to see the full reel or photo set.</p>
 </div>`,draw)
}

const albums=[
 ['Fashion','bx2i6 bella62 tiffany m_amb1 m_cm1 bella65 bella69 m_cm5 bella63 lsa m_amb3 m_cm4 bella66 m_cm2 bella64 m_amb4 bella67 m_cm3 bella68 m_cm6 bx2i7 m_amb lsa4 lsa5 lsa6 lsa7'],
 ['On tour','gent61 show211_09 show211_07 show211_02 show179_04 show179_03 show179_01 show179_02 show179_06 show149_05 show149_01 show149_03 show149_02 show149_07 show149_10 show149_11 show93_02 show93_03 show93_01 show93_04 show93_05 show93_07 show88_06 show88_09 show88_01 show88_04 show88_05 show88_08 show84_01 show84_07 show84_02 show84_03 show84_06 show84_08 show66_01 show66_02 show66_03 show66_04 show66_05 show66_06 gent56 gent69 gent60 gent64 gent66 gent71 x143a6 ig143 sp24 sp30 p146_0a3 sp27 tourpic2 tourpic3 tourpic0 tourpic1 tourpic5 pn23 kl6 kl4 kl5 igFirstKL igKL x180a8 klwings p181_1a1 gent58 gent63 gent65 igGenting gent62 gent70 x143a7 x143a8 sp26 sp28 sp31 sp29 pn25 pn24 kl3'],
 ['Life & stage','dec21xuan lostfive ixCLwWNyAHqwg sh7x1 show144_03 show144_01 show144_04 show144_08 show65_08 gala260 gala261 gala262 show414_01 show863_01 show948_01 DP1Po_YEpj0embed DP1Po_YEpj0_3 DegVwUhmplq DPwQvJyEide_3 DPwQvJyEide_5 DPwQvJyEide_6 DPwQvJyEide_4 DPwQvJyEide_7 show684_02 show684_01 show684_03 show684_04 igCr0SV0UPAzF thailand8 thailand10 igCsiaiJ1vyVY igCx5lWO1vEub DQzL5JNEgTG sh7x2 pavilionlook starhill5 starhill2 starhill3 m_stage flowerlive p47_0a9 p47_0a10 p2_2a5 p89_0a3 x105a46 p98_0a7 bx5i38 bx5i39 london p171_1a3 p174_1a2 profile22 profile7 profile12 profile19 profile26 profile34 d10096 musicbolehIG goodymaxres2'],
 ['Shanghai Fashion Week','sh2x9 sh3x6 sh5x3 sh6x6 sh2x5 sh3x1 sh5x8 sh6x8 sh2x8 sh3x8 sh2x13 sh5x6 sh3x12 sh5x11 sh2x10 sh3x2 sh5x1 airport48 airport139 airport148 airport30 sh2x1 sh2x2 sh2x3 sh2x4 sh2x6 sh2x7 sh2x11 sh2x15 sh2x17 sh3x3 sh3x5 sh3x7 sh3x10 sh3x11 sh3x13 sh3x14 sh3x15 sh5x5 sh5x9 sh5x12 sh5x13'],
 ['Tour photos','dec21ck01 dec21ck07 dec21ck08 dec21ck10 pcmiri3 pcmiri4 pcmiri5 pcmiri6 pcmiri7 pcmiri8 pcyp57 pcyp58 pcyp59 pcyp60 pcyp62 pcyp63 pcyp64 pcyp65 pcyk63 pcyk65 pcyk66 pcyk68 pcyk69 pcyk62 pckl4 pcgtn3x2']
]
const album=albums.flatMap(([cat,keys])=>keys.split(' ').map(k=>{let e=events.find(t=>t.photos.some(p=>p.key===k));return e?{...e.photos.find(p=>p.key===k),event:e.id,cat}:null}).filter(Boolean))
const subset=id=>id==='album'?album:id.startsWith('shelf')?album.filter(p=>p.cat===albums[+id.slice(5)][0]):eBy(id).photos
function albumPage(group=-1,replace=false){
 if(replace)page=null
 let set=group<0?'album':'shelf'+group,collection=subset(set);
 modal('Photo album',`<div class="tabs photoTabs">${['All',...albums.map(a=>a[0])].map((label,i)=>`<button data-group="${i-1}" aria-pressed="${i-1===group}">${label}</button>`).join('')}</div><div class="photoWall">${collection.map((p,i)=>`<button data-zoom="${set}" data-pos="${i}" aria-label="${esc(p.caption)}"><img class="${p.portrait?'narrowThumb':''}" src="${photoURL(p.key)}" loading="lazy" alt="${esc(p.caption)}"><span>${esc(['Shanghai Fashion Week','Tour photos'].includes(p.cat)?p.caption:eBy(p.event).title)}</span></button>`).join('')}</div>`)
}



const shEvents=['airport','staffonly','shblack','shrui','shwind','shsuit','story54']
function shPage(){
 modal('Shanghai Fashion Week',`<div class="shInfo"><small>SHANGHAI · 07 — 15 OCT 2026</small><p>Fans waited with pink signs. With flowers in one hand, DIOR looked for a pen to sign autographs. Two days later, she took her seat at her first Fashion Week show in Taipinghu Park.</p><div><button class="simple" data-action="shphotos">${ic('more')}Shanghai photos · ${subset('shelf3').length} photos</button>${link('Official schedule','https://shanghaifashionweek.com/page/shfw/schedule')}</div></div>
 <div class="fashionGrid shGrid">${shEvents.map((id,i)=>{const e=eBy(id),labels=['Two airport clips','STAFFONLY','COMME MOI · Black dress','RUI · Styling reel','Chundie Zhu','COMME MOI · At the show','motoguo and PRONOUNCE'],keys=['airport48','sh2x9','sh3x1','sh4x1','sh5x3','sh6x6','DegVwUhmplq'];return `<button data-event="${id}"><img src="${photoURL(keys[i])}" alt="" loading="lazy"><span><small>${date(e.date)} · ${e.photos.length?e.photos.length+(e.photos.length===1?' photo':' photos'):'Video'}</small>${labels[i]}</span></button>`}).join('')}</div>
 <div class="lead"><small>Two shows in one day</small><h3>10 October · Taipinghu Park</h3>Chundie Zhu showed at 2.30 pm and Comme Moi at 8.30 pm. DIOR posted about each on 12 October. The brand shared her street style on 2 November.${smallEvent(eBy('commemoi'))}</div>`)
}
function fashionPage(){
 const es=events.filter(e=>e.kind==='Fashion'||e.id==='lsa100').reverse()
 modal('Fashion stories',`<button class="toSH" data-action="shanghai">Shanghai Fashion Week and the airport welcome ${ic('more')}</button><div class="fashionGrid">${es.map(e=>`<button data-event="${e.id}"><img src="${photoURL(eventImg(e))}" loading="lazy" alt=""><span><small>${date(e.date)} / ${e.photos.length?e.photos.length+(e.photos.length===1?' photo':' photos'):'Clip'}</small>${esc(e.title)}</span></button>`).join('')}</div>`)
}
function zoom(id,pos,replace=false){
 const pics=subset(id)
 let i=(pos+pics.length)%pics.length,p=pics[i];
 if(replace)page=null
 modal('Photo '+(i+1)+' / '+pics.length,`<div class="zoomPage" data-set="${id}" data-index="${i}"><img class="fullPhoto ${(p.portrait||p.key.startsWith('goody'))?'centreShot':''}" alt="${esc(p.caption)}" src="${photoURL(p.key)}"><div class="zoomTools">${pics.length>1?`<button class="round" aria-label="Previous photo" data-shift="-1">${ic('chevron')}</button>`:''}<div>${esc(p.caption)}<br>${link('Photo credit · '+p.by,p.url)}</div>${pics.length>1?`<button data-shift="1" class="round forward" aria-label="Next photo">${ic('chevron')}</button>`:''}</div>${p.event?smallEvent(eBy(p.event)):''}</div>`)
}
function shiftPhoto(by){const g=$('.zoomPage');if(g&&pop.open)zoom(g.dataset.set,+g.dataset.index+by,true)}
listen(document,'keydown',ev=>{if(ev.key==='ArrowLeft')shiftPhoto(-1);if(ev.key==='ArrowRight')shiftPhoto(1)})
let touchStart;
listen(pop,'touchstart',e=>{touchStart=e.touches[0].clientX},{passive:true})
listen(pop,'touchend',e=>{if(e.target.matches('.fullPhoto')&&Math.abs(e.changedTouches[0].clientX-touchStart)>55)shiftPhoto(e.changedTouches[0].clientX>touchStart?-1:1)},{passive:true})

function songPage(id){if(order.includes(id))music.songPage(id);else detail(music.historyFor(id).id)}
function paintFaves(){
 let rows=[...saved].reverse().map(id=>id[0]==='s'&&songs[id.slice(1)]?music.savedSong(Number(id.slice(1))):quotes.some(q=>q.id===id)?quoteRow(quotes.find(q=>q.id===id)):eBy(id)?smallEvent(eBy(id)):'').join('');
 $('#favList').innerHTML=rows||`<div class="empty">${ic('heart')}<br>Tap a heart to save songs, quotes and stories here.<br><button data-action="find">Explore her music</button></div>`;
 updateControls()
}
// Keep translated and traditional names as search terms only.
const titleTerms={"日记上的情诗":"日記上的情詩 Ri Ji Shang De Qing Shi","我以为我们会结婚":"I Thought We’d Get Married 我以為我們會結婚","欲落未落":"Almost, But Still Here","她已不再是那个女孩":"She’s Not That Girl Anymore 她已不再是那個女孩","有天会再相见":"See You 有天會再相見","节约用爱":"Save Some 節約用愛","人醒着不过一万多天":"YOLO 人醒著不過一萬多天","给我的 Crush":"To My Crush 給我的Crush","Kampung Girl 普通人":"Kampung Girl","人的这一生":"This Life 人的這一生","在加纳共和国离婚":"Divorce in Ghana 在加納共和國離婚","过了几天（合唱版）":"A Few Days Later (Duet)","如果那通电话有接通":"If I’d Answered That Call 如果那通電話有接通","你最近过得好吗？":"I’ve Been Better 你最近過得好嗎?","爱自己更深":"Love Myself More 愛自己更深","花期不同":"Go Slow to Go Fast","大人的快乐":"The Joys of Growing Up 大人的快樂","我们没有在一起":"We’re Not Together 我們沒有在一起","靠关系":"Mutual Friends 靠關係","我是不是你最疼爱的人":"Am I the One You Love Most? 我是不是你最疼愛的人","值得":"To Be Worth It To Be Worth It…","该怎么原谅":"How to Forgive","阿呆":"See Kin Nah","乐油油":"Le You You 樂油油","在加纳共和国离婚（不插电版）":"Divorce in Ghana (Unplugged) 在加納共和國離婚","脱臼":"Out of Place","一七乐团圆":"Reunion of 17 一七樂團圓","我要发疯 LOSTCONTROL":"I Want to Go Crazy LOSTCONTROL 我要发疯LOSTCONTROL","春风来到我Kampung":"Spring Comes to My Kampung","快乐飞鸟":"Happy Birds 快樂飛鳥","过期":"Expired","爱自己更深（Remix）":"Love Myself More (Remix) Ai Zi Ji Geng Shen (Remix) [Mixed] 愛自己更深","一个人":"Alone 一個人","音乐就要酱玩":"How to Play with Music","你爱他胜过爱自己":"You Love Him More Than Yourself","这是你期盼的长大吗":"Is This the Adulthood You Dreamed Of? Is This the Adulthood You Hoped For?","白月光与朱砂痣":"White Moonlight and a Vermilion Mark White Moonlight and a Cinnabar Mole","睡着是见你唯一门票":"Sleep Is My Only Ticket to See You","如果那通电话有接通 Demo":"If I’d Answered That Call Demo","思念如燕":"Missing You Like the Swallows","我们都是第一次做人":"We’re All New to Being Human","新的一年更有爱":"More Love in the New Year","像晴天像雨天":"Like Sunshine, Like Rain","宁愿你出轨":"I’d Rather You Cheated","这世上没有徒劳无功":"Nothing Goes to Waste Nothing Is in Vain","我没有想你":"I Haven’t Missed You","我只能勇敢":"I Can Only Be Brave","再见的时候":"When We Say Goodbye","如果你也听说":"If You’ve Heard Too","心事谁人知":"Who Knows My Heart?","阿拉斯加海湾":"The Gulf of Alaska Gulf of Alaska","眼泪记得你":"Tears Remember You","我要发疯":"I Want to Go Crazy","连名带姓":"By Your Full Name Full Name","紧急联络人":"Emergency Contact","另一个天堂":"Another Paradise","过了几天":"A Few Days Later","忘记我是谁":"Forget Who I Am","早点回家":"Come Home Early","被风吹过的夏天":"A Summer Breeze","纸蝴蝶":"Paper Butterfly","泪桥":"Bridge of Tears","完美人设":"Perfect Persona","离开的一路上":"On the Way Out","如燕":"Like a Swallow","做一个惜情软心的人":"A Tender Heart","下一个天亮":"The Next Dawn","最后一次":"The Last Time","2024无忧无虑":"Carefree 2024","柔软地活着":"Living Gently","我问天":"I Ask Heaven","一步一步向前走":"Step by Step One Step at a Time","挚友":"Best Friend","能遇见，就很不错了":"Glad We Met","小美满":"Little Joys","若是明仔载":"If Tomorrow","云压雨":"Rain Clouds","歌颂者":"The Singer","二十二":"Twenty-Two","小太阳":"Little Sun","不遗憾":"No Regrets","嘉宾":"The Guest Guest","上天啊":"Oh Heaven","我会等":"I’ll Wait","回来就好":"Come Home","瞬":"A Moment","欢":"Joy","谢谢你":"Thank You","继续给十五岁的自己":"To My Fifteen-Year-Old Self","如果那件裙子有脱下":"If I’d Taken Off That Dress","去北极忘记你":"To the Arctic to Forget You","忘了我是谁":"Forget Who I Am","歌迷":"Fan"}
const titlePattern=new RegExp(Object.keys(titleTerms).sort((a,b)=>b.length-a.length).join('|'),'g')
function withTitles(value){
 const hits=value.match(titlePattern)
 return hits?value+' '+[...new Set(hits)].map(name=>titleTerms[name]).join(' '):value
}
function norm(t){return String(t).normalize('NFKD').toLowerCase().replace(/[\s\u0300-\u036f·.,!?’‘“”'":-]/g,'')}
function search(){
 let q=norm($('#query').value.trim());
 let posts=q?instagramIndex.filter(p=>!p.id&&norm(withTitles([p.name,p.d,p.excerpt,p.tags,p.co].join(' '))).includes(q)).length:0;
 let lines=q?quotes.filter(s=>norm(withTitles(s.words+s.credit+(quoteSynonyms[s.id]||""))).includes(q)):[];
 let lead=q&&norm('Shanghai airport Shanghai Fashion Week').includes(q);
 let evs=q?events.filter(e=>norm(withTitles([e.title,e.body,e.more,e.onStage,e.setlist,e.concert?.guest,e.concert?.story,...Object.values(e.concert?.marks||{}),e.feature,...e.photos.map(v=>v.by+' '+v.caption),...e.clips.map(v=>v.name),e.date,date(e.date),e.kind,e.note,...e.sources.map(i=>i.name)].join(' '))).includes(q)):[];
 let ids=q?order.filter(id=>norm(withTitles([songs[id].title,songs[id].original,songs[id].artist,songs[id].alias||'',songs[id].date].join(' '))).includes(q)):order.slice(0,5);
 $('#results').innerHTML=`<div class="footnote">${q?ids.length+(ids.length===1?' song · ':' songs · ')+evs.length+(evs.length===1?' event · ':' events · ')+lines.length+(lines.length===1?' quote':' quotes')+(lead?' · 1 feature':''):'Start with these songs'}</div>`+(posts?`<button class="result" data-findposts="${esc($('#query').value)}"><span>${ic('ig')} Instagram journal<small>${posts} related ${posts===1?'post':'posts'}</small></span></button>`:'')+(lead?`<button class="result"  data-action="shanghai"><span>Shanghai Fashion Week and the airport welcome<small>Feature · 7–15 October</small></span></button>`:'')+lines.map(quoteRow).join('')+ids.map(songRow).join('')+evs.map(smallEvent).join('')+(posts||lead||lines.length+ids.length+evs.length?'':'<div class="empty">No matches. Try a song title, year or city.</div>');updateControls()
}
function credits(){
 modal('About the archive',`<div class="reading"><h3>Listen to DIOR</h3><div class="archiveMaker">Site by <a class="creatorLink" target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/xiaojing_0919?utm_source=ig_web_button_share_sheet&amp;cnvx=ZDNlZDc0MzIxNw==">@xiaojing_0919</a></div>
 <p>An unofficial fan site updated on 26 December 2026. Explore ${events.length} events, ${order.length} tracks and ${videos.length} videos from DIOR’s channel. The timeline links to ${new Set(events.flatMap(e=>e.sources.map(s=>s.url))).size} sources, including her posts, broadcasts, music services, promoters and interviews.</p>
 <p>Early dates such as 2012 are estimates based on DIOR’s recollections. Channel registrations, uploads and releases have separate entries. Approximate dates are shown by year or month. Announcements, interviews and later accounts are labelled. Time zones can affect dates. Private, deleted or unverified posts may be absent.</p>
 <div class="links">${link('DIOR’s channel','https://www.youtube.com/@Diorlying/about') }${link('NUYOU interview','https://www.nuyou.com.sg/celebs/exclusive-interview-diorlying-kampung-girl-ordinary-tour-singapore')}${link('The Interview profile','https://theinterview.asia/topic/217837/')}</div>
 <h3>Music and images</h3><p>Apple Music and Spotify provide artwork and previews. YouTube performances, including fan recordings, are labelled separately. Previews require an internet connection and vary by region. Song titles match the Chinese edition. Quotes are translated into English. Tour images are grouped by show or city, with posters for some stops. Promoter images come from official albums and credited press galleries. Open a show for clips from DIOR, her studio and CK Star. The Instagram journal contains 1,327 personal posts, 18 collaborations and one duet found in a news report. The profile showed 1,346 posts but only 1,345 distinct links could be checked there. It is unclear whether the duet explains the difference. Some entries have only a link. Photos, video and text may be incomplete. Tap an image for its credit. Early events may use later interviews or related artwork. Videos open at their original source and may require sign-in. CK Star Entertainment supplied the opening-night photos from Kuala Lumpur. All works and images belong to their respective rights holders.</p>
 <div class="links">${link('Kuala Lumpur · Oriental Daily','https://www.orientaldaily.com.my/news/entertainment/2026/12/13/870078')}${link('Genting · YesBoss','https://yes-boss.asia/entertainment/94016/')}${link('Singapore · 8world','https://vibes.8world.com/music/dior-da-ying-concert-singapore-3100601')}${link('Penang · Oriental Daily','https://www.orientaldaily.com.my/news/entertainment/2026/06/28/828961')}</div><p>Saved items stay in this browser on this device. No account is required.</p></div>`)
}
const actions={setguide:sets.guide,promoter:()=>albumPage(4),instagram:feedIG,quotes:quotesPage,fashion:fashionPage,shanghai:shPage,shphotos:()=>albumPage(3),
 play:toggle,next:()=>music.advance(1),prev:()=>music.advance(-1),random:music.audioShuffle,mute:()=>aud.muted=!aud.muted,nowheart:()=>flipSave('s'+current),now:()=>songPage(current),
 hide:()=>{muteMini=true;aud.pause();checkMini()},sort:()=>{descending=!descending;$('[data-action=sort] span').textContent=descending?'Newest first':'Oldest first';timeline(true)},
 search:()=>modal('Search the archive',`<label class="search">${ic('search')}<input type="search" id="query" aria-label="Search term" placeholder="Search the archive" autocomplete="off"></label><div id="results"></div>`,()=>{$('#query').oninput=search;$('#query').focus();search()}),
 favorites:()=>modal('Saved','<div class="footnote">Saved in this browser</div><div id="favList"></div>',paintFaves),
 videos:()=>modal('YouTube · '+videos.length+' videos',`<div class="footnote">In order of publication on DIOR’s YouTube channel. Select a video to watch the original.</div>`+videos.map(v=>`<a class="result" href="https://www.youtube.com/watch?v=${v.id}" rel="noreferrer" target="_blank">${ic('yt')}<span><small>${date(v.date)}</small>${esc(v.title)}</span></a>`).join('')),
 audioShuffle:music.audioShuffle,queue:music.queue,latest:music.latest,recentTimeline:()=>{
   pop.close();descending=true;timelineYear='';$('#kind').value='';
   $('[data-action=sort] span').textContent=document.documentElement.lang==='en'?'Newest first':'从晚到早';
   showHistory(true);timeline(true);$('#years').scrollLeft=0;$('#timeline').scrollIntoView();
 },
 credits,close:()=>pop.close(),back,find:()=>{pop.close();$('#music').scrollIntoView()},menu:()=>menu(!$('#navMenu').classList.contains('open'))
};
function menu(expanded){$('#navMenu').classList.toggle('open',expanded);let btn=$('.menu');btn.setAttribute('aria-expanded',expanded);updButton(btn,expanded?'x':'menu',expanded?'Close menu':'Open menu')}
listen(document,'click',ev=>{
 let el=ev.target.closest('button,a');if(!ev.target.closest('.menu')&&$('#navMenu').classList.contains('open'))menu(false);
 if(!el)return;let d=el.dataset;
 if(d.action&&actions[d.action])actions[d.action]();
 if(d.save)flipSave(d.save);
 if(el.getAttribute('href')==='#timeline')showHistory(true);
 if(d.moment){if(d.rotateMoment!=null)page=null;detail(d.moment,true)}
 if(d.event)detail(d.event);
 if(d.findposts)feedIG(d.findposts)
 if(d.gallery)albumPage()
 if(d.zoom)zoom(d.zoom,d.gallerykey?album.findIndex(p=>p.key===d.gallerykey):Number(d.pos||0))
 if(d.shift)shiftPhoto(Number(d.shift))
 if(d.song!=null)songPage(Number(d.song));
 if(d.track!=null){let n=Number(d.track);n===current?toggle():choose(n)}
 if(d.year!=null){timelineYear=d.year;timeline(true);$('#years [aria-pressed=true]').scrollIntoView({block:'nearest',inline:'center'})}
 if(d.city!=null){
  renderTour(+d.city,+(d.night||0));
  const current=$('#cities [aria-pressed=true]');
  const strip=$('#cities');
  if(strip.scrollWidth>strip.clientWidth)strip.scrollLeft=current.offsetLeft-strip.firstElementChild.offsetLeft-(strip.clientWidth-current.offsetWidth)/2;
  (d.night!=null?$('#nights [aria-pressed=true]'):current)?.focus({preventScroll:true});
 }
 if(d.tourpic!=null){photoAt=+d.tourpic;paintTourPicture();$('#thumbs [aria-pressed=true]').focus({preventScroll:true})}
 if(d.group!=null)albumPage(+d.group,true)
 if(d.turn)paintQuote(quoteIndex+ +d.turn)
 if(d.copyq)copyQuote(quotes.find(q=>q.id===d.copyq))
 if(d.quote)quotePage(quotes.find(q=>q.id===d.quote))
 if(d.pic!=null)changeSlide(+d.pic)
});
listen(document,'keydown',e=>{if(e.key==='Escape')menu(false);if(e.key==='/'&&!pop.open&&!e.metaKey&&!e.ctrlKey){e.preventDefault();actions.search()}});
function scrollUpdate(){
 $('header').classList.toggle('scrolled',scrollY>24);
 const links=all('#navMenu a');
 let target=links.filter(a=>document.getElementById(a.dataset.section||a.hash.slice(1))?.getBoundingClientRect().top<window.innerHeight*.33).pop();
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-5)target=links.at(-1);
 links.forEach(a=>a.classList.toggle('active',a===target));checkMini()
}
function sky(){
 const canvas=$('#sky'),ctx=canvas.getContext('2d'),width=canvas.clientWidth,height=canvas.clientHeight,scale=Math.min(2,devicePixelRatio||1);
 canvas.width=width*scale;canvas.height=height*scale;ctx.scale(scale,scale);
 let seed=184,rand=()=>((seed=(seed*48271)%2147483647)/2147483647);
 for(let i=0;i<width*.25;i++){let x=width*rand(),y=height*rand(),r=.23+rand()**4*1.2;if((x>width*.59&&x<width*.88&&y<height*.65)||y>height*.84)continue;
 ctx.fillStyle='rgba(255,226,239,'+(.19+rand()*.58)+')';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
 for(let [x,y,r] of [[.065,.28,4],[.26,.17,3.7],[.545,.54,5],[.493,.74,3],[.91,.28,4.5],[.95,.61,3],[.11,.73,3],[.43,.59,2.5]]){
 x*=width;y*=height;ctx.fillStyle='#ffdef1bf';ctx.shadowBlur=9;ctx.shadowColor='#ffb4d2';ctx.beginPath();ctx.moveTo(x-r,y);ctx.quadraticCurveTo(x,y,x,y-r*1.5);ctx.quadraticCurveTo(x,y,x+r,y);ctx.quadraticCurveTo(x,y,x,y+r*1.5);ctx.quadraticCurveTo(x,y,x-r,y);ctx.fill()
 }}
const slides=all('.photos img'),slideBtns=all('[data-pic]'),rotationButton=$('#rotation')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let slideAt=0,rotationTimer,rotatePhotos=!motion.matches,heroInView=false
function nextSlideWhenVisible(){
 clearTimeout(rotationTimer)
 if(!rotatePhotos||!heroInView||document.hidden||pop.open)return
 rotationTimer=setTimeout(()=>{if(!document.hidden&&heroInView&&!pop.open)changeSlide((slideAt+1)%slides.length)},5000)
}
function changeSlide(n){
 if(!slides[n])return
 if(slides[n].complete&&!slides[n].naturalWidth&&slides.some(x=>x.naturalWidth)){
  const valid=slides.map((x,i)=>i).filter(i=>slides[i].naturalWidth)
  n=valid.find(i=>i>n)??valid[0]
 }
 slideAt=n
 slides.forEach((x,i)=>x.classList.toggle('active',i===n))
 slideBtns.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
 nextSlideWhenVisible()
}
function toggleRotation(enabled){
 rotatePhotos=enabled
 updButton(rotationButton,enabled?'pause':'play',enabled?'Pause slideshow':'Start slideshow')
 nextSlideWhenVisible()
}
rotationButton.onclick=()=>toggleRotation(!rotatePhotos)
const heroVisible=new IntersectionObserver(([entry])=>{heroInView=entry.isIntersecting;nextSlideWhenVisible()},{threshold:0.1})
heroVisible.observe($('#home'))
listen(motion,'change',()=>toggleRotation(!motion.matches))
listen(document,'visibilitychange',nextSlideWhenVisible)
listen(pop,'close',nextSlideWhenVisible)
toggleRotation(rotatePhotos)


if(prior){
 current=prior.current;started=prior.started;muteMini=prior.muteMini;
 tab=prior.tab;timelineYear=prior.timelineYear;timelinePage=prior.timelinePage;
 $('#kind').selectedIndex=prior.kind;
 if(prior.descending){descending=true;$('[data-action=sort] span').textContent='Newest first'}
 showHistory(prior.expanded);
 saved=prior.saved;
 changeSlide(prior.slideAt);toggleRotation(prior.rotatePhotos);
}
paintQuote(prior?.quoteIndex||0);
timeline();renderTour(prior?.activeCity||0,prior?.night||0);
if(prior?.setOpen&&$('#tourSet details'))$('#tourSet details').open=true;
if(prior){photoAt=prior.photoAt;paintTourPicture();$('#years').scrollLeft=prior.yscroll}
renderMusic();choose(current,false,prior?.audioOnly);sky();scrollUpdate();

listen(window,'scroll',scrollUpdate,{passive:true});listen(window,'resize',()=>{sky();sync();scrollUpdate()});


function openDeepLink(){
 const ref=location.hash.slice(1);
 if(ref==='timeline')showHistory(true);
 let id=ref==='pavilion'?'e219423618':ref;
 if(ref==='latest')music.latest();else if(ref==='songs')music.queue();else if(/^song-\d+$/.test(ref)&&songs[ref.slice(5)])songPage(+ref.slice(5));else if(ref==='stagephotos')albumPage(4);else if(ref==='shanghai')shPage();else if(ref==='photos')albumPage();else if(ref==='instagram')feedIG();else if(ref==='fashion')fashionPage();else if(eBy(id))detail(id)
}
listen(window,'hashchange',openDeepLink)
listen(pop,'close',()=>{let ref=location.hash.slice(1);if(eBy(ref)||/^song-\d+$/.test(ref)||['latest','songs','photos','pavilion','instagram','fashion','shanghai','stagephotos'].includes(ref))history.replaceState(null,'',location.href.split('#')[0])})
if(!prior)openDeepLink()

return function stop(){
 const snapshot={audioOnly:music.audioOnly(),setOpen:!!$('#tourSet details')?.open,current,muteMini,started,tab,timelineYear,timelinePage,kind:$('#kind').selectedIndex,descending,quoteIndex,saved,activeCity,night,photoAt,expanded:!historyBody.hidden,yscroll:$('#years').scrollLeft,slideAt,rotatePhotos};
 controller.abort();heroVisible.disconnect();
 clearTimeout(rotationTimer);clearTimeout(autoToast);
 $('#toast')?.remove();
 return snapshot;
};
}

'use strict';
const diorLanguage='hearDior.language';
function preferredLanguage(){
 const explicit=new URLSearchParams(location.search).get('lang');
 if(['zh','en'].includes(explicit))return explicit;
 try{if(localStorage.getItem(diorLanguage)==='en')return 'en'}catch{}
 return 'zh';
}
function displayLanguage(lang,prior){
 const english=lang==='en';
 const root=document.getElementById('site');
 const view=document.getElementById('view-'+lang);
 document.documentElement.lang=english?'en':'zh-Hans';
 document.title=view.dataset.title;
 document.querySelector('meta[name=description]').content=view.dataset.description;
 root.replaceChildren(view.content.cloneNode(true));
 const control=document.getElementById('language');
 control.value=lang;
 const stop=(english?runEnglish:runChinese)(library[lang],prior);
 control.onchange=()=>{
  const next=control.value;
  if(next===lang)return;
  const marker=[...document.querySelectorAll('main section,.features,footer,#feed article')].filter(el=>el.getClientRects().length&&el.getBoundingClientRect().top<=105).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top).pop();
  const story=marker?.querySelector('h3 button[data-event]')?.dataset.event;
  const anchor=marker?.matches('#feed article')?'#feed [data-event="'+story+'"]':marker?.id?'#'+marker.id:marker?.matches('footer')?'footer':'.features';
  const offset=marker?.getBoundingClientRect().top;
  const atBottom=window.scrollY+innerHeight>=document.documentElement.scrollHeight-4;
  try{localStorage.setItem(diorLanguage,next)}catch{}
  try{const url=new URL(location.href);url.searchParams.set('lang',next);history.replaceState(history.state,'',url)}catch{}
  const snapshot=stop();
  displayLanguage(next,snapshot);
  const target=document.querySelector(anchor);
  const dest=story?target?.closest('article'):target;
  if(atBottom)window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'});
  else if(dest&&offset!==undefined)window.scrollBy({top:dest.getBoundingClientRect().top-offset,behavior:'instant'});
  document.getElementById('language').focus({preventScroll:true});
 };
}
displayLanguage(preferredLanguage());

// Only tracks with a public category belong to the player. Older IDs still lead to their timeline stories.
function musicOrder(songs){
 const featured=[4,11,12,6,5,7,9,27,32];
 const rank=id=>featured.includes(id)?featured.indexOf(id):featured.length;
 return Object.values(songs).filter(s=>s.categories?.length)
  .sort((a,b)=>rank(a.id)-rank(b.id)||b.date.localeCompare(a.date)).map(s=>s.id);
}

// Shared controls for the Chinese and English views.
function musicLibrary({songs,events,order,modal,$,all,link,ic,esc,date,smallEvent,songRow,clip,fav,norm,listen,updateControls,choose,current,english}){
 const tr=(a,b)=>english?b:a;
 const pop=$('#pop'),aud=$('#audio');
 const names={
  original:tr('原创作品','Originals'),duet:tr('合唱作品','Duets & ensembles'),
  cover:tr('翻唱作品','Covers'),live:tr('现场版','Live'),
  ny:tr('新年原创','Lunar New Year originals')
 };
 const shelves=Object.keys(names);
 const moods=[
  [tr('初次见面','Start here'),4,11,12,5,7],
  [tr('想念一个人','Missing you'),12,3,1,10,0],
  [tr('留给自己','For yourself'),16,2,8,5,73],
  [tr('和朋友一起','With friends'),0,10,34,48,65],
  [tr('和你在现场','On stage'),70,69,73,71,72,67],
  [tr('翻唱时光','Covers'),53,54,55,57,59,60],
  [tr('心动时刻','Falling in love'),6,23,21,18],
  [tr('回家过年','Lunar New Year'),30,24,25,28]
 ];
 const playlists={
  original:['PLrTu3wyNtWnTsVDxAi-v5ZoxT_mAy2AQB',tr('我的原创','Originals')],
  ny:['PLrTu3wyNtWnRfcppkSQTYNwEH0RC1yXpH',tr('原创新年歌','Lunar New Year originals')],
  cover:['PLrTu3wyNtWnR5GZGZLdMS00hoyYLfA66A',tr('翻唱','Covers')]
 };
 const playlistLink=key=>link(tr('大颖的歌单 · ','Dior’s playlist · ')+playlists[key][1],'https://www.youtube.com/playlist?list='+playlists[key][0],'yt');
 const matches=(s,key)=>key==='all'||(key==='video'?!!s.youtube:key==='audio'?!!s.src:s.categories.includes(key));
 const filtered=key=>order.filter(id=>matches(songs[id],key));
 function descriptors(s){
  const labels=s.categories.map(k=>names[k]);
  if(s.unreleased)labels.push(tr('未发行','Unreleased'));
  if(s.fan)labels.push(tr('歌迷直拍','Fan recording'));
  if(s.cowritten)labels.push(tr('共同创作','Co-written'));
  return labels;
 }
 function historyFor(id){
  const related=events.filter(e=>e.song===id||e.also?.includes(id));
  return related.find(e=>e.date===songs[id].date)||related[0];
 }
 function savedSong(id){
  if(order.includes(id))return songRow(id);
  const e=historyFor(id);
  return `<div class="row"><button class="result" data-event="${e.id}"><span><small>${date(e.date)} · ${tr('时光轴','Timeline')}</small>${esc(songs[id].title)}</span></button>${fav('s'+id)}</div>`;
 }
 function provenance(s){
  const refs=[];
  if(s.playlist)refs.push(playlistLink(s.playlist));
  if(s.creditUrl)refs.push(link(tr('查看创作署名','Songwriting credits'),s.creditUrl));
  if(s.id===65)refs.push(link(tr('原曲署名','Original song credits'),videoUrl(songs[11]),'yt'));
  if(s.id===69)refs.push(link(tr('YesBoss · 创作名单','YesBoss · Writing credits'),'https://yes-boss.asia/movieanddrama/101729/'));
  return `<div class="song-credit">
   <div>${descriptors(s).map(label=>`<span>${esc(label)}</span>`).join('')}</div>
   ${s.writing?`<small>${s.vocals?`<b>${s.lyricCreditOnly?tr('作词','Lyrics'):tr('词曲','Writing')}</b> · `:''}${esc(s.writing)}</small>`:''}
   ${s.vocals?`<small><b>${tr('演唱','Vocals')}</b> · ${esc(s.vocals)}</small>`:''}
   ${refs.length?`<div class="credit-links">${refs.join('')}</div>`:''}</div>`;
 }
 const albumStrip=$('#albums'), categories=$('#vibes'), note=$('#shelfNote'), changeMode=$('#moodSwitch');
 const directions=[$('#prevAlbums'),$('#nextAlbums')];
 function updateArrows(){
  const max=albumStrip.scrollWidth-albumStrip.clientWidth;
  directions[0].disabled=albumStrip.scrollLeft<=2;
  directions[1].disabled=albumStrip.scrollLeft>=max-2;
  directions[0].parentElement.hidden=max<=2;
 }
 for(const [i,b] of directions.entries())listen(b,'click',()=>{
  const step=(albumStrip.children[1]?.offsetLeft||0)-(albumStrip.children[0]?.offsetLeft||0);
  const count=Math.max(1,Math.floor((albumStrip.clientWidth+25)/Math.max(1,step)));
  albumStrip.scrollBy({left:(i?1:-1)*count*step,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
 });
 listen(albumStrip,'scroll',updateArrows,{passive:true});
 listen(window,'resize',updateArrows,{passive:true});
 function shelf(state,set){
  const mood=typeof state==='number',key=mood?null:state;
  const values=mood?moods[state].slice(1).filter(id=>order.includes(id)):filtered(key);
  const hint={
   original:tr('大颖自己写或参与创作、独自演唱的歌。还没发行的新歌，先听歌迷直拍。','Solo songs Dior wrote or co-wrote. Hear unreleased songs through fan recordings.'),
   duet:tr('从两人对唱到群星合唱，这些歌的原唱里都有大颖。','Duets and group songs featuring Dior on the original recording.'),
   cover:tr('只收录大颖在自己频道发布的翻唱。','Covers posted on Dior’s own channel.'),
   live:tr('从首唱到巡演，收录官方现场影像和歌迷直拍。','Official performances and fan recordings, from live debuts to tour stops.'),
   ny:tr('大颖参与创作，和家人、朋友一起唱的新年歌。','Lunar New Year songs Dior helped write and sang with family and friends.')
  };
  changeMode.setAttribute('aria-pressed',String(mood));
  changeMode.textContent=mood?tr('按作品分类','By category'):tr('按心情听','Play by mood');
  changeMode.onclick=()=>set(mood?'original':0);
  categories.innerHTML=mood?
   moods.map(([name],i)=>`<button data-mood="${i}" aria-pressed="${state===i}">${esc(name)}</button>`).join(''):
   shelves.map(k=>`<button data-category="${k}" aria-pressed="${k===key}">${names[k]} <span>${filtered(k).length}</span></button>`).join('');
  categories.onclick=ev=>{
   const b=ev.target.closest('button');if(!b)return;
   set(mood?Number(b.dataset.mood):b.dataset.category);
   categories.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  };
  note.innerHTML=mood?esc(moods[state][0]):`<span>${hint[key]}</span><button class="view-group">${tr('查看全部 '+values.length+' 首','View all '+values.length+' tracks')} ${ic('chevron')}</button>`;
  const view=note.querySelector('.view-group');
  if(view)view.onclick=()=>queue(key);
  albumStrip.innerHTML=values.map(id=>{
   const s=songs[id];
   const meta=s.unreleased?tr('未发行 · 歌迷直拍','Unreleased · Fan video')
    :key==='duet'||key==='ny'?s.artist
    :key==='original'?(s.cowritten?tr('共同创作','Co-written'):tr('独立词曲','Written by Dior'))
    :label(s);
   return `<div class="album"><button data-song="${id}"><img loading="lazy" src="img/${s.img}.jpg" alt="">${esc(s.title)}</button>${clip(id)}<small>${date(s.date)} · ${esc(meta||label(s))}</small></div>`;
  }).join('');
  albumStrip.scrollLeft=0;
  updateArrows();
  updateControls();
 }

 const isVideo=s=>!s.src&&!!s.youtube;
 const videoUrl=s=>'https://www.youtube.com/watch?v='+s.youtube;
 const service=s=>isVideo(s)?'YouTube':s.url.includes('spotify.com')?'Spotify':'Apple Music';
 const label=s=>s.fan?tr('歌迷录像','Fan recording'):s.format==='live'?tr('现场','Live'):s.cover?tr('翻唱','Cover'):s.format==='mv'?'MV':tr('录音室','Studio');
 const playLabel=s=>isVideo(s)?tr('观看','Watch'):tr('试听','Preview');
 const isCurrentVideo=()=>isVideo(songs[current()]);
 const clean=()=>$('#songVideo')?.remove();
 listen(pop,'close',()=>{if(!pop.open)clean()});
 // Keep next/previous in the preview pool until a track is explicitly selected.
 const audioIds=filtered('audio');
 let previewMode=false;
 function deck(s,audioOnly){
  previewMode=audioOnly;
  const isFilm=isVideo(s);
  $('#deck').classList.toggle('videoMode',isFilm);
  $('.progress .filmLabel').textContent=isFilm?label(s)+' · YouTube':'';
  $('[data-action=mute]').disabled=isFilm;
  $('#seek').disabled=isFilm;
 }
 function draw(){
  if(isCurrentVideo()){
   const b=$('#deck [data-action=play]');
   b.setAttribute('aria-label',tr('打开 YouTube 播放器','Open YouTube player'));
   b.title=b.getAttribute('aria-label');
   b.innerHTML=ic('yt');
  }
  all('[data-track]').forEach(b=>{
   const t=songs[b.dataset.track];
   if(!isVideo(t))return;
   b.title=playLabel(t)+' '+t.title;
   b.setAttribute('aria-label',b.title);
   b.innerHTML=ic('yt')+(b.closest('.byline')?tr('观看','Watch'):'');
  })
 }
 function advance(by){
  const pool=previewMode?audioIds:order;
  choose(pool[(pool.indexOf(current())+by+pool.length)%pool.length],true,previewMode);
 }
 function audioShuffle(){
  const ids=audioIds.filter(id=>id!==current());
  if(!ids.length)return;
  if(pop.open)pop.close();
  choose(ids[Math.floor(Math.random()*ids.length)],true,true);
 }
 function showVideo(s){
  const title=esc(s.title);
  const markup=`<div class="watchSong">
  <iframe id="songVideo" title="${title}" src="https://www.youtube-nocookie.com/embed/${s.youtube}?autoplay=1&amp;playsinline=1&amp;rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
  <div class="sectionTop"><button class="filmStory" data-song="${s.id}">${title} ${ic('more')}</button>${fav('s'+s.id)}</div>
  <small>${date(s.date)} · ${esc(s.credit||s.artist)}</small>
  <div class="filmActions">${link(tr('前往 YouTube','Open on YouTube'),videoUrl(s),'yt')}<button class="simple" data-action="random">${ic('shuffle')}${tr('再听一首','Shuffle')}</button></div>
  <p class="footnote">${tr('YouTube 可能要求登录验证。也可以换一首音频，直接在这里听。','YouTube may require sign-in. You can switch to an audio preview here.')}</p><button class="simple onlyAudio" data-action="audioShuffle">${ic('sound')}${tr('随机听音频','Shuffle audio only')}</button></div>`;
  modal('YouTube · '+label(s),markup)
 }
 function songPage(id){
  const s=songs[id],stories=events.filter(e=>e.song===id||e.also?.includes(id)).sort((a,b)=>Number(b.date===s.date)-Number(a.date===s.date));
  const primary=stories[0];
  const buttons=[];
  if(s.url.includes('music.apple.com/'))buttons.push(link('Apple Music',s.url));
  if(s.spotify)buttons.push(link('Spotify','https://open.spotify.com/track/'+s.spotify));
  if(s.youtube)buttons.push(link('YouTube',videoUrl(s),'yt'));
  const others={11:[65],5:[63],12:[62]};
  const versions=Object.entries(others).map(([n,list])=>[+n,...list]).find(list=>list.includes(id))?.filter(n=>n!==id&&order.includes(n));
  const desc=s.blurb||primary?.body||'';
  modal(tr('歌曲故事','Song story'),`<div class="reading">
   <div class="sectionTop"><span class="badge">${date(s.date)} · ${s.uploadDate?tr('影片发布','Uploaded'):label(s)}</span>${fav('s'+id)}</div>
   <div class="row songIntro"><img src="img/${s.img}.jpg" alt="" width="105" height="105"><div><h3>${esc(s.title)}</h3><small>${esc(s.artist)}</small></div>${clip(id)}</div>
   ${provenance(s)}
   <div class="links">${buttons.join(' ')}</div>
   ${s.credit?`<small class="sourceNote">${esc(s.credit)}</small>`:''}
   <p>${esc(desc)}</p>${stories.map(smallEvent).join('')}
   ${versions?.length?`<h4>${tr('同一首歌，录音室和现场','Studio and live')}</h4>${versions.map(songRow).join('')}`:''}
   </div>`)
 }
 function queue(initial='all'){
  const groups=[['all',tr('全部','All')],...Object.entries(names),['audio',tr('试听','Audio')],['video','YouTube']];
  let word='',group=initial;
  const placeholder=tr('搜歌名、歌手或年份','Title, artist or year');
  function bind(){
   const q=$('#queueQuery'),tabs=$('#queueTabs');
   const render=()=>{
    const list=order.filter(id=>{
     const s=songs[id];
     return matches(s,group)&&norm([s.title,s.writing||'',s.vocals||'',...descriptors(s),s.artist,s.original,s.date,s.credit||'',s.alias||'',label(s),service(s)].join(' ')).includes(norm(word.trim()))
    });
    for(const t of tabs.children)t.setAttribute('aria-pressed',String(t.dataset.mode===group));
    $('#queueCount').textContent=tr(list.length+' 首 · 点击歌名读故事',list.length+' tracks · Select a title for its story');
    $('#songList').innerHTML=list.length?list.map(songRow).join(''):'<p class="empty">'+tr('没有匹配的曲目，试试其他歌名或分类。','No matches. Try another title or filter.')+'</p>';
    updateControls()
   };
   q.value=word;
   q.oninput=()=>{word=q.value;render()};
   tabs.onclick=e=>{const b=e.target.closest('[data-mode]');if(!b)return;group=b.dataset.mode;render();b.scrollIntoView({block:'nearest',inline:'nearest'})};
   render()
  }
  modal(tr('全部曲目','All tracks')+' · '+order.length,`<label class="search">${ic('search')}<input type="search" id="queueQuery" autocomplete="off" placeholder="${placeholder}" aria-label="${placeholder}"></label>
   <div class="tabs" id="queueTabs">${groups.map(([key,name])=>`<button data-mode="${key}">${name}</button>`).join('')}</div>
   <div class="queueStatus"><div class="footnote" role="status" id="queueCount"></div><button class="simple" data-action="audioShuffle">${ic('sound')}${tr('随机听音频','Audio shuffle')}</button></div><div id="songList"></div>`,bind)
 }
 const dated=events.filter(e=>e.date.length===10).reverse();
 const news=dated.filter((e,i)=>i<12||e.date===dated[11].date);
 const shows=[
  {day:'2026-12-31',id:'sutera27',place:tr('12 月 31 日 · 新山五福城广场','31 Dec · Sutera Mall, JB'),name:'Sutera Together · MUSICHELLA 2027'},
  {day:'2027-01-23',id:'spritzer27',place:tr('1 月 23 日 · IOI Mall Damansara','23 Jan · IOI Mall Damansara'),name:tr('Spritzer 星际派对 · 免费票 1 月 4 日开放','Spritzer CNY Galaxy Party · Free passes from 4 Jan')},
  {day:'2027-01-30',id:'ig35',place:tr('1 月 30 日 · 双威水上乐园','30 Jan · Sunway Lagoon'),name:'One Love Asia Festival'}
 ];
 function upcoming(){
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kuala_Lumpur'}).format(new Date());
  return shows.filter(show=>show.day>=today);
 }
 function bulletin(){
  const lead=news[0],next=upcoming()[0];
  const heading=tr('最近的大颖','Latest news');
  $('#updates').innerHTML=`<button class="headline" data-action="latest"><strong>${heading}</strong><time>${date(lead.date)}</time><span>${esc(lead.title)}</span>${ic('more')}</button>`+
  (next?`<button class="nextShow" data-event="${next.id}"><small>${tr('下场预告','Coming up')}</small>${next.place}${ic('chevron')}</button>`:'');
 }
 function latest(){
  const coming=upcoming().map(show=>`<button class="upNext" data-event="${show.id}"><small>${tr('演出预告','Upcoming show')} · ${date(show.day)}</small>${esc(show.name)} ${ic('more')}</button>`).join('');
  const row=e=>`<button class="result" data-event="${e.id}">${e.photos.length||e.clips.length?`<img loading="lazy" alt="" src="img/${e.photos[0]?.key||e.clips[0].key}.jpg">`:''}<span><small>${date(e.date)} · ${e.kind}</small>${esc(e.title)}</span></button>`;
  modal(tr('最近的大颖','Latest news'),`<div class="bulletin">${coming}${news.map(row).join('')}<button data-action="recentTimeline" class="simple">${tr('从最新一条读时光轴','Timeline · newest first')}${ic('down')}</button></div>`)
 }
 bulletin();
 return {shelf,historyFor,savedSong,descriptors,isVideo,isCurrentVideo,showVideo,draw,deck,queue,latest,songPage,label,service,advance,audioOnly:()=>previewMode,audioShuffle};
}

;
/* Local calendar in the archive's existing timeline. No account, tracking or network API. */
(() => {
  'use strict';
  const site = document.getElementById('site');
  if (!site || typeof library === 'undefined') return;

  const key = 'hearDior.firstDay.v1';
  const kl = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Kuala_Lumpur', year: 'numeric', month: '2-digit', day: '2-digit'
  });
  const today = () => kl.format(new Date());
  const dateNumber = iso => Date.parse(iso + 'T00:00:00Z') / 86400000;
  function valid(iso) {
    return /^\d{4}-\d{2}-\d{2}$/.test(iso) && Number.isFinite(dateNumber(iso))
      && new Date(iso + 'T00:00:00Z').toISOString().startsWith(iso);
  }
  const birthday = '1999-02-26';
  const allowed = (iso, day) => valid(iso) && iso >= birthday && iso <= day;
  let first = '';
  try { first = localStorage.getItem(key) || ''; } catch {}
  let persisted = true;
  function remember(iso) {
    first = iso;
    try {
      if (iso) localStorage.setItem(key, iso);
      else localStorage.removeItem(key);
      persisted = true;
    } catch { persisted = false; }
  }
  function untilBirthday(day) {
    const year = Number(day.slice(0, 4)) + (day.slice(5) > '02-26' ? 1 : 0);
    return dateNumber(year + '-02-26') - dateNumber(day);
  }
  // Only fully dated events from previous years qualify. Check adjacent years for New Year.
  function anniversaries(events, day) {
    const year = Number(day.slice(0, 4)), stamp = dateNumber(day);
    let best = Infinity, matches = [];
    for (const e of events) {
      if (!valid(e.date) || +e.date.slice(0, 4) >= year) continue;
      const gap = Math.min(...[year - 1, year, year + 1]
        .map(y => y + e.date.slice(4)).filter(valid)
        .map(candidate => Math.abs(dateNumber(candidate) - stamp)));
      if (gap < best) { best = gap; matches = []; }
      if (gap === best) matches.push(e);
    }
    return { exact: best === 0, matches: matches.sort((a, b) => b.date.localeCompare(a.date)) };
  }
  const glyph = {
    arrow: 'M5 12h14m-6-6 6 6-6 6',
    turn: 'M17 4h3v5M20 8a8.5 8.5 0 1 0 .2 7',
    cake: 'M2 20h20M4 20v-8q0-2 2-2h12q2 0 2 2v8M4 14q2 2.5 4 0 2-2.5 4 0 2 2.5 4 0 2-2.5 4 0M12 10V7M12 5q-1.5-1.5.5-3.5Q14 4 12 5Z',
    sun: 'M6 12a6 6 0 1 1 12 0a6 6 0 1 1-12 0M10 11v.4m4-.4v.4m-4.3 2.2q2.3 2.2 4.6 0M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.5 1.5m12.6 12.6 1.5 1.5m0-15.6-1.5 1.5M5.7 18.3l-1.5 1.5',
    close: 'm5 5 14 14M5 19 19 5',
    download: 'M12 3v13m-5-5 5 5 5-5M4 16v4h16v-4'
  };
  const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true" class="diaryIcon" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${glyph[name]}"/></svg>`;
  const num = n => n.toLocaleString('en-US');
  const fmt = iso => iso.replaceAll('-', '.');
  const lang = () => document.documentElement.lang === 'en' ? 'en' : 'zh';
  let activeDate, activeStory;

  function mount() {
    const pivot = site.querySelector('#historyBody');
    if (!pivot || site.querySelector('#diary')) return;
    const locale = lang();
    const t = (zh, en) => locale === 'en' ? en : zh;
    const {events, songs} = library[locale];
    const el = document.createElement('div');
    el.id = 'diary';
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', t('小太阳日历', 'Little Suns’ calendar'));
    el.innerHTML = `<div class="diaryArchive">
      <button type="button" class="diaryStory">
        <span class="diaryPrint"><img alt="" loading="lazy" decoding="async"></span>
        <span class="diaryText">
          <span class="diaryTag">${t('那年的今天','On this day')}</span>
          <strong></strong>
          <span class="diaryMeta"><time></time><small></small>${icon('arrow')}</span>
        </span>
      </button>
      <button type="button" class="diaryTurn" title="${t('另一段回忆','Another memory')}" aria-label="${t('另一段回忆','Another memory')}">${icon('turn')}</button>
    </div>
    <div class="diaryDates">
      <button type="button" class="diaryMine" aria-haspopup="dialog">
        ${icon('sun')}<span class="diaryTag">${t('认识大颖第几天','My days with DIOR')}</span>
        <span class="diaryValue" aria-live="polite"></span>
      </button>
      <button type="button" class="diaryBirthday" data-event="feb26">
        ${icon('cake')}<span class="diaryTag">${t('大颖生日 · 2 月 26 日','DIOR’s birthday · 26 Feb')}</span>
        <span class="diaryValue"></span>
      </button>
    </div>`;
    pivot.before(el);
    const $ = s => el.querySelector(s);
    const story = $('.diaryStory'), turn = $('.diaryTurn'), mine = $('.diaryMine');
    const dialog = document.createElement('dialog');
    dialog.className = 'diaryDialog';
    dialog.setAttribute('aria-labelledby','diaryTitle');
    el.append(dialog);
    const label = days => t(`第 <b>${num(days)}</b> 天`,`Day <b>${num(days)}</b>`);
    function updateFirst(day) {
      const stored = allowed(first, day);
      const n = stored ? dateNumber(day) - dateNumber(first) + 1 : 0;
      $('.diaryMine .diaryValue').innerHTML = stored ? label(n) : t('记下那一天','Set my date') + icon('arrow');
      mine.title = stored ? t('打开纪念票','View keepsake') : t('选择第一次认识大颖的日期','When did you discover DIOR?');
    }

    function paint(day) {
      if (day !== activeDate) activeStory = null;
      activeDate = day;
      const n = untilBirthday(day);
      $('.diaryBirthday .diaryValue').innerHTML = n === 0 ? t('生日快乐！','Happy birthday!')
        : t(`还有 <b>${n}</b> 天`, `<b>${n}</b> ${n === 1 ? 'day' : 'days'} to go`);
      updateFirst(day);
      const {exact, matches} = anniversaries(events, day);
      $('.diaryArchive').hidden = !matches.length;
      turn.hidden = matches.length < 2;
      if (!matches.length) return;
      let cursor = Math.max(0, matches.findIndex(e => e.id === activeStory));
      function showStory() {
        const e = matches[cursor];
        activeStory = e.id;
        const img = $('.diaryPrint img');
        const photo = e.photos?.[0]?.key || e.clips?.[0]?.key || songs[e.song]?.img;
        img.hidden = !photo;
        img.onerror = () => { img.hidden = true; };
        if (photo) img.src = 'img/' + photo + '.jpg';
        story.dataset.event = e.id;
        $('.diaryText strong').textContent = e.title;
        $('.diaryMeta time').dateTime = e.date;
        $('.diaryMeta time').textContent = fmt(e.date);
        $('.diaryMeta small').textContent = exact ? t('当天回忆','Anniversary') : t('相近日期','Nearby date');
        story.title = exact ? t('读当天的故事','Read this story') : t('往年今天暂无记录，翻到最接近的日期。','No entry on this day yet. Here’s the closest date in the archive.');
      }
      turn.onclick = () => { cursor = (cursor + 1) % matches.length; showStory(); };
      showStory();
    }
    paint(today());

    // A single dialog keeps the date picker and the private souvenir off the main page.
    function openDay(edit = false) {
      const day = today();
      const saved = allowed(first, day);
      const view = saved && !edit;
      const title = view ? t('我的纪念票','My keepsake') : t('哪一天认识了大颖？','When did you discover DIOR?');
      const hint = persisted
        ? t('认识的当天算第 1 天。日期只保存在当前浏览器。', 'Your first day counts as day 1. The date stays in this browser.')
        : t('浏览器关闭了本地存储，日期只能暂记在这一页。','Storage is unavailable. Your date will only last until you leave this page.');
      dialog.innerHTML = `<div class="diaryHead"><h2 id="diaryTitle">${title}</h2>
        <button type="button" class="diaryClose" aria-label="${t('关闭','Close')}">${icon('close')}</button></div>
        <div class="diaryInner">${view ?
          `<div class="diaryCard">${ticket(first,day,t)}</div>
           <p>${hint}</p><div class="diaryButtons">
           <button type="button" class="diaryEdit">${t('更改日期','Edit date')}</button>
           <a class="diarySave" download="Listen-to-DIOR-${day}.png" aria-disabled="true" role="link" tabindex="0">${icon('download')}${t('保存纪念票','Save ticket')}</a>
           </div><span class="diaryError" role="status"></span>` :
          `<form class="diaryForm" novalidate>
           <label for="diaryDate">${t('第一次听见她的歌，或第一次看到她的那天。','The day you first heard her sing or saw her on screen.')}</label>
           <input type="date" id="diaryDate" required min="${birthday}" max="${day}" value="${saved ? first : ''}" aria-describedby="diaryHelp diaryProblem">
           <span class="diaryError" id="diaryProblem" role="alert"></span>
           <p id="diaryHelp">${hint}</p>
           <div class="diaryButtons">${saved ? `<button type="button" class="diaryClear">${t('忘记日期','Forget date')}</button>` : ''}
           <button type="submit" class="diarySave">${t('生成纪念票','Make my ticket')}${icon('arrow')}</button></div></form>`}
        </div>`;
      if (!dialog.open) dialog.showModal();
      $('.diaryClose').onclick = () => dialog.close();
      if (view) {
        $('.diaryEdit').onclick = () => openDay(true);
        const link = $('.diarySave');
        exportTicket($('.diaryCard svg')).then(url => {
          if (!link.isConnected) return;
          link.href = url;
          link.removeAttribute('aria-disabled');
        }).catch(() => {
          if (!link.isConnected) return;
          $('.diaryError').textContent = t('无法下载，请截屏保存纪念票。','Download unavailable. Take a screenshot to keep your ticket.');
        });
        $('.diarySave').focus({preventScroll:true});
      } else {
        const date = $('#diaryDate');
        date.focus({preventScroll:true});
        date.oninput = () => { date.removeAttribute('aria-invalid'); $('#diaryProblem').textContent = ''; };
        if (saved) $('.diaryClear').onclick = () => { remember(''); updateFirst(today()); dialog.close(); };
        $('.diaryForm').onsubmit = ev => {
          ev.preventDefault();
          if (!allowed(date.value, today())) {
            date.setAttribute('aria-invalid','true');
            $('#diaryProblem').textContent = t('请选择 1999 年 2 月 26 日至今天的日期。','Choose a date between 26 Feb 1999 and today.');
            date.focus();
            return;
          }
          remember(date.value);
          updateFirst(today());
          openDay();
        };
      }
    }
    mine.onclick = () => openDay();
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
    dialog.addEventListener('keydown', e => e.stopPropagation());
    dialog.addEventListener('close', () => { dialog.replaceChildren(); });
    el.syncDiary = () => {
      const d = today();
      if (activeDate !== d) {
        paint(d);
        if (dialog.open && !$('#diaryDate')) openDay();
        if ($('#diaryDate')) $('#diaryDate').max = d;
      } else updateFirst(d);
    };
  }

  function ticket(start, day, t) {
    const days = dateNumber(day) - dateNumber(start) + 1;
    const face = 'Georgia, Songti SC, STSong, serif';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="570" viewBox="0 0 960 570" role="img"
      aria-label="${t('认识大颖第 '+days+' 天','Day '+days+' with DIOR')} · ${fmt(start)} – ${fmt(day)}">
      <defs><linearGradient id="ddRose" x2=".85" y2="1"><stop stop-color="#fff1e0"/><stop offset="1" stop-color="#ffb7d5"/></linearGradient></defs>
      <path d="M30 0H930Q960 0 960 30V378A29 29 0 0 0 960 436V540Q960 570 930 570H30Q0 570 0 540V436A29 29 0 0 0 0 378V30Q0 0 30 0Z" fill="url(#ddRose)"/>
      <path d="M34 407H926" stroke="#99546e" stroke-opacity=".56" stroke-width="2" stroke-dasharray="9 10"/>
      <g font-family="Arial, sans-serif" fill="#451d36">
       <text x="62" y="75" font-size="25" letter-spacing="5">LISTEN TO DIOR</text>
       <text x="899" y="75" font-size="25" text-anchor="end" letter-spacing="3">${fmt(day)}</text>
       <g transform="translate(716 145) scale(6.8) rotate(-10 12 12)" stroke="#ae4464" stroke-width="1" fill="none" stroke-linecap="round"><path d="${glyph.sun}"/></g>
       <text x="62" y="163" font-family="${face}" font-size="46">${t('认识大颖的第','I’ve been a Little Sun for')}</text>
       <text x="51" y="339" font-family="Georgia,serif" font-size="${days >= 10000 ? 149 : 169}">${num(days)}<tspan dx="21" font-family="${face}" font-size="55">${t('天',days===1?'day':'days')}</tspan></text>
       <text x="62" y="497" font-size="31">${t('从','Since')} ${fmt(start)} ${t('开始','')}</text>
       <text x="899" y="497" font-family="${face}" font-size="34" text-anchor="end">${t('小太阳纪念票','Little Sun’s ticket')}</text>
      </g></svg>`;
  }
  async function exportTicket(svg) {
    const image = new Image();
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 1920;
    canvas.height = 1140;
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  }
  // main.js replaces the #site children when switching language. Observe only direct children.
  mount();
  new MutationObserver(mount).observe(site, {childList:true});
  function refresh() { site.querySelector('#diary')?.syncDiary(); }
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  window.addEventListener('storage', e => {
    if (e.key === key || !e.key) { first = e.newValue || ''; refresh(); }
  });
  function midnight() {
    const now = new Date();
    const next = Date.parse(today() + 'T00:00:00+08:00') + 86400000;
    setTimeout(() => { refresh(); midnight(); }, Math.max(1000, next - now + 100));
  }
  midnight();
})();
