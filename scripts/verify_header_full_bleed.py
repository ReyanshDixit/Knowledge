from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from io import BytesIO
import argparse
import os
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright, expect

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def serve(root):
    srv=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(root)))
    Thread(target=srv.serve_forever,daemon=True).start()
    return srv,f"http://127.0.0.1:{srv.server_port}/"

def geometry(page):
    return page.locator("header").first.evaluate("""e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);
      return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,background:s.backgroundColor,
              color:s.color,position:s.position,boxShadow:s.boxShadow,border:s.borderTopWidth,
              bottomBorder:s.borderBottomWidth,radius:s.borderTopLeftRadius,paddingTop:s.paddingTop,
              viewport:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth}}""")

def contrast(color):
    import re
    rgb=[int(x)/255 for x in re.findall(r"\d+",color)[:3]]
    linear=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in rgb]
    l=sum(x*w for x,w in zip(linear,[.2126,.7152,.0722]))
    return 1.05/(l+.05)

def capture(page,name,shots,strict,safe=0):
    page.evaluate("document.fonts.ready")
    g=geometry(page)
    image=Image.open(BytesIO(page.screenshot(animations="disabled"))).convert("RGB")
    xs=(0,image.width//2,image.width-1)
    ys=(0,1, safe//2 if safe else 2)
    pixels=[image.getpixel((x,y)) for x in xs for y in ys]
    print(f"{name}: width={g['width']}, y={g['y']}, height={g['height']}, background={g['background']}, top pixels={pixels[:3]}, safe={safe}, overflow={g['overflow']}",flush=True)
    if strict:
        assert abs(g["x"])<1 and abs(g["y"])<1 and abs(g["width"]-g["viewport"])<1, (name,g)
        assert g["background"]=="rgb(255, 255, 255)" and g["boxShadow"]=="none", (name,g)
        assert g["border"]==g["bottomBorder"]==g["radius"]=="0px",(name,g)
        assert all(pixel==(255,255,255) for pixel in pixels),(name,pixels)
        for x in (0,image.width-1):
            assert image.getpixel((x,max(0,int(g["height"])-2)))==(255,255,255),(name,"edge")
        assert not g["overflow"] and contrast(g["color"])>=4.5,(name,g)
        controls=page.locator("header :is(a,button,select)").evaluate_all("nodes=>nodes.filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(e=>({color:getComputedStyle(e).color,top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom}))")
        assert all(contrast(control["color"])>=4.5 and control["top"]>=safe-1 and control["bottom"]<=g["bottom"]+1 for control in controls),(name,controls)
        if page.evaluate("scrollY")<=1:
            assert page.locator("main").first.bounding_box()["y"]>=g["bottom"]-1,(name,"main/header overlap")
        for dialog in page.locator("dialog[open]").all():
            assert dialog.bounding_box()["y"]>=g["bottom"]-1,(name,"dialog/header overlap")
        if safe:
            assert float(g["paddingTop"].removesuffix("px"))>=safe,(name,g)
            first=page.locator("header a").first.bounding_box()
            assert first and first["y"]>=safe,(name,first)
    if shots is not None:
        shots.append((name,image))
    return g

def scroll(page):
    page.evaluate("window.scrollTo({top:Math.min(500,document.documentElement.scrollHeight-innerHeight),behavior:'instant'})")
    page.wait_for_function("scrollY>100")

def exercise(page,width,root,seo,shots,strict,safe=0):
    page.goto(root)
    page.locator("#start-button").click()
    capture(page,"Browse courses",shots,strict,safe)
    page.locator("#close-menu").click()
    page.locator("#search-button").click()
    page.locator("#search-input").fill("LangSmith")
    expect(page.locator('#results a[data-chapter-id="langchain-19"]')).to_be_visible()
    capture(page,"Search results",shots,strict,safe)
    page.locator("#close-search").click()
    page.goto(root+"#harness")
    expect(page.locator("#harness-lesson h2").first).to_be_visible()
    if page.locator("#guide-dismiss").is_visible():
        page.locator("#guide-dismiss").click()
    page.wait_for_function("progressEnabled")
    first=geometry(page)
    capture(page,"Harness reader at top",shots,strict,safe)
    scroll(page)
    scrolled=capture(page,"Harness reader scrolled",shots,strict,safe)
    if strict:assert first["height"]==scrolled["height"]
    y=page.evaluate("scrollY")
    page.locator("#search-button").click()
    page.locator("#search-input").fill("LangGraph")
    expect(page.locator('#results a[data-chapter-id="langchain-15"]')).to_be_visible()
    capture(page,"Search while scrolled",shots,strict,safe)
    if strict:assert abs(page.evaluate("scrollY")-y)<2
    page.locator("#close-search").click()
    if width<=820:
        page.locator("#chapters-button").click()
        capture(page,"Main chapter drawer",shots,strict,safe)
        page.locator("#close-menu").click()
    else:
        page.locator("#menu-button").click()
        page.locator("#menu-topics").click()
        capture(page,"Main chapter drawer",shots,strict,safe)
        page.locator("#close-menu").click()
    if strict and safe:
        page.goto(root+"#harness-chapter-1-2")
        page.wait_for_function("progressEnabled")
        heading=page.locator("#harness-chapter-1-2").bounding_box()
        assert heading["y"]>=geometry(page)["bottom"]-1,("safe-area deep link",heading)
    page.goto(root+"content/courses/langchain-ecosystem/reader.html?chapter=19&lang=en")
    expect(page.locator("#title")).to_have_attribute("data-chapter-id","langchain-19")
    first=capture(page,"LangChain reader at top",shots,strict,safe)
    scroll(page)
    scrolled=capture(page,"LangChain reader scrolled",shots,strict,safe)
    if strict:assert first["height"]==scrolled["height"]
    if width<=820:
        page.locator("#contents").click()
        page.locator("#search").fill("LangSmith")
        capture(page,"LangChain chapter search",shots,strict,safe)
        page.locator("#close").click()
    page.goto(seo+"learn/")
    capture(page,"Generated course index",shots,strict,safe)
    page.goto(seo+"learn/en/langchain-ecosystem/")
    capture(page,"Generated chapter index",shots,strict,safe)
    scroll(page)
    capture(page,"Generated chapter index scrolled",shots,strict,safe)

def sheet(shots,path,width):
    cols=2 if width<1000 else 1
    cell_w=width
    img_h=240
    label_h=24
    rows=(len(shots)+cols-1)//cols
    canvas=Image.new("RGB",(cell_w*cols,(img_h+label_h)*rows),"#e9e9e9")
    draw=ImageDraw.Draw(canvas)
    for i,(name,img) in enumerate(shots):
        x=i%cols*cell_w;y=i//cols*(img_h+label_h)
        draw.rectangle((x,y,x+cell_w,y+label_h),fill="#ececec")
        draw.text((x+9,y+7),name,fill="#181818")
        canvas.paste(img.crop((0,0,img.width,min(img_h,img.height))),(x,y+label_h))
    canvas.save(path,optimize=True)

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--root",type=Path,default=Path(__file__).resolve().parents[1])
    ap.add_argument("--site",type=Path,required=True)
    ap.add_argument("--output",type=Path,required=True)
    ap.add_argument("--before",action="store_true")
    args=ap.parse_args();args.output.mkdir(parents=True,exist_ok=True)
    r,root=serve(args.root);s,seo=serve(args.site)
    phase="before" if args.before else "after"
    try:
        with sync_playwright() as p:
            b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            for width in (320,393,768,1440):
                for color in ("dark","light"):
                    c=b.new_context(viewport={"width":width,"height":852},color_scheme=color,reduced_motion="reduce",is_mobile=width<=820,has_touch=width<=820)
                    page=c.new_page();errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
                    shots=[] if width!=320 and color=="dark" else None
                    exercise(page,width,root,seo,shots,not args.before)
                    assert not errors,errors
                    if shots is not None:
                        sheet(shots,args.output/f"{phase}-{width}.png",width)
                        if width==393:
                            dict(shots)["Search results"].save(args.output/f"{phase}-search-full-393.png",optimize=True)
                    print(f"{phase}: {width}px {color} preference complete",flush=True)
                    c.close()
            c=b.new_context(viewport={"width":393,"height":852},color_scheme="dark",reduced_motion="reduce",is_mobile=True,has_touch=True)
            page=c.new_page();cdp=c.new_cdp_session(page)
            cdp.send("Emulation.setSafeAreaInsetsOverride",{"insets":{"top":32,"left":0,"right":0,"bottom":0}})
            shots=[]
            exercise(page,393,root,seo,shots,not args.before,safe=32)
            sheet(shots,args.output/f"{phase}-safe-area-393.png",393)
            c.close();b.close()
    finally:r.shutdown();s.shutdown()
if __name__=="__main__":
    main()
