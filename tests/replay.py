#!/usr/bin/env python3
"""Replays every built lesson in a browser, doing each step with the lesson's own "sol", and reports any step the manual does not accept.
   Run from the folder that holds both mch-registry-training and cbio-mch-register:  python3 mch-registry-training/tests/replay.py [lesson ids]"""
import asyncio,json,sys,threading,http.server,socketserver,os
from playwright.async_api import async_playwright
ROOT=os.environ.get("ROOT","/home/claude"); PORT=8790
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def log_message(s,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.ThreadingTCPServer(("127.0.0.1",PORT),Q); threading.Thread(target=srv.serve_forever,daemon=True).start()
PRE=r'''const w=ms=>new Promise(r=>setTimeout(r,ms)),GAP=__GAP__;
const c=async s=>{const e=document.querySelector(s);if(!e)throw new Error("no "+s);e.click();await w(GAP);};
const ty=async(s,v)=>{const e=document.querySelector(s);if(!e)throw new Error("no "+s);e.focus();e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}));await w(140);};
const sel=ty,ans=(id,v)=>c('button[data-ans="'+id+'"][data-v="'+v+'"]'),multi=(id,v)=>c('button[data-multi="'+id+'"][data-v="'+v+'"]'),none=id=>c('button[data-none="'+id+'"]');
const fill=async spec=>{for(let n=0;n<80;n++){const F=UI.f,p=subj(F.kind,F.id),qs=questions(F.slot,S.sess.role,F.a,p);let did=false;
  for(const q of qs){const a=F.a[q.id],wv=spec[q.id];
    if(q.ty==="yn"){const t=wv===undefined?(q.id==="o_sick"?0:1):wv;if(a!==t){await ans(q.id,t);did=true;break;}}
    else if(q.ty==="pick"){const t=wv===undefined?0:wv;if(a!==t){await ans(q.id,t);did=true;break;}}
    else if(q.ty==="multi"){if(!Array.isArray(a)){if((wv||[]).length)await multi(q.id,wv[0]);else await none(q.id);did=true;break;}const m=(wv||[]).find(i=>!a.includes(i));if(m!==undefined){await multi(q.id,m);did=true;break;}}
    else if(q.ty==="vax"){if(!document.querySelector('button[data-none="c_vax"]'))continue;const x=F.a.c_vax;if(!Array.isArray(x)){if((wv||[]).length)await c('button[data-vax="'+wv[0]+'"]');else await none("c_vax");did=true;break;}const m=(wv||[]).find(i=>!x.includes(i));if(m!==undefined){await c('button[data-vax="'+m+'"]');did=true;break;}}
    else if(wv!==undefined&&+a!==wv){await ty("#q_"+q.id,String(wv));did=true;break;}}
  if(!did)return;}};'''
async def main():
    want=sys.argv[1:]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=await b.new_page(viewport={"width":1500,"height":1000}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)[:200]))
        await pg.goto(f"http://127.0.0.1:{PORT}/mch-registry-training/index.html?reg=../cbio-mch-register/"); await pg.wait_for_timeout(2500)
        if os.environ.get("TLANG")=="sw": await pg.evaluate("(ST.lang='sw',save(),R.lang(),render(),1)")   # TLANG=sw replays the lessons with the manual and the Register in Kiswahili
        ids=await pg.evaluate("LESSONS.filter(l=>l.steps).map(l=>l.id)"); planned=await pg.evaluate("LESSONS.filter(l=>!l.steps).map(l=>l.id)")
        fr=lambda: next(f for f in pg.frames if f!=pg.main_frame)
        ST=lambda: pg.evaluate("RUN?{state:RUN.state,i:RUN.i,n:(RUN.steps||[]).length,fb:RUN.fb,miss:RUN.miss,qi:RUN.qi,pts:RUN.pts,max:RUN.max,V:RUN.V,q:RUN.q?{kind:RUN.q.kind,ans:RUN.q.ans,num:RUN.q.num,multi:!!RUN.q.multi,n:(RUN.q.opts||[]).length}:null,s:RUN.steps&&RUN.steps[RUN.i]?{t:RUN.steps[RUN.i].t,auto:RUN.steps[RUN.i].auto!==false&&RUN.steps[RUN.i].t==='do',sol:RUN.steps[RUN.i].sol||'',k:RUN.steps[RUN.i].k||''}:null}:null")
        bad=0; tot=0
        for id in ids:
            if want and id not in want: continue
            errs.clear(); await pg.evaluate(f"startLesson({json.dumps(id)})"); log=[]
            for _ in range(80):
                await pg.wait_for_timeout(300); s=await ST()
                if s["state"]!="loading": break
            guard=0; missed=0
            while guard<120:
                guard+=1; s=await ST(); st=s["state"]
                if st in("noreg","nodata"): log.append("STATE "+st); break
                if st=="done": break
                if st=="info": await pg.click('#view button[data-act="next"]'); await pg.wait_for_timeout(120); continue
                if st in("ask","quizq"):
                    q=s["q"]
                    if q["kind"]=="num": await pg.fill("#numans",str(q["num"]))
                    elif q["multi"]:
                        for a in q["ans"]: await pg.click(f'#view button[data-opt="{a}"]')
                    else:
                        if q["ans"] is None or q["ans"]>=q["n"]: log.append(f"BADQ step {s['i']} q{s['qi']}")
                        await pg.click(f'#view button[data-opt="{q["ans"]}"]')
                    await pg.click('#view button[data-act="answer"]'); await pg.wait_for_timeout(120)
                    s2=await ST()
                    if not (s2["fb"] and s2["fb"]["good"]): log.append(f"QUESTION NOT ACCEPTED at {st} {s['i']}/{s['qi']}")
                    await pg.click('#view button[data-act="next"]'); await pg.wait_for_timeout(120); continue
                if st=="do":
                    step=s["s"]
                    if not step["sol"]: log.append(f"NO SOL step {s['i']}"); break
                    try: await fr().evaluate("(async()=>{"+PRE.replace("__GAP__","520" if step["auto"] else "130")+"const V="+json.dumps(s["V"])+";"+step["sol"]+"})()")
                    except Exception as e: log.append(f"SOL ERROR step {s['i']} {step['k']}: {str(e)[:260]}"); break
                    await pg.wait_for_timeout(750)
                    if not step["auto"]: await pg.click('#view button[data-act="check"]'); await pg.wait_for_timeout(200)
                    s2=await ST()
                    if not (s2["fb"] and s2["fb"]["good"]):
                        log.append(f"NOT ACCEPTED step {s['i']} {step['k']}: {(s2['fb'] or {}).get('sub','')[:200]} | view="+str(await fr().evaluate("UI.view+' '+JSON.stringify(UI.f||{}).slice(0,300)"))); break
                    if s2["miss"]: missed+=1; log.append(f"right way judged wrong first, step {s['i']} {step['k']}")
                    await pg.click('#view button[data-act="next"]'); await pg.wait_for_timeout(150); continue
                log.append("UNKNOWN STATE "+st); break
            s=await ST(); ok=s["state"]=="done" and s["pts"]==s["max"] and not log and not errs; tot+=1; bad+=0 if ok else 1
            print(f"{id:5} {'ok  ' if ok else 'FAIL'} {s['pts']}/{s['max']} steps {s['n']} {' ; '.join(log)} {('ERR '+str(errs[:2])) if errs else ''}",flush=True)
        print(f"{tot-bad} of {tot} lessons replay cleanly; {len(planned)} listed as planned: {' '.join(planned)}"); await b.close()
asyncio.run(main()); srv.shutdown()
