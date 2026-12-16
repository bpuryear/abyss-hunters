;(()=>{
 const link=document.createElement('button')
 link.id='openOffshore'
 link.textContent='Offshore'
 link.style.cssText='width:auto;padding:6px 13px;color:#ffcc80;border:1px solid #ffd68488;background:#091c2bba;white-space:nowrap;font:14px system-ui'
 const dive=document.querySelector('#openDive')
 if(dive)dive.before(link)
 else document.querySelector('#home footer').prepend(link)
 const css=document.createElement('style')
 css.textContent='@media(max-width:760px),(max-height:555px){#home #openOffshore{position:fixed;right:10px;top:96px;z-index:6}}'
 css.textContent+='@media(max-width:520px){#home .menuBrief{height:auto;min-height:7.6em;margin:.7em 0 .6em}#home #menuHint,#home #menuConditions{font-size:12px}#home nav{width:86vw;font-size:13px}#home .singleRow,#home .menuColumns{gap:10px}#home .singleRow button{font-size:14px}#home .menuGroup h2{font-size:10px;letter-spacing:.05em}#home .menuGroup button{line-height:1.75}#home footer .tools{position:fixed;top:12px;left:12px}}'
 document.head.append(css)
 link.onclick=()=>{
   const panel=document.createElement('dialog')
   panel.style.cssText='width:100%;height:100%;margin:0;padding:0;border:none;max-width:none;max-height:none;background:#031319;overflow:hidden'
   const frame=document.createElement('iframe')
   frame.title='Offshore'
   frame.style.cssText='border:none;width:100%;height:100%;display:block'
   const done=e=>{if(e.source===frame.contentWindow&&e.data==='end-offshore')panel.close()}
   addEventListener('message',done)
   panel.onclose=()=>{removeEventListener('message',done);panel.remove();link.focus()}
   panel.append(frame)
   document.body.append(panel)
   panel.showModal()
   frame.srcdoc=OFFSHORE_HTML
   frame.focus()
 }
})()
