const $=s=>document.querySelector(s), cats={
'Активный отдых':['#137b92','M3 19Q6 16 9 19T15 19T21 19M5 15L12 3L19 15ZM12 3V15'],
'Для детей':['#bf5177','M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z'],
'Горные выработки':['#526776','M2 20L5 9 12 4 19 9 22 20H16V15L12 11 8 15V20Z'],
Фермы:['#87701e','M12 22V6M12 13Q3 13 3 5Q12 5 12 13M12 18Q21 18 21 10Q12 10 12 18M12 6V2'],
Музеи:['#3468ad','M2 9L12 3 22 9Z M5 12V18M12 12V18M19 12V18M2 21H22'],
Парки:['#17805c','M12 2L5 11H8L3 18H21L16 11H19Z M12 18V22'],
Памятники:['#ad5641','M9 17L11 3H13L15 17M6 21V17H18V21M3 21H21'],
Храмы:['#8358a8','M12 1V5M10 2.8H14M8 11C6 8 11 7 12 5C13 7 18 8 16 11ZM7 21V12H17V21M10.5 21V18a1.5 1.5 0 0 1 3 0V21M3 21H21M3 21V15L7 13M21 21V15L17 13'],
Усадьбы:['#ad741e','M2 10L12 3 22 10M5 9V21H19V9M10 21V14H14V21M12 9V10']}
let leisure=false
const activeCategory='Активный отдых'
const seasons=['Все','Лето у воды','Зима',activeCategory]
function activities(p){
 return [cat!=='Зима'&&p.summer,cat!=='Лето у воды'&&p.winter].filter(Boolean).join(' · ')
}
function badge(p){
 if(cat==='Для детей')return cats[cat]
 if(!leisure)return cats[p.category]
 if(cat==='Зима'||!p.summer)return ['#446ac6','M12 2V22M3 7L21 17M3 17L21 7M9 4L12 7L15 4M9 20L12 17L15 20M4 10L7 9L6 5M18 19L17 15L20 14M4 14L7 15L6 19M18 5L17 9L20 10']
 return ['#047caa','M3 8Q6 5 9 8T15 8T21 8M3 13Q6 10 9 13T15 13T21 13M3 18Q6 15 9 18T15 18T21 18']
}
let cat='Все',shown=places,focusPlace,update=()=>{}
const xy=p=>[p.lat,p.lon],norm=s=>s.toLowerCase().replaceAll('ё','е')
let scores=null
function loadPopularity(){
 scores=new Map(places.map(p=>{
  const v=readPlace(p.id).vote
  return [p.id,{likes:Number(v===1),dislikes:Number(v===-1)}]
 }))
 drawList()
}
function drawList(){
 if(window.activeTour)return
 const likes=p=>scores?.get(p.id)?.likes||0
 const dislikes=p=>scores?.get(p.id)?.dislikes||0
 if(!window.activeTour)shown.sort((a,b)=>likes(b)-likes(a)||dislikes(a)-dislikes(b)||a.id-b.id)
$('#count').textContent='Найдено мест: '+shown.length+(scores?' · Сначала понравившиеся':'')
 $('#list').innerHTML=shown.map(p=>{
 const [color]=badge(p)
 return `<button class="row" data-id="${p.id}"><img class="thumb" src="${photoFile(p)}" alt=""><span class="dot" style="background:${color}"></span><span><b>${p.name}</b>${likes(p)?`<small style="color:#086a60;font-weight:600">👍 ${likes(p)}</small>`: ""}<small>${leisure?activities(p):p.address}</small></span></button>`
 }).join('')||'<button id="reset">Ничего не найдено. Сбросить фильтры</button>'
}
function render(){
 $('#sections').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===Number(leisure)))
 $('#seasonInfo').hidden=!leisure
 $('#seasonInfo').textContent=cat==='Зима'?'Перед поездкой проверьте работу горок и катков.':cat==='Лето у воды'?'Отдых у воды не означает, что купание разрешено.':cat===activeCategory?'Спортивные площадки, рыбалка и загородные клубы.':'Выберите занятие или сезон.'
 $('input').placeholder=leisure?'Найти парк или занятие':'Поиск по названию или адресу'
 $('nav').innerHTML=(leisure?seasons:['Все',...Object.keys(cats).filter(k=>k!==activeCategory)]).map(c=>'<button class="'+(c===cat?'active':'')+'">'+c+'</button>').join('')
 shown=places.filter(p=>(leisure?(cat===activeCategory?p.category===activeCategory:activities(p)):p.category!==activeCategory&&(cat==='Все'||cat===p.category||(cat==='Для детей'&&p.kids)))&&norm([p.name,p.address,p.category,activities(p),p.kids?'для детей':'',p.winter?'зима':'',p.summer?'лето вода':'',p.winter?.includes('тюбинг')?'санки':''].join(' ')).includes(norm($('input').value.trim())))
 drawList()
 update()
}
$('#sections').onclick=e=>{
 if(!e.target.matches('button'))return
 leisure=e.target===e.currentTarget.lastElementChild
 cat='Все';$('input').value='';$('#list').scrollTop=0;render()
}
$('nav').onclick=e=>{if(e.target.matches('button')){cat=e.target.textContent;$('#list').scrollTop=0;render()}}
$('input').oninput=render
$('#list').onclick=e=>{let b=e.target.closest('button');if(b)b.id==='reset'?$('#sections button[aria-pressed=true]').click():select(places.find(p=>p.id==b.dataset.id))}
function back(){
 if(window.activeTour)return showTour(window.activeTour)
 focusPlace=null
 $('section').hidden=$('#list').hidden=false
 $('article').hidden=true
 update()
}
function reset(){leisure=false;window.activeTour=null;cat='Все';$('input').value='';back();render();$('aside').scrollTop=0}
$('#fit').onclick=reset
function select(p){
 if(p.custom)return editRoute(window.activeTour,shown.indexOf(p))
 focusPlace=p
 $('section').hidden=$('#list').hidden=true
 const a=$('article')
 a.hidden=false
 a.innerHTML=`<button onclick="back()">← К списку</button>
 <a class="picture" href="${photoFile(p)}" title="Открыть фотографию"><img src="${photoFile(p)}" alt="${p.name}"></a>
 ${p.credit?"<small>"+p.credit+"</small>":""}<small style="color:${cats[p.category][0]}">${p.category}</small><h2>${p.name}</h2><b>${p.address}</b>${p.summer||p.winter?'<div class="seasonCard">'+(p.summer?'<b>Лето у воды</b><div>'+p.summer+'</div>':'')+(p.winter?'<b>Зима</b><div>'+p.winter+'</div>':'')+(p.winterSource?'<a href="'+p.winterSource+'">Зимние площадки округа ↗</a>':'')+'</div>':''}<div id="feedback"></div><div id="panoCheck" hidden><a id="panoOpen" href="https://yandex.ru/maps/?ll=${p.lon},${p.lat}&amp;z=17&amp;panorama%5Bpoint%5D=${p.lon},${p.lat}"><strong>360°</strong> Открыть панораму ↗</a><small>Уличная съёмка рядом с местом.</small></div><p>${p.desc.split('|').join('</p><p>')}</p><small>${p.approx?"Примерное расположение · ":""}${xy(p).join(', ')}</small>
 ${p.id===28?"":`<button class="go" style="width:100%;padding:12px" onclick="editRoute()">Построить маршрут</button>`}
 <a href="https://yandex.ru/images/search?text=${encodeURIComponent(p.name+' Домодедово '+p.address)}">Ещё фото ↗</a><a href="${p.url}">Источник ↗</a>
 ${p.photo?'<small>Фото: '+'<a href="'+p.photo+'">'+new URL(p.photo).hostname+'</a></small>':''}`

 a.querySelectorAll('a').forEach(l=>{l.target='_blank';l.rel='noopener'})
 checkStreet(p)
 attachExtras(p)
 showFeedback(p.id)
 a.scrollTop=$('aside').scrollTop=0
 update()
}
const photoFile=p=>p.file||p.id+(p.id===2?'.webp':'.jpg')
render()
function init(y){
 const m=y?new ymaps.Map('map',{type:'yandex#satellite',center:[55.41,37.78],zoom:11,controls:['zoomControl','typeSelector']},{zoomControlPosition:{right:10,top:60}}):L.map('map',{zoomControl:false}).setView([55.41,37.78],11)
 if(y)new ResizeObserver(()=>m.container.fitToViewport()).observe($("#map")); let group
 if(!y){
 L.control.zoom({position:'topright'}).addTo(m)
 L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© <a href="https://osm.org/copyright">OpenStreetMap</a>'}).addTo(m).on('tileerror',()=>$('#status').textContent='Нет доступа к карте')
 group=L.layerGroup().addTo(m)
 }
 if(y&&focusPlace)checkStreet(focusPlace)
 $('#status').textContent=y?'Яндекс Карты':'Резервная карта'
 update=()=>{
 if(y)m.geoObjects.removeAll();else group.clearLayers()
 if(window.activeTour){
  if(!focusPlace)paintRoute(m,y,group)
  shown.forEach((p,i)=>{
   if(y){
    const pin=new ymaps.Placemark(xy(p),{iconContent:String(i+1),hintContent:p.name},{preset:'islands#darkGreenCircleIcon'})
    pin.events.add('click',()=>select(p));m.geoObjects.add(pin)
   }else L.marker(xy(p),{icon:L.divIcon({html:String(i+1),className:'tourPin',iconSize:[28,28]})}).on('click',()=>select(p)).addTo(group)
  })
 }else{
 const cluster=y?new ymaps.Clusterer({preset:"islands#darkGreenClusterIcons",gridSize:48}):null;for(const p of shown){
 const [color,path]=badge(p)
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="38" height="46" viewBox="0 0 38 46"><path fill="#142d3640" d="M19 46Q1 32 1 20a18 18 0 0 1 36 0Q37 32 19 46"/><path fill="${color}" stroke="white" stroke-width="2" d="M19 43Q2 29 2 18a17 17 0 0 1 34 0Q36 29 19 43Z"/><path transform="translate(7 6)" d="${path}" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
 const icon='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg).replaceAll("'",'%27')
 if(y){
 const mark=new ymaps.Placemark(xy(p),{hintContent:p.name+(p.approx?" (ориентир)":"")},{iconLayout:'default#image',iconImageHref:icon,iconImageSize:[38,46],iconImageOffset:[-19,-43],iconShape:{type:'Circle',coordinates:[0,-25],radius:18}})
 mark.events.add('click',()=>select(p));cluster.add(mark)
 }else L.marker(xy(p),{icon:L.icon({iconUrl:icon,iconSize:[38,46],iconAnchor:[19,43]}),title:p.name}).bindTooltip(p.name).on('click',()=>select(p)).addTo(group)
 }
 if(y)m.geoObjects.add(cluster)}let one=focusPlace||(shown.length===1&&shown[0])
 if(one)m.setView?m.setView(xy(one),16):m.setCenter(xy(one),16)
 else if(shown.length){
 if(y)m.setBounds(ymaps.util.bounds.fromPoints(shown.map(xy)),{zoomMargin:58,checkZoomRange:false})
 else m.fitBounds(shown.map(xy),{padding:[40,40]})
 }
 }
 update()
}
let started=false
function start(y){if(started)return;started=true;try{init(y)}catch(err){if(!y)throw err;$('#map').replaceChildren();init(false)}}
const script=document.createElement('script')
script.src='https://api-maps.yandex.ru/2.1/?lang=ru_RU&apikey='+encodeURIComponent(apiKey)
script.onload=()=>window.ymaps?ymaps.ready(()=>start(true)):start(false)
script.onerror=()=>start(false)
document.head.append(script)
setTimeout(()=>start(false),12000)





loadPopularity()
window.addEventListener("focus",loadPopularity)
async function checkStreet(p){
 const box=document.getElementById('panoCheck')
 if(!box||!window.ymaps?.panorama?.locate)return
 try{
  const [view]=await ymaps.panorama.locate(xy(p),{radius:100})
  if(!view||!box.isConnected||focusPlace!==p)return
  const [lat,lon]=view.getPosition()
  if(!Number.isFinite(lat)||!Number.isFinite(lon))return
  box.querySelector('a').href='https://yandex.ru/maps/?ll='+lon+','+lat+'&z=17&panorama%5Bpoint%5D='+lon+','+lat
  box.hidden=false
 }catch{/* Без подтверждения съёмки оставляем только фотографию. */}
}
