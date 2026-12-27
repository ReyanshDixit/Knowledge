from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import math

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"content"/"visuals"
OUT.mkdir(parents=True,exist_ok=True)
FONT="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
W,H=820,500
BG="#f7f7f7"
INK="#181818"
MUTED="#5d5d5d"
BLUE="#2856d7"
LINE="#dedede"
SPECS=[
("tokens","Text becomes token IDs",["Raw text","Tokenizer","Token IDs","Model input"],["Mujhe ek chai","Split into pieces","[21, 81, 53] (example)","Numeric sequence"],True),
("data-splits","Independent dataset splits",["Create dataset","Training set","Validation set","Frozen test set"],["Reviewed examples","Learn weights","Choose settings","Evaluate once"],False),
("training-loop","Training step",["Forward pass","Loss","Backpropagation","Optimizer update"],["Predict tokens","Measure error","Compute gradients","Update trainable weights"],True),
("lora","LoRA and QLoRA",["Frozen base","LoRA adapter","Combine outputs","Evaluate"],["QLoRA: quantized","Small trainable matrices","Base + adapter","Before release"],False),
("release","Fine-tuned model in production",["Verified adapter","Serving runtime","Chat application","Monitor + rollback"],["Pinned base and hash","Load correct artifact","Send requests","Compare quality"],True),
("harness-flow","A request passes through a harness",["User request","Policy + context","Model / tools","Validate response"],["Client input","Check, assemble","Bounded tool calls","Stream safe output"],True),
("rag","RAG request flow",["User question","Retrieve evidence","Build context","Generate + cite"],["Search query","Relevant chunks","Instructions + evidence","Grounded answer"],True),
("tool-boundary","Tool execution boundary",["Model proposes","Validate arguments","Permission check","Tool result"],["Tool name + JSON","Schema + policy","Approve if needed","Untrusted evidence"],False),
("production","Production connection",["Web client","API gateway","Harness worker","Model + tools"],["Request + session","Auth + limits","Queue + trace","Isolated services"],True),
("agent-loop","Bounded agent loop",["Observe","Decide","Act","Verify"],["Read task + state","Choose next step","Execute allowed tool","Done or repeat"],True),
("tool-call","Function tool calling",["User intent","Model tool call","Application executes","Model responds"],["Check order status","get_order(id)","Validate and lookup","Use actual result"],True),
("handoff","Supervisor and specialist handoff",["User task","Supervisor","Specialist","Supervisor review"],["Request arrives","Choose owner","Bounded subtask","Validate result"],False),
("support","Support agent: order and refund",["Customer request","Read order","Refund eligibility","Approval + action"],["Order ID","Authorized lookup","Apply business policy","Confirm real result"],True),
("agent-release","Agent deployment loop",["Evaluate","Release gradually","Monitor traces","Rollback / improve"],["Fixed test suite","Small traffic group","Quality, errors, cost","Versioned controls"],False),
]
def font(size,bold=False):return ImageFont.truetype(BOLD if bold else FONT,size)
def arrow(draw,points,color,width=3):
    draw.line(points,fill=color,width=width,joint="curve")
    (x0,y0),(x1,y1)=points[-2:]
    a=math.atan2(y1-y0,x1-x0)
    ar=11
    draw.polygon([(x1,y1),(x1-ar*math.cos(a-.5),y1-ar*math.sin(a-.5)),(x1-ar*math.cos(a+.5),y1-ar*math.sin(a+.5))],fill=color)
def draw_frame(name,title,labels,notes,active=None,phase=0):
    im=Image.new("RGB",(W,H),BG);d=ImageDraw.Draw(im)
    d.rounded_rectangle((18,18,W-18,H-18),radius=16,fill="#ffffff",outline=LINE,width=2)
    d.text((42,39),title,font=font(25,True),fill=INK)
    d.line((42,79,W-42,79),fill=LINE,width=2)
    boxes=[(42,104,373,245),(447,104,778,245),(447,300,778,441),(42,300,373,441)]
    edges=[[(373,174),(447,174)],[(613,245),(613,300)],[(447,371),(373,371)]]
    if name=="data-splits":
        boxes=[(42,104,373,245),(447,104,778,245),(447,300,778,441),(42,300,373,441)]
        edges=[[(373,174),(447,174)],[(373,195),(411,195),(411,370),(447,370)],[(207,245),(207,300)]]
    elif name=="lora":
        labels=["Frozen base","LoRA adapter","Combine outputs","Evaluate"]
        notes=["Base weights unchanged","Train low-rank delta","Add base + delta","Compare before release"]
        boxes=[(42,104,373,245),(447,104,778,245),(447,300,778,441),(42,300,373,441)]
        edges=[[(207,245),(207,273),(613,273),(613,300)],[(613,245),(613,300)],[(447,371),(373,371)]]
    for i,path in enumerate(edges):
        highlight=active is not None and (i==active-1 or (name=="agent-loop" and active==0))
        arrow(d,path,BLUE if highlight else "#a6a6a6",4 if highlight else 3)
    for i,(x0,y0,x1,y1) in enumerate(boxes):
        focused=i==active
        fill="#edf2ff" if focused else "#fafafa"
        d.rounded_rectangle((x0,y0,x1,y1),radius=12,fill=fill,outline=BLUE if focused else LINE,width=3 if focused else 2)
        d.rounded_rectangle((x0+15,y0+16,x0+54,y0+53),radius=9,fill=BLUE if focused else "#e9e9e9")
        color="#ffffff" if focused else INK
        d.text((x0+28,y0+21),str(i+1),font=font(19,True),fill=color)
        d.text((x0+16,y0+64),labels[i],font=font(23,True),fill=INK)
        d.text((x0+16,y0+102),notes[i],font=font(17),fill=MUTED)
    if name=="agent-loop":
        arrow(d,[(42,370),(29,370),(29,174),(42,174)],BLUE if active==0 else "#a6a6a6",3)
    footer="Illustrative architecture · Not a live system or benchmark"
    d.text((42,458),footer,font=font(13),fill=MUTED)
    return im
def main():
    for name,title,labels,notes,animate in SPECS:
        static=draw_frame(name,title,labels,notes)
        static.save(OUT/f"{name}.png",optimize=True)
        if animate:
            frames=[draw_frame(name,title,labels,notes,active=i).quantize(colors=96) for i in range(4)]
            frames[0].save(OUT/f"{name}.gif",save_all=True,append_images=frames[1:],duration=[850,850,850,1250],loop=0,optimize=True,disposal=2)
            with Image.open(OUT/f"{name}.gif") as im:
                assert im.n_frames==4
        assert (OUT/f"{name}.png").stat().st_size>1000
    print(len(SPECS),"static diagrams;",sum(x[-1] for x in SPECS),"animated GIFs.")
if __name__=="__main__":main()
