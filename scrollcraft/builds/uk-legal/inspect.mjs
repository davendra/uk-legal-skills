import {chromium} from 'playwright-core'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const p=await b.newPage()
await p.addInitScript(()=>{Element.prototype.requestPointerLock=Element.prototype.setPointerCapture=()=>{}})
p.on('pageerror',e=>console.log(e.message))
const dir='../../../output/website/'
for (const width of [1360,390]){
 await p.setViewportSize({width,height:860})
 await p.goto('http://localhost:4173/')
 await p.addStyleTag({content:'html{scroll-behavior:auto!important}'})
 await p.evaluate(()=>document.fonts.ready)
 for (const sel of ['inside','agents','library','workflows']){
  const e=p.locator('#'+sel)
  await e.evaluate(el=>el.scrollIntoView())
  await p.waitForTimeout(1150)
  await e.screenshot({path:dir+sel+width+'.png',animations:'disabled'})
 }
}
await b.close()
