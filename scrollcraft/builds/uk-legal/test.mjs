import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[]
const base=process.env.URL || 'http://localhost:4173'
const output=process.env.SHOTS || '../../../output/website'
fs.mkdirSync(output,{recursive:true})
try{
const p=await b.newPage({viewport:{width:1440,height:900},permissions:['clipboard-read','clipboard-write']})
p.on('pageerror',e=>errors.push(e.message))
p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
await p.addInitScript(()=>{
 Element.prototype.setPointerCapture=Element.prototype.requestPointerLock=Element.prototype.releasePointerCapture=Document.prototype.exitPointerLock=()=>{}
})
p.setDefaultTimeout(6500)
await p.goto(base)
await p.waitForSelector('#balance.ready')
await p.evaluate(()=>document.fonts.ready)
await p.screenshot({path:output+'/hero.png'})
await p.keyboard.press('Tab')
assert.equal(await p.evaluate(()=>document.activeElement.className),'skip')
await p.evaluate(()=>document.activeElement.blur())
for(const width of [1440,1024,921,768,390,360,320]){
 await p.setViewportSize({width,height:844})
 await p.waitForTimeout(280)
 const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)
 assert(!overflow,'Overflow '+width)
 if(width===390)await p.screenshot({path:output+'/phone.png'})
}
await p.setViewportSize({width:390,height:844})
await p.locator('.menu').click()
await p.keyboard.press('Escape')
assert.equal(await p.locator('.menu').getAttribute('aria-expanded'),'false')
await p.emulateMedia({reducedMotion:'reduce'})
for(const [i,label] of ['marketplace','chatgpt','marketplace'].entries()){
 await p.locator('.hosts a').nth(i).click()
 const [zip]=await Promise.all([p.waitForEvent('download'),p.locator('#install [data-panel]:visible .btn').click()])
 assert(zip.suggestedFilename().startsWith('uk-legal-'+label+'-'))
}
assert.match(await p.locator('#install [data-panel]:visible').innerText(),/codex plugin add/g)
await p.locator('#install .copy:visible').click()
assert.match(await p.evaluate(()=>navigator.clipboard.readText()),/codex plugin add/g)
for(const btn of await p.locator('.choices button').all()){
 await btn.click()
 assert.equal(await btn.getAttribute('aria-pressed'),'true')
 assert.equal(await p.locator('article:visible').count(),1)
}
const [download]=await Promise.all([p.waitForEvent('download'),p.locator('.downloads a').first().click()])
assert.equal(download.suggestedFilename(),'agreement-1.md')
for(const width of [1360,390]){
 await p.setViewportSize({width,height:860})
 for(const [i,n] of [5,4,3].entries()){
  await p.locator('.teamtabs button').nth(i).click()
  const active=p.locator('.teamview:visible')
  assert.equal(await active.locator('[data-role]').count(),n)
  for(let j=0;j<n;j++){
   const role=active.locator('[data-role]').nth(j)
   await role.focus()
   await p.keyboard.press('Enter')
   const title=await active.locator('[data-detail]:visible h3').innerText()
   assert((await role.innerText()).includes(title))
  }
 }
 for(const btn of await p.locator('.topics button').all()){
  await btn.click()
  const count=await p.locator('.dial .active rect').count()
  assert.equal(count,await p.locator('.tasklist a:visible').count())
  assert.equal(Number(await p.locator('.dial strong').innerText()),count)
 }
 await p.locator('[data-arc="0"] rect').first().click()
 assert.equal(await p.locator('.dial strong').innerText(),'9')
 for(const btn of await p.locator('.routes button').all()){
  await btn.click()
  assert.equal(await p.locator('.steps:visible li').count(),4)
 }
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
}
await p.goto(base+'/agents/')
assert.equal(await p.locator('.person').count(),12)
await p.goto(base+'/skills/')
assert.equal(await p.locator('.card').count(),48)
await p.locator('select').selectOption({label:'Contract Analysis'})
await p.locator('input').fill('compare')
assert.equal(await p.locator('.card:visible').count(),1)
await p.locator('.card:visible').click()
await p.waitForURL('**/skills/compare/')
assert.match(await p.locator('.reading').innerText(),/contract-v1/)
await p.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
await p.goto(base)
assert.equal(await p.locator('#balance.ready').count(),0)
await p.screenshot({path:output+'/fallback.png'})
for(const f of fs.readdirSync('dist',{recursive:true}).filter(f=>f.endsWith('index.html'))){
 const html=fs.readFileSync('dist/'+f,'utf8')
 assert(html.includes('rel="canonical"'))
 if(f.startsWith('skills/')&&f!=='skills/index.html') assert(html.includes('What to provide')&&html.includes('What to look for'))
 for(const [,url] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)){
  const [path,hash]=url.split('#')
  const target='dist'+path+(path.endsWith('/')?'index.html':'')
  assert(fs.existsSync(target),f+' → '+url)
  if(hash)assert(fs.readFileSync(target,'utf8').includes('id="'+hash+'"'))
 }
}
assert.deepEqual(errors,[])
console.log('Browser interactions, downloads, mobile layout, fallback and internal links passed.')
}finally{await b.close()}
