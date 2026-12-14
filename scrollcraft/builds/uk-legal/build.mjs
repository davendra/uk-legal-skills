import {walkthrough} from './routes.mjs'
import {features} from './features.mjs'
import fs from 'node:fs'
import { build } from 'esbuild'
import * as icons from 'lucide'
import {faGithub,faClaude,faOpenai} from '@fortawesome/free-brands-svg-icons'
import {marked} from 'marked'
process.chdir(import.meta.dirname)
const examplesBySkill=JSON.parse(fs.readFileSync('examples.json','utf8'))
const repo='https://github.com/davendra/uk-legal-skills'
const root='../../../'
const read=f=>fs.readFileSync(root+f,'utf8')
const skills=JSON.parse(read('registry/skill-registry.json'))
const slug=c=>c.id.slice(6)
const clean=s=>s.replaceAll('—',',').replaceAll(' ,',',').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=k=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+icons[k].map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'
const brand=({icon:[w,h,,,d]})=>`<svg aria-hidden="true" width="23" height="23" viewBox="0 0 ${w} ${h}"><path fill="currentColor" d="${d}"/></svg>`
const out='dist/'
fs.rmSync(out,{recursive:true,force:true})
fs.mkdirSync(out,{recursive:true})
for(const pkg of ['three','lucide','@fortawesome/free-brands-svg-icons']){
  fs.copyFileSync('node_modules/'+pkg+'/LICENSE'+(pkg.startsWith('@')?'.txt':''),out+pkg.split('/').pop()+'-LICENSE.txt')
}
fs.copyFileSync(root+'LICENSE.md',out+'LICENSE.md')
fs.writeFileSync(out+'vercel.json',JSON.stringify({trailingSlash:true,headers:[{source:'/(.*)',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'Referrer-Policy',value:'strict-origin-when-cross-origin'}]}]}))
for(const f of ['art','scrollcraft.css','scrollcraft.js','ScrollCraft-LICENSE','site.css','app.js'])fs.cpSync(f,out+f,{recursive:true})
for(const [name,style] of [['manrope','normal'],['newsreader','italic']]){
  const base='node_modules/@fontsource-variable/'+name+'/'
  fs.copyFileSync(base+'files/'+name+'-latin-wght-'+style+'.woff2',out+name+'.woff2')
  fs.copyFileSync(base+'LICENSE',out+name+'-LICENSE.txt')
}
await build({entryPoints:['balance.js'],outfile:out+'balance.js',format:'esm',bundle:true,minify:true})
for(const n of [1,2])fs.copyFileSync(root+'samples/generated/mixed/contract-v'+n+'.md',out+'agreement-'+n+'.md')
const arrow=icon('ArrowUpRight'),right=icon('ArrowRight'),download=icon('Download')
const logo='<a class="logo" href="/"><img src="/art/mark.svg" width="40" height="40" alt="">UK Legal Skills</a>'
const github=`<a class="git" href="${repo}">${brand(faGithub)} GitHub ${arrow}</a>`
const get=`<a class="btn" href="/#install">Get the skills ${download}</a>`
const nav=`<header class="wrap">${logo}<nav id="nav"><a href="/#inside">How it works</a><a href="/skills/">Skills</a><a href="/agents/">Agents</a><a href="/#examples">Examples</a><a href="/docs/">Docs</a>${github}</nav>${get}<button class="menu" aria-expanded="false" aria-controls="nav" aria-label="Menu">${icon('Menu')}</button></header>`
const foot=`<footer><div class="wrap"><div>${logo}<p>England &amp; Wales only. AI-generated material needs a qualified solicitor’s review. It is not legal advice.</p></div><div><b>Library</b><a href="/skills/">All skills</a><a href="/agents/">Agents</a><a href="/research/">Research</a><a href="/evaluations/">Evaluations</a></div><div><b>Resources</b><a href="/docs/">Documentation</a><a href="/#examples">Examples</a><a href="/#workflows">Workflows</a><a href="/#install">Installation</a><a href="${repo}/issues">Report an issue</a></div><div><b>Project</b><a href="/about/">About</a><a href="/changelog/">Changelog</a><a href="/licence/">Licence</a>${github}</div></div></footer>`
const {anatomy,wheel,teamGraph,directory,guide,summaries}=features({icon,arrow,right,skills,slug,repo,read})
const origin=new URL(process.env.SITE_URL||'https://uklegalskills.dev').origin
const paths=[]
function page(path,title,desc,content){
 paths.push(path)
 fs.mkdirSync(out+path,{recursive:true})
 fs.writeFileSync(out+path+'index.html',`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${clean(title)} | UK Legal Skills</title><meta name="description" content="${clean(desc)}"><link rel="canonical" href="${origin}/${path}"><link rel="icon" href="/art/mark.svg"><link rel="preload" href="/manrope.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/scrollcraft.css"><link rel="stylesheet" href="/site.css"><noscript><style>[data-sc-in]{opacity:1;transform:none}</style></noscript></head><body class="${path?'inner':'home'}"><a class="skip" href="#main">Skip to content</a>${nav}<main id="main">${content}</main>${foot}<script src="/scrollcraft.js"></script><script src="/app.js"></script>${path?'':'<script type="module" src="/balance.js"></script>'}</body></html>`)
}
const box=str=>`<div class="cmd"><pre><code>${clean(str)}</code></pre><button class="copy" aria-label="Copy command">${icon('Copy')}<span aria-live="polite"></span></button></div>`
const intro=(title,desc)=>`<h1>${title}</h1><p class="lead">${desc}</p>`
const hosts=`<div class="hosts"><a href="#install" data-host="0">${brand(faClaude)} Claude Code</a><a href="#install" data-host="1">${brand(faOpenai)} Codex</a><a href="/docs/">${icon('Blocks')} Other hosts</a></div>`
const hero=`<section class="hero" data-sc-act="flow"><div class="sky" data-sc-parallax="-0.1"></div><div class="wrap"><div class="copyblock"><h1>UK legal skills<br><i>for your AI.</i></h1><p>Review contracts, draft documents and research case law with 48 skills and 12 specialist AI agents for England &amp; Wales.</p><div class="actions">${get}<a class="more" href="/skills/">Explore 48 skills ${right}</a></div>${hosts}</div><div class="visual" aria-hidden="true"><canvas id="balance"></canvas><div class="paper p1"></div><div class="paper p2"></div><div class="paper p3"></div></div></div></section>`
const tasks=[
 ['GitCompareArrows','Compare contracts','compare','Payment terms','Clause 3.4','90 days','30 days','The payment window has shortened by 60 days. Check that the client’s invoice approval process can meet the new deadline.'],
 ['CalendarClock','Track obligations','obligations','Termination notice','Clause 9.2','Notice required','60 days','The first permitted end date is 31 March 2027. Check the notice provisions before calculating the last day for service.'],
 ['ScanSearch','Spot risks','risks','Service suspension','Clause 3.6','Overdue by','Over 60 days','The provider can suspend services after written notice of 14 days if the account is more than 60 days overdue. Check the impact on critical services.'],
 ['BookOpen','Explain a clause','plain','Ownership of work','Clause 5.2','Payment condition','Paid in full','The client gets ownership of the deliverables once the work has been created and paid for in full. Check the separate terms covering the provider’s tools.']
]
const examples=`<section id="examples" class="wrap section" data-sc-act="flow"><h2>See a skill <i>in action.</i></h2><p>Explore four tasks using a fictional IT services agreement.</p><div class="split" data-switch><div class="choices">${tasks.map(([ico,title],i)=>`<button data-tab aria-pressed="${!i}">${icon(ico)}${title}${right}</button>`).join('')}</div><div class="reports" data-sc-in>${tasks.map(([,title,cmd,h,cl,a,b,desc],i)=>`<article ${i?'hidden':''} data-panel><div class="meta">${icon('FileText')} Sample finding <span>${cl}</span></div><h3>${h}</h3><div class="numbers">${i?a:'<del>'+a+'</del>'}${right}<strong>${b}</strong></div><p>${desc}</p><a class="more" href="/skills/${cmd}/">${title} ${arrow}</a></article>`).join('')}<div class="downloads"><a href="/agreement-1.md" download>${download} Original</a><a href="/agreement-2.md" download>${download} Revised agreement</a></div></div></div></section>`
const cards=list=>list.map(c=>`<a class="card" data-search="${clean(c.description)}" data-category="${clean(c.category)}" href="/skills/${slug(c)}/"><small>${clean(c.category)} ${arrow}</small><h3>${clean(c.name)}</h3><p>${summaries.get(slug(c))}</p><code>${c.command}</code></a>`).join('')

const how=`<section id="how" class="dark section" data-sc-act="flow"><div class="wrap"><h2>Try your <i>first review.</i></h2><div class="grid" data-sc-in>${[['Download','Install the skills','Choose your assistant and copy the setup commands. The skills live in your own workspace.','/#install','See installation'],['Terminal','Give it a task','Try /legal compare with both versions of the sample contract. Your assistant follows the skill’s instructions.','/skills/compare/','Try a comparison'],['FileCheck2','Check the evidence','Trace each finding to the source document and flag missing information for a solicitor to review.','/evaluations/','Read the test results']].map(([ico,t,d,url,l])=>`<div>${icon(ico)}<h3>${t}</h3><p>${d}</p><a class="more" href="${url}">${l} ${right}</a></div>`).join('')}</div></div></section>`
const install=`<section id="install" class="section" data-sc-act="flow"><div class="wrap split" data-switch><div><h2>Get <i>the skills.</i></h2><p>Choose your assistant. Run these commands in a fresh directory with Git installed.</p><a class="more" href="/docs/">Installation guide ${arrow}</a></div><div class="setup"><div class="tabs"><button data-tab aria-pressed="true">${brand(faClaude)} Claude Code</button><button data-tab aria-pressed="false">${brand(faOpenai)} Codex</button></div>${['./install.sh','python3 scripts/prepare_skills.py .agents/skills'].map((command,i)=>`<div data-panel ${i?'hidden':''}>${box('git clone '+repo+'.git\ncd uk-legal-skills\n'+command)}<p>${i?'Open this checkout in Codex and start a new session. Try <code>$legal-compare</code> with both sample files. Requires Python 3.':'Restart Claude Code and try <code>/legal compare</code> with both sample files. The installer writes to <code>~/.claude/</code>.'}</p></div>`).join('')}</div></div></section>`
page('','Legal AI skills for England & Wales','Explore 48 legal AI skills for Claude Code and Codex. Compare contracts, draft documents and research England and Wales law.',hero+anatomy+examples+teamGraph()+wheel+walkthrough({icon,arrow,skills})+how+install)
page('skills/','All 48 skills','Find a legal skill by task, command or category.',`<section class="wrap section">${intro('The skills <i>library.</i>','Find a task for your assistant. See what each skill returns, then open it for a sample request and installation commands.')}<div class="filters"><label>${icon('Search')}<input type="search" aria-label="Search skills" placeholder="Search by task, skill or command"></label><select aria-label="Category"><option value="">All categories</option>${[...new Set(skills.map(c=>c.category))].sort().map(x=>'<option>'+clean(x)+'</option>').join('')}</select></div><p role="status">48 skills</p><div class="grid tiles">${cards(skills)}</div></section>`)
for(const c of skills){
 const id=slug(c)
 if(!examplesBySkill[id]) throw new Error('Missing example for '+id)
 const sample=id==='compare'?' samples/generated/mixed/contract-v1.md samples/generated/mixed/contract-v2.md':id==='review'?' samples/generated/mixed/contract-v2.md':''
 const src='skills/'+c.id+'/SKILL.md'
 fs.copyFileSync(root+src,out+c.id+'.md')
 page('skills/'+id+'/',c.name,c.description,`<section class="reading section"><a href="/skills/">← All skills</a> / ${clean(c.category)}${intro(clean(c.name),clean(c.description))}${guide(id)}<h3>Claude Code</h3>${box(c.command+sample)}<h3>Codex</h3>${box('$'+c.id+sample)}<p>After installation, enter the command in your assistant. ${sample?'Run from the repository root to use the fictional sample files.':'Supply the relevant facts or authorised material when prompted. Include the date, jurisdiction and your role.'}</p><h3>Example request</h3>${box(examplesBySkill[id])}<div class="actions">${get}<a class="more" href="/${c.id}.md" download="SKILL.md">Download SKILL.md ${download}</a></div><p><a href="${repo}/blob/main/${src}">Read the source on GitHub</a> · <a href="/docs/">Setup and limitations</a></p></section>`)
}
function doc(path,title,desc,html){
 page(path+'/',title,desc,`<section class="reading section"><a href="/">← UK Legal Skills</a>${intro(title,desc)}${html}</section>`)
}
doc('docs','Documentation','Start with a fictional agreement and check the output against the original.',`
<h3>Choose your assistant</h3><p>Follow the <a href="/#install">installation instructions</a> for Claude Code or Codex. Inspect the <a href="${repo}/blob/main/install.sh">installer</a> first and back up existing skills. For other hosts that recognise SKILL.md folders, replace DESTINATION with a fresh skill directory on your host.</p>${box('python3 scripts/prepare_skills.py DESTINATION')}
<h3>Compare two versions</h3><p>Open the repository in your assistant. Use the <a href="/skills/compare/">comparison commands</a> to read both fictional agreements. Explore <a href="/#workflows">three worked routes</a> through the library. Check clause 3.4 against <a href="/#examples">the sample finding</a>. Ask the assistant to quote the payment terms from both versions and explain who benefits.</p>
<h3>Use your own material</h3><p>Check your organisation’s policy and the assistant’s data handling before sharing documents. Use authorised, redacted material. Your assistant processes the files. This website has no upload facility.</p>
<h3>Optional tools</h3><p>Some commands need file access, parallel agents, Python or research tools. Check the <a href="/agents/">agent roles</a>, <a href="/research/">research connections</a> and <a href="${repo}#local-use-and-verification">export requirements</a>. Where a tool is unavailable, check what the assistant actually verified.</p>
<h3>Update or remove</h3><p>Check <a href="${repo}/commits/main/">recent changes</a> before updating. For Claude Code review <a href="${repo}/blob/main/uninstall.sh">uninstall.sh</a> before running it. For Codex use a fresh directory for each revision and keep your own edits separately.</p>`)
page('agents/','Meet the 12 specialist AI agents','Explore how twelve AI agents work together on contract, employment and corporate reviews.',teamGraph(true)+directory+install)
doc('research','Legal research','Use primary sources to check citations, dates and territorial scope.',`<h3>Legislation</h3><p>Check amendments, commencement and extent on <a href="https://www.legislation.gov.uk/">legislation.gov.uk</a>. See the <a href="/skills/legislation-tracker/">Legislation Tracker</a>.</p><h3>Cases</h3><p>Use <a href="/skills/caselaw/">Case Law Search</a> and confirm the judgment and paragraph references on <a href="https://caselaw.nationalarchives.gov.uk/">Find Case Law</a>. Lex provides an additional search option.</p><h3>Connect your host</h3><p>Read the <a href="${repo}/tree/main/mcp-servers">server setup</a> and inspect the <a href="${repo}/blob/main/.mcp.json">MCP configuration</a>. Keep confidential information out of public searches.</p>`)
doc('evaluations','Evaluation results','253 of 253 structured cases passed on GPT-6.2 Sol in the fourth edition on 13 December 2026.',`<h3>What the test measured</h3><p>The suite checked classifications, risk levels, evidence quotations and citation format. It included 48 adversarial cases, six document cases and seven tasks using supplied source extracts.</p><h3>Limits</h3><p>We revised synthetic examples over several runs. This result does not establish legal accuracy or repeatability. Live retrieval and complete advice were outside the test. Independent legal review remains outstanding.</p><a href="/evaluation.md" download>Download the evaluation notes</a>`)
fs.writeFileSync(out+'evaluation.md',read('evaluation/regression-review-v4.md').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1'))
doc('about','About UK Legal Skills','A source-available collection of instructions for AI assistants working on England and Wales matters.',`<p>Created by Davendra Patel. Use the <a href="/skills/">library</a> to choose a task or inspect the <a href="${repo}">repository</a> directly.</p><p>The project covers England and Wales only. Check the <a href="/licence/">licence</a> before redistributing or using the collection commercially.</p>`)
doc('changelog','Changelog','Follow changes to the skills and the evaluation suite.',`<h3>14 December 2026</h3><p>Standalone library with 48 skill pages, four contract examples, three guided workflows and twelve agent profiles.</p><h3>13 December 2026</h3><p>Fourth edition of the <a href="/evaluations/">evaluation suite</a> completed.</p><a href="${repo}/commits/main/">Full history on GitHub</a>`)
doc('licence','Licence','FSL-1.1-Apache-2.0',marked.parse(read('LICENSE.md'))+`<h2>Site credits</h2><p>Icons from <a href="/lucide-LICENSE.txt">Lucide</a> and <a href="/free-brands-svg-icons-LICENSE.txt">Font Awesome Free by Fonticons</a>. Typefaces by <a href="/manrope-LICENSE.txt">Manrope</a> and <a href="/newsreader-LICENSE.txt">Newsreader</a>. Motion powered by <a href="/three-LICENSE.txt">Three.js</a> and <a href="/ScrollCraft-LICENSE">Scroll Craft</a>.</p>`)
{
 const url=origin
 fs.writeFileSync(out+'sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(p=>'<url><loc>'+url+'/'+p+'</loc></url>').join('')+'</urlset>')
}
console.log('Built',paths.length,'pages')
