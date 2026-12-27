import argparse
import hashlib
import html
import json
import re
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MODEL = "google/madlad400-3b-mt"
BLOCK = re.compile(r"<(p|h[1-6]|pre)(?:\s[^>]*)?>.*?</\1>", re.S)
CODE = re.compile(r"<code(?:\s[^>]*)?>.*?</code>", re.S)
MARKER = re.compile(r"K(\d{6})Z")
CITATION = re.compile(r"\uE200[^\uE201]*\uE201")
TOKEN = re.compile(r"ZXQCODE\d{4}QXZ")

def parse_js(path, prefix):
    text = path.read_text(encoding="utf-8").rstrip()
    if not text.startswith(prefix) or not text.endswith(";"):
        raise ValueError(f"Invalid data file: {path}")
    return json.loads(text[len(prefix):-1])

def source(root):
    markup = parse_js(root / "content/fine-tuning.js", "window.knowledgeFineTuningMarkup = ")
    languages = parse_js(root / "content/languages.js", "window.knowledgeLanguages = ")
    blocks, end = [], 0
    for match in BLOCK.finditer(markup):
        if markup[end:match.start()].strip():
            raise ValueError("Unexpected markup between lesson blocks")
        blocks.append(match.group())
        end = match.end()
    if markup[end:].strip() or not blocks:
        raise ValueError("Incomplete lesson structure")
    return hashlib.sha256(markup.encode()).hexdigest(), blocks, {x["code"] for x in languages}

class TextParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []

    def handle_data(self, data):
        self.parts.append(data)

    def handle_starttag(self, tag, attrs):
        if tag == "br":
            self.parts.append("\n")

def plain_text(block):
    parser = TextParser()
    parser.feed(block)
    return "".join(parser.parts)

def prepare(block):
    if block.startswith("<pre"):
        return "ZXQORIGINALCODEQXZ", []
    codes = []
    def protect(match):
        token = f"ZXQCODE{len(codes):04d}QXZ"
        codes.append((token, match.group()))
        return token
    return CITATION.sub("", plain_text(CODE.sub(protect, block))).rstrip(), codes

def rebuild(block, translated):
    if block.startswith("<pre"):
        return block
    text, codes = prepare(block)
    if not isinstance(translated, str) or not translated.strip():
        raise ValueError("Empty translated segment")
    if sorted(TOKEN.findall(translated)) != sorted(token for token, _ in codes):
        raise ValueError("Translation did not preserve all inline code markers")
    tag = BLOCK.match(block).group(1)
    translated = CITATION.sub("", translated).strip()
    citations = CITATION.findall(plain_text(block))
    if citations:
        translated += " " + " ".join(citations)
    safe = html.escape(translated.strip(), quote=False).replace("\n", "<br>\n")
    for token, original in codes:
        safe = safe.replace(token, original)
    return f"<{tag}>{safe}</{tag}>"

def validate_pack(pack, digest, blocks, target):
    if pack.get("source_sha256") != digest or pack.get("target") != target:
        raise ValueError("Translation source or target mismatch")
    output = pack.get("blocks")
    if not isinstance(output, list) or len(output) != len(blocks):
        raise ValueError("Translation block count does not match complete source")
    for index, (original, translated) in enumerate(zip(blocks, output)):
        match = BLOCK.fullmatch(translated) if isinstance(translated, str) else None
        if not match or match.group(1) != BLOCK.match(original).group(1):
            raise ValueError(f"Missing or mismatched block {index}")
        if original.startswith("<pre"):
            if original != translated:
                raise ValueError(f"Changed original code block {index}")
        elif CODE.findall(original) != CODE.findall(translated) or CITATION.findall(plain_text(original)) != CITATION.findall(plain_text(translated)) or not plain_text(translated).strip():
            raise ValueError(f"Missing code or text in block {index}")
    return True

def atomic_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    tmp.replace(path)

def refresh_manifest(root):
    digest, blocks, allowed = source(root)
    folder = root / "content/translations"
    ready = []
    for path in sorted(folder.glob("*.json")):
        if path.stem not in allowed:
            continue
        pack = json.loads(path.read_text(encoding="utf-8"))
        try:
            validate_pack(pack, digest, blocks, path.stem)
        except ValueError:
            continue
        ready.append(path.stem)
    atomic_json(folder / "manifest.json", {"source_sha256":digest,"ready":ready,"total":len(allowed),"blocks":len(blocks)})
    return ready

def save_pack(root, target, translated, method):
    digest, blocks, allowed = source(root)
    if target not in allowed or len(translated) != len(blocks):
        raise ValueError("Unsupported language or incomplete translation")
    result = [rebuild(block, text) for block, text in zip(blocks, translated)]
    pack = {"target":target,"source_sha256":digest,"block_count":len(blocks),"method":method,"machine_translation":True,"blocks":result}
    validate_pack(pack, digest, blocks, target)
    atomic_json(root / "content/translations" / (target + ".json"), pack)
    ready = refresh_manifest(root)
    unchanged = sum(plain_text(a).strip()==plain_text(b).strip() for a,b in zip(blocks,result) if not a.startswith("<pre"))
    print(f"{target}: {len(blocks)} blocks verified; {unchanged} unchanged non-code blocks; {len(ready)}/{len(allowed)} packs ready. Semantic review is still required.")

def export_docx(root, output):
    from docx import Document
    digest, blocks, _ = source(root)
    doc = Document()
    doc.core_properties.title = "Knowledge fine-tuning translation source"
    doc.core_properties.author = "Knowledge"
    for index, block in enumerate(blocks):
        text, _ = prepare(block)
        doc.add_paragraph(f"K{index:06d}Z {text}")
    doc.save(output)
    print(f"Exported {len(blocks)} indexed blocks, source hash {digest}")

def import_docx(root, path, target, allow_missing_markers=False):
    from docx import Document
    _, blocks, _ = source(root)
    paragraphs = [p.text.strip() for p in Document(path).paragraphs if p.text.strip()]
    if len(paragraphs) != len(blocks):
        raise ValueError("Translated document paragraph count differs from source")
    output, missing = [], []
    for index, text in enumerate(paragraphs):
        matches = list(MARKER.finditer(text))
        if not matches:
            if not allow_missing_markers:
                raise ValueError(f"Missing block index {index}; inspect it manually before allowing positional recovery")
            missing.append(index)
        elif len(matches) != 1 or int(matches[0].group(1)) != index:
            raise ValueError(f"Duplicate, reordered or incorrect block index {index}")
        else:
            match = matches[0]
            text = (text[:match.start()] + text[match.end():]).strip()
        if not text:
            raise ValueError(f"Empty translated block {index}")
        output.append(text)
    if missing:
        print("Positional recovery after manual review:", missing)
    save_pack(root, target, output, "indexed-document-translation")

def generate(root, targets, batch_size, revision, device):
    import torch
    from transformers import T5ForConditionalGeneration, T5Tokenizer
    if device == "cuda" and not torch.cuda.is_available():
        raise RuntimeError("Offline model generation requires a compatible CUDA GPU, or explicitly select --device cpu")
    if device == "cuda" and torch.cuda.get_device_properties(0).total_memory < 14 * 1024**3:
        raise RuntimeError("At least 14 GiB GPU memory is required")
    digest, blocks, allowed = source(root)
    tokenizer = T5Tokenizer.from_pretrained(MODEL, revision=revision)
    model = T5ForConditionalGeneration.from_pretrained(MODEL, revision=revision, torch_dtype=torch.float16 if device=="cuda" else torch.float32).to(device).eval()
    aliases = {"iw":"he","jw":"jv","tl":"fil","zh-CN":"zh"}
    unsupported = []
    for target in targets:
        if target not in allowed:
            raise ValueError("Unknown locale: " + target)
        existing = root / "content/translations" / (target + ".json")
        if existing.exists():
            try:
                validate_pack(json.loads(existing.read_text(encoding="utf-8")),digest,blocks,target)
                print(target,"already complete")
                continue
            except ValueError:
                pass
        token = "<2" + aliases.get(target,target) + ">"
        if tokenizer.convert_tokens_to_ids(token) == tokenizer.unk_token_id:
            unsupported.append(target)
            print(target,"not supported by the offline model; no pack written",flush=True)
            continue
        work = [(i,prepare(block)[0]) for i,block in enumerate(blocks) if not block.startswith("<pre")]
        translations = ["" for _ in blocks]
        try:
            for start in range(0,len(work),batch_size):
                batch = work[start:start+batch_size]
                encoded = tokenizer([token+" "+text for _,text in batch],return_tensors="pt",padding=True,truncation=False)
                if encoded["input_ids"].shape[1] > 1024:
                    raise ValueError("Input block too large; refusing truncation")
                with torch.inference_mode():
                    generated = model.generate(**{k:v.to(device) for k,v in encoded.items()},max_new_tokens=512,num_beams=1,do_sample=False)
                if any(tokenizer.eos_token_id not in row.tolist() for row in generated):
                    raise ValueError("Translation hit generation limit")
                for (index,_),text in zip(batch,tokenizer.batch_decode(generated,skip_special_tokens=True)):
                    translations[index] = text
                if start % (batch_size*20)==0:
                    print(target, min(start+batch_size,len(work)), "/",len(work),flush=True)
            save_pack(root,target,translations,MODEL+"@"+str(getattr(model.config,"_commit_hash",revision)))
        except ValueError as exc:
            unsupported.append(target)
            print(target,"pack rejected:",exc,flush=True)
    if unsupported:
        raise SystemExit("Uncompleted locales: "+", ".join(unsupported))

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--root",type=Path,default=ROOT)
    subs=parser.add_subparsers(dest="command",required=True)
    export=subs.add_parser("export-docx")
    export.add_argument("output",type=Path)
    imp=subs.add_parser("import-docx")
    imp.add_argument("language")
    imp.add_argument("file",type=Path)
    imp.add_argument("--allow-missing-markers",action="store_true",help="Only after manually verifying every missing index against its source position")
    gen=subs.add_parser("generate")
    gen.add_argument("--languages",required=True,help="Comma-separated locale IDs, or all")
    gen.add_argument("--batch-size",type=int,default=8)
    gen.add_argument("--revision",default="main")
    gen.add_argument("--device",choices=["cuda","cpu"],default="cuda")
    subs.add_parser("verify")
    args=parser.parse_args()
    if args.command=="export-docx":export_docx(args.root,args.output)
    elif args.command=="import-docx":import_docx(args.root,args.file,args.language,args.allow_missing_markers)
    elif args.command=="verify":print("Verified packs:",refresh_manifest(args.root))
    else:
        _,_,allowed=source(args.root)
        targets=sorted(allowed) if args.languages=="all" else args.languages.split(",")
        if not 1<=args.batch_size<=32:raise ValueError("Batch size must be 1–32")
        generate(args.root,targets,args.batch_size,args.revision,args.device)

if __name__=="__main__":
    main()
