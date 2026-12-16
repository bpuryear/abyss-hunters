;(()=>{
 const footer=document.querySelector('#home footer')
 const link=document.createElement('button')
 link.textContent='Shelf dive'
 link.id='openDive'
 link.style.cssText='font:14px system-ui;color:#e0f6f0;padding:7px 16px;border:1px solid #d0ebe877;background:#0a232e99;border-radius:3px;white-space:nowrap'
 const guide=document.querySelector('#openGuide')
 const group=document.createElement('div')
 group.style.cssText='display:flex;align-items:center;gap:10px'
 if(guide){guide.replaceWith(group);group.append(guide)}else footer.firstElementChild.replaceWith(group)
 group.prepend(link)
 const css=document.createElement('style')
 css.textContent='@media(max-height:555px),(max-width:620px){#home #openDive{position:fixed;right:10px;top:54px;z-index:5}#home #openGuide{position:fixed;right:8px;top:8px;z-index:5}}'
 document.head.append(css)
 link.onclick=()=>{
   const panel=document.createElement('dialog')
   panel.style.cssText='width:100%;height:100%;margin:0;padding:0;border:none;max-width:none;max-height:none;background:#031319;overflow:hidden'
   const frame=document.createElement('iframe')
   frame.title='Shelf dive'
   frame.style.cssText='border:none;width:100%;height:100%;display:block'
   const done=e=>{if(e.source===frame.contentWindow&&e.data==='end-dive')panel.close()}
   addEventListener('message',done)
   panel.onclose=()=>{removeEventListener('message',done);panel.remove();link.focus()}
   panel.append(frame)
   document.body.append(panel)
   panel.showModal()
   frame.srcdoc=EXPEDITION
   frame.focus()
 }
})()
