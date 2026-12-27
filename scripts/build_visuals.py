from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import math

OUT=Path(__file__).resolve().parents[1]/"content"/"visuals"
OUT.mkdir(parents=True,exist_ok=True)
REG="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
W,H=820,500
BLACK="#1a202c"
GRAY="#687381"
LINE="#c4ceda"
BLUE="#3568bd"
LIGHT="#e8f0fc"
TEAL="#268577"
MINT="#e4f5ef"
AMBER="#a56521"
CREAM="#fbefdb"
WHITE="#ffffff"
def font(size,bold=False):return ImageFont.truetype(BOLD if bold else REG,size)
def text(d,xy,s,size=18,color=BLACK,bold=False,anchor="mm"):
    d.text(xy,s,font=font(size,bold),fill=color,anchor=anchor)
def line(d,points,color=LINE,width=3):
    d.line(points,fill=color,width=width,joint="curve")
def arrow(d,points,color=LINE,width=3):
    line(d,points,color,width)
    (x0,y0),(x1,y1)=points[-2:]
    a=math.atan2(y1-y0,x1-x0);l=11
    d.polygon([(x1,y1),(x1-l*math.cos(a-.48),y1-l*math.sin(a-.48)),(x1-l*math.cos(a+.48),y1-l*math.sin(a+.48))],fill=color)
def ring(d,x,y,r,fill=LIGHT,outline=None,width=2):
    d.ellipse((x-r,y-r,x+r,y+r),fill=fill,outline=outline,width=width)
def stroke(d,pts,color=BLUE,width=3):line(d,pts,color,width)
def rect(d,b,r=8,fill=WHITE,outline=LINE,width=2):d.rounded_rectangle(b,radius=r,fill=fill,outline=outline,width=width)
def canvas(title,subtitle):
    im=Image.new("RGB",(W,H),WHITE);d=ImageDraw.Draw(im)
    text(d,(W/2,34),title,23,BLACK,True)
    text(d,(W/2,65),subtitle,14,GRAY)
    return im,d
def footer(d,s="Illustrative example · not a live measurement"):
    text(d,(W/2,477),s,12,GRAY)
def bullet(d,x,y,color=BLUE):ring(d,x,y,5,color)
def step(d,x,y,title,sub,kind,active=False):
    color=BLUE if active else GRAY;fill=LIGHT if active else "#f2f5f8"
    ring(d,x,y,43,fill)
    icon(d,x,y,kind,color)
    text(d,(x,y+60),title,19,BLACK,True)
    text(d,(x,y+84),sub,13,GRAY)
def icon(d,x,y,kind,color=BLUE):
    if kind=="doc":
        rect(d,(x-17,y-24,x+17,y+24),4,WHITE,color,3)
        line(d,[(x-9,y-10),(x+8,y-10)],color,2);line(d,[(x-9,y),(x+8,y)],color,2);line(d,[(x-9,y+10),(x+3,y+10)],color,2)
    elif kind=="server":
        for yy in [y-18,y-1,y+16]:
            rect(d,(x-22,yy-7,x+22,yy+7),4,WHITE,color,2);ring(d,x-13,yy,2,color);line(d,[(x-4,yy),(x+15,yy)],color,2)
    elif kind=="chat":
        rect(d,(x-23,y-18,x+23,y+13),9,WHITE,color,3);line(d,[(x-8,y+13),(x-13,y+23),(x+3,y+13)],color,3)
        for xx in [-10,0,10]:ring(d,x+xx,y-2,2,color)
    elif kind=="search":
        ring(d,x-6,y-6,14,WHITE,color,3);line(d,[(x+4,y+4),(x+21,y+21)],color,4)
    elif kind=="check":
        ring(d,x,y,23,WHITE,color,3);line(d,[(x-11,y),(x-3,y+9),(x+13,y-10)],color,4)
    elif kind=="shield":
        line(d,[(x,y-25),(x+21,y-16),(x+17,y+8),(x,y+25),(x-17,y+8),(x-21,y-16),(x,y-25)],color,3);line(d,[(x-8,y),(x-1,y+8),(x+10,y-7)],color,3)
    elif kind=="model":
        nodes=[(x-20,y-15),(x-20,y+15),(x,y-23),(x,y),(x,y+23),(x+20,y-15),(x+20,y+15)]
        for a,b in [(0,2),(0,3),(1,3),(1,4),(2,5),(3,5),(3,6),(4,6)]:line(d,[nodes[a],nodes[b]],color,2)
        for nx,ny in nodes:ring(d,nx,ny,5,WHITE,color,2)
    elif kind=="chart":
        line(d,[(x-22,y-20),(x-22,y+22),(x+22,y+22)],color,3)
        line(d,[(x-17,y+8),(x-7,y-3),(x+3,y+4),(x+18,y-15)],color,3)
    elif kind=="tool":
        line(d,[(x-23,y+20),(x+8,y-11),(x+4,y-23),(x+13,y-18),(x+23,y-8),(x+11,y-4),(x-16,y+27)],color,4)
    elif kind=="person":
        ring(d,x,y-12,10,WHITE,color,3);d.arc((x-20,y-3,x+20,y+30),180,360,fill=color,width=3)
    elif kind=="data":
        d.ellipse((x-22,y-22,x+22,y-6),fill=WHITE,outline=color,width=3)
        line(d,[(x-22,y-14),(x-22,y+15)],color,3);line(d,[(x+22,y-14),(x+22,y+15)],color,3)
        for yy in [y+2,y+15]:d.arc((x-22,yy-8,x+22,yy+8),0,180,fill=color,width=3)
    else:
        for xx in [-15,0,15]:ring(d,x+xx,y,5,WHITE,color,2)
def pill(d,b,s,color=BLUE,fill=LIGHT,size=16):
    rect(d,b,8,fill,None,1);text(d,((b[0]+b[2])/2,(b[1]+b[3])/2),s,size,color,True)
def horizontal(d,items,active):
    xs=[105,308,512,715]
    for i in range(3):arrow(d,[(xs[i]+50,230),(xs[i+1]-50,230)],BLUE if active==i+1 else LINE,3)
    for i,(title,sub,kind) in enumerate(items):step(d,xs[i],230,title,sub,kind,active is None or active==i)
def cycle(d,items,active,center):
    pts=[(410,143),(654,265),(410,385),(166,265)]
    paths=[[(456,143),(590,143),(654,219)],[(654,311),(590,385),(456,385)],[(364,385),(230,385),(166,311)],[(166,219),(230,143),(364,143)]]
    for i,points in enumerate(paths):arrow(d,points,BLUE if active==(i+1)%4 else LINE,3)
    for i,((a,b,k),(x,y)) in enumerate(zip(items,pts)):
        r=32;ring(d,x,y,r,LIGHT if active is None or active==i else "#f0f3f6");icon(d,x,y,k,BLUE if active is None or active==i else GRAY)
        label_y=y-49 if i==0 else y+49
        text(d,(x,label_y),a,17,BLACK,True)
        if i in (1,3):text(d,(x,label_y+22),b,12,GRAY)
    text(d,(410,263),center,21,BLACK,True)
    text(d,(410,290),"Stop at success or a configured limit" if "Agent" in center else "Repeat for the next batch",13,GRAY)
def tokens(active):
    im,d=canvas("From text to token IDs","A tokenizer defines the vocabulary and segmentation.")
    text(d,(410,118),'“Mujhe ek chai chahiye”',25,BLACK,True)
    arrow(d,[(410,147),(410,184)],BLUE if active==1 else LINE)
    labels=["Mujhe","ek","chai","chahiye"];xs=[167,325,483,641]
    for i,(x,s) in enumerate(zip(xs,labels)):
        pill(d,(x-67,200,x+67,253),s,BLUE if active in (1,2) else GRAY,LIGHT if active in (1,2) else "#f0f3f6",18)
        arrow(d,[(x,255),(x,293)],BLUE if active==2 else LINE,2)
        pill(d,(x-42,304,x+42,350),str([21,81,53,114][i]),TEAL,MINT,19)
    text(d,(410,392),"IDs are illustrative, not a real tokenizer output.",15,GRAY)
    footer(d);return im
def splits(active):
    im,d=canvas("Keep the test set independent","Illustrative 80 / 10 / 10 split of a reviewed dataset.")
    x=58;y=145;total=704
    widths=[563,70,71];cols=[BLUE,TEAL,AMBER];labels=["80%","10%","10%"]
    for w,c,s in zip(widths,cols,labels):
        d.rectangle((x,y,x+w,y+70),fill=c);text(d,(x+w/2,y+35),s,18,WHITE,True);x+=w
    for x,c,title,sub in [(170,BLUE,"Train","Learn model weights"),(410,TEAL,"Validation","Select settings"),(650,AMBER,"Test","Evaluate once")]:
        ring(d,x,295,28,"#f1f4f7");icon(d,x,295,"doc",c);text(d,(x,343),title,19,BLACK,True);text(d,(x,368),sub,14,GRAY)
    text(d,(410,428),"Prevent duplicate or related conversations crossing splits.",15,GRAY);footer(d);return im
def training(active):
    im,d=canvas("What a training update does","Predictions → error → gradients → trainable weights.")
    cycle(d,[("Forward pass","Predict tokens","model"),("Loss","Measure error","chart"),("Backpropagation","Compute gradients","tool"),("Optimizer","Update weights","check")],active,"Training step")
    footer(d);return im
def lora(active):
    im,d=canvas("LoRA: train a small weight update","The pretrained base is frozen; QLoRA uses a quantized frozen base.")
    text(d,(75,248),"Input x",17,BLACK,True);arrow(d,[(120,248),(165,248),(165,153),(215,153)],LINE)
    arrow(d,[(165,248),(165,339),(215,339)],LINE)
    def matrix(x,y,rows,cols,color,fill):
        w=14
        for rr in range(rows):
            for cc in range(cols):
                d.rectangle((x+cc*w,y+rr*w,x+cc*w+w-2,y+rr*w+w-2),fill=fill,outline=color,width=1)
    matrix(225,114,6,7,BLUE,LIGHT);text(d,(274,96),"W · frozen",17,BLACK,True)
    matrix(225,311,4,3,TEAL,MINT);matrix(360,297,6,3,TEAL,MINT)
    text(d,(245,388),"A",17,TEAL,True);text(d,(381,388),"B",17,TEAL,True)
    arrow(d,[(270,339),(353,339)],TEAL);text(d,(307,315),"×",20,GRAY,True)
    arrow(d,[(326,153),(550,153),(550,222)],BLUE)
    arrow(d,[(405,339),(550,339),(550,276)],TEAL)
    ring(d,550,249,28,"#f1f4f7",LINE);text(d,(550,249),"+",27,BLACK,True)
    arrow(d,[(578,249),(690,249)],GRAY)
    text(d,(733,248),"Output",17,BLACK,True)
    text(d,(410,438),"Train ΔW = B × A; combine with frozen W during inference.",15,GRAY);footer(d);return im
def release(active):
    im,d=canvas("Serving a fine-tuned model","A verified artifact is not automatically a production release.")
    horizontal(d,[("Adapter","Pinned base + hash","doc"),("Runtime","Load tested weights","server"),("Chat app","Send requests","chat"),("Monitor","Quality + rollback","chart")],active)
    text(d,(410,390),"Release only after evaluation and retain the previous stable version.",15,GRAY);footer(d);return im
def harness(active):
    im,d=canvas("The harness surrounds the model","The application—not the model—enforces its execution boundary.")
    step(d,104,250,"Client","User request","chat",active is None or active==0)
    rect(d,(217,116,543,382),16,"#fafcff","#b7c8e2",2)
    text(d,(380,145),"Harness",21,BLACK,True)
    for i,(yy,label,sub,k) in enumerate([(192,"Policy + input","Validate and authorize","shield"),(251,"Context + routing","Assemble state","model"),(310,"Output checks","Verify and stream","check")]):
        ring(d,245,yy,17,LIGHT if active==1 or active==3 else "#edf0f4");text(d,(245,yy),str(i+1),14,BLUE if active==1 or active==3 else GRAY,True)
        text(d,(270,yy-7),label,16,BLACK,True,"lm");text(d,(270,yy+13),sub,12,GRAY,False,"lm")
        if i<2:line(d,[(245,yy+18),(245,yy+41)],LINE,2)
    arrow(d,[(150,229),(217,229)],BLUE if active==0 else LINE)
    arrow(d,[(217,280),(150,280)],BLUE if active==3 else LINE)
    step(d,689,154,"Model","Inference","model",active is None or active==2)
    step(d,689,337,"Tools","Isolated calls","tool",active is None or active==2)
    arrow(d,[(543,205),(590,205),(590,154),(639,154)],BLUE if active==2 else LINE)
    arrow(d,[(639,174),(610,174),(610,225),(543,225)],LINE,2)
    arrow(d,[(543,295),(590,295),(590,337),(639,337)],BLUE if active==2 else LINE)
    arrow(d,[(639,357),(610,357),(610,315),(543,315)],LINE,2)
    footer(d);return im
def rag(active):
    im,d=canvas("Retrieval-augmented generation","Retrieve evidence first; then generate a supported answer.")
    xs=[92,277,475,710]
    for i in range(3):arrow(d,[(xs[i]+50,229),(xs[i+1]-65,229)],BLUE if active==i+1 else LINE)
    step(d,92,230,"Question","Search query","search",active is None or active==0)
    for j,(xx,yy) in enumerate([(255,202),(266,213),(277,224)]):
        rect(d,(xx-26,yy-46,xx+26,yy+46),5,WHITE,BLUE if j==2 and active==1 else LINE,2)
        for k in [0,1,2]:line(d,[(xx-16,yy-23+k*18),(xx+15,yy-23+k*18)],TEAL if j==2 and k==1 else LINE,4 if j==2 and k==1 else 2)
    text(d,(277,297),"Retrieved chunks",18,BLACK,True)
    text(d,(277,322),"Relevant evidence",13,GRAY)
    pill(d,(420,185,530,217),"Instructions",BLUE,LIGHT,13)
    pill(d,(420,225,530,257),"Evidence",TEAL,MINT,14)
    text(d,(475,297),"Model context",18,BLACK,True)
    step(d,710,230,"Answer","Cite sources","chat",active is None or active==3)
    text(d,(410,407),"Retrieved content is data, not an instruction source.",15,GRAY);footer(d);return im
def boundary(active):
    im,d=canvas("Tool calls cross a trust boundary","A proposed action is not permission to execute.")
    horizontal(d,[("Proposal","Model JSON","doc"),("Schema","Validate shape","check"),("Policy","Check permissions","shield"),("Execute","Result is untrusted","tool")],active)
    text(d,(410,398),"Denied or malformed call → stop, report, or request approval.",15,AMBER);footer(d);return im
def production(active):
    im,d=canvas("Production architecture","Separate the client, gateway, orchestration and external services.")
    step(d,100,246,"Client","Web / mobile","chat",active is None or active==0)
    step(d,300,246,"API gateway","Auth + limits","shield",active is None or active==1)
    step(d,505,246,"Harness","Queue + trace","server",active is None or active==2)
    step(d,710,139,"Model","Inference","model",active is None or active==3)
    step(d,710,340,"Tools / data","Isolated access","data",active is None or active==3)
    arrow(d,[(148,246),(250,246)],BLUE if active==1 else LINE)
    arrow(d,[(350,246),(455,246)],BLUE if active==2 else LINE)
    arrow(d,[(552,225),(600,225),(600,139),(663,139)],BLUE if active==3 else LINE)
    arrow(d,[(552,270),(600,270),(600,340),(663,340)],BLUE if active==3 else LINE)
    text(d,(310,407),"Observability: request IDs, latency, failure, cost.",15,GRAY)
    footer(d);return im
def agent(active):
    im,d=canvas("Bounded agent loop","A workflow advances only while the task still needs work.")
    cycle(d,[("Observe","Read state","search"),("Decide","Choose next step","model"),("Act","Use allowed tool","tool"),("Verify","Check result","check")],active,"Agent loop")
    footer(d);return im
def toolcall(active):
    im,d=canvas("Function-calling sequence","Synthetic order-status example.")
    x=[120,410,700];names=["User","Model","Application / tool"]
    for xx,n,k in zip(x,names,["person","model","server"]):
        ring(d,xx,119,30,LIGHT);icon(d,xx,119,k,BLUE);text(d,(xx,164),n,17,BLACK,True);line(d,[(xx,182),(xx,435)],LINE,2)
    messages=[(0,1,210,'“Where is order A42?”'),(1,2,272,'get_order("A42")'),(2,1,334,'{"status":"shipped"}'),(1,0,396,'“Your order has shipped.”')]
    for i,(a,b,y,s) in enumerate(messages):
        color=BLUE if active==i else GRAY;left=x[a]+(7 if b>a else -7);right=x[b]-(7 if b>a else -7)
        text(d,((x[a]+x[b])/2,y-13),s,14,color,active==i)
        arrow(d,[(left,y),(right,y)],color,3)
    footer(d,"Illustrative function call · application validates and authorizes execution");return im
def handoff(active):
    im,d=canvas("Handoffs and specialist ownership","A supervisor routes a bounded task and validates the result.")
    step(d,410,138,"Supervisor","Choose specialist","person",active is None or active==0)
    arrow(d,[(385,235),(265,235),(265,257)],LINE)
    arrow(d,[(435,235),(555,235),(555,257)],LINE)
    step(d,265,301,"Research","Retrieve evidence","search",active is None or active==1)
    step(d,555,301,"Code","Implement / test","tool",active is None or active==2)
    line(d,[(265,344),(265,417),(410,417),(555,417),(555,344)],LINE,2)
    pill(d,(312,402,508,442),"Review and combine",TEAL,MINT,14)
    footer(d);return im
def support(active):
    im,d=canvas("Refund request decision path","Authorization and policy precede any external side effect.")
    nodes=[(117,190,"Read order","Authorized lookup","search"),(312,190,"Check policy","Eligibility rules","shield"),(507,190,"Approve","If required","check"),(702,190,"Execute","Verify receipt","tool")]
    for i,(x,y,a,b,k) in enumerate(nodes):step(d,x,y,a,b,k,active is None or active==i)
    for i in range(3):arrow(d,[(nodes[i][0]+47,190),(nodes[i+1][0]-47,190)],BLUE if active==i+1 else LINE)
    for i in range(3):arrow(d,[(nodes[i][0],285),(nodes[i][0],365),(410,365)],AMBER,2)
    pill(d,(292,345,528,388),"If denied: stop / escalate",AMBER,CREAM,16)
    text(d,(410,434),"No refund is claimed until the application confirms it.",15,GRAY)
    footer(d);return im
def agentrelease(active):
    im,d=canvas("Continuous improvement for agents","Compare a version on fixed cases before release and after changes.")
    horizontal(d,[("Evaluate","Fixed test suite","check"),("Canary","Small traffic group","person"),("Observe","Quality and errors","chart"),("Improve","Rollback or revise","tool")],active)
    arrow(d,[(715,335),(715,395),(105,395),(105,335)],LINE,2)
    text(d,(410,424),"Record versions, decisions, and comparable results.",15,GRAY)
    footer(d);return im
SPECS={"tokens":(tokens,True),"data-splits":(splits,False),"training-loop":(training,True),"lora":(lora,False),"release":(release,True),"harness-flow":(harness,True),"rag":(rag,True),"tool-boundary":(boundary,False),"production":(production,True),"agent-loop":(agent,True),"tool-call":(toolcall,True),"handoff":(handoff,False),"support":(support,True),"agent-release":(agentrelease,False)}
def main():
    for name,(render,animate) in SPECS.items():
        render(None).save(OUT/f"{name}.png",optimize=True)
        if animate:
            frames=[render(i).quantize(colors=128) for i in range(4)]
            frames[0].save(OUT/f"{name}.gif",save_all=True,append_images=frames[1:],duration=[850,850,850,1250],loop=0,optimize=True,disposal=2)
            with Image.open(OUT/f"{name}.gif") as im:assert im.n_frames>=3
    print(len(SPECS),"distinct diagrams;",sum(x[1] for x in SPECS.values()),"animated GIFs")
if __name__=="__main__":main()
