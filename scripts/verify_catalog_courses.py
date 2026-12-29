from pathlib import Path
import hashlib,json,subprocess,sys
from urllib.parse import urlparse
ROOT=Path(__file__).resolve().parents[1]
CAT=json.loads((ROOT/"content/course-catalog.js").read_text().removeprefix("window.knowledgeCourseCatalog = ").rstrip().removesuffix(";"))
for entry in CAT:
    raw=(ROOT/entry["path"]).read_bytes()
    assert hashlib.sha256(raw).hexdigest()==entry["source_sha256"]
    d=json.loads(raw)
    assert d["title"]==entry["title"]
    chapters=[s for p in d["parts"] for s in p["sections"]]
    assert len(chapters)==len(entry["chapters"])>=25
    assert all(s["title"]==c["title"] and len(s["paragraphs"])>=4 and all(len(x.split())>=15 for x in s["paragraphs"]) and s["sources"] for s,c in zip(chapters,entry["chapters"]))
    assert all(urlparse(url).scheme=="https" for s in chapters for _,url in s["sources"])
    assert len(d["labs"])>=4 and len({l["id"] for l in d["labs"]})==len(d["labs"])
    for lab in d["labs"]: subprocess.run([sys.executable,"-I","-c",lab["code"]],check=True,timeout=30,capture_output=True)
    assert all(urlparse(url).scheme=="https" and urlparse(url).hostname in {"www.youtube.com","youtube.com","youtu.be"} for _,url in d["videos"])
    print(entry["id"],len(chapters),"chapters;",sum(len(s["paragraphs"]) for s in chapters),"paragraphs;",len(d["labs"]),"labs passed")

from verify_supplemental_integration import verify as verify_supplements
verify_supplements(ROOT)
