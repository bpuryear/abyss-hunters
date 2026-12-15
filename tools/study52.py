"""Run from repository root with Python 3 and Pandoc. No network access."""
from pathlib import Path
import sys, base64, re, subprocess, html

source = Path("docs/gap51")
chapters = {
    'brief':'Current roadmap','cold-waters':'Cold Waters','sea-power':'Sea Power',
    'interface':'Desktop interface','world':'World and scale','decisions':'Decisions',
    'reset':'0.142 · Lost hold time','speed':'0.141 · Speed orders','boarding':'0.140 · Relief pilot',
    'launch-menu':'0.139 · Opening orders','drift':'0.138 · Underwater','fresh-watches':'0.137 · Fresh watches','pilot-choice':'0.136 · Pilot transfer','inspection':'0.135 · Live reports',
    'crew-window':'0.134 · Crew time','gale-dispatch':'0.133 · Gale dispatch','appointment':'0.132 · A different appointment','cost':'0.131 · Frame cost','sable':'0.130 · Sable','framing':'0.129 · Underwater framing','inspect-routes':'0.128 · Inspect routes','traffic-time':'0.127 · Passage timing','launch':'0.126 · First departure','steady-helm':'0.125 · Helm orders','shore':'0.124 · Shore relief','helm-choice':'0.123 · Compare routes','command':'0.122 · Helm','gale':'0.121 · Gale','repair':'0.120 · Repair run','scale':'0.118 · Scale','choice':'0.116 · Choose patrol','consequence':'0.115 · Consequences','watch':'0.112 · Sealed watch','return':'0.111 · Return pilot','sailing':'0.110 · Open ocean','after':'0.109 · Debrief','crew':'0.108 · Crew drill','exchange':'0.107 · Pilot exchange',
    'depth':'0.106 · Depth orders','history':'0.105 · Watch history','slots':'0.104 · Pilot slots',
    'bergen':'0.103 · Bergen','next':'0.102 · Relief','water':'0.102 · Water',
    'dispatch':'0.101 · Orders','priorities':'0.100 · Openings','routing':'0.99 · Routes',
    'prior':'Through 0.130','current':'0.96 · Findings','trial':'Passage trial','playthrough':'Walkthrough','roadmap':'Evidence archive'
}
sources = {}
images = {}
def link(match):
    name, path = match.groups()
    if path.startswith("https://"):
        return match.group()
    if path.endswith(".md") and path[:-3] in chapters:
        return f"[{name}](#{path[:-3]})"
    if path == "../evidence/core97/protocol.md" or (path.startswith("../evidence/") and path.endswith(".json")):
        assert (source/"../evidence").resolve() in (source/path).resolve().parents
        data=base64.b64encode((source/path).read_bytes()).decode()
        mime="text/plain" if path.endswith(".md") else "application/json"
        return f'<a download="{Path(path).name}" href="data:{mime};base64,{data}">{html.escape(name)}</a>'
    if path.endswith((".png",".jpg")):
        sources.setdefault(path,key)
        images.setdefault(path, "frame"+str(len(images)))
        return f"[{name}](#{images[path]})"
    return name+" ("+"\x60"+path+"\x60"+")"

output = ['''<!doctype html><html lang=en><meta charset=utf-8>
<title>ABYSS · Competitive review and design roadmap</title>
<style>
*{box-sizing:border-box}html{scroll-padding-top:82px}body{margin:0;background:#faf9f4;color:#193833;font:17px/1.6 system-ui}
nav{position:sticky;top:0;background:#102d30;display:flex;flex-wrap:wrap;justify-content:center;padding:14px;gap:10px 16px;font-size:14px}
nav a{color:#e1eee5;text-decoration:none}nav a:hover{color:#ffcd84}a{color:#076961;text-underline-offset:4px}
main{max-width:1160px;margin:auto;padding:3vw}p,ol,ul{max-width:84ch}h1,h2{font:normal 32px/1.16 Georgia;margin:1.3em 0 .6em}h2{font-size:25px}
article>h1:first-of-type{font-size:44px;margin-top:.45em}article{padding:36px 0;border-bottom:1px solid #97b2a9}
small{font:600 13px monospace;color:#986124;letter-spacing:.12em}table{border-collapse:collapse;width:100%;font-size:15px;line-height:1.5}
th,td{text-align:left;vertical-align:top;padding:14px;border-bottom:1px solid #cad6cf}th{background:#16383b;color:white}tr:nth-child(even){background:#edf1eb}
td:first-child{min-width:150px;font-weight:600}code,pre{font-size:14px;overflow-wrap:anywhere;white-space:pre-wrap}
img{width:100%;display:block;margin:.8em 0 2em}figure{margin:48px 0}figcaption{font-size:14px}
@media print{nav{display:none}article{break-before:page}tr,figure{break-inside:avoid}}
html{scroll-padding-top:24px}
nav{position:fixed;inset:0 auto 0 0;width:238px;display:block;padding:26px 16px;overflow:auto}
nav a{display:block;padding:5px 12px;border-left:2px solid transparent}
nav a[aria-current],nav a:hover{border-color:#ffc677;color:#ffe4b3;background:#ffffff0e}
nav strong,nav small{display:block;color:#e5c68e;margin:21px 12px 8px}
nav strong{font:normal 25px Georgia;color:white;margin-top:0}
main{margin:0 auto 0 238px;max-width:1320px;padding:12px 4vw}
article{padding:22px 0 42px}
article>h1:first-of-type{font-size:40px;max-width:32ch}
#brief>p:first-of-type{font:21px/1.5 Georgia;border-left:3px solid #b97d2a;padding-left:20px}
th,td{padding:10px 12px}
figure{scroll-margin-top:12px}
dialog{background:#102d30;color:white;width:96vw;max-width:1520px;max-height:96vh;padding:12px;border:none}
dialog::backdrop{background:#061011dd}dialog img{max-height:83vh;object-fit:contain;margin:8px auto 0}
dialog button{background:#f8f2df;color:#102d30;padding:7px 15px;border:0;margin-right:14px;font:600 14px system-ui;cursor:pointer}
dialog span{font:14px monospace}
#comparison{background:#102d30;color:#e4f4f0;max-width:690px;margin:20px 0;padding:14px}
#comparison label{margin-right:20px;font:15px system-ui}
#comparison select{font:600 14px system-ui;padding:5px 8px;margin-left:6px}
#comparison img{margin:12px 0 0;max-width:640px}
@media print{main{margin:0}dialog{display:none}}
</style><nav aria-label="Study chapters"><strong>Project Abyss</strong>''']
for n,(k,v) in enumerate(chapters.items()):
    if n in (0,6,48):
        output.append('<small>'+{0:'STUDY · 0.142',6:'PLAYTESTS',48:'EARLIER WORK'}[n]+'</small>')
    output.append(f'<a href="#{k}">{v}</a>')
output.append('<a href="#captures">Captures</a></nav><main>')
for n, (key,title) in enumerate(chapters.items(),1):
    md = (source/(key+".md")).read_text()
    md = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', link, md)
    rendered = subprocess.check_output(["pandoc","-f","gfm","-t","html5","--id-prefix",key+"-"],input=md,text=True)
    rendered = rendered.replace('href="#'+key+'-', 'href="#')
    if key=='drift':
        folder=source.parent/'evidence/core138'
        video=base64.b64encode((folder/'motion.mp4').read_bytes()).decode()
        audio=base64.b64encode((folder/'audio/depth.wav').read_bytes()).decode()
        rendered=rendered.replace('</h1>',f'</h1><video aria-label="Stopped and moving at 38 metres" style="width:100%" controls muted loop src="data:video/mp4;base64,{video}"></video>',1)
        rendered=rendered.replace('Listen for the change',f'<audio aria-label="Trim sound" controls src="data:audio/wav;base64,{audio}"></audio></p><p>Listen for the change',1)
    if key=='scale':
        controls="""<section id="comparison" aria-label="Compare still frames">
        <label>View<select id="edition"><option value="G2">Bergen · close</option><option value="G3">Puffin · close</option><option value="old">Formation · 0.116</option><option value="desktop">Formation · 0.117</option></select></label>
        <label>Clock<select id="second"><option value="0">03:06</option><option value="10">03:16</option></select></label>
        <img loading="lazy" alt="Formation comparison"></section>"""
        rendered=rendered.replace('</h1>','</h1>'+controls,1)
    output.append(f'<article id="{key}"><small>ABYSS &nbsp; / &nbsp; {n:02} &nbsp; / &nbsp; {title.upper()}</small>{rendered}</article>')
output.append('<h1 id="captures">Abyss captures</h1>')
for path, anchor in images.items():
    embed=any(f'core{n}/' in path for n in (117,118,138,139,140,141,142))
    if '--linked' in sys.argv and not embed:
        url=html.escape(str((source/path).resolve().relative_to(Path.cwd().parent)))
    else:
        data=base64.b64encode((source/path).read_bytes()).decode()
        kind='jpeg' if path.endswith('.jpg') else 'png'
        url=f'data:image/{kind};base64,{data}'
    output.append(f'<figure id="{anchor}"><figcaption>{html.escape(path)} · <a href="#{sources[path]}">{chapters[sources[path]]}</a></figcaption><img loading="lazy" alt="{html.escape(path)}" src="{url}"></figure>')
output.append('''</main><dialog aria-label="Capture"><button>Close · Esc</button><span></span><img alt="Game capture"></dialog>
<script>
const comparison=document.getElementById('comparison')
function compare(){
 const version=document.getElementById('edition')
 const clock=document.getElementById('second')
 const base=version.value.startsWith('G')?'core118/'+version.value+'/sea-':'core117/'+version.value+'/view-'
 const path='../evidence/'+base+clock.value+'.jpg'
 const image=comparison.querySelector('img')
 image.src=document.querySelector('figure img[alt="'+path+'"]').src
 image.alt='Convoy #371 · '+version.selectedOptions[0].text+' at '+clock.selectedOptions[0].text
}
comparison.onchange=compare
compare()
const viewer=document.querySelector('dialog')
viewer.querySelector('button').onclick=()=>viewer.close()
document.querySelectorAll('article a[href^="#frame"]').forEach(link=>{
  link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey)return
    event.preventDefault()
    const figure=document.getElementById(link.hash.slice(1))
    viewer.querySelector('img').src=figure.querySelector('img').src
    viewer.querySelector('span').textContent=link.textContent+' · '+figure.querySelector('figcaption a').textContent
    viewer.showModal()
  })
})
const links=[...document.querySelectorAll('nav a')]
const sections=links.map(link=>document.getElementById(link.hash.slice(1)))
let active
function highlight(){
 const current=links[Math.max(0,sections.findLastIndex(node=>node.getBoundingClientRect().top<100))]
 if(current===active)return
 active?.removeAttribute('aria-current')
 active=current
 current.setAttribute('aria-current','location')
 const nav=current.parentElement
 if(current.offsetTop<nav.scrollTop||current.offsetTop+current.offsetHeight>nav.scrollTop+nav.clientHeight)
   nav.scrollTop=current.offsetTop-nav.clientHeight/2
}
addEventListener('scroll',highlight,{passive:true})
highlight()
</script></html>''')
page = ''.join(output)
for target in re.findall('href="#([^"]+)"',page):
    assert f'id="{target}"' in page, target
Path('../Abyss-Study-0.142.html').write_text(page)
print(len(chapters),"chapters",len(images),"captures")
