function readPlace(id){
 const empty={comments:[],vote:0}
 try{return {...empty,...JSON.parse(localStorage.getItem('dmd-place-'+id))}}catch{return empty}
}
function savePlace(id,changes){
 try{
  if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{})
  localStorage.setItem('dmd-place-'+id,JSON.stringify({...readPlace(id),...changes}))
  return true
 }catch{
  alert('Браузер не смог сохранить изменения. Проверьте доступ к локальному хранилищу.')
  return false
 }
}
function showFeedback(id,open=false){
 const el=document.getElementById('feedback')
 const thumb='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 10H7V21H3ZM7 11Q12 7 12 3Q17 2 15 10H20Q22 10 21 14L19 20Q19 21 17 21H7Z"/></svg>'
 el.innerHTML='<div class="ratings"><button id="up" aria-label="Нравится">'+thumb+'<span></span></button><button id="down" aria-label="Не нравится">'+thumb+'<span></span></button><button id="comments"></button></div><small>Оценки и комментарии видны только в этом браузере.</small><div id="thread"><form><textarea rows="3" maxlength="1000" required aria-label="Комментарий" placeholder="Что вам запомнилось?"></textarea><button type="submit">Добавить комментарий</button> <button type="button" id="cancelEdit" hidden>Отмена</button></form><div id="posts"></div></div>'
 const find=s=>el.querySelector(s),field=find('textarea'),form=find('form'),thread=find('#thread')
 let editing=null
 function expand(v){thread.hidden=!v;find('#comments').setAttribute('aria-expanded',v)}
 function resetForm(){
  editing=null;form.reset();find('#cancelEdit').hidden=true
  find('[type=submit]').textContent='Добавить комментарий'
 }
 function draw(){
  const data=readPlace(id)
  for(const [key,v] of [['#up',1],['#down',-1]]){
   const b=find(key)
   b.setAttribute('aria-pressed',data.vote===v)
   b.querySelector('span').textContent=Number(data.vote===v)
   b.onclick=()=>{if(savePlace(id,{vote:readPlace(id).vote===v?0:v})){draw();loadPopularity()}}
  }
  find('#comments').textContent='Комментарии · '+data.comments.length
  const posts=find('#posts')
  posts.textContent=data.comments.length?'':'Комментариев пока нет.'
  for(const c of data.comments){
   const entry=document.createElement('div')
   entry.className='comment'
   entry.innerHTML='<small></small><p></p><button>Изменить</button> <button>Удалить</button>'
   entry.querySelector('small').textContent=new Date(c.time).toLocaleString('ru-RU')
   entry.querySelector('p').textContent=c.text
   entry.querySelector('button').onclick=()=>{
    editing=c.id;field.value=c.text;find('#cancelEdit').hidden=false
    find('[type=submit]').textContent='Сохранить';field.focus()
   }
   entry.lastElementChild.onclick=()=>{
    if(confirm('Удалить комментарий?')&&savePlace(id,{comments:readPlace(id).comments.filter(x=>x.id!==c.id)})){
     if(c.id===editing)resetForm()
     draw()
    }
   }
   posts.append(entry)
  }
 }
 find('#cancelEdit').onclick=resetForm
 find('#comments').onclick=()=>expand(thread.hidden)
 form.onsubmit=e=>{
  e.preventDefault()
  const text=field.value.trim()
  if(!text)return
  const comments=readPlace(id).comments,time=Date.now()
  if(editing===null)comments.unshift({id:time,text,time})
  else {const c=comments.find(x=>x.id===editing);if(c)Object.assign(c,{text,time})}
  if(savePlace(id,{comments})){resetForm();draw()}
 }
 el.refresh=draw;expand(open||readPlace(id).comments.length>0);draw()
}
