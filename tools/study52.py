"""Run from repository root with Python 3 and Pandoc. No network access."""
from pathlib import Path
import base64, re, subprocess, html

source = Path("docs/gap51")
chapters = dict(bergen="Bergen",next="Next decision",water="Water",dispatch="Orders",priorities="Priorities",routing="Route test",current="Findings",roadmap="Roadmap", **{"cold-waters":"Cold Waters","sea-power":"Sea Power"},
                interface="Interface", playthrough="Walkthrough", decisions="Decisions",
                world="World", trial="Passage trial")
images = {}
# Preserve the previous edition's frame numbers for its historical plates.
historical = {}

def link(match):
    name, path = match.groups()
    if path.startswith("https://"):
        return match.group()
    if path.endswith(".md") and path[:-3] in chapters:
        return f"[{name}](#{path[:-3]})"
    if path == "../evidence/core97/protocol.md" or (path.startswith(("../evidence/core96/", "../evidence/core97/", "../evidence/core99/", "../evidence/core100/", "../evidence/core101/", "../evidence/core102/", "../evidence/core103/")) and path.endswith(".json")):
        data=base64.b64encode((source/path).read_bytes()).decode()
        mime="text/plain" if path.endswith(".md") else "application/json"
        return f'<a download="{Path(path).name}" href="data:{mime};base64,{data}">{html.escape(name)}</a>'
    if path.endswith((".png",".jpg")):
        if not path.startswith("../evidence/core103/"):
            historical.setdefault(path, "frame"+str(len(historical)))
            return f"[{name}](Abyss-Study-0.102.html#{historical[path]})"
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
</style><nav>''']
output.extend(f'<a href="#{k}">{v}</a>' for k,v in chapters.items())
output.append('<a href="#captures">Captures</a></nav><main>')
for n, (key,title) in enumerate(chapters.items(),1):
    md = (source/(key+".md")).read_text()
    md = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', link, md)
    rendered = subprocess.check_output(["pandoc","-f","gfm","-t","html5","--id-prefix",key+"-"],input=md,text=True)
    rendered = rendered.replace('href="#'+key+'-', 'href="#')
    output.append(f'<article id="{key}"><small>ABYSS &nbsp; / &nbsp; {n:02} &nbsp; / &nbsp; {title.upper()}</small>{rendered}</article>')
output.append('<h1 id="captures">Abyss captures</h1>')
for path, anchor in images.items():
    data = base64.b64encode((source/path).read_bytes()).decode()
    kind='jpeg' if path.endswith('.jpg') else 'png'
    output.append(f'<figure id="{anchor}"><figcaption>{html.escape(path)} · <a href="#roadmap">Roadmap</a></figcaption><img loading="lazy" alt="{html.escape(path)}" src="data:image/{kind};base64,{data}"></figure>')
output.append("</main></html>")
page = ''.join(output)
for target in re.findall('href="#([^"]+)"',page):
    assert f'id="{target}"' in page, target
Path('../Abyss-Study-0.103.html').write_text(page)
print(len(chapters),"chapters",len(images),"captures")
