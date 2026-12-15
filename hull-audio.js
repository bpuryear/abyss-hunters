// Own boat only. Pressure changes the cadence of flexing plates, while
// contact speed changes the texture of stones moving under the keel.
export function hullAudio({ctx,events,gain,pan,note,burst}){
  let mix,ports,target=0,boat,tick,grounded=false
  let lastFlex=-Infinity,flexAt=-Infinity,rubAt=-Infinity,flexCount=0,rubCount=0
  // Unequal intervals avoid a metronome without depending on the game RNG.
  const variations=[.91,1.14,.83,1.08,.98,1.19,.79]
  return (s,paused,level=1)=>{
    const t=ctx.currentTime
    const p=s?.battle?.pressure
    const active=p&&!paused&&!s.result&&level>0
    const session=p??s
    const reset=boat!==session||s?.time<tick
    const touchdown=active&&!reset&&!grounded&&p.grounded
    grounded=!!p?.grounded
    boat=session
    tick=s?.time
    if(reset){
      flexCount=rubCount=0
      // Don't carry a long wait into a new boat. Keep the minimum gap
      // even when rapidly switching saves or scrubbing backwards.
      flexAt=Math.min(flexAt,t+.35)
      rubAt=Math.min(rubAt,t+.16)
    }
    const wanted=active&&(p.grounded||p.load>0)?level:0
    if(wanted!==target){
      if(!mix){
        mix=gain(events,0)
        ports=[-.53,0,.53].map(side=>pan(mix,side))
      }
      target=wanted
      mix.gain.setTargetAtTime(target,t,target ? .018 : .055)
    }
    if(!wanted)return
    // Schedule at most one of each transient per update. Compression or
    // a background tab must never run a backlog of missed sounds.
    // Rising load shortens even an interval already in progress. Under
    // compression that can be the entire transition to critical pressure.
    const load=Math.min(1,p.load)
    const due=Math.min(flexAt,lastFlex+1.25+5*(1-load)**2)
    if(load>0&&t>=due){
      lastFlex=t
      const bend=variations[flexCount%variations.length]
      const out=ports[flexCount%3]
      flexCount++
      flexAt=t+(1.08+4.3*(1-load)**2)*bend
      const hz=(135-42*load)*bend
      const strength=.056+.092*load
      // A dull strike, the flex of the frame, then a shorter steel return.
      burst(out,610*bend,strength*2.8,.22)
      note(out,hz*.86,strength,0,.6,hz*.61,.018)
      note(out,hz*2.23,strength*.67,.035,1.21,hz*1.85,.16)
      note(out,hz*3.74,strength*.32,.16*bend,.63,hz*3.54,.035)
      if(load>=.75)burst(out,1570,strength*1.95,.11)
    }
    // Only a live transition strikes the hull. A resumed or restored
    // scrape continues with sliding friction, without another impact.
    if(touchdown&&t>=rubAt){
      burst(ports[1],330,1.24,.52)
      burst(ports[1],1380,.94,.16)
      note(ports[1],118,.16,0,.56,63,.005)
      note(ports[1],242,.048,.038,.31,192,.008)
      rubAt=t+.12
    }else if(p.grounded&&s.speed>0&&t>=rubAt){
      const speed=Math.min(1,s.speed/24)
      const grit=variations[rubCount%variations.length]
      const out=ports[rubCount%2?2:0]
      rubCount++
      rubAt=t+(.37-.16*speed)*grit
      const motion=Math.min(1,s.speed/4)
      burst(ports[1],185*grit,(.68+.41*speed)*motion,.86)
      burst(out,(820+720*speed)*grit,(.32+.29*speed)*motion,.36)
      note(out,77*grit,(.06+.03*speed)*motion,.011,.32,50*grit,.012)
    }
  }
}
