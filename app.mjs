import {cities,xy} from './cities.mjs'
const el=id=>document.getElementById(id),city=el('city'),draft=el('publicText')
const tr=(en,uk)=>document.documentElement.lang==='uk'?uk:en
let records=[],online=false,ai=false,edited=false
for(const [name,point] of Object.entries(cities)){
 city.add(new Option(name,name))
 const b=document.createElement('button'),[x,y]=xy(point)
 b.style.left=x/4+'%';b.style.top=y/6.4+'%';b.title=name;b.setAttribute('aria-label',name)
 b.onclick=()=>{city.value=name;city.onchange()}
 el('isles').append(b)
}
function show(){
 const feed=el('feed')
 feed.replaceChildren()
 for(const b of el('isles').children){
 b.classList.toggle('lit',records.some(r=>r.city===b.title))
 b.setAttribute('aria-pressed',b.title===city.value)}
 for(const item of records.filter(r=>r.city===city.value)){
 const p=document.createElement('p');p.textContent=item.message;feed.append(p)}
 if(!feed.children.length)feed.textContent=online?tr('No published wishes here yet.','Тут ще немає опублікованих побажань.'):tr('Map server unavailable.','Сервер мапи недоступний.')
 el('post').disabled=!online
 el('generate').disabled=!ai
 el('aiState').textContent=ai?'':tr('AI is unavailable. You can still write your own wish.','ШІ недоступний. Ви можете написати власне побажання.')
}
function sync(){if(!edited)draft.value=el('msg').value}
function translate(){
 const labels={
 privacy:['Postcards stay private unless you share them.','Листівка приватна, доки ви нею не поділитеся.'],
 magic:['✦ Write with AI','✦ Написати з ШІ'],
 explain:['Only this detail goes to OpenAI. Leave out private information.','Лише цей опис передається OpenAI. Уникайте особистих даних.'],
 generate:['Create wish','Створити побажання'],
 community:['✦ UKRAINIAN COMMUNITY','✦ УКРАЇНСЬКА СПІЛЬНОТА'],
 heading:['UK Christmas wish map','Різдвяна мапа Британії'],
 guide:['Pick a city to read or leave a wish. Gold lights mark published wishes.','Оберіть місто, щоб прочитати або залишити побажання. Золоті вогники позначають опубліковані побажання.'],
 locationLabel:['Nearest city','Найближче місто'],
 publicLabel:['Your public wish','Ваше публічне побажання'],
 notice:['Only this text and city will be public after review. Leave out names and contact details.','Після перевірки буде опубліковано лише цей текст і місто. Не додавайте імен та контактів.'],
 post:['Submit for review','Надіслати на перевірку'],refresh:['Refresh','Оновити']}
 for(const [id,pair] of Object.entries(labels))el(id).textContent=tr(...pair)
 el('detail').placeholder=tr('For my sister who misses our carols','Для сестри, яка сумує за нашими колядками')
 sync();show()
}
async function api(path,body){
 const r=await fetch('/api/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
 if(!r.ok)throw Error(r.status)
 return r.json()
}
async function refresh(){
 try{const data=await api('wishes');records=data.wishes;online=true;ai=data.ai}
 catch{online=ai=false;records=[]}
 show()
}
city.onchange=()=>{el('status').textContent='';show()}
el('refresh').onclick=refresh
draft.oninput=()=>{edited=true}
el('msg').addEventListener('input',sync)
el('shuffle').addEventListener('click',sync)
el('lang').addEventListener('click',translate)
el('generate').onclick=async()=>{
 const detail=el('detail').value.trim()
 if(!detail)return el('detail').focus()
 el('generate').disabled=true;el('aiState').textContent='…'
 try{
 const {message}=await api('generate',{detail,language:document.documentElement.lang})
 el('msg').value=message;el('msg').dispatchEvent(new Event('input',{bubbles:true}))
 el('aiState').textContent=''
 }catch{el('aiState').textContent=tr('Could not generate a wish. Try again later.','Не вдалося створити побажання. Спробуйте пізніше.')}
 finally{el('generate').disabled=false}
}
el('post').onclick=async()=>{
 const message=draft.value.trim()
 if(!message)return draft.focus()
 el('post').disabled=true
 try{await api('wishes',{city:city.value,message})
 el('status').textContent=tr('Sent for review. Thank you!','Надіслано на перевірку. Дякуємо!')}
 catch{el('status').textContent=tr('Submission failed. Try again later.','Помилка надсилання. Спробуйте пізніше.')}
 finally{el('post').disabled=false}
}
translate();refresh()
