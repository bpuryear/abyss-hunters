import {hullAudio} from './hull-audio.js'
import {roughWater} from './rough-water.js'
import {crewCue} from './crew-audio.js'
// All voices are synthesized locally. Schedule against audio time so a fast
// simulation clock cannot accelerate the mix or queue bursts of alerts.
// The simulation advances in seconds, while the mix updates every display
// frame. Hold the last observed direction until another tick or a pause.
export function depthMotion(){
  let boat,time,depth,direction=0
  return (s,paused)=>{
    // Public watch projections are rebuilt every frame. Their pressure
    // record is shared for the lifetime of the patrol.
    const session=s?.battle?.pressure??s
    if(!s||session!==boat||s.time<time||paused||s.result)direction=0
    else if(s.time>time)direction=Math.sign(s.depth-depth)
    if(session!==boat||s?.time!==time){
      boat=session
      time=s?.time
      depth=s?.depth
    }
    return direction
  }
}

export function createSound() {
  const Audio = window.AudioContext || window.webkitAudioContext
  if (!Audio) return {update() {}, cue() {}}
  const ctx = new Audio()
  const master = ctx.createGain()
  const limiter = ctx.createDynamicsCompressor()
  master.gain.value = 0
  limiter.threshold.value = -10
  limiter.knee.value = 8
  limiter.ratio.value = 8
  master.connect(limiter).connect(ctx.destination)

  function gain(out, level = 0) {
    const node = ctx.createGain()
    node.gain.value = level
    node.connect(out)
    return node
  }
  const bed = gain(master)
  const events = gain(master)
  // Monitoring changes the boat ambience only. Radio, crew and alerts
  // bypass these channels. Unity needs no automation in the normal mix.
  const machinery = gain(bed,1)
  const outside = gain(bed,1)
  const interior = gain(bed,1)
  const hullEvents = gain(events,1)
  let monitor='mix'

  function pan(out, position) {
    const node = ctx.createStereoPanner()
    node.pan.value = position
    node.connect(out)
    return node
  }
  function osc(out, hz, shape = 'sine') {
    const node = ctx.createOscillator()
    node.type = shape
    node.frequency.value = hz
    node.connect(out)
    return node
  }
  function pulse(param, rate, amount) {
    osc(gain(param, amount), rate).start()
  }

  const buffer = ctx.createBuffer(1, ctx.sampleRate * 7, ctx.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1

  function hiss(out, hz, q, offset, duration) {
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = q
    filter.frequency.value = hz
    source.connect(filter).connect(out)
    source.start(ctx.currentTime, offset)
    if (duration) source.stop(ctx.currentTime + duration)
    return filter
  }

  // Independent swell on each side, narrower and darker below the surface.
  const weather = gain(outside)
  const water = gain(outside)
  for (const side of [-1, 1]) {
    const wash = gain(pan(weather, side * .82), .7)
    pulse(wash.gain, side > 0 ? .105 : .13, .28)
    hiss(wash, 1350, .7, 2 + side)
    hiss(gain(wash, .28), 4650, .85, 4 + side)
    const swell = gain(pan(water, side * .5), .84)
    pulse(swell.gain, side > 0 ? .063 : .048, .15)
    hiss(swell, 105, .65, 3 + side * 1.6)
    hiss(gain(swell, .23), 360, 1.4, 3 + side)
  }

  // The stereo field follows the cutaway's left-to-right room order.
  // Keep each loop running out of phase so reopening never restarts a sample.
  const leaks = ['drive','helm','trim'].map((key,i)=>{
    const inlet = gain(pan(interior,(i-1)*.62))
    const spray = gain(inlet,.8)
    pulse(spray.gain,.61+i*.22,.16)
    pulse(spray.gain,3.8+i*.63,.085)
    hiss(spray,1120+i*380,1.14,.38+i*1.78)
    const surge = gain(inlet,1.35)
    pulse(surge.gain,.37+i*.057,.49)
    const throat = hiss(surge,340+i*92,2.45,1.18+i*1.56)
    pulse(throat.frequency,1.72+i*.39,59)
    return {key,level:inlet.gain}
  })

  const pump = gain(interior)
  const stroke = gain(pan(pump,-.28),.6)
  pulse(stroke.gain,2.35,.36)
  osc(stroke,86,'triangle').start()
  hiss(gain(stroke,4),510,2,1.4)
  const motion=depthMotion()
  const trim=gain(interior)
  const valve=hiss(trim,510,2.1,4.25)
  const whirr=osc(gain(trim,.064),148,'triangle')
  whirr.start()
  const drive = gain(machinery)
  const motor = gain(drive, .78)
  // Modulate audible motor harmonics instead of sending a subsonic tone to the speakers.
  const rotor = osc(gain(motor.gain, .18), 1)
  rotor.start()
  const bass = osc(motor, 50, 'triangle')
  const overtone = osc(gain(motor, .31), 101)
  bass.start()
  overtone.start()
  // A quieter pulse in the flow carries the rhythm above the bass register.
  const flow = gain(drive, 5)
  rotor.connect(gain(flow.gain, .55))
  const rush = hiss(flow, 340, 1.6, 2.54)
  const fan = gain(machinery, .013)
  osc(fan, 99.6).start()
  osc(gain(fan, .46), 150.4).start()
  pulse(fan.gain, .23, .003)

  // Four turns per second, three blades. Carry the beat through the
  // water, with the brighter blade wash heard close to the aircraft.
  let helicopter
  function flightSound(){
    const level=gain(outside)
    const blades=gain(level,.55)
    pulse(blades.gain,12,.43)
    pulse(blades.gain,24,.1)
    osc(blades,96,'triangle').start()
    hiss(gain(blades,5),185,1.4,3)
    const air=gain(blades)
    hiss(air,1240,.8,5)
    return {level:level.gain,air:air.gain}
  }

  function envelope(out, level, start, attack, duration) {
    const node = gain(out)
    node.gain.setValueAtTime(0, start)
    node.gain.linearRampToValueAtTime(level, start + attack)
    node.gain.exponentialRampToValueAtTime(.00001, start + duration)
    return node
  }
  function note(out, hz, level, delay, duration, end = hz, attack = .01) {
    const start = ctx.currentTime + delay
    const voice = osc(envelope(out, level, start, attack, duration), hz)
    voice.frequency.setValueAtTime(hz, start)
    voice.frequency.exponentialRampToValueAtTime(end, start + duration)
    voice.start(start)
    voice.stop(start + duration)
  }
  function burst(out, hz, level, duration, delay=0) {
    hiss(envelope(out, level, ctx.currentTime+delay, .004, duration), hz, .9, Math.random() * 6, duration+delay)
  }
  // Only after the public outcome. A rush across the stereo field continues
  // on a miss, or cuts off at the hull. Pan is cinematic, never a bearing.
  function torpedoRush(hit){
    const t=ctx.currentTime,contact=.24,end=hit?.26:1.48
    const travel=pan(master,-.65)
    travel.pan.setValueAtTime(-.65,t)
    travel.pan.linearRampToValueAtTime(0,t+contact)
    if(!hit)travel.pan.linearRampToValueAtTime(.72,t+.78)
    const wash=hiss(envelope(travel,1.2,t,contact,end),430,1.3,2,end)
    wash.frequency.setValueAtTime(430,t)
    wash.frequency.exponentialRampToValueAtTime(1260,t+contact)
    if(!hit)wash.frequency.exponentialRampToValueAtTime(140,t+end)
    note(travel,262,.14,0,end,hit?344:105,contact)
    note(travel,524,.065,0,end,hit?688:210,contact)
    return contact
  }
  function cue(name) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    if(name==='start'){
      previous=undefined
      nextCreak=ctx.currentTime+6
      nextDamage=nextReport=0
      reported.clear()
    }
    if(crewCue(name,master,note,burst))return
    if (name === 'click') {
      burst(master, 2000, .28, .065)
      note(master, 480, .055, 0, .08, 260, .002)
    } else if (name === 'dispatch') {
      burst(master, 1700, .23, .44)
      for(const delay of [0,.085,.26])note(master,790,.047,delay,.082)
    } else if (name === 'save') {
      note(master, 440, .063, 0, .28)
      note(master, 660, .052, .065, .37)
    } else if (name === 'tubePrep') {
      burst(master, 360, .54, .38)
      note(master, 128, .11, 0, .53, 62)
      note(master, 192, .08, .24, .38, 78)
    } else if (name === 'tubeReady') {
      burst(master, 860, .4, .12)
      note(master, 308, .10, .03, .21, 120)
      note(master, 246, .08, .16, .23, 105)
    } else if (name === 'verticalLaunch') {
      burst(master, 94, 1.6, 1.6)
      note(master, 56, .24, .01, 1.8, 126, .06)
      note(master, 153, .09, .12, 1.1, 302, .18)
      burst(master, 670, .72, 1.7)
    } else if (name === 'departure') {
      // A latch, a rolling mechanical vibration, then a softer second clunk.
      burst(master, 1120, .68, .18)
      burst(master, 177, 1.5, 1.15)
      note(master, 73, .21, .018, 1.2, 102, .095)
      note(master, 147, .079, .026, .91, 203, .09)
      note(master, 240, .12, .32, .23, 82)
    } else if (name === 'impact') {
      // Diffuse, low-pitched onset, then two widely spaced reflections.
      burst(master, 145, 2.1, 2.35)
      note(master, 86, .32, .01, 2.2, 37, .044)
      note(pan(master, -.6), 117, .14, .18, 1.7, 48, .08)
      note(pan(master, .54), 92, .11, .37, 2.4, 51, .12)
    } else if (name === 'sonarPossible') {
      // A short echo above the outgoing impact, distinct from the alarm.
      note(master,732,.085,.22,.21,706)
      note(master,732,.052,.48,.23,706)
    } else if (name === 'sonarEnded') {
      note(master,612,.076,.22,.39,306,.025)
    } else if (name === 'incoming') {
      note(master,365,.13,0,.23,449)
      note(master,365,.13,.31,.23,449)
      note(master,480,.11,.62,.32,571)
    } else if (name === 'torpedoPass') {
      torpedoRush(false)
    } else if (name === 'chargeSplash') {
      burst(master,540,.48,.37)
      burst(master,1040,.25,.91)
      note(master,175,.09,.01,.45,69)
    } else if (name === 'chargeMiss') {
      // Muffled off-hull shock. Reserve the tearing sound for a breach.
      burst(master,118,1.55,1.22)
      note(master,73,.24,.01,1.35,32)
      note(pan(master,.5),104,.085,.24,1.6,47,.09)
    } else if (name === 'breach' || name === 'torpedoHit') {
      const delay=name==='torpedoHit'?torpedoRush(true):0
      if(delay){
        burst(master,155,1.45,.82,delay)
        note(master,126,.32,delay,.76,43,.006)
        note(master,88,.21,delay+.16,1.32,38,.028)
        note(master,186,.085,delay+.22,.88,114,.016)
      }
      // Leave the alarm to the automatic hull-loss alert.
      burst(master, 870, 1.08, .29, delay)
      note(master, 324, .23, delay, .44, 76, .003)
      note(master, 509, .10, delay+.036, .74, 366)
      for (const side of [-1, 1]) {
        const spray = envelope(pan(master, side * .74), .72, ctx.currentTime+delay, .23, 3)
        hiss(spray, 1600 + side * 350, .68, 3 + side, 3+delay)
      }
    } else if (name === 'secured') {
      for(const [i,hz] of [392,494,587].entries())note(master,hz,.079,.46+i*.135,.46)
    } else if (name === 'waterRise') {
      burst(master,420,.27,.34)
      note(master,235,.072,0,.46,142)
      note(master,184,.058,.16,.5,105)
    } else if (name === 'clear') {
      burst(master, 1840, .18, .29)
      note(master, 660, .12, .02, .54)
      note(master, 495, .11, .17, .94)
      note(master, 991, .038, .17, .63)
    } else if (['start', 'win', 'loss'].includes(name)) {
      const chord = {start: [110, 165, 246.94], win: [110, 220, 329.63, 415.3], loss: [130.81, 98, 61.74]}[name]
      chord.forEach((hz, i) => {
        note(master, hz, .095, i * .21, 4, hz, .18)
        note(master, hz * 2.004, .032, i * .21, 3, hz * 2, .24)
      })
    }
  }

  const hullLayer=hullAudio({ctx,events,gain,pan,osc,hiss,note,burst})
  let previous, nextCreak = 6, nextDamage = 0, nextReport = 0
  const reported = new Set()
  // Only update() schedules these continuous gains. Their exponential
  // approach continues between frames. One-shot voices own separate ramps.
  const targets = new WeakMap()
  function update(s, paused, volume = .65, focus = 'mix', helicopterView = false) {
    const t = ctx.currentTime
    function fade(param, value, tau = .45) {
      const last = targets.get(param)
      if (last && last.value === value && last.tau === tau) return
      param.setTargetAtTime(value, t, tau)
      targets.set(param, {value, tau})
    }
    // Preserve oscillator phase and filter tuning. Repeated frequency
    // ramps round differently from a single long ramp in Chromium.
    const tune=(param,value,tau=.45)=>param.setTargetAtTime(value,t,tau)
    fade(master.gain, document.hidden ? 0 : volume, .035)
    fade(bed.gain, paused ? .17 : 1, .14)
    fade(events.gain, paused ? 0 : 1, .04)
    const channel=focus==='drive'||focus==='water'||focus==='hull'?focus:'mix'
    const hullLevel=channel==='mix'?1:channel==='hull'?1.2:.27
    if(channel!==monitor){
      monitor=channel
      fade(interior.gain,hullLevel,.11)
      fade(hullEvents.gain,hullLevel,.11)
      fade(machinery.gain,channel==='mix'?1:channel==='drive'?1.2:.27,.11)
      fade(outside.gain,channel==='mix'?1:channel==='water'?1.2:.27,.11)
    }
    hullLayer(s,paused||document.hidden||volume===0,hullLevel)
    fade(pump.gain,s?.battle?.pumping&&!paused ? .094 : 0,.13)
    const vertical=motion(s,paused)
    fade(trim.gain,vertical ? .19 : 0,vertical ? .24 : .085)
    if(vertical){
      tune(valve.frequency,vertical>0?390:770,.32)
      tune(whirr.frequency,vertical>0?123:182,.38)
    }
    const b=s?.single&&!s.result&&!paused?s.battle:null
    const phase=b?.flight?.phase
    const airborne=phase==='overhead'||phase==='routine'||phase==='hunt'
    if(airborne&&!document.hidden&&volume>0){
      helicopter??=flightSound()
      fade(helicopter.level,helicopterView ? .18 : .085*Math.exp(-s.depth/90),.21)
      fade(helicopter.air,helicopterView ? 2.4 : .22*Math.exp(-s.depth/13),.14)
    }else if(helicopter){
      fade(helicopter.level,0,paused||document.hidden||!volume ? .035 : .24)
    }
    for(const {key,level} of leaks){
      const severity=b?.own?.[key]||0
      const patch=b?.patch?.key===key&&b.patch.remaining
      const intensity=patch ? .42+.58*patch/30 : s?.repairing ? .75 : 1
      fade(level,severity?(severity===1 ? .16 : .235)*intensity:0,paused ? .045 : .18)
    }
    if (!s || paused) return
    const speed = Math.min(1, s.speed / 30)
    const surface = Math.exp(-s.depth / 13)
    // Local wind stays near the surface. Low surf carries farther down.
    // Keep both stereo beds continuous through the edges of the band.
    const rough = roughWater(s.battle?.convoy, s.time, s.y)
    fade(weather.gain, surface * (.24 + .47 * s.storm + .18 * rough))
    fade(water.gain, .74 + .33 * s.storm + .21 * speed + .32 * rough * Math.exp(-s.depth / 65))
    fade(drive.gain, .126 * speed ** .72)
    tune(rotor.frequency, 1 + 6 * speed)
    tune(bass.frequency, 39 + speed * 30)
    tune(overtone.frequency, 79 + speed * 60)
    tune(rush.frequency, 210 + speed * 570)

    if (previous && s.time < previous.time) {
      previous = undefined
      reported.clear()
      nextCreak = t + 6
    }
    // Pressure and keel contact have their own sounds. A compressed
    // frame can span both a scrape and the subsequent release.
    const pressure=s.battle?.pressure
    const wear=pressure&&(pressure.grounded||pressure.load===1||s.depth>=15)
    if (previous && !wear && s.hull < previous.hull && t >= nextDamage) {
      nextDamage = t + 3
      burst(events, 256, 2, 1.7)
      note(events, 132, .33, 0, 1.4, 38)
      for (const delay of [.16, .47]) note(events, 349, .09, delay, .32, 294)
    }
    if (t >= nextCreak) {
      const moving = vertical!==0
      nextCreak = t + (moving ? 4 : 17) + Math.random() * 12
      const hull = pan(hullEvents, Math.random() * 1.5 - .75)
      const hz = 140 + Math.random() * 100
      const strength = .015 + Math.min(.03, s.depth / 7000)
      burst(hull, 480, strength * 3, .32)
      note(hull, hz, strength, 0, 1.8, hz * .82, .09)
      note(hull, hz * 1.61, strength * .5, .14, 1.3, hz * 1.55, .13)
    }
    // Only pan the watch report to an estimate already available on the chart.
    for (const c of s.contacts) {
      if (c.confidence < .55 || reported.has(c.id) || t < nextReport) continue
      reported.add(c.id)
      nextReport = t + 2
      const angle = Math.atan2(c.x - s.x, c.y - s.y) - s.heading * Math.PI / 180
      const radio = pan(events, .68 * Math.sin(angle))
      burst(radio, 1680, .21, .53)
      note(radio, 587, .05, .04, .48)
      note(radio, 784, .035, .155, .62)
    }
    previous = {time:s.time, hull:s.hull, depth:s.depth}
  }
  return {update, cue}
}
