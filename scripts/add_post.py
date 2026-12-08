#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime, timezone
import zipfile,tempfile,shutil,json,sys,re,subprocess,html,hashlib
from urllib.parse import urlsplit, urlunsplit
from tsil_social import apply_social_to_reading

ROOT=Path(__file__).resolve().parents[1]
READINGS=ROOT/"readings"
DATA=ROOT/"data"/"readings.json"
HOME=ROOT/"maquina-del-error"/"index.html"
SITEMAP=ROOT/"sitemap.xml"
DOMAIN="https://thesomaticimagelab.kurtwespyianatos.com"
CARRY_NOTE_ES='Estas preguntas condensan las tensiones entre el texto leído y su Máquina de Error. Dialogan entre sí, avanzan o retroceden hacia readings de distintos autores y heredan contaminaciones previas para abrir preguntas que sin el error no aparecerían.'
CARRY_NOTE_EN='These questions condense the tensions between the reading and its Error Machine. They speak to one another, move forward or backward across readings by different authors, and inherit previous contaminations to open questions that would not appear without error.'
FLOW_STYLE_ID="tsil-carry-flow-v4"
ERROR_MACHINE_INTRO_ES="La Máquina de Error fuerza una colisión entre el texto leído y una palabra ajena. No busca explicar mejor: busca producir una falla que abra otra pregunta sobre la imagen."
ERROR_MACHINE_INTRO_EN="The Error Machine forces a collision between the text being read and an external word. It does not seek a better explanation: it produces a failure that opens another question about the image."
FLOW_CSS=r"""
<style id="tsil-carry-flow-v4">
.carry-rule{
  margin:10px 0 18px;
  max-width:760px;
  font-size:11px;
  line-height:1.45;
  letter-spacing:.02em;
  color:var(--muted);
}
.reading-nav{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:12px;
  margin-top:16px;
}
.reading-nav a,
.reading-nav .nav-block{
  min-height:126px;
  padding:14px;
  border:1px solid var(--line);
  color:inherit;
  text-decoration:none;
  display:flex;
  flex-direction:column;
  justify-content:space-between;
}
.reading-nav a:hover{border-color:var(--orange)}
.reading-nav .next{text-align:right}
.nav-label{
  font-size:10px;
  line-height:1.35;
  letter-spacing:.08em;
  text-transform:uppercase;
  color:var(--muted);
}
.nav-q{
  margin-top:20px;
  font-size:15px;
  line-height:1.28;
  letter-spacing:-.01em;
  text-transform:none;
}
.nav-block.pending{border-style:dashed}
.nav-block.start .nav-q{
  color:var(--muted);
  font-size:13px;
}
.carry-source{display:none!important}
@media(max-width:600px){
  .reading-nav{grid-template-columns:1fr}
  .reading-nav .next{text-align:left}
}
</style>
"""


RANDOM_CSS="""
.random-start{
  margin:0 0 18px;display:flex;align-items:center;justify-content:space-between;
  gap:20px;padding:15px 0;border-top:1px solid var(--ink);border-bottom:1px solid var(--line)
}
.random-start button{
  border:0;background:none;padding:0;color:var(--ink);font:inherit;
  font-size:clamp(20px,2.2vw,29px);line-height:1.15;letter-spacing:-.025em;
  cursor:pointer;text-align:left
}
.random-start button:hover{color:var(--orange)}
.random-start .random-arrow{font-size:28px;transform:rotate(-7deg)}
"""
RANDOM_JS="""<script id="tsil-random-start">
window.tsilRandomReading=function(){
  const cards=Array.from(document.querySelectorAll('a.post-card'));
  if(!cards.length)return;
  const card=cards[Math.floor(Math.random()*cards.length)];
  window.location.href=card.getAttribute('href');
};
</script>"""

def die(msg):
    print("\n"+msg+"\n")
    raise SystemExit(1)

def slugify(s):
    s=s.translate(str.maketrans("áéíóúüñÁÉÍÓÚÜÑ","aeiouunAEIOUUN")).lower().strip()
    return re.sub(r"-+","-",re.sub(r"[^a-z0-9]+","-",s)).strip("-")


def normalize_internal_index_links(page):
    """Use clean directory URLs in anchors while keeping index.html on disk."""
    def replace(match):
        prefix, quote, href = match.groups()
        parsed = urlsplit(href)
        if parsed.scheme and parsed.scheme not in ("http", "https"):
            return match.group(0)
        if parsed.netloc and parsed.netloc != urlsplit(DOMAIN).netloc:
            return match.group(0)
        path = parsed.path
        if not path.endswith("index.html"):
            return match.group(0)
        clean_path = path[:-len("index.html")] or "./"
        clean = urlunsplit((parsed.scheme, parsed.netloc, clean_path, parsed.query, parsed.fragment))
        return prefix + quote + clean + quote

    return re.sub(
        r'(<a\b[^>]*\bhref\s*=\s*)(["\'])([^"\']+)\2',
        replace,
        page,
        flags=re.I,
    )

def unpack(src):
    p=Path(src).expanduser().resolve()
    if not p.exists(): die("ERROR: no encuentro "+str(p))
    if p.is_dir(): return p,None
    if p.suffix.lower()!=".zip": die("ERROR: selecciona un ZIP de post.")
    t=Path(tempfile.mkdtemp(prefix="tsil_post_"))
    with zipfile.ZipFile(p) as z: z.extractall(t)
    manifests=list(t.rglob("manifest.json"))
    if not manifests: die("ERROR: falta manifest.json")
    return manifests[0].parent,t

def render_card(it):
    n=f'{int(it["number"]):03d}'
    return f"""<a class="post-card" href="../readings/{html.escape(it["slug"])}/">
  <div class="post-number">{n}</div>
  <div>
    <h2 class="post-title" data-copy="es">{html.escape(it["title_es"])}</h2>
    <h2 class="post-title" data-copy="en">{html.escape(it["title_en"])}</h2>
    <div class="post-author">{html.escape(it["author"])}</div>
    <div class="post-meta">
      <span data-inline="es">lectura / umbral /</span>
      <span data-inline="en">reading / threshold /</span>
      <span class="error-pill" data-inline="es">error forzado: {html.escape(it["error_es"])}</span>
      <span class="error-pill" data-inline="en">forced error: {html.escape(it["error_en"])}</span>
    </div>
  </div>
  <div class="post-arrow">→</div>
</a>"""

def update_home(items):
    s=HOME.read_text(encoding="utf-8")
    if ".random-start{" not in s:
        s=s.replace("</style>",RANDOM_CSS+"\n</style>",1)
    if 'id="tsil-random-start"' not in s:
        s=s.replace("</body>",RANDOM_JS+"\n</body>",1)
    cards="\n".join(render_card(x) for x in sorted(items,key=lambda x:int(x["number"]),reverse=True))
    if "<!-- POSTS_START -->" in s:
        s=re.sub(r'<!-- POSTS_START -->.*?<!-- POSTS_END -->','<!-- POSTS_START -->\n'+cards+'\n<!-- POSTS_END -->',s,flags=re.S)
    else:
        ms=list(re.finditer(r'<a class="post-card".*?</a>',s,re.S))
        if not ms: die("ERROR: no encuentro la lista de posts en home.")
        s=s[:ms[0].start()]+"<!-- POSTS_START -->\n"+cards+"\n<!-- POSTS_END -->"+s[ms[-1].end():]
    s=re.sub(r'\s*<div class="random-start".*?</div>\s*(?=<!-- POSTS_START -->)','\n',s,flags=re.S)
    rb="""<div class="random-start">
  <button type="button" onclick="tsilRandomReading()">
    <span data-inline="es">empezar en cualquier parte</span>
    <span data-inline="en">start anywhere</span>
  </button>
  <div class="random-arrow">↝</div>
</div>
"""
    s=s.replace("<!-- POSTS_START -->",rb+"\n<!-- POSTS_START -->",1)
    HOME.write_text(normalize_internal_index_links(s),encoding="utf-8")

def strip_tags(s):
    return re.sub(r'<[^>]+>','',s).strip()

def own_carry(page):
    # Canonical design: the last visible nav-q is the outgoing question.
    es_all=re.findall(r'<div class="nav-q" data-copy="es">(.*?)</div>',page,re.S)
    en_all=re.findall(r'<div class="nav-q" data-copy="en">(.*?)</div>',page,re.S)
    if es_all and en_all:
        return strip_tags(es_all[-1]),strip_tags(en_all[-1])

    # Compatibility with older versions.
    for cls in ("carry-source","carry"):
        es=re.search(rf'<div class="{cls}" data-copy="es">(.*?)</div>',page,re.S)
        en=re.search(rf'<div class="{cls}" data-copy="en">(.*?)</div>',page,re.S)
        if es and en:
            return strip_tags(es.group(1)),strip_tags(en.group(1))

    es_all=re.findall(r'<div class="carry-question" data-copy="es">(.*?)</div>',page,re.S)
    en_all=re.findall(r'<div class="carry-question" data-copy="en">(.*?)</div>',page,re.S)
    if es_all and en_all:
        return strip_tags(es_all[-1]),strip_tags(en_all[-1])

    return None,None

def ensure_css(page):
    # Limpia artefactos literales "\\n" que versiones anteriores del
    # publicador insertaron dentro de <head>. En HTML esos caracteres
    # podían terminar renderizados al comienzo visible de la página.
    head_end=page.find("</head>")
    if head_end!=-1:
        head=page[:head_end].replace("\\n","")
        page=head+page[head_end:]

    # Remove an older canonical carry style and install the definitive
    # version at the end of <head>, now using a REAL line break.
    page=re.sub(
        r'<style id="tsil-carry-flow-v4">.*?</style>\s*',
        '',
        page,
        flags=re.S
    )
    if "</head>" in page:
        page=page.replace("</head>",FLOW_CSS+"\n</head>",1)
    else:
        page=page.replace("</style>",FLOW_CSS+"\n",1)
    return page

def ensure_error_machine_intro(page):
    if 'class="error-machine-intro"' in page:
        return page

    pattern=(
        r'(?P<titles><div class="section-title" data-copy="es">máquina de error</div>\s*'
        r'<div class="section-title" data-copy="en">error machine</div>\s*)'
        r'(?P<card><div class="error-card">.*?</div>)'
        r'(?P<tail>\s*</section>\s*<div class="reject")'
    )
    intro=(
        '<div class="error-machine-content" style="display:grid;gap:14px">\n'
        '  <div class="error-machine-intro" style="max-width:760px;color:#fff;font-size:12px;line-height:1.45;letter-spacing:.02em">\n'
        f'    <div data-copy="es">{ERROR_MACHINE_INTRO_ES}</div>\n'
        f'    <div data-copy="en">{ERROR_MACHINE_INTRO_EN}</div>\n'
        '  </div>\n'
    )
    page,count=re.subn(
        pattern,
        lambda m:m.group("titles")+intro+m.group("card")+'\n</div>'+m.group("tail"),
        page,
        count=1,
        flags=re.S
    )
    if not count:
        print("AVISO: no encontré sección MÁQUINA DE ERROR")
    return page

def carry_section(own_es,own_en,prev,nxt,prev_es,prev_en):
    if prev:
        left=f"""<a class="prev" href="../{html.escape(prev["slug"])}/">
  <div>
    <div class="nav-label" data-copy="es">← viene de {int(prev["number"]):03d} · {html.escape(prev["author"])}</div>
    <div class="nav-label" data-copy="en">← comes from {int(prev["number"]):03d} · {html.escape(prev["author"])}</div>
    <div class="nav-q" data-copy="es">{html.escape(prev_es)}</div>
    <div class="nav-q" data-copy="en">{html.escape(prev_en)}</div>
  </div>
</a>"""
    else:
        left="""<div class="nav-block start">
  <div>
    <div class="nav-label" data-copy="es">inicio de la cadena</div>
    <div class="nav-label" data-copy="en">start of the chain</div>
    <div class="nav-q" data-copy="es">Esta lectura produce la primera pregunta de arrastre.</div>
    <div class="nav-q" data-copy="en">This reading produces the first carry question.</div>
  </div>
</div>"""

    if nxt:
        right=f"""<a class="next" href="../{html.escape(nxt["slug"])}/">
  <div>
    <div class="nav-label" data-copy="es">va hacia {int(nxt["number"]):03d} · {html.escape(nxt["author"])} →</div>
    <div class="nav-label" data-copy="en">goes to {int(nxt["number"]):03d} · {html.escape(nxt["author"])} →</div>
    <div class="nav-q" data-copy="es">{html.escape(own_es)}</div>
    <div class="nav-q" data-copy="en">{html.escape(own_en)}</div>
  </div>
</a>"""
    else:
        right=f"""<div class="nav-block next pending">
  <div>
    <div class="nav-label" data-copy="es">hacia el próximo texto →</div>
    <div class="nav-label" data-copy="en">toward the next text →</div>
    <div class="nav-q" data-copy="es">{html.escape(own_es)}</div>
    <div class="nav-q" data-copy="en">{html.escape(own_en)}</div>
  </div>
</div>"""

    return f"""<section class="grid">
  <div class="section-title" data-copy="es">arrastre</div>
  <div class="section-title" data-copy="en">carry</div>

  <div>
    <div class="carry-rule" data-copy="es">{CARRY_NOTE_ES}</div>
    <div class="carry-rule" data-copy="en">{CARRY_NOTE_EN}</div>

    <div class="reading-nav">
      {left}
      {right}
    </div>
  </div>
</section>"""

def rebuild_carry_flow(items):
    seq=sorted(items,key=lambda x:int(x["number"]))
    questions={}
    # First collect each post's own outgoing question before replacing markup.
    for it in seq:
        p=READINGS/it["slug"]/"index.html"
        if not p.exists(): continue
        page=p.read_text(encoding="utf-8")
        es,en=own_carry(page)
        if es and en: questions[it["slug"]]=(es,en)
    # Then rebuild every carry section.
    for i,it in enumerate(seq):
        p=READINGS/it["slug"]/"index.html"
        if not p.exists(): continue
        page=ensure_error_machine_intro(ensure_css(p.read_text(encoding="utf-8")))
        own_es,own_en=questions.get(it["slug"],("",""))
        if not own_es: continue
        prev=seq[i-1] if i>0 else None
        nxt=seq[i+1] if i+1<len(seq) else None
        if prev:
            prev_es,prev_en=questions.get(prev["slug"],("",""))
        else:
            prev_es,prev_en="",""
        new=carry_section(own_es,own_en,prev,nxt,prev_es,prev_en)
        pattern=(r'<section class="grid">\s*'
                 r'<div class="section-title" data-copy="es">(?:arrastre|arrastrar al próximo texto)</div>\s*'
                 r'<div class="section-title" data-copy="en">(?:carry|carry into the next text)</div>'
                 r'.*?</section>')
        if re.search(pattern,page,re.I|re.S):
            page=re.sub(pattern,new,page,count=1,flags=re.I|re.S)
        else:
            print("AVISO: no encontré sección ARRASTRE en",it["slug"])
        p.write_text(normalize_internal_index_links(page),encoding="utf-8")

def _applescript_escape(s):
    return str(s).replace("\\","\\\\").replace('"','\\"').replace("\n","\\n")

def confirm_update(old,m):
    num=f'{int(old["number"]):03d}'
    msg=(
        f'{num} ya existe.\n\n'
        f'{m["author"]}\n{m["title_en"]}\n\n'
        '¿Quieres actualizar este post manteniendo su número y su URL?'
    )
    script=(
        'display dialog "'+_applescript_escape(msg)+'" '
        'buttons {"Cancelar","Actualizar"} '
        'default button "Actualizar" cancel button "Cancelar" '
        'with title "The Somatic Image Lab"'
    )
    r=subprocess.run(
        ["/usr/bin/osascript","-e",script],
        capture_output=True,text=True
    )
    return r.returncode==0 and "Actualizar" in r.stdout

def update_sitemap(items=None):
    """Generate the sitemap from the HTML actually published in the site.

    This keeps static pages (not only readings) discoverable and means a new
    reading is included automatically when the normal publish workflow runs.
    Backups and local preview folders are intentionally excluded.
    """
    items = items or json.loads(DATA.read_text(encoding="utf-8"))
    public_paths = [ROOT / "index.html", HOME, ROOT / "residencia" / "index.html"]
    public_paths.extend(
        READINGS / item["slug"] / "index.html"
        for item in sorted(items, key=lambda value: int(value["number"]))
    )

    urls=[]
    for html_path in public_paths:
        if not html_path.exists():
            continue
        relative=html_path.relative_to(ROOT)
        if relative.parent == Path("."):
            url=DOMAIN+"/"
        else:
            url=DOMAIN+"/"+relative.parent.as_posix()+"/"
        status=subprocess.run(
            ["git", "status", "--porcelain", "--", relative.as_posix()],
            cwd=ROOT, text=True, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
        )
        if status.returncode == 0 and status.stdout.strip():
            modified=datetime.now(timezone.utc).date().isoformat()
        else:
            history=subprocess.run(
                ["git", "log", "-1", "--format=%cs", "--", relative.as_posix()],
                cwd=ROOT, text=True, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
            )
            modified=history.stdout.strip()
            if not modified:
                modified=datetime.fromtimestamp(
                    html_path.stat().st_mtime, tz=timezone.utc
                ).date().isoformat()
        urls.append((url,modified))

    lines=[]
    for url,modified in urls:
        lines.append(
            "  <url>\n"
            f"    <loc>{url}</loc>\n"
            f"    <lastmod>{modified}</lastmod>\n"
            "  </url>"
        )

    SITEMAP.write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        +"\n".join(lines)
        +'\n</urlset>\n',encoding="utf-8")

def update_home_questions(items):
    """Regenerate the homepage question catalog from published reading metadata."""
    entries=[]
    for item in sorted(items,key=lambda value:int(value["number"]),reverse=True):
        page_path=READINGS/item["slug"]/"index.html"
        if not page_path.is_file():
            die(f"ERROR: falta el HTML del reading {int(item['number']):03d}.")
        page=page_path.read_text(encoding="utf-8")
        match=re.search(
            r'<script\b[^>]*\bid=["\']tsil-social-data["\'][^>]*>(.*?)</script>',
            page,flags=re.I|re.S
        )
        if not match:
            die(f"ERROR: el reading {int(item['number']):03d} no tiene sus metadatos de pregunta.")
        try:
            metadata=json.loads(match.group(1))
        except json.JSONDecodeError as error:
            die(f"ERROR: metadatos inválidos en reading {int(item['number']):03d}: {error}")
        question=metadata.get("ante",{})
        question_es=re.sub(r"\s+"," ",str(question.get("es","")).strip())
        question_en=re.sub(r"\s+"," ",str(question.get("en","")).strip())
        if not question_es or not question_en:
            die(f"ERROR: falta la pregunta en español o inglés del reading {int(item['number']):03d}.")
        entries.append({
            "id":f"{int(item['number']):03d}",
            "slug":item["slug"],
            "question":{"es":question_es,"en":question_en},
            "author":item["author"],
            "book":{"es":item["title_es"],"en":item["title_en"]}
        })

    catalog="// Generado por scripts/add_post.py desde los readings publicados.\n"
    catalog+="export const questions = "+json.dumps(entries,ensure_ascii=False,indent=2)+";\n"
    version=hashlib.sha256(catalog.encode("utf-8")).hexdigest()[:12]
    (ROOT/"prototipos"/"portada-3d"/"questions.js").write_text(catalog,encoding="utf-8")

    hero_path=ROOT/"prototipos"/"portada-3d"/"hero.js"
    hero=hero_path.read_text(encoding="utf-8")
    hero,hero_count=re.subn(
        r"(from\s+['\"]/prototipos/portada-3d/questions\.js)(?:\?v=[^'\"]*)?(['\"])",
        lambda match:match.group(1)+"?v="+version+match.group(2),
        hero,count=1
    )
    if hero_count!=1:
        die("ERROR: no encuentro la importación del catálogo en prototipos/portada-3d/hero.js.")
    hero_path.write_text(hero,encoding="utf-8")

    homepage_path=ROOT/"index.html"
    homepage=homepage_path.read_text(encoding="utf-8")
    latest=entries[0]
    fallback_updates=[
        (r'(<a\s+id="question-link"\s+href=")[^"]*(">)',
         lambda match:match.group(1)+"/readings/"+latest["slug"]+"/"+match.group(2)),
        (r'(<span\s+id="question-author">).*?(</span>)',
         lambda match:match.group(1)+html.escape(latest["author"])+match.group(2)),
        (r'(<cite\s+id="question-book">).*?(</cite>)',
         lambda match:match.group(1)+html.escape(latest["book"]["es"])+match.group(2)),
        (r'(<span\s+class="prompt"\s+id="question-prompt">).*?(</span>)',
         lambda match:match.group(1)+html.escape(latest["question"]["es"])+match.group(2)),
    ]
    for pattern,replacement in fallback_updates:
        homepage,updated=re.subn(pattern,replacement,homepage,count=1,flags=re.S)
        if updated!=1:
            die("ERROR: no puedo actualizar la pregunta inicial de respaldo en index.html.")
    homepage,home_count=re.subn(
        r'(<script\s+type="module"\s+src="/prototipos/portada-3d/hero\.js\?v=)[^"\s]+("></script>)',
        lambda match:match.group(1)+"home-"+version+match.group(2),
        homepage,count=1
    )
    if home_count!=1:
        die("ERROR: no encuentro el módulo de portada en index.html.")
    homepage_path.write_text(homepage,encoding="utf-8")
    print(f"PORTADA ACTUALIZADA ✓  Reading {entries[0]['id']} — pregunta bilingüe")


def update_readings_map(items):
    """Keep the image-led reading map in sync while preserving edited entries."""
    map_data_path=ROOT/"prototipos"/"mapa-readings-001-005"/"data.js"
    map_page_path=ROOT/"readings-map"/"index.html"
    map_script_path=ROOT/"readings-map"/"map.js"
    source=map_data_path.read_text(encoding="utf-8")
    match=re.search(r"export const readings\s*=\s*(\[.*\]);\s*$",source,re.S)
    if not match:
        die("ERROR: no puedo leer el catálogo actual del mapa de readings.")
    try:
        existing=json.loads(match.group(1))
    except json.JSONDecodeError as error:
        die(f"ERROR: el catálogo del mapa no es JSON válido: {error}")
    by_id={entry["id"]:entry for entry in existing}

    for item in sorted(items,key=lambda value:int(value["number"])):
        reading_id=f"{int(item['number']):03d}"
        page_path=READINGS/item["slug"]/"index.html"
        if not page_path.is_file():
            die(f"ERROR: falta el HTML del reading {reading_id} para el mapa.")
        page=page_path.read_text(encoding="utf-8")
        metadata_match=re.search(
            r'<script\b[^>]*\bid=["\']tsil-social-data["\'][^>]*>(.*?)</script>',
            page,flags=re.I|re.S
        )
        if not metadata_match:
            die(f"ERROR: el reading {reading_id} no tiene metadatos para el mapa.")
        try:
            metadata=json.loads(metadata_match.group(1))
        except json.JSONDecodeError as error:
            die(f"ERROR: metadatos inválidos en reading {reading_id}: {error}")
        ante=metadata.get("ante",{})
        description=metadata.get("description",{})
        if not all(str(value.get(language,"")).strip() for value in (ante,description) for language in ("es","en")):
            die(f"ERROR: falta pregunta o introducción bilingüe para el mapa en reading {reading_id}.")

        entry=by_id.get(reading_id)
        if entry is None:
            entry={
                "id":reading_id,
                "author":item["author"],
                "slug":item["slug"],
                "book":{"es":item["title_es"],"en":item["title_en"]},
                "es":{"question":ante["es"],"intro":description["es"]},
                "en":{"question":ante["en"],"intro":description["en"]},
                "auto":True
            }
            by_id[reading_id]=entry
        else:
            entry["author"]=item["author"]
            entry["slug"]=item["slug"]
            entry["book"]={"es":item["title_es"],"en":item["title_en"]}
            if entry.get("auto"):
                entry["es"]={"question":ante["es"],"intro":description["es"]}
                entry["en"]={"question":ante["en"],"intro":description["en"]}

    entries=sorted(by_id.values(),key=lambda value:int(value["id"]))
    catalog="// Preguntas editoriales del mapa; las nuevas lecturas se generan desde sus metadatos.\n"
    catalog+="export const readings = "+json.dumps(entries,ensure_ascii=False,indent=2)+";\n"
    version=hashlib.sha256(catalog.encode("utf-8")).hexdigest()[:12]
    map_data_path.write_text(catalog,encoding="utf-8")

    script=map_script_path.read_text(encoding="utf-8")
    script,script_count=re.subn(
        r"(from\s+['\"]\.\./prototipos/mapa-readings-001-005/data\.js)(?:\?v=[^'\"]*)?(['\"])",
        lambda result:result.group(1)+"?v="+version+result.group(2),
        script,count=1
    )
    if script_count!=1:
        die("ERROR: no encuentro el catálogo importado por readings-map/map.js.")
    map_script_path.write_text(script,encoding="utf-8")

    page=map_page_path.read_text(encoding="utf-8")
    latest=entries[-1]
    fallback_updates=[
        (r'(<div\s+class="index"\s+id="index">).*?(</div>)',
         lambda result:result.group(1)+latest["id"]+" / "+str(len(entries)).zfill(3)+result.group(2)),
        (r'(<span\s+class="range-number current"\s+id="range-current">).*?(</span>)',
         lambda result:result.group(1)+latest["id"]+result.group(2)),
        (r'(<span\s+class="range-number"\s+id="range-total">).*?(</span>)',
         lambda result:result.group(1)+str(len(entries)).zfill(3)+result.group(2)),
        (r'(<input\s+id="reading-range"\s+type="range"\s+min="0"\s+max=")\d+("\s+value=")\d+',
         lambda result:result.group(1)+str(len(entries)-1)+result.group(2)+str(len(entries)-1)),
        (r'(<span\s+id="author">).*?(</span>)',
         lambda result:result.group(1)+html.escape(latest["author"])+result.group(2)),
        (r'(<cite\s+id="book">).*?(</cite>)',
         lambda result:result.group(1)+html.escape(latest["book"]["es"])+result.group(2)),
        (r'(<h1\s+class="question"\s+id="question">).*?(</h1>)',
         lambda result:result.group(1)+html.escape(latest["es"]["question"])+result.group(2)),
        (r'(<p\s+class="intro"\s+id="intro">).*?(</p>)',
         lambda result:result.group(1)+html.escape(latest["es"]["intro"])+result.group(2)),
        (r'(<a\s+class="read-link"\s+id="read-link"\s+href=")[^"]*(")',
         lambda result:result.group(1)+"../readings/"+latest["slug"]+"/"+result.group(2)),
    ]
    for pattern,replacement in fallback_updates:
        page,updated=re.subn(pattern,replacement,page,count=1,flags=re.S)
        if updated!=1:
            die("ERROR: no puedo actualizar la lectura inicial de respaldo en el mapa.")
    page,page_count=re.subn(
        r'(<script\s+type="module"\s+src="\./map\.js\?v=)[^"\s]+("></script>)',
        lambda result:result.group(1)+"map-"+version+result.group(2),
        page,count=1
    )
    if page_count!=1:
        die("ERROR: no encuentro el módulo del mapa en readings-map/index.html.")
    map_page_path.write_text(page,encoding="utf-8")
    print(f"MAPA ACTUALIZADO ✓  {len(entries)} readings — {latest['id']} al inicio")

def batch_sort_key(src):
    name=Path(src).name
    m=re.search(r'POST[_ -]?(\d+)',name,re.I)
    if m:
        return (0,int(m.group(1)),name.casefold())
    return (1,0,name.casefold())

def main():
    sources=sys.argv[1:]
    if not sources:
        raw=input("Rutas de ZIPs, una por línea:\n").strip()
        sources=[x.strip().strip("'\"") for x in raw.splitlines() if x.strip()]

    if not sources:
        print("No se seleccionaron ZIPs.")
        raise SystemExit(2)

    # ZIPs named POST_013..., POST_014... are published in numeric order,
    # regardless of the order returned by Finder.
    sources=sorted(sources,key=batch_sort_key)

    packages=[]
    temps=[]
    actions=[]
    skipped=[]

    try:
        # Validate every package before changing the publication.
        required={"author","title_es","title_en","date","slug","error_es","error_en"}
        for src in sources:
            pkg,tmp=unpack(src)
            if tmp: temps.append(tmp)

            mf=pkg/"manifest.json"
            hp=pkg/"index.html"
            if not mf.exists() or not hp.exists():
                die("ERROR: paquete incompleto: "+Path(src).name)

            try:
                m=json.loads(mf.read_text(encoding="utf-8"))
            except Exception as e:
                die(f"ERROR en manifest.json de {Path(src).name}: {e}")

            missing=sorted(required-set(m.keys()))
            if missing:
                die(
                    "ERROR: faltan campos en "+Path(src).name+": "
                    +", ".join(missing)
                )

            packages.append({
                "src":src,
                "pkg":pkg,
                "manifest":m,
                "html_path":hp
            })

        items=json.loads(DATA.read_text(encoding="utf-8"))

        for pack in packages:
            src=pack["src"]
            m=pack["manifest"]
            hp=pack["html_path"]

            key=(m["author"].strip().casefold(),m["title_en"].strip().casefold())
            existing=None
            for old in items:
                if (
                    old["author"].strip().casefold(),
                    old["title_en"].strip().casefold()
                )==key:
                    existing=old
                    break

            if existing:
                num=int(existing["number"])
                slug=existing["slug"]

                if not confirm_update(existing,m):
                    skipped.append(
                        f'{num:03d} — {m["author"]} — {m["title_en"]}'
                    )
                    print(
                        f'\nOMITIDO {num:03d}: '
                        f'{m["author"]} — {m["title_en"]}\n'
                    )
                    continue

                mode="update"
                dest=READINGS/slug
                dest.mkdir(parents=True,exist_ok=True)

                page=normalize_internal_index_links(ensure_error_machine_intro(hp.read_text(encoding="utf-8")))
                page=re.sub(r'(lectura / )\d+',r'\g<1>'+f'{num:03d}',page)
                page=re.sub(r'(reading / )\d+',r'\g<1>'+f'{num:03d}',page)
                (dest/"index.html").write_text(page,encoding="utf-8")

                # Keep existing number, slug and original publication date.
                existing.update({
                    "author":m["author"],
                    "title_es":m["title_es"],
                    "title_en":m["title_en"],
                    "error_es":m["error_es"],
                    "error_en":m["error_en"]
                })
                if not existing.get("date"):
                    existing["date"]=m["date"]

            else:
                mode="add"
                num=max(int(x["number"]) for x in items)+1
                slug=f'{num:03d}-{slugify(m["slug"])}'
                dest=READINGS/slug
                dest.mkdir(parents=True,exist_ok=True)

                page=normalize_internal_index_links(ensure_error_machine_intro(hp.read_text(encoding="utf-8")))
                page=re.sub(r'(lectura / )\d+',r'\g<1>'+f'{num:03d}',page)
                page=re.sub(r'(reading / )\d+',r'\g<1>'+f'{num:03d}',page)
                (dest/"index.html").write_text(page,encoding="utf-8")

                items.append({
                    "number":num,
                    "slug":slug,
                    "author":m["author"],
                    "title_es":m["title_es"],
                    "title_en":m["title_en"],
                    "date":m["date"],
                    "error_es":m["error_es"],
                    "error_en":m["error_en"]
                })

            actions.append({
                "mode":mode,
                "number":num,
                "author":m["author"],
                "title":m["title_en"],
                "source":Path(src).name
            })

            verb="ACTUALIZADO" if mode=="update" else "CREADO"
            print(
                f'{num:03d} {verb} ✓  '
                f'{m["author"]} — {m["title_en"]}'
            )

        if not actions:
            print("\nNO HUBO POSTS PARA PUBLICAR.")
            raise SystemExit(2)

        # Rebuild everything only once for the whole batch.
        DATA.write_text(
            json.dumps(items,ensure_ascii=False,indent=2),
            encoding="utf-8"
        )
        update_home(items)
        rebuild_carry_flow(items)

        # Story + metadata + social images for created/updated posts.
        action_numbers={int(a["number"]) for a in actions}
        for it in items:
            if int(it["number"]) in action_numbers:
                print(f'SOCIAL {int(it["number"]):03d} ...')
                apply_social_to_reading(ROOT,it,generate=False)

        update_home_questions(items)
        update_readings_map(items)

        # Metadata changes are part of the HTML update, so generate lastmod
        # only after the final reading files have been written.
        update_sitemap(items)

        # Do not claim success if a new reading is missing from the public list,
        # the sitemap, metadata, or the link from the preceding reading.
        check_script=ROOT/"scripts"/"verify_reading_publish.py"
        for number in sorted({int(a["number"]) for a in actions}):
            result=subprocess.run([sys.executable,str(check_script),str(number)],cwd=ROOT)
            if result.returncode:
                die(f"ERROR: el paquete del reading {number:03d} quedó incompleto.")

        # Publication is a separate, explicit step after local review.

        print("\nLOTE PREPARADO LOCALMENTE ✓")
        print(f"PROCESADOS: {len(actions)}")
        if skipped:
            print(f"OMITIDOS: {len(skipped)}")
        print("ARRASTRE DOBLE ✓")
        print("HOME ✓")
        print("SITEMAP ✓")
        print("Sin commit ni push. Revisa el resultado local antes de publicar.")

        print("\nRESUMEN:")
        for a in actions:
            verb="actualizado" if a["mode"]=="update" else "creado"
            print(
                f'  {a["number"]:03d} — {a["author"]} — '
                f'{a["title"]} ({verb})'
            )
        for s in skipped:
            print("  OMITIDO — "+s)

    finally:
        for tmp in temps:
            shutil.rmtree(tmp,ignore_errors=True)

if __name__=="__main__":
    main()
