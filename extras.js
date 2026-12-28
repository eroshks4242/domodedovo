const placeById=id=>places.find(p=>p.id===id)
function theme(dark){
 document.body.classList.toggle('dark',dark)
 $('#theme').textContent=dark?'☀ Светлая':'☾ Тёмная'
 $('#theme').setAttribute('aria-pressed',dark)
 try{localStorage.setItem('dmd-theme',dark?'dark':'light')}catch{}
}
try{theme(localStorage.getItem('dmd-theme')==='dark')}catch{theme(false)}
$('#theme').onclick=()=>theme(!document.body.classList.contains('dark'))

let tab='favorite',profileData
function loadProfile(){
 const marks=places.map(p=>({...readPlace(p.id),place:p.id}))
 const feedback=marks.flatMap(m=>[{place:m.place,vote:m.vote},...m.comments.map(c=>({place:m.place,review:c.text}))])
 profileData={marks,feedback}
 drawMarks()
 drawProfile()
}
function drawMarks(){
 const box=$('#marks')
 if(!box||!focusPlace)return
 const id=focusPlace.id,m=profileData?.marks.find(x=>x.place===id)
 box.replaceChildren()
 for(const [field,label] of [['favorite','Избранное'],['visited','Посещено']]){
  const b=document.createElement('button')
  b.textContent=(field==='favorite'?(m?.favorite?'♥ ':'♡ '):'✓ ')+label
  b.setAttribute('aria-pressed',!!m?.[field])
  b.onclick=()=>{
   if(savePlace(id,{[field]:m?.[field]?0:1}))loadProfile()
  }
  box.append(b)
 }
}
function drawProfile(){
 const box=$('#personal')
 box.replaceChildren()
 if(!profileData)return
 const {marks,feedback}=profileData
 const n=marks.filter(m=>m.visited).length
 box.innerHTML=`<strong>Посещено ${n} из ${places.length}</strong><progress value="${n}" max="${places.length}"></progress><div class="tabs"></div><div class="saved"></div>`
 const groups={favorite:['Избранное',marks.filter(m=>m.favorite)],visited:['Посещено',marks.filter(m=>m.visited)],reviews:['Комментарии',feedback.filter(m=>m.review)],votes:['Оценки',feedback.filter(m=>m.vote)]}
 for(const [key,[label,items]] of Object.entries(groups)){
  const b=document.createElement('button')
  b.textContent=label+' · '+items.length
  b.setAttribute('aria-pressed',tab===key)
  b.onclick=()=>{tab=key;drawProfile()}
  box.querySelector('.tabs').append(b)
 }
 const list=box.querySelector('.saved')
 for(const item of groups[tab][1]){
  const p=placeById(item.place)
  if(!p)continue
  const b=document.createElement('button')
  b.innerHTML=`<b>${p.name}</b><small></small>`
  b.querySelector('small').textContent=tab==='reviews'?item.review:tab==='votes'?(item.vote===1?'Нравится':'Не нравится'):p.address
  b.onclick=()=>{$('#accountDialog').close();openPlace(p);if(tab==='reviews')showFeedback(p.id,true)}
  list.append(b)
 }
 if(!list.children.length)list.textContent='Пока пусто. Откройте карточку места, чтобы добавить отметку или отзыв.'
}
$('#accountBtn').onclick=()=>{loadProfile();$('#accountDialog').showModal()}
$('.closeAuth').onclick=()=>$('#accountDialog').close()
loadProfile()
function openPlace(p){reset();if(p.category===activeCategory){leisure=true;render()}select(p)}
function attachExtras(p){
 const pic=$('article .picture')
 pic.onclick=e=>{e.preventDefault();gallery(p)}
 pic.title='Открыть фотогалерею'
 if(window.activeTour)$('article>button').textContent='← К маршруту'
 $('#feedback').insertAdjacentHTML('beforebegin','<div id="marks"></div>')
 drawMarks()
}
const popup=document.createElement('dialog')
popup.id='explore'
document.body.append(popup)
function panel(title,content){
 popup.innerHTML=`<div class="panelHead"><h2>${title}</h2><button aria-label="Закрыть">×</button></div>${content}`
 popup.querySelector('button').onclick=()=>popup.close()
 if(!popup.open)popup.showModal()
 popup.scrollTop=0
}
const album=places.filter((p,i)=>places.findIndex(q=>photoFile(q)===photoFile(p))===i)
let slide=0
function gallery(p){
 panel('Фотогалерея','<div id="frame"><button aria-label="Предыдущий снимок">‹</button><img><button aria-label="Следующий снимок">›</button></div><div id="caption"></div><div id="strip"></div>')
 album.forEach((v,i)=>{
  const b=document.createElement('button')
  b.innerHTML=`<img src="${photoFile(v)}" alt="${v.name}">`
  b.onclick=()=>display(i)
  $('#strip').append(b)
 })
 $('#frame button').onclick=()=>display(slide-1)
 $('#frame button:last-child').onclick=()=>display(slide+1)
 display(album.findIndex(v=>photoFile(v)===photoFile(p)))
}
function display(i){
 slide=(i+album.length)%album.length
 const p=album[slide]
 $('#frame img').src=photoFile(p)
 $('#frame img').alt=p.name
 $('#caption').innerHTML=`<small>${slide+1} / ${album.length} · <a target="_blank" rel="noopener" href="${p.photo}">${p.credit||'Источник фото'} ↗</a></small><button>${p.name} →</button>`
 $('#caption button').onclick=()=>{popup.close();openPlace(p)}
 const buttons=$('#strip').children
 for(const b of buttons)b.classList.toggle('chosen',b===buttons[slide])
 buttons[slide].scrollIntoView({block:'nearest',inline:'center'})
}
popup.onkeydown=e=>{
 if(!$('#frame'))return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();display(slide+(e.key==='ArrowRight'?1:-1))}
}
$('#photos').onclick=()=>gallery(focusPlace||places[0])
const tours=[
 ['История в центре города','pd',[1,21,3],'От музея через площадь 30-летия Победы к мемориалу на Советской улице.'],
 ['Семейный день','auto',[2,17,9],'Прогулка по «Ёлочкам», затем поездка в экопарк и Музей сказок. Уточните часы работы перед выездом.'],
 ['Храмы Домодедова','auto',[4,15,12,20],'От городского собора через Каширское шоссе и Востряково в Буняково.'],
 ['Авиационный и парк «Взлёт»','pd',[16,23],'От деревянного Георгиевского храма к парку с альпаками. Последняя точка — ориентир внутри парка.']
]
function tourLikes(t){return t[2].reduce((n,id)=>n+(scores?.get(id)?.likes||0),0)}
$('#routes').onclick=()=>{
 panel('Маршруты','<small>Выше показаны маршруты с местами, которые вам понравились.</small><button class="go" id="createRoute">＋ Собрать свой маршрут</button><div class="tours"></div>')
 $('#createRoute').onclick=()=>editRoute()
 for(const t of [...tours].sort((a,b)=>tourLikes(b)-tourLikes(a))){
  const b=document.createElement('button')
  b.innerHTML=`<img src="${photoFile(placeById(t[2][1]))}" alt=""><div><b>${t[0]}</b><small>${t[1]==='pd'?'Пешком':'На машине'} · Остановок: ${t[2].length} · ♥ ${tourLikes(t)}</small></div>`
  b.onclick=()=>{popup.close();showTour(t)}
  $('.tours').append(b)
 }
}
function showTour(t){
 window.activeTour=t
 focusPlace=null
 shown=t[2].map(routePlace)
 $('section').hidden=$('#list').hidden=true
 const a=$('article')
 a.hidden=false
 a.innerHTML=`<button onclick="reset()">← Все места</button><h2>${t[0]}</h2><small>${t[1]==='pd'?'Пешком':'На машине'} · ♥ ${tourLikes(t)}</small><p>${t[3]}</p><div id="routeInfo" role="status">Строим маршрут…</div><button id="editRoute">Изменить остановки</button><div class="stops"></div><small class="routingCredit">Маршрут OSRM · © <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/fixthemap">Исправить карту</a></small><a class="go" target="_blank" rel="noopener" href="https://yandex.ru/maps/?rtext=${shown.map(xy).join('~')}&amp;rtt=${t[1]}">Открыть в Яндекс Картах ↗</a><button onclick="document.getElementById('routes').click()">Другие маршруты</button>`
 $('#editRoute').onclick=()=>editRoute(t)
 shown.forEach((p,i)=>{
  const b=document.createElement('button')
  b.innerHTML=`<strong>${i+1}</strong><span>${p.name}<small>${p.address}</small></span>`
  b.onclick=()=>p.custom?editRoute(t,i):select(p)
  $('.stops').append(b)
 })
 a.scrollTop=$('aside').scrollTop=0
 update()
}


function routePlace(id){return id?.custom?id:placeById(id)}
function editRoute(t,pickIndex){
 const ids=t?[...t[2]]:[0,focusPlace&&focusPlace.id!==28?focusPlace.id:0]
 panel('Свой маршрут','<div id="planner"><label>Как добраться<select id="travel"><option value="pd">Пешком</option><option value="auto">На машине</option></select></label><div id="waypoints"></div><button id="addPlace">＋ Добавить остановку</button><small>Выберите от 2 до 8 мест в нужном порядке. Координаты остановок отправляются в OSRM. Промышленный карьер исключён из маршрутов.</small><p role="alert"></p><button id="buildRoute" class="go">Построить на карте</button></div>')
 $('#travel').value=t?.[1]||'pd'
 function inputs(){
  const list=$('#waypoints')
  list.replaceChildren()
  ids.forEach((id,i)=>{
   const row=document.createElement('div')
   const label=i===0?'Откуда':i===ids.length-1?'Куда':'Остановка '+(i+1)
   row.innerHTML=`<label>${label}<select><option value="0">Выберите место</option></select></label><button aria-label="Передвинуть выше">↑</button><button aria-label="Удалить остановку">×</button>`
   const select=row.querySelector('select')
   places.filter(p=>p.id!==28).forEach(p=>select.add(new Option(p.name,p.id)))
   if(id?.custom)select.add(new Option('Моя точка · '+id.address,'custom'))
   select.value=id?.custom?'custom':id
   select.onchange=()=>{ids[i]=select.value==='custom'?id:Number(select.value);$('#planner p').textContent=''}
   const [up,remove]=row.querySelectorAll('button')
   up.disabled=i===0
   up.onclick=()=>{[ids[i-1],ids[i]]=[ids[i],ids[i-1]];inputs()}
   remove.disabled=ids.length<=2
   remove.onclick=()=>{ids.splice(i,1);inputs()}
   const pick=document.createElement('button')
   pick.className='pickPoint'
   pick.textContent=id?.custom?'⌖ Переместить точку':'⌖ Выбрать на карте'
   pick.onclick=()=>choosePoint(ids,i,inputs,label)
   list.append(row,pick)
  })
  $('#addPlace').disabled=ids.length>=8
 }
 inputs()
 if(Number.isInteger(pickIndex))document.querySelectorAll('.pickPoint')[pickIndex].click()
 $('#addPlace').onclick=()=>{ids.push(0);inputs()}
 $('#buildRoute').onclick=()=>{
  if(ids.includes(0)||new Set(ids).size<2||ids.some((v,i)=>i>0&&String(xy(routePlace(v)))===String(xy(routePlace(ids[i-1]))))){
   $('#planner p').textContent='Выберите все места. Соседние остановки должны различаться.'
   return
  }
  const mode=$('#travel').value
  popup.close()
  showTour(['Мой маршрут',mode,ids,'Номера на карте показывают порядок остановок.'])
 }
}
let nextRouteTime=0
const routeCache=new Map()
function roadData(key){
 if(routeCache.has(key))return routeCache.get(key)
 const now=Date.now(),start=Math.max(now,nextRouteTime)
 nextRouteTime=start+1100
 const job=new Promise(resolve=>setTimeout(resolve,start-now)).then(async()=>{
  const res=await fetch('https://routing.openstreetmap.de/routed-'+key+'?overview=full&geometries=geojson',{signal:AbortSignal.timeout(15000)})
  if(!res.ok)throw Error()
  const data=await res.json()
  if(!data.routes?.length)throw Error()
  return data
 }).catch(err=>{routeCache.delete(key);throw err})
 routeCache.set(key,job)
 return job
}
async function paintRoute(map,y,group){
 const info=$('#routeInfo'),t=window.activeTour,points=[...shown]
 if(!info)return
 const key=(t[1]==='pd'?'foot':'car')+'/route/v1/driving/'+points.map(p=>p.lon+','+p.lat).join(';')
 try{
  const data=await roadData(key)
  if(!info.isConnected||window.activeTour!==t||focusPlace)return
  const route=data.routes[0],line=route.geometry.coordinates.map(([lon,lat])=>[lat,lon])
  const distance=n=>n<1000?Math.round(n)+' м':(n/1000).toFixed(1).replace('.',',')+' км'
  const time=n=>Math.max(1,Math.round(n/60))+' мин'
  info.innerHTML='<b>'+distance(route.distance)+' · ≈ '+time(route.duration)+'</b><small>По дорогам и дорожкам, без времени на остановки</small>'
  if(points.some(p=>p.approx)||data.waypoints.some(p=>p.distance>70))info.insertAdjacentHTML('beforeend','<small>Путь проходит через ближайшие доступные участки дорог. До некоторых мест нужно дойти пешком.</small>')
  route.legs.forEach((leg,i)=>{
   const dest=$('.stops').children[i+1].querySelector('span')
   dest.insertAdjacentHTML('beforeend','<small class="leg">От точки '+(i+1)+' · '+distance(leg.distance)+' · '+time(leg.duration)+'</small>')
  })
  const bounds=line.concat(points.map(xy))
  if(y){
   const path=new ymaps.Polyline(line,{}, {strokeColor:'#1764e8',strokeWidth:6,strokeStyle:'solid',outline:true,outlineColor:'#ffffff',outlineWidth:2,interactive:false})
   map.geoObjects.add(path)
   map.setBounds(ymaps.util.bounds.fromPoints(bounds),{zoomMargin:50,checkZoomRange:false})
  }else{
   L.polyline(line,{color:'white',weight:10,interactive:false}).addTo(group)
   L.polyline(line,{color:'#1764e8',weight:6,interactive:false}).addTo(group)
   map.fitBounds(bounds,{padding:[40,40]})
  }
 }catch{
  if(!info.isConnected||window.activeTour!==t)return
  info.innerHTML='Не удалось построить путь по дорогам. Проверьте подключение или измените остановки. <button>Повторить</button>'
  info.querySelector('button').onclick=()=>showTour(t)
 }
}

function choosePoint(ids,index,refresh,label){
 const planner=$('#planner'),scroll=popup.scrollTop
 planner.hidden=true
 const box=document.createElement('div')
 box.id='pointPicker'
 box.innerHTML='<b></b><small>Нажмите на карту, чтобы поставить метку. Масштаб можно изменить.</small><div id="pointMap"></div><small id="position" aria-live="polite"></small><div class="pickActions"><button>Отмена</button><button class="go" disabled>Выбрать точку</button></div>'
 box.querySelector('b').textContent=label
 popup.append(box)
 popup.scrollTop=0
 const start=ids[index]?.custom?ids[index]:null
 const center=start?xy(start):[55.43707,37.76745],zoom=start?15:14
 const y=window.ymaps&&typeof ymaps.Map==='function'&&$('#status').textContent==='Яндекс Карты'
 const map=y?new ymaps.Map('pointMap',{center,zoom,controls:['zoomControl','typeSelector']}):L.map('pointMap').setView(center,zoom)
 if(!y)L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(map)
 const [cancel,confirmPoint]=box.querySelectorAll('button')
 let marker,point
 function place(coords){
  const [lat,lon]=coords.map(n=>Number(n.toFixed(6)))
  point={custom:true,name:'Моя точка',lat,lon,address:lat+', '+lon}
  $('#position').textContent=point.address
  confirmPoint.disabled=false
  if(y){
   if(marker)marker.geometry.setCoordinates(coords)
   else{
    marker=new ymaps.Placemark(coords,{},{preset:'islands#redDotIcon',draggable:true})
    marker.events.add('dragend',()=>place(marker.geometry.getCoordinates()))
    map.geoObjects.add(marker)
   }
  }else if(marker)marker.setLatLng(coords)
  else marker=L.circleMarker(coords,{radius:10,color:'white',fillColor:'#cf4237',fillOpacity:1}).addTo(map)
 }
 if(y)map.events.add('click',e=>place(e.get('coords')))
 else map.on('click',e=>place([e.latlng.lat,e.latlng.lng]))
 if(ids[index]?.custom)place(center)
 function escape(e){e.preventDefault();finish()}
 function finish(save=false){
  popup.removeEventListener('cancel',escape)
  popup.removeEventListener('close',cleanup)
  cleanup()
  planner.hidden=false
  if(save){ids[index]=point;refresh();$('#planner p').textContent=''}
  popup.scrollTop=scroll
 }
 function cleanup(){
  popup.removeEventListener('cancel',escape)
  if(y)map.destroy();else map.remove()
  box.remove()
 }
 popup.addEventListener('cancel',escape)
 popup.addEventListener('close',cleanup,{once:true})
 cancel.onclick=()=>finish()
 confirmPoint.onclick=()=>finish(true)
}


function refreshSaved(){
 loadProfile()
 loadPopularity()
 document.getElementById('feedback')?.refresh?.()
}
window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith('dmd-place-'))refreshSaved()})
window.addEventListener('pageshow',e=>{if(e.persisted)refreshSaved()})
$('#backup').onclick=()=>{
 const rows=places.map(p=>({...readPlace(p.id),place:p.id})).filter(m=>m.vote||m.comments.length||m.favorite||m.visited)
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify({format:'domodedovo-1',rows})],{type:'application/json'}))
 link.download='domodedovo-'+new Date().toISOString().slice(0,10)+'.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
$('#restore').onclick=()=>$('#importData').click()
$('#importData').onchange=async e=>{
 const file=e.target.files[0], msg=$('#copies [role=status]')
 if(!file)return
 e.target.value=''
 try{
  if(file.size>5000000)throw Error()
  const {format,rows}=JSON.parse(await file.text())
  if(format!=='domodedovo-1'||!Array.isArray(rows)||rows.length>places.length)throw Error()
  const merged=rows.map(r=>{
   if(!Number.isInteger(r.place)||!placeById(r.place)||![-1,0,1].includes(r.vote)||!Array.isArray(r.comments))throw Error()
   const current=readPlace(r.place)
   const comments=new Map(current.comments.map(c=>[c.id,c]))
   for(const c of r.comments){
    if(!Number.isSafeInteger(c.id)||!Number.isSafeInteger(c.time)||typeof c.text!=='string'||c.text.length>1000)throw Error()
    if(!comments.has(c.id))comments.set(c.id,{id:c.id,time:c.time,text:c.text})
   }
   return [r.place,{vote:current.vote||r.vote,visited:+!!(current.visited||r.visited),favorite:+!!(current.favorite||r.favorite),comments:[...comments.values()].sort((a,b)=>b.time-a.time)}]
  })
  if(!merged.every(([id,value])=>savePlace(id,value)))return
  refreshSaved()
  msg.textContent='Копия загружена. Мест в копии: '+merged.length
 }catch{msg.textContent='Выберите файл JSON, сохранённый на этой карте.'}
}
