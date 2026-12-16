// Loaded in a sandboxed, opaque-origin frame before either offline bundle.
// All writes, including pagehide recovery, live only as long as this frame.
(()=>{
  const send=(type,data={})=>parent.postMessage({type,...data},'*')
  const store=()=>{
    const data=new Map()
    return {getItem:key=>data.get(key)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)}
  }
  for(const key of ['localStorage','sessionStorage'])Object.defineProperty(window,key,{value:store()})
  const {raw,task,running}=window.trial
  const key='abyss.single.1'
  localStorage.setItem(key,raw)
  localStorage.setItem('options','{"muted":true,"scale":100}')
  const q=s=>document.querySelector(s)
  const sample=()=>({clock:q('#clock').innerText.split(' ')[0],paused:!!q('[data-act=pause].active'),
    orders:['heading','speed','depth'].map(k=>q('#'+k).value),chart:!q('#game').classList.contains('exterior')})
  addEventListener('error',e=>send('error',{message:e.message}))
  addEventListener('load',async()=>{
    q('[data-act=continueBattle]').click()
    await document.fonts.ready
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(q('#map').getBoundingClientRect().width&&sample().paused)send('ready')
      else send('error',{message:'Checkpoint unavailable'})
    }))
  })
  addEventListener('message',e=>{
    if(e.source!==parent||e.data!=='begin')return
    if(running)q('[data-act=pause]').click()
    const start=performance.now(),before=sample()
    const elapsed=()=>Math.round(performance.now()-start)
    const events=[]
    let done=false,visited=false,selected=false
    function finish(reason){
      if(done)return
      done=true
      send('finish',{reason,before,after:sample(),ms:elapsed(),events,unchanged:localStorage.getItem(key)===raw})
    }
    if(task==='look'){
      if(before.paused===running)return send('error',{message:'Clock mismatch'})
      addEventListener('message',event=>{
        if(event.source===parent&&event.data==='cut')finish('elapsed')
      },{once:true})
      return
    }
    setTimeout(()=>finish('timeout'),90000)
    addEventListener('keydown',event=>{
      if(event.key==='F8'){
        event.preventDefault()
        finish(task==='speed'&&!event.shiftKey?'answer':'skip')
      }
    },true)
    addEventListener('click',event=>{
      const action=event.target.closest('button')?.dataset.act
      if(action)events.push({action,ms:elapsed()})
      if(action==='bookExit'||action==='confirmPassage')setTimeout(()=>finish(action),0)
    },true)
    function inspect(){
      if(done)return
      const open=q('#panel[open]')
      if(!visited&&open?.querySelector(task==='history'?'#watchHistory':'#passageReview')){
        visited=true
        events.push({action:'opened',ms:elapsed()})
      }
      if(task==='history'&&!selected&&open?.querySelector('#logClock')?.value==='12'){
        selected=true
        events.push({action:'sample',ms:elapsed()})
      }
      if(!open&&!q('#game').classList.contains('exterior')&&
         (task==='history'&&selected||task==='decline'&&visited)){
        return finish(events.find(e=>['bookExit','confirmPassage'].includes(e.action))?.action||'returned')
      }
      requestAnimationFrame(inspect)
    }
    if(task!=='speed')inspect()
  },{once:true})
})()
