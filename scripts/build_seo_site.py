import argparse
import hashlib
import html
import json
import posixpath
import re
import shutil
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
from xml.etree import ElementTree as ET

from translation_packs import BLOCK, CITATION, parse_js, plain_text, source as fine_source, validate_pack
from verify_course_translations import source as course_source, verify

ROOT = Path(__file__).resolve().parents[1]
RTL = {"ar", "fa", "ur", "he"}
LOCALE_NAMES = {"en":"English","hi-Latn":"Hinglish","ar":"العربية","bn":"বাংলা","de":"Deutsch","es":"Español","fa":"فارسی","fr":"Français","hi":"हिन्दी","id":"Bahasa Indonesia","it":"Italiano","ja":"日本語","ko":"한국어","nl":"Nederlands","pl":"Polski","pt":"Português","ru":"Русский","sv":"Svenska","th":"ไทย","tr":"Türkçe","uk":"Українська","ur":"اردو","vi":"Tiếng Việt","zh-CN":"简体中文","zh-TW":"繁體中文"}
REPO = "https://github.com/ReyanshDixit/Knowledge"
CSS = '''
:root{font-family:"DM Sans Variable",system-ui,sans-serif;color:#242424;background:#fff;color-scheme:light}*{box-sizing:border-box}body{margin:0;line-height:1.7}header,footer{border-block-end:1px solid #e4e4e4;padding:14px max(20px,calc((100% - 1000px)/2));display:flex;gap:18px;align-items:center;flex-wrap:wrap}footer{border-block-end:0;border-block-start:1px solid #e4e4e4;font-size:13px}main{max-width:850px;margin:auto;padding:32px 22px 64px}h1{font-size:clamp(28px,4vw,40px);line-height:1.23;font-weight:650;letter-spacing:-.6px;margin:22px 0}h2{font-size:23px;line-height:1.4;margin-top:32px}h3{font-size:18px}p,li{font-size:16px;overflow-wrap:break-word}a{color:#2458ce;text-decoration:none}a:hover{text-decoration:underline}a:focus-visible{outline:2px solid #333;outline-offset:4px}.brand{font-weight:650;color:#171717}.crumbs{font-size:13px;color:#626262}.crumbs a{color:#454545}.languages{display:flex;flex-wrap:wrap;gap:8px 16px;font-size:14px;margin:12px 0 24px}.muted{color:#666;font-size:14px}.lesson-link{display:inline-block;padding:7px 13px;border-radius:28px;background:#f1f1f1;color:#242424;font-size:14px}.toc li{margin:8px 0}pre{overflow:auto;white-space:pre;border-radius:12px;background:#252525;color:#f4f4f4;padding:16px;direction:ltr;text-align:left;font-size:13px;tab-size:4}code{font-family:ui-monospace,monospace}p code{overflow-wrap:anywhere}article[dir=rtl] pre{direction:ltr}.pagination{display:flex;justify-content:space-between;gap:18px;flex-wrap:wrap;margin-top:32px}.sources{font-size:14px;color:#666}.course-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}.course-grid a{border:1px solid #e0e0e0;padding:16px;border-radius:12px;color:#242424}.course-grid span{display:block;font-size:13px;color:#666}img{max-width:100%;height:auto}@media(max-width:480px){header,footer{padding:12px 20px}main{padding:20px 18px 40px}h1{font-size:29px}}'''

def esc(value):
    return html.escape(str(value), quote=True)

def chapter_anchor_id(course_id, part_index, section_index):
    return f"{course_id}-chapter-{part_index}-{section_index}"


def read_chapter_slug_registry(path):
    def unique_object(pairs):
        result = {}
        for key, value in pairs:
            if key in result:
                raise ValueError(f"Duplicate chapter slug registry ID: {key}")
            result[key] = value
        return result

    registry = json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=unique_object)
    if not isinstance(registry, dict):
        raise ValueError("Chapter slug registry must be a JSON object")
    return registry


def validate_chapter_slug_registry(registry, originals):
    expected = {
        chapter_anchor_id(cid, pi, si): cid
        for cid, original in originals.items()
        for pi, part in enumerate(original["parts"])
        for si, _ in enumerate(part["sections"])
    }
    missing = sorted(set(expected) - set(registry))
    unknown = sorted(set(registry) - set(expected))
    if missing or unknown:
        raise ValueError(f"Chapter slug registry IDs do not match canonical anchors: missing={missing}; unknown={unknown}")
    seen = set()
    for anchor, suffix in registry.items():
        if not isinstance(suffix, str) or len(suffix) > 128 or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", suffix):
            raise ValueError(f"Unsafe chapter URL segment for {anchor}: {suffix!r}")
        key = (expected[anchor], suffix)
        if key in seen:
            raise ValueError(f"Duplicate chapter URL segment in {key[0]}: {suffix}")
        seen.add(key)


def chapter_route_paths(course_id, original, locale, registry):
    course_path = f"learn/{locale}/{course_id}"
    return [
        (pi, si, f"{course_path}/{registry[chapter_anchor_id(course_id, pi, si)]}")
        for pi, part in enumerate(original["parts"])
        for si, _ in enumerate(part["sections"])
    ]

def url_ok(url):
    p = urlparse(url)
    return p.scheme == "https" and bool(p.netloc) and not p.username and not p.password

def text_summary(text):
    text = re.sub(r"\s+", " ", text).strip()
    if len(text) <= 165:
        return text
    return text[:162].rsplit(" ", 1)[0] + "…"

class SafeMarkup(HTMLParser):
    allowed = {"p","h1","h2","h3","h4","h5","h6","code","pre","strong","em","b","i","br","ul","ol","li"}
    def __init__(self, refs):
        super().__init__(convert_charrefs=True)
        self.refs = refs
        self.output = []
    def handle_starttag(self, tag, attrs):
        if tag in self.allowed:
            self.output.append("<" + ("h2" if tag == "h1" else tag) + ">")
    def handle_endtag(self, tag):
        if tag in self.allowed and tag != "br":
            self.output.append("</" + ("h2" if tag == "h1" else tag) + ">")
    def handle_data(self, text):
        tail = 0
        for marker in CITATION.finditer(text):
            self.output.append(esc(text[tail:marker.start()]))
            try:
                data = json.loads(marker.group().split("\ue202",1)[1][:-1])["citation"]
                ids = data.get("refs", [data.get("ref")])
                links = [self.refs[key] for key in ids if key in self.refs]
                self.output.append(" ".join(f'<a class="sources" href="{esc(url)}">{esc(label)}</a>' for label,url in links if url_ok(url)))
            except (ValueError, KeyError, IndexError, TypeError):
                self.output.append(esc(marker.group()))
            tail = marker.end()
        self.output.append(esc(text[tail:]))

def safe_block(text, refs):
    parser = SafeMarkup(refs)
    parser.feed(text)
    parser.close()
    return "".join(parser.output)

def load_json(path):
    return json.loads(path.read_text(encoding="utf-8"))

def rel(from_path, to_path):
    return posixpath.relpath(to_path or ".", from_path or ".") + "/"

def build(root, output, base):
    if not url_ok(base) or not base.endswith("/") or urlparse(base).query or urlparse(base).fragment:
        raise ValueError("Use an HTTPS base URL ending with a slash")
    output = output.resolve()
    if output == root.resolve() or output.is_relative_to(root / "content") or output.exists():
        raise ValueError("Build into a fresh directory outside canonical content")
    output.mkdir(parents=True)
    shutil.copytree(root / "content", output / "content")
    shutil.copytree(root / "licenses", output / "licenses")
    (output / ".nojekyll").write_text("")
    pages = {}
    variants = {}
    def page(path,title,description,body,locale="en",group=None,crumbs=None,kind="WebPage"):
        if path in pages:
            raise ValueError(f"Duplicate path {path}")
        pages[path] = dict(title=title,description=description,body=body,locale=locale,group=group,crumbs=crumbs or [("Knowledge","")],kind=kind)
        if group:
            variants.setdefault(group,{})[locale]=path
    def write_page(path, entry):
        canonical=base+path+("/" if path else "")
        locale=entry["locale"]
        lang=esc(locale)
        dir_value="rtl" if locale in RTL else "ltr"
        alternates=variants.get(entry["group"],{})
        hreflang="".join(f'<link rel="alternate" hreflang="{esc(code)}" href="{esc(base+target+"/")}">\n' for code,target in sorted(alternates.items()))
        if "en" in alternates: hreflang+=f'<link rel="alternate" hreflang="x-default" href="{esc(base+alternates["en"]+"/")}">\n'
        language_links=""
        if len(alternates)>1:
            language_links='<nav class="languages" aria-label="Languages">'+''.join(f'<a hreflang="{esc(code)}" lang="{esc(code)}" href="{esc(rel(path,target))}"'+(' aria-current="page"' if code==locale else '')+'>'+esc(LOCALE_NAMES.get(code,code))+'</a>' for code,target in sorted(alternates.items()))+'</nav>'
        breadcrumbs=entry["crumbs"]+[(entry["title"],path)]
        crumb_html='<nav class="crumbs" aria-label="Breadcrumb">'+ ' / '.join(f'<a href="{esc(rel(path,p))}">{esc(label)}</a>' if p!=path else esc(label) for label,p in breadcrumbs)+'</nav>'
        structured={"@context":"https://schema.org","@graph":[{"@type":entry["kind"],"headline":entry["title"],"description":entry["description"],"inLanguage":locale,"url":canonical,"isPartOf":{"@type":"WebSite","name":"Knowledge","url":base}},{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":label,"item":base+p+("/" if p else "")} for i,(label,p) in enumerate(breadcrumbs)]}]}
        ld=json.dumps(structured,ensure_ascii=False).replace("<","\\u003c")
        title=entry["title"] + (" | "+entry["crumbs"][-1][0] if entry["kind"]=="TechArticle" and len(entry["crumbs"])>2 else "") + (" | "+LOCALE_NAMES.get(locale,locale) if locale!="en" else "") + " | Knowledge"
        doc=f'''<!doctype html>
<html lang="{lang}" dir="{dir_value}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>{esc(title)}</title><meta name="description" content="{esc(entry["description"])}"><meta name="robots" content="index,follow"><link rel="canonical" href="{esc(canonical)}">{hreflang}<meta property="og:type" content="website"><meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(entry["description"])}"><meta property="og:url" content="{esc(canonical)}"><meta name="twitter:card" content="summary"><link rel="stylesheet" href="{esc(posixpath.relpath("seo.css",path or "."))}"><link rel="stylesheet" href="{esc(rel(path,"")+"content/knowledge-header.css")}"><script type="application/ld+json">{ld}</script></head><body><header class="knowledge-header knowledge-header--index"><a class="brand" href="{esc(rel(path,""))}">Knowledge</a><a href="{esc(rel(path,"learn"))}">Topics</a><a href="{esc(rel(path,"privacy"))}">Privacy</a></header><main>{crumb_html}{language_links}<article dir="{dir_value}"><h1>{esc(entry["title"])}</h1>{entry["body"]}</article></main><footer><a href="{esc(rel(path,"privacy"))}">Privacy</a><a href="{esc(rel(path,"terms"))}">Terms of use</a><a href="{REPO}">Source repository</a></footer></body></html>'''
        target=output/path/"index.html";target.parent.mkdir(parents=True,exist_ok=True);target.write_text(doc,encoding="utf-8")
    manifest=load_json(root/"content/course-translations/manifest.json")
    catalog=parse_js(root/"content/course-catalog.js","window.knowledgeCourseCatalog = ")
    ids=["harness","ai-agents"]+[entry["id"] for entry in catalog]
    if set(ids)!=set(manifest["courses"]) or len(ids)!=len(set(ids)):
        raise ValueError("Course manifest and catalog disagree")
    canonical_courses={cid:course_source(root,cid) for cid in ids}
    chapter_slugs=read_chapter_slug_registry(root/"scripts/seo_chapter_slugs.json")
    validate_chapter_slug_registry(chapter_slugs,{cid:original for cid,(_,original) in canonical_courses.items()})
    courses={}
    ui_locales=parse_js(root/"content/ui-locales.js","window.knowledgeUILocales = ")
    for cid in ids:
        digest,original=canonical_courses[cid]
        meta=manifest["courses"][cid]
        if meta["source_sha256"]!=digest:
            raise ValueError("Stale course source: "+cid)
        original_locale=original.get("language","en")
        language_data={original_locale:original}
        for locale in meta["ready"]:
            pack=load_json(root/"content/course-translations"/cid/(locale+".json"))
            verify(root,cid,locale,pack)
            language_data[locale]=pack
        courses[cid]=language_data.get("en",original)["title"]
        for locale,course in language_data.items():
            course_path=f"learn/{locale}/{cid}"
            chapter_paths=chapter_route_paths(cid,original,locale,chapter_slugs)
            links=[]
            for pi,part in enumerate(course["parts"]):
                links.append(f"<h2>{esc(part['title'])}</h2><ul class=\"toc\">")
                for si,section in enumerate(part["sections"]):
                    cp=next(x[2] for x in chapter_paths if x[:2]==(pi,si))
                    links.append(f'<li><a href="{esc(rel(course_path,cp))}">{esc(section["title"])}</a></li>')
                links.append("</ul>")
            labs=[]
            for i,lab in enumerate(course["labs"]):
                orig=original["labs"][i]
                labs.append(f'<h3 id="{esc(lab["id"])}">{esc(lab["title"])}</h3><p>{esc(lab["intro"])}</p><pre><code>{esc(orig["code"])}</code></pre><ul>'+''.join(f'<li>{esc(e)}</li>' for e in lab["explain"])+'</ul>')
            videos="".join(f'<li><a href="{esc(url)}">{esc(label)}</a></li>' for label,url in original.get("videos",[]) if url_ok(url))
            intro=text_summary(course["parts"][0]["sections"][0]["paragraphs"][0])
            full_link=rel(course_path,"")+"?lang="+("original" if locale=="hi-Latn" else locale)+"#"+cid
            body=f'<p class="muted">{len(chapter_paths)} chapters · {len(labs)} practical labs</p><p><a class="lesson-link" href="{esc(full_link)}">Open interactive course</a></p>'+''.join(links)+'<h2>Practical labs</h2>'+''.join(labs)+('<h2>Recommended learning</h2><ul>'+videos+'</ul>' if videos else '')
            page(course_path,course["title"],intro,body,locale,(cid,"overview"),[("Knowledge",""),("Topics","learn")],kind="CollectionPage")
            for index,(pi,si,path) in enumerate(chapter_paths):
                section=course["parts"][pi]["sections"][si]
                orig=original["parts"][pi]["sections"][si]
                source_links="".join(f'<li><a href="{esc(url)}">{esc(label)}</a></li>' for label,url in orig["sources"] if url_ok(url))
                prevnext=[]
                if index: prev=chapter_paths[index-1];prevnext.append(f'<a href="{esc(rel(path,prev[2]))}">← {esc(course["parts"][prev[0]]["sections"][prev[1]]["title"])}</a>')
                if index+1<len(chapter_paths): nxt=chapter_paths[index+1];prevnext.append(f'<a href="{esc(rel(path,nxt[2]))}">{esc(course["parts"][nxt[0]]["sections"][nxt[1]]["title"])} →</a>')
                title=re.sub(r"^\d+\.\s*","",section["title"])
                body="".join(f"<p>{esc(t)}</p>" for t in section["paragraphs"])
                if source_links: body+='<h2>Sources</h2><ul class="sources">'+source_links+'</ul>'
                body+=f'<p><a class="lesson-link" href="{esc(rel(path,"")+"?lang="+("original" if locale=="hi-Latn" else locale)+"#"+chapter_anchor_id(cid,pi,si))}">Open interactive lesson</a></p><nav class="pagination" aria-label="Adjacent chapters">{"".join(prevnext)}</nav>'
                page(path,title,text_summary(section["paragraphs"][0]),body,locale,(cid,pi,si),[("Knowledge",""),("Topics","learn"),(course["title"],course_path)],kind="TechArticle")
    fine_digest,original_blocks,_=fine_source(root)
    fm=load_json(root/"content/translations/manifest.json")
    if fm["source_sha256"]!=fine_digest: raise ValueError("Stale fine-tuning manifest")
    refs=parse_js(root/"content/lesson-sources.js","window.knowledgeLessonSources = ")["citationRefs"]
    fine={"hi-Latn":original_blocks}
    for locale in fm["ready"]:
        pack=load_json(root/"content/translations"/(locale+".json"))
        validate_pack(pack,fine_digest,original_blocks,locale)
        fine[locale]=pack["blocks"]
    for locale,blocks in fine.items():
        path=f"learn/{locale}/fine-tuning"
        intro=next((plain_text(b) for b in blocks if b.startswith("<p>") and len(plain_text(b))>80),"Fine-tuning guide")
        toc=[];body=[]
        for i,b in enumerate(blocks):
            fragment=safe_block(b,refs)
            if b.startswith(("<h1","<h2","<h3")):
                toc.append(f'<li><a href="#fine-tuning-block-{i}">{esc(plain_text(b))}</a></li>')
            body.append(f'<div id="fine-tuning-block-{i}">{fragment}</div>')
        title={"en":"LLM Fine-tuning: a complete guide","hi-Latn":"Fine-tuning: zero se complete guide"}.get(locale,ui_locales.get(locale,{}).get("fine-tuning","Fine-tuning")+" · "+LOCALE_NAMES.get(locale,locale))
        page(path,title,text_summary(intro),f'<p><a class="lesson-link" href="{esc(rel(path,"")+"?lang="+("original" if locale=="hi-Latn" else locale)+"#fine-tuning")}">Open interactive course</a></p><details><summary>Contents</summary><ul class="toc">{"".join(toc)}</ul></details>'+"".join(body),locale,("fine-tuning","overview"),[("Knowledge",""),("Topics","learn")],kind="TechArticle")
    courses["fine-tuning"]="LLM Fine-tuning"
    for cid,supplemental in manifest.get("supplemental_courses",{}).items():
        meta=load_json(root/supplemental["manifest"])
        registry=parse_js(root/supplemental["catalog"],"window.knowledgeSupplementalCourseCatalog = ")
        entry=next(item for item in registry if item["id"]==cid)
        if entry["source_sha256"]!=meta["source_sha256"] or entry["chapter_count"]!=len(meta["chapters"]):
            raise ValueError("Stale supplemental catalog")
        folder=(root/supplemental["manifest"]).parent
        source_bytes=(folder/meta["source_path"]).read_bytes()
        if hashlib.sha256(source_bytes).hexdigest()!=meta["source_sha256"] or meta["source_sha256"]!=supplemental["source_sha256"]:
            raise ValueError("Stale supplemental course: "+cid)
        original=json.loads(source_bytes)
        pack=load_json(folder/meta["translation_path"]["hi-Latn"])
        if pack["source_sha256"]!=meta["source_sha256"] or meta["ready"]!=["en","hi-Latn"]:
            raise ValueError("Stale supplemental language pack")
        courses[cid]=original["title"]
        for locale,course in (("en",original),("hi-Latn",pack)):
            route=f"learn/{locale}/{cid}"
            reader=rel(route,"")+entry["reader"]+"?lang="+locale
            title=course["title"]
            summary="Learn LangChain, LangGraph, LangSmith, Langfuse and OpenTelemetry through 28 original chapters and mobile-friendly Python labs." if locale=="en" else "LangChain, LangGraph, LangSmith, Langfuse aur OpenTelemetry ko 28 original chapters aur mobile Python labs ke saath samjho."
            if cid!="langchain-ecosystem":
                summary=entry["description"] if locale=="en" else "Evaluation Engineering ke 12 chapters, diagrams aur offline Python labs ke saath synthetic AI systems evaluate karna seekho."
            toc=[]
            for part in entry["parts"]:
                links=[]
                for cid_in_part in part["chapters"]:
                    chapter=next(c for c in entry["chapters"] if c["id"]==cid_in_part)
                    links.append(f'<li><a href="#{esc(chapter["id"])}">{esc(chapter["titles"][locale])}</a> · <a href="{esc(reader+"&chapter="+str(chapter["number"]))}">{"Open lesson" if locale=="en" else "Lesson kholo"}</a></li>')
                toc.append(f'<li>{esc(part["titles"][locale])}<ul>{"".join(links)}</ul></li>')
            body=[f'<p><a class="lesson-link" href="{esc(reader)}">{"Open course" if locale=="en" else "Course kholo"}</a></p>',
                  f'<details><summary>{"Contents" if locale=="en" else "Chapters"}</summary><ul class="toc">{"".join(toc)}</ul></details>']
            number=0
            for part in course["parts"]:
                body.append(f'<h2>{esc(part["title"])}</h2>')
                for section in part["sections"]:
                    number+=1
                    body.append(f'<h3 id="{esc(section["chapter_id"])}">{esc(section["title"])}</h3>')
                    body.extend(f'<p>{esc(paragraph)}</p>' for paragraph in section["paragraphs"])
                    body.append(f'<p><a href="{esc(reader+"&chapter="+str(number))}">{"Diagram and runnable lab" if locale=="en" else "Diagram aur runnable lab"}</a></p>')
                    body.append('<ul class="sources">'+''.join(f'<li><a href="{esc(url)}">{esc(label)}</a></li>' for label,url in section["sources"] if url_ok(url))+'</ul>')
            if number!=entry["chapter_count"]:
                raise ValueError("Incomplete supplemental course: "+cid)
            prereqs="".join(f'<li><a href="{esc(rel(route,"")+"#"+ref["anchor"])}">{esc(ref["title"])}</a></li>' for ref in entry["prerequisites"])
            body.append(f'<h2>{"Prerequisites and related reading" if locale=="en" else "Prerequisites aur related reading"}</h2><ul>{prereqs}</ul>')
            page(route,title,summary,"".join(body),locale,(cid,"overview"),[("Knowledge",""),("Topics","learn")],kind="CollectionPage")
    cards=[]
    for cid,title in sorted(courses.items()):
        variants_for_course=variants[(cid,"overview")]
        target=variants_for_course.get("en",next(iter(variants_for_course.values())))
        cards.append(f'<a href="{esc(rel("learn",target))}">{esc(title)}<span>{len(variants_for_course)} available languages</span></a>')
    page("learn","AI engineering topics","Learn large language models, harnesses, fine-tuning, agents, machine learning, deployment and programming from the original Knowledge curriculum.",'<div class="course-grid">'+''.join(cards)+'</div>')
    page("privacy","Privacy notice","Understand how Knowledge stores reading preferences and uses external services for hosting and optional programming labs.",'''<p>Knowledge is an educational project maintained by Reyansh Dixit. Reading the public guides does not require a Knowledge account, payment or submission of personal information.</p><h2>Local browser storage</h2><p>The interactive reader stores language preference, reading progress and first-visit guidance in your browser's local storage. These settings remain in your browser; Knowledge does not send them to an analytics or advertising service. You can remove them by clearing site data in your browser settings.</p><h2>Hosting and external resources</h2><p>The hosting provider may process IP addresses, request metadata and security logs. The hosting provider has not yet been selected; this notice must be updated with the provider, its privacy terms and relevant retention details before public launch. External documentation and YouTube links take you to separate services under their own policies.</p><h2>Optional programming exercises</h2><p>Browser labs load runtime assets from jsDelivr when needed. Compatible exercises execute in the browser or, for supported languages, through the optional local KnowledgeRunner at 127.0.0.1. The local runner receives the code and input you choose to run. Do not enter personal information, credentials or confidential code into examples. Knowledge does not provide a hosted code execution service.</p><h2>Contact and updates</h2><p>For questions, contact the maintainer through the <a href="https://github.com/ReyanshDixit">public GitHub profile</a>. Do not post private data in public issues. This notice describes the current static-site implementation; it should be updated before adding accounts, analytics, advertising or hosted data collection.</p>''')
    page("terms","Terms of use","Educational purpose, acceptable use, third-party resources and limitations of Knowledge.",'''<p>Knowledge provides free educational explanations and examples about AI engineering. The guides are for learning, not a guarantee of production readiness, security or professional advice. Verify technical claims and adapt examples to your own environment before using them.</p><h2>Acceptable use</h2><p>Use the site and its optional exercises lawfully and responsibly. Do not attempt to disrupt the hosting service, circumvent security, submit secrets or run code against systems you do not have permission to access.</p><h2>Content and third-party materials</h2><p>Source links, tools, fonts and third-party services remain subject to their respective rights and terms. Public availability does not by itself grant a new license to redistribute material. Refer to the repository and applicable third-party licenses. Knowledge is an independent learning project, not an official service of the referenced companies.</p><h2>Availability and accuracy</h2><p>Content and functionality can change as the project evolves. Translations may contain errors; compare technical details with the original sources. Examples and scores labeled synthetic are illustrative, not real production measurements. These terms do not limit rights that applicable law cannot waive.</p><h2>Feedback</h2><p>Report educational errors through the <a href="https://github.com/ReyanshDixit/Knowledge">public repository</a>. Do not include private information in public feedback.</p>''')
    for path,entry in pages.items(): write_page(path,entry)
    root_html=(root/"index.html").read_text(encoding="utf-8")
    fonts="\n".join(re.findall(r"@font-face\s*\{[^}]+\}",root_html))
    (output/"seo.css").write_text(fonts+"\n"+CSS,encoding="utf-8")
    home_title="Knowledge | AI Engineering Guide: LLMs, Fine-tuning, Harness and Agents"
    home_desc="Learn AI engineering from scratch: LLM architecture, harnesses, fine-tuning, agents, retrieval, programming, cloud computing and MLOps."
    home=root_html.replace("<title>Knowledge</title>",f'<title>{esc(home_title)}</title><meta name="description" content="{esc(home_desc)}"><link rel="canonical" href="{esc(base)}"><meta property="og:title" content="{esc(home_title)}"><meta property="og:description" content="{esc(home_desc)}"><meta property="og:url" content="{esc(base)}">',1)
    if home==root_html: raise ValueError("Home title did not match")
    footer='<footer style="text-align:center;padding:18px;color:#666;font-size:13px"><a href="learn/">Browse all AI engineering topics</a> · <a href="privacy/">Privacy</a> · <a href="terms/">Terms of use</a></footer>'
    previous='let preferredLanguage=validLanguages.has(safeRead(languageKey))?safeRead(languageKey):"en";'
    if previous not in home: raise ValueError("Interactive locale hook changed")
    home=home.replace(previous,'const linkedLanguage=new URLSearchParams(location.search).get("lang");let preferredLanguage=validLanguages.has(linkedLanguage)?linkedLanguage:validLanguages.has(safeRead(languageKey))?safeRead(languageKey):"en";',1)
    home=home.replace("</body>",footer+"</body>",1)
    (output/"index.html").write_text(home,encoding="utf-8")
    sitemap=ET.Element("urlset",xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
    for canonical in [base]+[base+p+"/" for p in sorted(pages)]:
        ET.SubElement(ET.SubElement(sitemap,"url"),"loc").text=canonical
    ET.ElementTree(sitemap).write(output/"sitemap.xml",encoding="utf-8",xml_declaration=True)
    (output/"robots.txt").write_text("User-agent: *\nAllow: /\nSitemap: "+base+"sitemap.xml\n",encoding="utf-8")
    report={"pages":len(pages)+1,"courses":len(courses),"published_language_versions":sum(len(v) for k,v in variants.items() if k[1]=="overview"),"base_url":base}
    print(json.dumps(report,ensure_ascii=False))
    return report

if __name__ == "__main__":
    ap=argparse.ArgumentParser()
    ap.add_argument("--output",type=Path,required=True)
    ap.add_argument("--base-url",required=True,help="Canonical public HTTPS URL (ending in /); use a reserved example URL for CI only")
    a=ap.parse_args()
    build(ROOT,a.output,a.base_url)
