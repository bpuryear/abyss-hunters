"""Build a self-contained desktop study with Pandoc 3."""
from pathlib import Path
import os, base64, re, html, subprocess
root=Path(__file__).resolve().parents[1]
os.chdir(root/'docs/gap51')
def render(path):
    return subprocess.check_output(['pandoc',path,'-t','html5','--wrap=none'],text=True)
body=render('brief.md')
def image(m):
    return 'src="data:image/jpeg;base64,'+base64.b64encode(Path(m[1]).read_bytes()).decode()+'"'
body=re.sub('src="([^"]+)"',image,body)
extra=''
for key,file,name in [('cold','cold-waters.md','Cold Waters'),('sea','sea-power.md','Sea Power')]:
    section=render(file)
    section=re.sub(r'<a [^>]*>(.*?)</a>',r'\1',section,flags=re.S)
    section=re.sub(' id="[^"]+"','',section)
    extra+=f'<section id="{key}"><a href="#top">↑ Roadmap</a><h2>Archive / {name}</h2>'+section.replace('<h1','<h3').replace('</h1>','</h3>')+'</section>'
    body=body.replace(f'href="{file}"',f'href="#{key}"')
body=body.replace('href="../evidence/audit144/standard.json"','href="#data"')
body=re.sub(r'<a href="(?!#|https:)([^"]+)">(.*?)</a>',r'<span title="Repository · \1">\2</span>',body,flags=re.S)
extra+='<section id="data"><a href="#top">↑ Roadmap</a><h2>128 starts / raw results</h2><pre>'+html.escape(Path('../evidence/audit144/standard.json').read_text())+'</pre></section>'
nav=''.join(f'<a href="#{key}">{name}</a>' for key,name in re.findall('<h2 id="([^"]+)">[0-9]+ / (.*?)</h2>',body))
page='''<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Project Abyss / Encounter review</title>
<style>
*{box-sizing:border-box}body{background:#101e28;color:#e5ece9;margin:0;font:17px/1.57 system-ui}
nav{position:fixed;width:245px;top:0;height:100%;padding:50px 22px;background:#0a151e;overflow:auto}
nav b,figcaption,h1+p{font:14px/1.6 monospace;color:#efbe7a}nav a{display:block;margin:18px 0;font-size:15px;text-decoration:none}
main{margin-left:245px;padding:58px 6vw 160px;max-width:1370px}h1,h2,h3{line-height:1.15;letter-spacing:-.025em}
h1{font:normal clamp(52px,5vw,82px)/1.05 Georgia;margin:0;max-width:19ch}h1+p+p{font:24px/1.5 Georgia;color:#c8dbdf}
h2{padding-top:32px;border-top:1px solid #51636b;margin:52px 0 24px;font-size:32px}p,li{max-width:80ch}li{margin-bottom:16px}h3{margin-top:38px;color:#efbe7a}
a{color:#8adacb}a:hover{color:white}figure{margin:32px 0 12px}img{width:100%}table{border-collapse:collapse;width:100%;font-size:16px}
th,td{text-align:left;vertical-align:top;padding:14px;border-bottom:1px solid #41505b}th{color:#8adacb;background:#172e3c}col{width:auto!important}td:first-child{width:19%;font-weight:600}section{padding-top:64px}pre{columns:2;font-size:14px;white-space:pre-wrap}code{color:#efbe7a}
@media print{nav{display:none}main{margin:0;padding:0}*{color:black!important;background:white!important}tr,figure{break-inside:avoid}}
</style><body><nav><b>PROJECT ABYSS<br>DESIGN REVIEW / 144</b>'''+nav+'''<hr><a href="#cold">Cold Waters notes</a><a href="#sea">Sea Power notes</a><a href="#data">Raw results</a></nav><main id="top">'''+body+extra+'</main></body></html>'
ids=re.findall(' id="([^"]+)"',page)
assert len(ids)==len(set(ids)) and set(re.findall('href="#([^"]+)"',page))<=set(ids)
assert page.count('src="data:image/jpeg')==2 and len(nav)>100
(root.parent/'Abyss-Roadmap-144.html').write_text(page)
