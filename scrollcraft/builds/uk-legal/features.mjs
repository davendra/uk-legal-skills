import {areas,teams} from './library.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'

export function features({icon,arrow,right,skills,slug,repo,read}){
 const byId=new Map(skills.map(s=>[slug(s),s]))
 const name=id=>byId.get(id).name
 const link=(id,title=name(id))=>`<a href="/skills/${id}/">${title}${arrow}</a>`
 const summaries=new Map(areas.flatMap(a=>a[4].map(([id,,result])=>[id,result])))
 const all=areas.flatMap(a=>a[4].map(r=>r[0]))
 assert.deepEqual(all.sort(),[...byId.keys()].sort())
 const files=teams.flatMap(t=>t[4].map(r=>'legal-'+r[0]+'.md'))
 assert.deepEqual(files.sort(),fs.readdirSync('../../../agents').filter(f=>/^legal-.*\.md$/.test(f)).sort())
 for(const [id,,,,roles] of teams){
   const source=read('skills/legal-'+id+'/SKILL.md')
   assert.equal(roles.reduce((n,r)=>n+r[3],0),100)
   for(const [file,,,weight] of roles)assert(source.split('\n').some(l=>l.includes('legal-'+file+'.md')&&l.includes(weight+'%')),file)
 }
 const diagram=`<div class="plates" aria-hidden="true">
 <svg viewBox="0 0 540 440" fill="none">
 <defs>
 <linearGradient id="paper" x2=".9" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#e7f1ff"/></linearGradient>
 <linearGradient id="glass" x2="1" y2=".55"><stop stop-color="#173e72"/><stop offset="1" stop-color="#081e3a"/></linearGradient>
 <pattern id="blueprint" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 0H24V24" stroke="#bdd3eb" stroke-width="1"/></pattern>
 </defs>
 <g stroke="#86a9ca" opacity=".64" stroke-dasharray="3 6"><path d="M68 125V315M271 22V225M471 125V315M269 216V412"/></g>
 <g class="layer bottom"><g transform="matrix(.84 .4 -.84 .4 270 212)">
 <rect width="240" height="240" rx="12" fill="#8aaacd" y="10"/><rect width="240" height="240" rx="12" fill="url(#paper)" stroke="#94aed1"/>
 <rect x="18" y="18" width="204" height="204" fill="url(#blueprint)"/>
 <path d="M26 189H205M26 165H139M26 141H177" stroke="#89a5c3" stroke-width="6"/>
 <path d="M26 110H208" stroke="#ebbf71" stroke-width="14"/></g></g>
 <g class="layer middle"><g transform="matrix(.84 .4 -.84 .4 270 115)">
 <rect width="240" height="240" rx="12" y="10" fill="#061128"/><rect width="240" height="240" rx="12" fill="url(#glass)" stroke="#6686a9"/>
 <rect x="10" y="10" width="220" height="220" rx="9" stroke="#e9c682"/>
 ${[0,1,2,3,4].map(i=>`<g stroke="#e6bd74" stroke-width="2" transform="translate(${55+i*32} 196)"><path d="M0 0v-18l${(2-i)*5} -9v-20"/><circle r="5" fill="#f6d69c"/></g>`).join('')}
 </g></g>
 <g class="layer top"><g transform="matrix(.84 .4 -.84 .4 270 18)">
 <rect width="240" height="240" rx="12" y="8" fill="#a3b8d0"/><rect width="240" height="240" rx="12" fill="url(#paper)" stroke="#91aac4"/>
 <path d="M27 32h58M27 48h112" stroke="#102d50" stroke-width="9"/>
 <path d="M26 80h185M26 95h173M26 110h139M26 150h185M26 165h117" stroke="#a2b7cc" stroke-width="5"/>
 <path d="M26 130h179" stroke="#f3cf86" stroke-width="13" class="scan"/>
 <path d="M26 130h160" stroke="#986a27" stroke-width="3"/>
 <circle cx="184" cy="184" r="29" fill="#116860"/><path d="m169 184 11 10 19-22" stroke="white" stroke-width="6"/>
 <path d="M28 199q38-64 33-12t37-3l16 10 26-6" stroke="#346299" stroke-width="3"/>
 </g></g></svg>
 ${['Review notes','Skill instructions','Your document'].map((s,i)=>`<span class="tag tag${i}">${s}</span>`).join('')}</div>`
 const anatomy=`<section class="wrap anatomy" data-sc-act="flow" id="inside"><div><h2>What’s in <i>a skill?</i></h2>
 <p class="lead">A skill is a set of instructions your AI assistant can reuse. You choose the task, supply the documents and decide what to do with the findings.</p>
 <ol>${[['FileText','Your material','Give the assistant two drafts of a contract and tell it which party you represent.'],['Terminal','The instructions','Run <a href="/skills/compare/"><code>/legal compare</code></a>. The skill asks the assistant to match clauses, quote the changes and flag who is affected.'],['ListChecks','The result','You get a comparison to check against the source. Start with the change to payment terms below.']].map(([ic,t,d])=>`<li>${icon(ic)}<div><b>${t}</b><p>${d}</p></div></li>`).join('')}</ol></div>${diagram}</section>`
 const tabs=(list,label)=>`<div class="teamtabs" role="group" aria-label="${label}">${list.map((t,i)=>`<button data-tab aria-pressed="${!i}">${t}</button>`).join('')}</div>`
 const wires=(n,reverse)=>`<svg class="wires" viewBox="0 0 120 340" preserveAspectRatio="none" aria-hidden="true">${Array.from({length:n},(_,i)=>{
 const y=(i+.5)*340/n,d=reverse?`M0 ${y}C62 ${y} 52 170 120 170`:`M0 170C68 170 58 ${y} 120 ${y}`
 return `<path d="${d}"/><path class="signal" pathLength="100" d="${d}" style="--delay:${(reverse?1:0)+i*.12}s"/>`
 }).join('')}</svg>`
 function teamGraph(full=false){
 return `<section class="teamstage dark" id="agents" data-sc-act="flow"><div class="wrap" data-switch>
 ${full?'<h1>Meet the <i>12 agents.</i></h1>':'<h2>Meet the <i>12 agents.</i></h2>'}
 <p class="lead">Three skills divide a review between specialist AI agents. Each agent reads the same material with a different question in mind. The skill brings their findings together in one report.</p>
 ${tabs(teams.map(t=>t[1]+' · '+t[4].length),'Review type and number of agents')}
 ${teams.map(([id,t,input,score,roles],i)=>`<div data-panel ${i?'hidden':''} class="teamview">
 <div class="flowchart">
 <div class="node">${icon('Files')}<b>${input}</b><code>/legal ${id}</code></div>
 ${wires(roles.length,false)}
 <div class="roles" role="group" aria-label="Inspect a role">${roles.map(([,title,ic,w],j)=>`<button data-role aria-pressed="${!j}">${icon(ic)}${title}<span>${w}%</span></button>`).join('')}</div>
 ${wires(roles.length,true)}
 <div class="node output">${icon('ClipboardCheck')}<b>${t} report</b><div class="bar" aria-hidden="true">${roles.map(r=>`<span style="flex:${r[3]}"></span>`).join('')}</div><small>${score}</small></div></div>
 <p class="chartnote">Select an agent to see its work. Percentages show its share of the combined score.</p>
 <div aria-live="polite">${roles.map(([file,title,,,what,example],j)=>`<div data-detail ${j?'hidden':''}><div><h3>${title}</h3><p>${what}</p><a href="${repo}/blob/main/agents/legal-${file}.md">Read agent instructions ${arrow}</a></div><div><small>Illustrative finding</small><p>${example}</p></div></div>`).join('')}</div>
 <div class="teamlinks">${link(id,'Explore '+t.toLowerCase()+' review')}${full?`<a href="#team-${id}">See all ${roles.length} roles ${right}</a>`:`<a href="/agents/">All 12 agent profiles ${right}</a>`}</div>
 </div>`).join('')}
 <p class="limits">With delegation enabled, agents can run in parallel. Otherwise, one model works through the roles in turn. A missing role means the combined score must be withheld. The score is a review aid, not a probability of legal safety.</p>
 </div></section>`
 }
 const directory=teams.map(([id,t,input,score,roles])=>`<section class="wrap roster" id="team-${id}"><h2>${t} <i>review.</i></h2><p class="lead">${roles.length} agents contribute to the ${score}.</p>${roles.map(([file,title,ic,w,what,example])=>`<div class="person"><h3>${icon(ic)}${title}</h3><div><p>${what}</p><p><b>Example</b> · ${example}</p><a href="${repo}/blob/main/agents/legal-${file}.md">Agent source ${arrow}</a></div><b>${w}%</b></div>`).join('')}${link(id,'Open '+t.toLowerCase()+' review')}</section>`).join('')
 let idx=0
 const spokes=areas.map(([, ,color,,rows],i)=>`<g data-arc="${i}" fill="${color}"><title>${areas[i][0]}</title>${rows.map(()=>`<rect transform="rotate(${idx++*7.5} 180 180)" x="174" y="15" width="12" height="52" rx="5"/>`).join('')}</g>`).join('')
 const wheel=`<section class="atlas" id="library" data-sc-act="flow"><div class="wrap"><h2>48 skills. <i>Where to start?</i></h2><p class="lead">Choose an area to find the right task. Each mark in the circle represents one skill.</p>
 <div class="browse" data-switch>
 <div class="dial"><svg viewBox="0 0 360 360" aria-hidden="true">${spokes}<circle cx="180" cy="180" r="100" fill="none" stroke="#9db0c4" stroke-dasharray="1 5"/></svg><div><strong>${areas[0][4].length}</strong><span>${areas[0][0]}</span></div></div>
 <div class="topics" role="group" aria-label="Skill areas">${areas.map(([a,ic,color,,rows],i)=>`<button data-tab data-area="${a}" aria-pressed="${!i}" style="--hue:${color}">${icon(ic)}${a}<span>${rows.length}</span></button>`).join('')}</div>
 <div class="tasklist" aria-live="polite">${areas.map(([a,,,sub,rows],i)=>`<div data-panel ${i?'hidden':''}><h3>${sub}</h3>${rows.map(([id])=>link(id)).join('')}</div>`).join('')}</div></div><a href="/skills/" class="btn">Browse all 48 skills ${right}</a></div></section>`
 const guide=id=>{
  const [,,,,rows]=areas.find(a=>a[4].some(r=>r[0]===id))
  const [,give,get]=rows.find(r=>r[0]===id)
  return `<div class="guide"><section>${icon('Files')}<h3>What to provide</h3><p>${give}.</p></section><section>${icon('ClipboardList')}<h3>What to look for</h3><p>${get}</p></section></div>${teams.some(t=>t[0]===id)?`<div class="related">${linkTeam(id)}</div>`:''}`
 }
 function linkTeam(id){return `<a href="/agents/#team-${id}">Meet the ${teams.find(t=>t[0]===id)[4].length} agents behind this review ${right}</a>`}
 return {anatomy,wheel,teamGraph,directory,guide,summaries}
}
