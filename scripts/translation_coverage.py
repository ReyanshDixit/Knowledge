from pathlib import Path
import json

ROOT=Path(__file__).resolve().parents[1]
content=ROOT/"content"
languages=json.loads((content/"languages.js").read_text().removeprefix("window.knowledgeLanguages = ").rstrip().removesuffix(";"))
catalog=json.loads((content/"course-catalog.js").read_text().removeprefix("window.knowledgeCourseCatalog = ").rstrip().removesuffix(";"))
fine=json.loads((content/"translations/manifest.json").read_text())
manifest=json.loads((content/"course-translations/manifest.json").read_text())
courses=manifest["courses"]
coverage={"fine-tuning":set(fine["ready"]),**{id:set(entry["ready"]) for id,entry in courses.items()}}
for entry in catalog:
    coverage[entry["id"]].add("en")
total=len(coverage)
active=[language["code"] for language in languages if language["code"]!="original"]
result={}
for code in active:
    available=[id for id,ready in coverage.items() if code in ready]
    if available:
        result[code]={"completed":len(available),"total":total,"missing":[id for id in coverage if id not in available]}
print(json.dumps({"courses":total,"supported_locales":len(active),"fully_covered_locales":[code for code,entry in result.items() if entry["completed"]==total],"coverage":result,"supplemental_courses":{id:{"coverage":entry.get("coverage",{}),"ready":entry["ready"]} for id,entry in manifest.get("supplemental_courses",{}).items()}},ensure_ascii=False,indent=2))
