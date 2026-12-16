import {regions,fleets} from './regions.js'
import {coasts} from './coasts.js'
import {centers} from './centers.js'
import {atlas} from './atlas.js'
import {profile} from './profiles.js'

export function registerSheet(index,slot,c,underway=[]){
 const region=regions[index],units=fleets[index],u=units[slot]
 const pins=centers[index].map(([x,y],i)=>`<g transform="translate(${270+x*3},${195-y*3})"><circle r="10" fill="${c.fleet[i]===2?'#243632':'#f0c275'}" stroke="#15201f"/><text y="4" font-size="12" fill="${c.fleet[i]===2?'#ffedba':'#202826'}" text-anchor="middle">${i+1}</text></g>`).join('')
 const paper=atlas(coasts[index],region,index).replace('</svg>',pins+'</svg>')
 return `<div class="folioTabs">${regions.map((r,i)=>`<button data-region="${i}" aria-pressed="${i===index}">${r.year} · ${r.name}${underway[i]?' · At sea':''}</button>`).join('')}</div>
 <div class="folio">
 <section>${paper}
 <h3>${region.coast}</h3>
 <p>1 &nbsp; Silent passage &nbsp; / &nbsp; 2 &nbsp; Broken convoy &nbsp; / &nbsp; 3 &nbsp; Dark coast</p>
 <p>Natural Earth · Modern depth bands, darker water is deeper. Local depths and patrols are fictional. Each setting saves separately.</p>
 <button data-act="enterPeriod">${c.voyage?'Resume passage':'Open orders'} · Day ${c.turn} of 5${c.result?' · Ended':''}</button>
 </section>
 <section><div class="registerHead"><h3>Fleet register &nbsp; / &nbsp; ${region.year}</h3><button data-act="home">Title screen</button></div>
 <div class="fleetRows">${units.map((v,i)=>`<button data-slot="${i}" aria-pressed="${i===slot}"><span>${v.name}</span><small>${i<5?['Petrel','Kelda','Tern','Sable','Skeld'][i]:'Transit'}</small></button>`).join('')}</div>
 <div class="plateTitle"><strong>${u.name} · ${u.nation}</strong><span>${u.kind==='site'?'Shore facility':'≈ '+u.length+' × '+u.beam+' m'}</span></div>
 <div id="plateView">${profile(u,region.year)}</div>
 <p>${u.caption} ${u.kind==='site'?'Fictional installation.':'Dimensions and appearance are approximate.'}</p>
 ${u.kind==='site'?'':`<button data-act="inspectHull">Inspect 3D model</button>`}
 </section></div>`
}

export function regionalChart(c,roster,selected){
  const pins=centers[c.region].map(([x,y],i)=>{
    const active=i===selected,clear=c.fleet[i]===2
    const state=clear?'Clear':c.fleet[i]?'Damaged':'Open'
    return `<button data-pick="${i}" aria-pressed="${active}" aria-controls="lineBrief" tabindex="${active?0:-1}"
      ${clear||c.result?'disabled':''} aria-label="${i+1} · ${roster[i].title} · ${state}"
      style="left:${100*(270+x*3)/540}%;top:${100*(195-y*3)/390}%">${clear?'✓':i+1}</button>`
  }).join('')
  return `<div class="regionChart" role="group" aria-label="Regional assignments">${atlas(coasts[c.region],regions[c.region],c.region)}${pins}</div>`
}
