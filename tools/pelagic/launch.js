;(()=>{
 const button=document.createElement('button')
 button.id='openSurvey'
 button.textContent='Pelagic survey'
 button.style.cssText='width:auto;padding:7px 13px;color:#ffce85;border:1px solid #f0cf9160;background:#031826b8;font:14px system-ui;white-space:nowrap'
 document.querySelector('#home footer').firstElementChild.replaceWith(button)
 button.onclick=()=>{
   const panel=document.createElement('dialog')
   panel.style.cssText='width:100%;height:100%;margin:0;padding:0;border:0;max-width:none;max-height:none;background:#031924;overflow:hidden'
   const frame=document.createElement('iframe')
   frame.title='Pelagic survey'
   frame.style.cssText='border:none;width:100%;height:100%;display:block'
   const back=e=>{if(e.source===frame.contentWindow&&e.data==='leave-survey')panel.close()}
   addEventListener('message',back)
   panel.onclose=()=>{removeEventListener('message',back);panel.remove();button.focus()}
   panel.append(frame)
   document.body.append(panel)
   panel.showModal()
   frame.srcdoc=PELAGIC_PAGE
   frame.focus()
 }
})()
