from pathlib import Path
import hashlib,json
ROOT=Path(__file__).resolve().parents[1]
ORDER={"ai-foundations":"AI Foundations","machine-learning":"Machine Learning","deep-learning":"Deep Learning","llm-architecture":"LLM Architecture","data-engineering":"Data Engineering","rag-systems":"RAG & Retrieval","ai-production":"AI Systems & MLOps","ai-libraries":"AI Libraries","cloud-computing":"Cloud Computing","programming-languages":"Programming Languages"}
manifest_path=ROOT/"content/course-translations/manifest.json"
manifest=json.loads(manifest_path.read_text())
catalog=[]
for id,label in ORDER.items():
    path=ROOT/"content/courses"/(id+".json")
    if not path.exists(): continue
    raw=path.read_bytes()
    source=json.loads(raw)
    digest=hashlib.sha256(raw).hexdigest()
    chapters=[{"id":f"{id}-chapter-{pi}-{si}","title":section["title"]} for pi,part in enumerate(source["parts"]) for si,section in enumerate(part["sections"])]
    catalog.append({"id":id,"title":source["title"],"label":label,"path":str(path.relative_to(ROOT)),"source_sha256":digest,"chapters":chapters})
    old=manifest["courses"].get(id,{})
    manifest["courses"][id]={"source_sha256":digest,"ready":old.get("ready",[]) if old.get("source_sha256")==digest else []}
(ROOT/"content/course-catalog.js").write_text("window.knowledgeCourseCatalog = "+json.dumps(catalog,ensure_ascii=False,indent=2)+";\n")
manifest_path.write_text(json.dumps(manifest,indent=2)+"\n")

from build_supplemental_catalog import CATALOG_PATH, catalog_bytes
if manifest.get("supplemental_courses", {}).get("langchain-ecosystem"):
    (ROOT / CATALOG_PATH).write_bytes(catalog_bytes(ROOT))
