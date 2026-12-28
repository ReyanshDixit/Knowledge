from pathlib import Path
import argparse
import hashlib
import json
import re
from translation_packs import source as fine_source
from verify_course_translations import source as course_source
ROOT=Path(__file__).resolve().parents[1]
def expected(course):
    if course=="fine-tuning":
        digest,blocks,_=fine_source(ROOT)
        return digest,{f"fine-tuning-block-{i}" for i,b in enumerate(blocks) if re.match(r"<h[1-3](?:\s|>)",b)}
    digest,raw=course_source(ROOT,course)
    keys={f"{course}-chapter-{i}-{j}" for i,p in enumerate(raw["parts"]) for j,_ in enumerate(p["sections"])}
    if course=="programming-languages":
        walkthrough=(ROOT/"content/programming-walkthroughs.js").read_text()
        keys-=set(re.findall(r'"(programming-languages-chapter-\d+-\d+)"\s*:',walkthrough))
    return digest,keys
def verify(course,entry,d):
    digest,keys=expected(course)
    assert entry["source_sha256"]==digest,(course,"source hash")
    assert len(d)==entry["chapters"],(course,"chapter count")
    assert set(d)<=keys,(course,"unexpected keys")
    if entry.get("complete"):assert set(d)==keys,(course,"missing keys")
    for k,note in d.items():
        assert isinstance(note,dict) and isinstance(note["paragraphs"],list) and len(note["paragraphs"])>=2,(course,k)
        assert all(isinstance(p,str) and len(p.split())>=15 for p in note["paragraphs"]),(course,k,"thin prose")
        assert len(set(note["paragraphs"]))==len(note["paragraphs"]),(course,k,"duplicate prose")
        if "example" in note:assert isinstance(note["example"],str) and note["example"].strip()
        if "sources" in note:assert all(isinstance(x,list) and len(x)==2 and x[0] and x[1].startswith("https://") for x in note["sources"])
    print(course, len(d), "/", len(keys), "chapter keys;",sum(len(x["paragraphs"]) for x in d.values()),"new paragraphs; complete:",entry.get("complete",False))
def main():
    manifest=json.loads((ROOT/"content/technical-depth/manifest.json").read_text())
    for course,entry in manifest["courses"].items():
        verify(course,entry,json.loads((ROOT/"content/technical-depth"/f"{course}.json").read_text()))
if __name__=="__main__":main()
