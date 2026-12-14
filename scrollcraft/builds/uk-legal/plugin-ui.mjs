import {execFileSync} from 'node:child_process'
import fs from 'node:fs'

export function packageUI({out,root,brand,faClaude,faOpenai,icon,box,download,arrow}){
 const dir=out+'plugins'
 execFileSync('python3',[root+'scripts/package_plugin.py','--out',dir],{stdio:'inherit'})
 const files=fs.readdirSync(dir)
 const zip=type=>files.find(f=>f.startsWith('uk-legal-'+type+'-')&&f.endsWith('.zip'))
 const version=zip('marketplace').slice('uk-legal-marketplace-'.length,-4)
 const names=[brand(faClaude)+' Claude',brand(faOpenai)+' ChatGPT',icon('Terminal')+' Codex']
 const hosts='<div class="hosts">'+names.map((n,i)=>`<a href="#install" data-host="${i}">${n}</a>`).join('')+'</div>'
 const button=(type,label)=>`<a class="btn" href="/plugins/${zip(type)}" download>${label} ${download}</a>`
 const command=host=>box(`unzip ${zip('marketplace')} -d uk-legal-${version}
${host} plugin marketplace add "$PWD/uk-legal-${version}"
${host} plugin ${host==='claude'?'install':'add'} uk-legal@uk-legal-skills`)
 const panels=[
 `<p>For Claude Code, download the marketplace ZIP. Run these commands from the download folder in a macOS or Linux terminal.</p>${button('marketplace','Get Claude Code marketplace')}${command('claude')}<p>Start a new session and type <code>/uk-legal:legal</code>. For hosts that accept a standalone Claude plugin, <a href="/plugins/${zip('claude')}" download>download just the plugin ZIP</a>.</p>`,
 `<p>In ChatGPT on the web, open <b>Plugins</b>, choose <b>Add ZIP file</b> and select the downloaded ZIP without extracting it.</p>${button('chatgpt','Get ChatGPT plugin')}<p>Select UK Legal Skills and ask for the skills menu. If upload is missing, check your workspace permissions in the <a href="https://help.openai.com/en/articles/20001256-plugins-in-chatgpt">ChatGPT guide</a>.</p>`,
 `<p>Download the marketplace ZIP. With the Codex CLI installed, run these commands from the download folder on macOS or Linux.</p>${button('marketplace','Get Codex marketplace')}${command('codex')}<p>Start a new session and type <code>$legal</code>. To verify the installation, run <code>codex plugin list --marketplace uk-legal-skills --json</code>.</p>`
 ]
 const install=`<section id="install" class="section" data-sc-act="flow"><div class="wrap split" data-switch><div><h2>Get <i>the plugin.</i></h2><p>Version ${version} includes 48 skills, a menu and 12 specialist review roles. The host determines whether roles can run in parallel.</p><a class="more" href="/docs/">Installation guide ${arrow}</a><p><a href="/plugins/SHA256SUMS.txt">Verify downloads with SHA-256</a></p></div><div class="setup"><div class="tabs">${names.map((n,i)=>`<button data-tab aria-pressed="${!i}">${n}</button>`).join('')}</div>${panels.map((p,i)=>`<div data-panel ${i?'hidden':''}>${p}</div>`).join('')}</div></div></section>`
 return {hosts,install}
}
