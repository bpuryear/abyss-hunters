;(()=>{
 const button=document.createElement('button')
 button.textContent='Atlantic field guide'
 button.id='openGuide'
 button.style.cssText='width:auto;padding:5px 12px;color:#ffce85;font-size:13px;white-space:nowrap'
 const footer=document.querySelector('#home footer')
 footer.firstElementChild.replaceWith(button)
 const css=document.createElement('style')
 css.textContent='@media(max-width:365px),(max-height:555px){#home #openGuide{position:fixed;right:8px;top:8px;height:36px;z-index:3;background:#09141c;border:1px solid #ffffff31;border-radius:4px}#home footer .tools{position:fixed;top:8px;left:8px;z-index:3}}'
 document.head.append(css)
 button.onclick=()=>{
   const panel=document.createElement('dialog')
   panel.style.cssText='position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:0;margin:0;padding:0;background:#09141c;color:white;overflow:hidden'
   const frame=document.createElement('iframe')
   frame.style.cssText='width:100%;height:calc(100% - 34px);border:0;display:block'
   frame.title='North Atlantic field guide'
   const back=document.createElement('button')
   back.textContent='←  Return to port     /     Esc'
   back.style.cssText='display:block;font:13px system-ui;height:34px;padding:0 20px;text-transform:none;color:#c9d7d9;background:#09141c;border:none'
   const receive=e=>{if(e.source===frame.contentWindow&&e.data==='close-guide')panel.close()}
   back.onclick=()=>panel.close()
   panel.onclose=()=>{removeEventListener('message',receive);panel.remove();button.focus()}
   addEventListener('message',receive)
   panel.append(back,frame)
   document.body.append(panel)
   panel.showModal()
   frame.srcdoc=FIELD_GUIDE
   frame.focus()
 }
})()
