from pathlib import Path
import argparse
import hashlib
import json

ROOT=Path(__file__).resolve().parents[1]
COURSES={"harness":"window.knowledgeHarness = ","ai-agents":"window.knowledgeAgents = "}

def source(root,course):
    if course not in COURSES:
        if not course.replace("-","").isalnum():raise ValueError("Invalid course ID")
        raw=(root/"content/courses"/f"{course}.json").read_bytes()
        return hashlib.sha256(raw).hexdigest(),json.loads(raw)
    raw=(root/"content"/f"{course}.js").read_bytes()
    text=raw.decode("utf-8").rstrip()
    prefix=COURSES[course]
    if not text.startswith(prefix) or not text.endswith(";"):
        raise ValueError("Unexpected source format")
    return hashlib.sha256(raw).hexdigest(),json.loads(text[len(prefix):-1])

def verify(root,course,target,pack):
    digest,original=source(root,course)
    def check(value,message):
        if not value:raise ValueError(message)
    nonempty=lambda v:isinstance(v,str) and bool(v.strip())
    check(pack.get("course")==course and pack.get("target")==target and pack.get("source_sha256")==digest,"Course, locale or source mismatch")
    check(nonempty(pack.get("title")),"Missing title")
    parts=pack.get("parts")
    check(isinstance(parts,list) and len(parts)==len(original["parts"]),"Incomplete parts")
    total=0
    for pi,(o,t) in enumerate(zip(original["parts"],parts)):
        check(nonempty(t.get("title")),f"Missing part title {pi}")
        sections=t.get("sections")
        check(isinstance(sections,list) and len(sections)==len(o["sections"]),f"Incomplete sections {pi}")
        for si,(a,b) in enumerate(zip(o["sections"],sections)):
            check(nonempty(b.get("title")),f"Missing section title {pi}/{si}")
            paragraphs=b.get("paragraphs")
            check(isinstance(paragraphs,list) and len(paragraphs)==len(a["paragraphs"]) and all(map(nonempty,paragraphs)),f"Incomplete paragraphs {pi}/{si}")
            total+=len(paragraphs)
    labs=pack.get("labs")
    check(isinstance(labs,list) and len(labs)==len(original["labs"]),"Incomplete labs")
    for i,(o,t) in enumerate(zip(original["labs"],labs)):
        check(t.get("id")==o["id"] and nonempty(t.get("title")) and nonempty(t.get("intro")),f"Invalid lab {i}")
        explanations=t.get("explain")
        check(isinstance(explanations,list) and len(explanations)==len(o["explain"]) and all(map(nonempty,explanations)),f"Incomplete lab explanations {i}")
    print(f"{course}/{target}: {total} paragraphs, {len(labs)} labs, source {digest[:12]}; structural validation only, semantic review required.")
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--candidate",nargs=3,metavar=("COURSE","LANG","FILE"))
    args=parser.parse_args()
    if args.candidate:
        course,target,path=args.candidate
        verify(ROOT,course,target,json.loads(Path(path).read_text()))
        return
    manifest=json.loads((ROOT/"content/course-translations/manifest.json").read_text())
    for course in manifest["courses"]:
        digest,_=source(ROOT,course)
        entry=manifest["courses"][course]
        if entry["source_sha256"]!=digest:raise ValueError(f"Stale manifest for {course}")
        for target in entry["ready"]:
            pack=json.loads((ROOT/"content/course-translations"/course/f"{target}.json").read_text())
            verify(ROOT,course,target,pack)
        if not entry["ready"]:print(f"{course}: no reviewed translated packs published yet; original course available.")
    if manifest.get("supplemental_courses",{}).get("langchain-ecosystem"):
        from verify_supplemental_integration import verify as verify_supplements
        verify_supplements(ROOT)
if __name__=="__main__":main()
