const date='18 June 1984 · 06:00 UTC'
const theatre='Norwegian Sea · Fictional conflict'

export function captainForm(show,onName,name=''){
  show('New campaign',`
    <form id="captainForm">
      <div class="commission">
        <div class="captainStamp">Royal Navy</div>
        <strong>HMS Sable</strong>
        Trafalgar class · Faslane
      </div>
      <div class="captainDate">${date}</div>
      ${theatre}
      <label for="captainName">Captain’s name</label>
      <div class="nameLine">
        <span>Commander</span>
        <input id="captainName" autofocus required maxlength="40" autocomplete="off" spellcheck="false">
      </div>
      <button id="choosePatrol" class="sail">Choose first patrol</button>
    </form>`,'Back',false,'captain')
  const input=document.getElementById('captainName')
  input.value=name
  input.oninput=()=>input.setCustomValidity('')
  input.form.onsubmit=e=>{
    e.preventDefault()
    const trimmed=input.value.trim()
    if(!trimmed||/[<>\p{Cc}\p{Cf}]/u.test(trimmed)){
      input.setCustomValidity(trimmed?'Leave out angle brackets and control characters.':'Enter a captain’s name.')
      input.reportValidity()
      return
    }
    onName(trimmed)
  }
  input.focus()
}

// Schematic coastal inset. Exit distances are measured from Sable at departure.
const chart=`
<svg class="departureChart" viewBox="0 0 540 288" role="img" aria-label="Norwegian Sea, schematic. Linden Roads lies 1 km east and 2.5 km north of Sable. West Sound lies west. North Haven lies north.">
  <defs>
    <pattern id="seaSquares" width="52" height="52" patternUnits="userSpaceOnUse">
      <path d="M52 0H0V52" fill="none" stroke="#668b89" opacity=".42"/>
    </pattern>
  </defs>
  <rect width="540" height="288" fill="url(#seaSquares)"/>
  <g fill="#62796a" stroke="#a4b8a0" stroke-width="1.4">
    <path d="M0 0H194L178 20 148 15 130 26 154 29 166 47 133 55 141 72 94 53 102 42 85 32 60 51 91 66 101 89 85 95 44 78 63 105 50 112 19 88 0 100Z"/>
    <path d="M540 0H400L410 21 381 40 393 57 430 45 412 70 429 85 479 58 481 71 457 83 445 106 462 107 475 97 517 83 496 105 507 122 540 118Z"/>
    <path d="M0 288V236L31 220 47 231 28 251 70 234 81 250 142 215 163 220 123 252 136 262 91 288ZM540 288V232L495 229 482 251 453 248 421 277 426 288Z"/>
    <path d="M188 45l23 -11 2 10 -12 11ZM163 247l22 -20 9 6 -10 15ZM371 69l18 -4 -14 18 -18 -2ZM404 83l17 9 -15 11 -12 -9Z"/>
  </g>
  <path d="M45 182H498" stroke="#98b9b2" stroke-dasharray="5 6"/>
  <g class="ferryTrack">
    <path d="M290 182L321 104" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="6 5"/>
    <circle cx="321" cy="104" r="10" fill="none" stroke="currentColor" stroke-width="2"/>
    <circle cx="321" cy="104" r="4"/>
    <text x="333" y="136">Linden Roads</text>
  </g>
  <g class="freeTrack">
    <path d="M290 182H45" stroke="currentColor" stroke-width="3" stroke-dasharray="6 5"/>
    <text x="100" y="159">West Sound</text>
  </g>
  <path d="M45 171v22M498 171v22" stroke="#e3f4e9" stroke-width="3"/>
  <circle cx="290" cy="182" r="7" fill="#fff"/>
  <text x="290" y="213" text-anchor="middle" font-weight="700">HMS Sable</text>
  <text x="28" y="161">West</text><text x="468" y="161">East</text>
  <text x="237" y="42">North Haven</text>
  <path d="M29 42l-8 19 8 -5 8 5Z" fill="#fff"/>
  <text x="29" y="33" text-anchor="middle">N</text>
  <text x="290" y="268" text-anchor="middle" class="chartNote">SCHEMATIC · NOT TO SCALE</text>
</svg>`

export function patrolBoard(show,name,onSail,onBack){
  show('First patrol',`
    <div id="patrolBoard">
      <div class="captainIdentity">
        <strong>Commander <bdi id="captainDisplay"></bdi></strong>
        <span>Royal Navy · HMS Sable</span>
        <button id="editCaptain">Edit name</button>
      </div>
      <div class="departureLayout">
        <section>
          <div class="captainStamp">${theatre}</div>
          ${chart}
          <div class="captainDate">${date}</div>
          <p><b>06:00</b> · Ferry Morrow requests a passenger transfer at Linden Roads.</p>
          <p><b>06:20</b> · Storm forecast for North Haven.</p>
        </section>
        <section class="patrolOptions">
          <div class="captainStamp">Preview orders</div>
          <div class="patrolPair">
            <button data-patrol="ferry">Ferry request</button>
            <button data-patrol="free">Free patrol</button>
          </div>
          <div id="patrolBrief" aria-live="polite" aria-atomic="true"></div>
          <p>If you miss the transfer, relief vessel Lark may cover it and miss its next sailing.</p>
          <p><b>15–35 min away</b> · East exit 6.7 km, West 8 km. Start paused at sea. Press Esc to save.</p>
          <button id="sailPatrol" class="sail"></button>
        </section>
      </div>
    </div>`,'Back',false,'captain')
  const board=document.getElementById('patrolBoard')
  document.getElementById('captainDisplay').textContent=name
  document.getElementById('editCaptain').onclick=()=>onBack()
  const options=board.querySelectorAll('[data-patrol]')
  const sail=document.getElementById('sailPatrol')
  function preview(choice){
    board.dataset.preview=choice
    for(const option of options)option.setAttribute('aria-pressed',option.dataset.patrol===choice)
    const ferry=choice==='ferry'
    document.getElementById('patrolBrief').innerHTML=ferry?
      '<strong>Arrive by 06:15 UTC</strong>Come within 400 m of Morrow for the transfer, 1 km east and 2.5 km north of departure. East exit selected.':
      '<strong>West Sound · No deadline</strong>Explore at your discretion. West exit selected. You can still help Morrow by 06:15 UTC.'
    sail.textContent=ferry?'Accept ferry request and sail':'Sail on free patrol'
    sail.onclick=()=>onSail(choice)
  }
  for(const option of options)option.onclick=()=>preview(option.dataset.patrol)
  preview('ferry')
  options[0].focus()
}
