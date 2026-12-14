const menu=document.querySelector('.menu')
function toggle(open){
  document.querySelector('header').classList.toggle('open',open)
  menu.setAttribute('aria-expanded',String(open))
}
menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')==='false')
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){toggle(false);menu.focus()}})
for(const area of document.querySelectorAll('[data-switch]')){
 const panels=area.querySelectorAll('[data-panel]')
 const tabs=area.querySelectorAll('[data-tab]')
 tabs.forEach((t,i)=>t.onclick=()=>{
   tabs.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)))
   panels.forEach((p,j)=>p.hidden=i!==j)
 })
}
document.querySelectorAll('[data-host]').forEach(a=>a.onclick=()=>document.querySelectorAll('#install [data-tab]')[a.dataset.host].click())
document.querySelectorAll('.copy').forEach(btn=>btn.onclick=async()=>{
 const node=btn.previousElementSibling, status=btn.querySelector('span')
 try{await navigator.clipboard.writeText(node.textContent);status.textContent='Copied'}
 catch{getSelection().selectAllChildren(node);status.textContent='Select and copy'}
 setTimeout(()=>status.textContent='',2200)
})
const filters=document.querySelector('.filters')
if(filters){
 const input=filters.querySelector('input'),category=filters.querySelector('select')
 const update=()=>{
  let count=0
  document.querySelectorAll('.card').forEach(c=>{
    c.hidden=(category.value!==''&&c.dataset.category!==category.value)||!(c.textContent+' '+c.dataset.search).toLowerCase().includes(input.value.toLowerCase().trim())
    if(!c.hidden)count++
  })
  document.querySelector('[role=status]').textContent=count?count+(count===1?' skill':' skills'):'No matches. Try a different category or search.'
 }
 filters.oninput=filters.onchange=update
 update()
}
if(document.querySelector('.hero')){
 ScrollCraft.mount(document.body)
 const hero=document.querySelector('.hero')
 function refresh(){hero.style.setProperty('--travel',Math.min(scrollY/innerHeight,1))}
 refresh();addEventListener('scroll',refresh,{passive:true})
}

for(const view of document.querySelectorAll('.teamview')){
 const roles=view.querySelectorAll('[data-role]')
 const details=view.querySelectorAll('[data-detail]')
 roles.forEach((btn,i)=>btn.onclick=()=>{
   roles.forEach((r,j)=>r.setAttribute('aria-pressed',String(i===j)))
   details.forEach((el,j)=>el.hidden=i!==j)
   view.querySelectorAll('.wires').forEach(svg=>{
     svg.querySelectorAll('.signal').forEach((line,j)=>line.classList.toggle('lit',j===i))
   })
   view.querySelectorAll('.bar span').forEach((bar,j)=>bar.classList.toggle('lit',i===j))
 })
}
const dial=document.querySelector('.dial')
if(dial){
 const areas=document.querySelectorAll('.topics button')
 areas.forEach((btn,i)=>btn.addEventListener('click',()=>{
  dial.querySelector('strong').textContent=btn.querySelector('span').textContent
  dial.querySelector('span').textContent=btn.dataset.area
  dial.querySelectorAll('g').forEach((arc,j)=>arc.classList.toggle('active',i===j))
 }))
 dial.querySelectorAll('[data-arc]').forEach((arc,i)=>arc.onclick=()=>areas[i].click())
 areas[0].click()
}
const observer=new IntersectionObserver(entries=>{
 for(const entry of entries)entry.target.classList.toggle('playing',entry.isIntersecting)
},{threshold:.1})
document.querySelectorAll('.plates,.flowchart,.dial,.steps').forEach(el=>observer.observe(el))
