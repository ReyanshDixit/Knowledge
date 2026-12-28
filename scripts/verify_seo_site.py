import argparse
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlparse, unquote
from xml.etree import ElementTree as ET

class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links=[]
        self.canonical=[]
        self.alts={}
        self.ids=set()
        self.title=""
        self.in_title=False
        self.description=[]
        self.html={}
        self.h1=0
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if "id" in a: self.ids.add(a["id"])
        if tag=="html":self.html=a
        if tag=="h1":self.h1+=1
        if tag=="title":self.in_title=True
        if tag=="meta" and a.get("name")=="description":self.description.append(a.get("content"))
        if tag=="a" and "href" in a:self.links.append(a["href"])
        if tag=="link" and a.get("rel")=="canonical":self.canonical.append(a.get("href"))
        if tag=="link" and a.get("rel")=="alternate" and a.get("hreflang"):self.alts[a["hreflang"]]=a["href"]
    def handle_endtag(self,tag):
        if tag=="title":self.in_title=False
    def handle_data(self,text):
        if self.in_title:self.title+=text

def verify(root,base):
    ns={"s":"http://www.sitemaps.org/schemas/sitemap/0.9"}
    sitemap=[x.text for x in ET.parse(root/"sitemap.xml").findall("s:url/s:loc",ns)]
    files=sorted(root.rglob("index.html"))
    expected={base+(str(f.parent.relative_to(root)).strip(".")+"/" if f.parent!=root else "") for f in files}
    assert len(sitemap)==len(set(sitemap)) and set(sitemap)==expected,"Sitemap mismatch"
    pages={}
    for f in files:
        route=f.parent.relative_to(root).as_posix()
        canonical=base+("" if route=="." else route+"/")
        p=Page();p.feed(f.read_text(encoding="utf-8"));p.close()
        assert p.canonical==[canonical],(f,p.canonical,canonical)
        assert p.title.strip() and len(p.description)==1 and p.description[0].strip(),f
        if route!=".":assert p.h1==1,(f,p.h1)
        assert p.html.get("lang"),f
        pages[canonical]=p
    for canonical,p in pages.items():
        for locale,url in p.alts.items():
            assert url in pages,(canonical,url)
            if locale!="x-default":
                alt=pages[url]
                assert alt.html["lang"]==locale,(url,locale)
                assert alt.alts.get(p.html["lang"])==canonical,(canonical,url,"nonreciprocal")
        for href in p.links:
            if href.startswith(("mailto:","tel:","https://","http://")):continue
            resolved=urljoin(canonical,href)
            assert resolved.startswith(base),(canonical,href,resolved)
            parsed=urlparse(resolved)
            path=root/unquote(parsed.path[len(urlparse(base).path):])
            if path.is_dir():path=path/"index.html"
            assert path.is_file(),(canonical,href,path)
            if parsed.fragment and path!=root/"index.html":
                target=base+str(path.parent.relative_to(root))+"/"
                assert unquote(parsed.fragment) in pages[target].ids,(canonical,href)
    for required in ["learn","privacy","terms","learn/en/llm-architecture/what-is-a-large-language-model-1-1","learn/en/harness","learn/en/fine-tuning"]:
        assert (root/required/"index.html").exists(),required
    assert (root/".nojekyll").is_file()
    assert "Sitemap: "+base+"sitemap.xml" in (root/"robots.txt").read_text()
    print(json.dumps({"verified_pages":len(pages),"canonical_sitemap_match":True,"reciprocal_hreflang":True,"crawlable_internal_links":True}))

if __name__=="__main__":
    a=argparse.ArgumentParser()
    a.add_argument("root",type=Path)
    a.add_argument("--base-url",required=True)
    o=a.parse_args()
    verify(o.root.resolve(),o.base_url)
