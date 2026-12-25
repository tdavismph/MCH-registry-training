/* CBIO+ MCH Register Training: the engine. Directions and scoring on the left; the Register itself, on example data, on the right.
   The two pages are served from the same site, so this page can read what the learner did in the Register and answer at once. */
/* The CBIO+ course links here. Change COURSE_URL when the course moves from its draft repository. */
const COURSE_URL="https://tdavismph.github.io/CBIO-draft-training/";
const QS=new URLSearchParams(location.search);
const REG=QS.get("reg")||"../CBIO-MCH-Register/";
/* Address settings: ?role=chw opens the training for that role (chv, chw, sup, admin, fac or enum); ?lesson=2.2 opens that lesson;
   ?from=course shows a link back to the CBIO+ course in the top bar. reg and srv are as before. */
const Q_ROLE=QS.get("role"),Q_LESSON=QS.get("lesson"),FROM_COURSE=QS.get("from")==="course";
const SERVER={url:QS.get("srv")||"https://gfnsviikjfczavcgpiok.supabase.co",key:"sb_publishable_yOmoOtyENRLgPBzt4W8u2Q_LoQ7nN-x"};   // the same project as the CBIO+ MCH Register (Kenya)
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const KEY="mchtrain1";
let ST={name:"",role:"chv",done:{},opt:false,lang:"en"};
try{const j=JSON.parse(localStorage.getItem(KEY)||"null");if(j&&j.done)ST=Object.assign(ST,j);}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(ST));}catch(e){}};
if(Q_ROLE&&typeof ROLES!=="undefined"&&ROLES[Q_ROLE]&&ST.role!==Q_ROLE){ST.role=Q_ROLE;save();}
let AUTH=null;try{AUTH=JSON.parse(sessionStorage.getItem(KEY+"a")||"null");}catch(e){}
const V0={view:"home",cur:null,msg:"",board:null,team:null};

/* ---------- the course ---------- */
const built=l=>!!l.steps;
const myParts=()=>{const r=ROLES[ST.role];return r.parts.concat(ST.opt&&r.optional?r.optional:[]);};
const myLessons=()=>LESSONS.filter(l=>myParts().includes(l.part));
const lesMax=l=>10*(l.steps.reduce((n,s)=>n+(s.t==="info"?0:s.w||(s.t==="task"?2:1)),0)+(l.quiz||[]).length);   // the most a lesson can give (steps left out for a learner lower it a little)
const total=()=>Object.values(ST.done).reduce((a,d)=>a+d.pts,0);
const stars=p=>p>=90?3:p>=70?2:1;
const starHtml=n=>'<span class="stars" aria-label="'+n+' of 3 stars">'+"★".repeat(n)+"<i>"+"★".repeat(3-n)+"</i></span>";
const fillRaw=(t,V)=>String(t).replace(/\{(\w+)\}/g,(m,k)=>V&&V[k]!=null?V[k]:m);
// Language: lesson text is looked up by its English wording in lang_sw.js (SWL). Text with no entry stays in English.
const SWON=()=>ST.lang==="sw"&&typeof SWL!=="undefined";
const TR=t=>SWON()&&typeof t==="string"&&SWL[t]||t;
const lesInLang=l=>!SWON()||!!SWL[l.title];
// The fixed words of the manual itself: replaced where they stand between tags.
const chrome=h=>{if(!SWON())return h;for(const k in SWC)h=h.split(">"+k+"<").join(">"+SWC[k]+"<");return h;};
const fill=(t,V)=>String(TR(t)).replace(/\{(\w+)\}/g,(m,k)=>V&&V[k]!=null?esc(V[k]):m);

/* ---------- the Register in the other pane ---------- */
const FR=()=>$("#reg");
const R={ok:true,
  ev(code,V,A){try{return FR().contentWindow.eval("(()=>{const V="+JSON.stringify(V||{})+",A="+JSON.stringify(A||"")+";return ("+code+")})()");}catch(e){if(e&&e.name==="SecurityError")R.ok=false;return undefined;}},
  live:'typeof S!=="undefined"&&typeof UI!=="undefined"&&typeof demo==="function"&&!!document.getElementById("app")&&document.getElementById("app").children.length>0',
  // The Register keeps changes to its example data on the device. Each lesson starts from a fresh copy, and hides the two controls that would take a learner out of the lesson.
  fresh:'(()=>{S.mode="example";wipe();S.sess={role:"chw",id:"s_chw0",prog:"ke"};demo();save();go("due");if(!document.getElementById("__tr")){const st=document.createElement("style");st.id="__tr";st.textContent=\'#role,button[data-act="cleardemo"]{display:none!important}\';document.head.appendChild(st);}return S.staff.length>0&&S.hh.length>0})()',
  async load(){const f=FR();let first=false;try{first=!f.contentWindow.location.href.includes("#example");}catch(e){first=true;}
    if(first)f.src=REG+"#example";else{try{f.contentWindow.__old=1;f.contentWindow.location.reload();}catch(e){f.src=REG+"#example";}}
    for(let i=0;i<160;i++){await new Promise(r=>setTimeout(r,250));try{const w=f.contentWindow;if(w.__old)continue;if(w.eval(R.live)){if(w.eval(R.fresh)===true){R.hook();return true;}}}catch(e){if(e&&e.name==="SecurityError"){R.ok=false;break;}}}
    regMsg(R.ok?"The Register did not open. Check the connection and touch \"Start this lesson again\".":"This page cannot see into the Register here. The training works when both are opened from the project's website.");return false;},
  lang(){return R.ev('(()=>{lang=S.lang='+JSON.stringify(ST.lang==="sw"?"sw":"en")+';save();render();return true})()');},
  role(id){R.lang();return R.ev('(()=>{const [r,i,pg]='+JSON.stringify(id)+'.split("|");S.sess={role:r,id:i||null,prog:pg||null};if(pg)setProg(pg);save();go(r==="admin"?"admin":r==="sup"?"due":r==="fac"?"refs":r==="enum"?"czhome":"due");return S.sess.role})()');},
  show(sel){try{const d=FR().contentWindow.document,e=d.querySelector(sel);if(!e)return false;e.scrollIntoView({block:"center",behavior:"smooth"});const o=e.style.outline,f=e.style.outlineOffset;e.style.outline="4px solid #e39b2d";e.style.outlineOffset="3px";setTimeout(()=>{try{e.style.outline=o;e.style.outlineOffset=f;}catch(x){}},2600);return true;}catch(e){return false;}},
  hook(){try{const d=FR().contentWindow.document;if(d.__hooked)return;d.__hooked=1;d.addEventListener("click",onRegClick,true);}catch(e){}}};
function regMsg(t){const e=$("#regmsg");e.textContent=t||"";e.style.display=t?"block":"none";}

/* ---------- running a lesson ---------- */
let RUN=null,pollT=null,seq=0;
const PRAISE=["Correct!","Good!","Well done!","That is right."];
async function startLesson(id){const l=LESSONS.find(x=>x.id===id);if(!l||!built(l))return;V0.view="lesson";regMsg("");
  RUN={l,i:0,pts:0,max:0,miss:0,V:{},A:"",state:"loading",q:null,qi:-1,review:null,streak:0,log:[]};render();
  const ok=await R.load();if(!RUN||RUN.l!==l)return;if(!ok){RUN.state="noreg";return render();}
  R.role(l.role);await new Promise(r=>setTimeout(r,150));
  try{R.ev('typeof TRUI!=="undefined"&&(S.trs={},1)');}catch(e){}   // each lesson starts with no translator's changes
  try{R.ev('typeof pzOn==="function"&&((S.progs||[]).forEach(p=>{if(p.cfg&&p.cfg.pulse)p.cfg.pulse.on='+(l.pulse?"true":"false")+'}),S.cfg.pulse&&(S.cfg.pulse.on='+(l.pulse?"true":"false")+'),1)');}catch(e){}   // pulse surveys are off in the practice copy, except in the lesson that teaches them
  try{R.ev('(window.CPLOOK='+(l.ahead?"true":"false")+',1)');}catch(e){}
  try{R.ev('(window.CONASK='+(l.consent?"true":"false")+',1)');}catch(e){}
  /* Register 0.42 asks for a phone number and for consent to messages at the census and at the first home visit. The practice copy switches
     those questions off, so that the older lessons run as written, except in a lesson marked phone:true. */
  try{R.ev('(window.PHASK='+(l.phone?"true":"false")+',1)');}catch(e){}
  /* Register 0.43/0.44: the practice copy never opens a messages or phone app (SMSSIM), and starts each lesson with phone numbers and the Contact page on. */
  try{R.ev('(window.SMSSIM=true,S.cfg&&(S.cfg.phone=true,S.cfg.contact=true),1)');}catch(e){}
  try{R.ev('(window.LOCSIM='+(+l.loc||0)+',1)');}catch(e){}   // Register 0.41: with the example data the tablet's real location is not read; a lesson marked loc:<metres> behaves as if the tablet were that far from the house   // the permission question before a first home visit (Register 0.37) is off in the practice copy, except in a lesson marked consent:true   // looking-ahead counselling pages (Register 0.35) are off in the practice copy, except in the lesson that teaches them
  if(l.setup){const v=R.ev(l.setup);if(v==null&&/return null/.test(l.setup)){RUN.state="nodata";return render();}RUN.V=JSON.parse(JSON.stringify(v||{}));}R.ev("render()");
  RUN.steps=l.steps.filter(s=>!s.when||R.ev(s.when,RUN.V));enter(0);}
function enter(i){RUN.i=i;RUN.miss=0;RUN.A="";RUN.fb=null;RUN.sel=null;RUN.tries=0;const s=RUN.steps[i];
  if(!s){RUN.state="quiz";RUN.qi=0;return enterQ();}
  RUN.state=s.t==="task"?"do":s.t;if(s.t==="ask"){RUN.q=prepQ(s);}if(s.pre){const r=R.ev(s.pre,RUN.V);if(r&&typeof r==="object")Object.assign(RUN.V,JSON.parse(JSON.stringify(r)));}
  render();watch();if(s.t==="do"&&s.show)setTimeout(()=>{if(RUN&&RUN.steps[RUN.i]===s)R.show(fillRaw(s.show,RUN.V));},350);}
function prepQ(s){let q=Object.assign({},s);if(s.dyn){const d=R.ev(s.dyn,RUN.V)||{opts:[],ans:0};q.opts=d.opts;q.ans=d.ans;}if(s.kind==="num")q.num=+R.ev(s.ans,RUN.V);return q;}
function enterQ(){const qs=RUN.l.quiz||[];if(RUN.qi>=qs.length)return finish();RUN.q=prepQ(qs[RUN.qi]);RUN.fb=null;RUN.sel=null;RUN.tries=0;RUN.state="quizq";render();}
const isAuto=s=>s.t==="do"&&s.auto!==false;   // a task from start to finish is always checked with the button
const wOf=s=>s.w||(s.t==="task"?2:1);
function watch(){clearInterval(pollT);const s=RUN.steps[RUN.i];if(!s||!isAuto(s))return;
  pollT=setInterval(()=>{if(!RUN||RUN.fb&&RUN.fb.good)return clearInterval(pollT);if(R.ev(s.ok,RUN.V,RUN.A)===true)good();},450);}
function onRegClick(e){if(!RUN)return;const t=e.target,b=t.closest&&t.closest("button,a");if(b&&b.dataset&&(b.dataset.act||b.dataset.go))RUN.A=b.dataset.act||b.dataset.go;
  const s=RUN.steps&&RUN.steps[RUN.i];if(!s||!isAuto(s)||RUN.state!=="do"||(RUN.fb&&RUN.fb.good))return;
  if(t.closest&&t.closest("input,select,textarea,canvas,label,option,.mapbtn,summary"))return;   // typing, moving the map and reading notes are never counted as wrong
  if(!b)return;const my=++seq,i=RUN.i;setTimeout(()=>{if(!RUN||RUN.i!==i||my!==seq||(RUN.fb&&RUN.fb.good))return;judge(false);},420);}
function judge(byButton){const s=RUN.steps[RUN.i];if(R.ev(s.ok,RUN.V,RUN.A)===true)return good();
  for(const b of s.bad||[])if(R.ev(b.when,RUN.V,RUN.A)===true)return wrong(b.msg);
  if(!byButton&&s.partial&&R.ev(s.partial,RUN.V,RUN.A)===true)return;
  wrong(Array.isArray(s.hint)?s.hint[Math.min(RUN.miss,s.hint.length-1)]:s.hint);}
function good(){clearInterval(pollT);const w=wOf(RUN.steps[RUN.i]),p=Math.max(2,10-3*RUN.miss)*w;RUN.pts+=p;RUN.max+=10*w;RUN.streak=RUN.miss?0:RUN.streak+1;
  RUN.fb={good:true,t:PRAISE[(RUN.i+RUN.streak)%PRAISE.length],sub:"+"+p+" points"+(RUN.miss?" (after "+(RUN.miss+1)+" tries)":"")+(RUN.streak>=3?" · "+RUN.streak+" in a row":"")};render();}
function wrong(msg){RUN.miss++;RUN.streak=0;RUN.fb={good:false,t:"Not yet.",sub:fill(msg||"Try again.",RUN.V)};render();}
/* questions: full points for a right first answer, half for a right second answer */
function answer(){const q=RUN.q;let right;
  if(q.kind==="num"){const v=$("#numans").value;if(v==="")return;right=+v===q.num;RUN.sel=v;}
  else if(q.multi){const s=[...RUN.sel||[]].sort().join(),a=q.ans.slice().sort().join();right=s===a;}
  else right=RUN.sel===q.ans;
  RUN.tries++;
  if(right){const p=RUN.tries===1?10:5;RUN.pts+=p;RUN.max+=10;RUN.streak=RUN.tries===1?RUN.streak+1:0;RUN.fb={good:true,t:PRAISE[(RUN.i+RUN.qi+RUN.tries)%PRAISE.length],sub:"+"+p+" points. "+q.why,done:true};}
  else{RUN.streak=0;if(RUN.tries>=2){RUN.max+=10;RUN.fb={good:false,t:"Not quite.",sub:q.why,done:true,show:true};}else RUN.fb={good:false,t:"Not quite.",sub:q.kind==="num"?"Look at the Register again and count carefully.":q.multi?"Some of your choices are not right, or some are missing.":"That is not the best answer.",retry:true};}
  render();}
function skipQ(){RUN.max+=10;RUN.fb={good:false,t:"Not quite.",sub:RUN.q.why,done:true,show:true};render();}
function next(){if(RUN.review!=null){RUN.review=null;return render();}
  if(RUN.state==="quizq"){RUN.qi++;return enterQ();}enter(RUN.i+1);}
function finish(){clearInterval(pollT);const pc=RUN.max?Math.round(100*RUN.pts/RUN.max):100,id=RUN.l.id,old=ST.done[id];
  if(!old||RUN.pts>old.pts)ST.done[id]={pts:RUN.pts,max:RUN.max,t:Date.now()};save();RUN.state="done";RUN.pc=pc;RUN.best=ST.done[id];render();
  if(AUTH)rpc("cbio_train_save",{p_token:AUTH.token,p_lesson:id,p_pts:RUN.pts,p_max:RUN.max}).then(r=>{if(!r||!r.ok)V0.msg="The score was kept on this device but not on the server.";}).catch(()=>{V0.msg="No connection: the score was kept on this device only.";});}

/* ---------- the server (optional) ---------- */
async function rpc(fn,args){const r=await fetch(SERVER.url+"/rest/v1/rpc/"+fn,{method:"POST",headers:{"Content-Type":"application/json",apikey:SERVER.key,Authorization:"Bearer "+SERVER.key},body:JSON.stringify(args||{})});
  const j=await r.json().catch(()=>null);if(!r.ok)throw {status:r.status,message:(j&&j.message)||""};return j;}
async function signIn(){const code=$("#si_code").value.trim(),pin=$("#si_pin").value;V0.msg="";
  try{const r=await rpc("cbio_login",{p_code:code,p_pin:pin});if(!r||!r.ok){V0.msg=r&&r.error==="locked"?"Too many wrong PINs. Try again in 15 minutes.":"Wrong sign-in name or PIN.";return render();}
    AUTH={token:r.token,name:r.worker.name,role:r.worker.role};sessionStorage.setItem(KEY+"a",JSON.stringify(AUTH));ST.name=r.worker.name;if(ROLES[r.worker.role])ST.role=r.worker.role;save();
    try{const mine=await rpc("cbio_train_mine",{p_token:AUTH.token});for(const m of mine||[]){const o=ST.done[m.lesson];if(!o||m.pts>o.pts)ST.done[m.lesson]={pts:m.pts,max:m.max,t:Date.parse(m.at)||Date.now()};}save();
      for(const id in ST.done){const d=ST.done[id],m=(mine||[]).find(x=>x.lesson===id);if(!m||m.pts<d.pts)rpc("cbio_train_save",{p_token:AUTH.token,p_lesson:id,p_pts:d.pts,p_max:d.max}).catch(()=>{});}}
    catch(e){V0.msg=e.status===404?"Signed in. Scores cannot be recorded on the server yet: the training tables have not been set up there. They are kept on this device.":"Signed in, but the scores could not be read from the server.";}
  }catch(e){V0.msg="The server could not be reached. Scores stay on this device.";}render();}
function signOut(){if(AUTH)rpc("cbio_logout",{p_token:AUTH.token}).catch(()=>{});AUTH=null;sessionStorage.removeItem(KEY+"a");V0.board=V0.team=null;render();}

/* ---------- example names for the demonstration ---------- */
const DEMO=[["Kerubo Ongeri","chv",.97,12],["Agnes Moraa","chw",.93,20],["Nyaboke Onchiri","chv",.9,12],["Peter Ombati","chw",.84,19],["Gesare Moturi","chv",.8,11],["Kemunto Obiri","chv",.71,9],["Jane Kemunto","chw",.63,13],["Mokeira Nyamweya","chv",.52,7],["Monyangi Ongeri","chv",.4,5],["Samuel Nyangau","chw",.22,4]];
const maxAll=()=>LESSONS.filter(built).reduce((a,l)=>a+lesMax(l),0);

/* ---------- screens ---------- */
function render(){const v=$("#view");document.querySelectorAll("header.top [data-go]").forEach(b=>b.classList.toggle("on",b.dataset.go===V0.view||(b.dataset.go==="map"&&V0.view==="lesson")));
  $("#pts").textContent=total()+" points";{const cb=$("#coursebtn");cb.hidden=!FROM_COURSE;cb.href=COURSE_URL;cb.textContent=SWON()?"Rudi kwenye kozi ya CBIO+":"Back to the CBIO+ course";}$("#teambtn").hidden=!["admin","sup","chw"].includes(ST.role);
  v.innerHTML=chrome(({home:vHome,map:vMap,lesson:vLesson,board:vBoard,team:vTeam}[V0.view])());
  const c=v.querySelector(".chat");if(c)c.scrollTop=c.scrollHeight;
  if(V0.view!=="lesson")v.scrollTop=0;else{const f=v.querySelector(".fb");if(f)f.scrollIntoView({block:"nearest"});}}
function vHome(){const partTags=ps=>ps.map(p=>'<span class="tag" style="--c:'+PARTS[p].c+'">'+(/\d/.test(p)?"Part "+p:PARTS[p].title)+"</span>").join(" ");
  let o='<h1>CBIO+ MCH Register Training</h1><p class="muted">Learn the CBIO+ MCH Register (CBIO-MCH-Register) by using it. Directions appear on this side. You do each task in the Register on the other side, on example data.</p>';
  o+='<div class="card"><h2>Language · Lugha</h2><div class="row"><button class="role'+(ST.lang!=="sw"?" on":"")+'" data-lang="en" style="min-width:140px"><b>English</b></button><button class="role'+(ST.lang==="sw"?" on":"")+'" data-lang="sw" style="min-width:140px"><b>Kiswahili</b></button></div><p class="small muted">Kiswahili: Part 1, most of Part 2, and lesson 3.9c so far. Other lessons are shown in English, and the Register beside them is in Kiswahili. · Kiswahili: Sehemu ya 1, sehemu kubwa ya Sehemu ya 2, na somo 3.9c kwa sasa.</p></div>';
  o+='<div class="card"><h2>1. Your name</h2><input id="nm" type="text" placeholder="Your name, for the leader board" value="'+esc(ST.name)+'" autocomplete="name"></div>';
  o+='<div class="card"><h2>2. Your role</h2><p class="small muted">Each role takes the parts shown in colour. A role further along takes everything before it as well.</p><div class="roles">'+Object.entries(ROLES).map(([k,r])=>'<button class="role'+(ST.role===k?" on":"")+'" data-role="'+k+'"><b>'+r.name+"</b><span>"+partTags(r.parts)+"</span>"+(r.optional?'<span class="small muted">Optional: '+r.optional.map(p=>"Part "+p).join(", ")+"</span>":"")+"</button>").join("")+"</div></div>";
  o+='<div class="card"><h2>3. Keeping your score</h2>'+(AUTH?'<p>Signed in as <b>'+esc(AUTH.name)+'</b>. Your scores are recorded on the project server.</p><div class="row"><button data-act="signout">Sign out</button></div>':'<p><b>No sign-in is needed.</b> You can skip this and go straight to the lessons. Your points are kept in this browser on this device.</p><details'+(V0.msg?' open':'')+'><summary style="cursor:pointer">Optional: also save my scores to the project server</summary><p class="small">Only for project staff who have a Register account. Use the same sign-in name and PIN as in the Register; your Administrator gives you these. Your scores then appear on the project leader board.</p><div class="row"><input id="si_code" type="text" placeholder="Sign-in name" autocapitalize="none" autocomplete="username" style="width:160px"><input id="si_pin" type="password" placeholder="PIN" inputmode="numeric" autocomplete="current-password" style="width:120px"><button data-act="signin">Sign in</button></div></details>')+(V0.msg?'<p class="note">'+esc(V0.msg)+"</p>":"")+"</div>";
  o+='<div class="card"><h2>How the score works</h2><p class="small">Each task done right the first time earns 10 points. Each wrong try takes 3 points off that task, and the manual then explains what to do. The questions that end a lesson earn 10 points for a right first answer and 5 for a right second answer. Your best result for each lesson is kept, and the Leader board shows your place among the others taking the training.</p></div>';
  o+='<div class="row"><button class="pri" data-go="map" style="font-size:17px;padding:12px 22px">Go to the lessons</button></div>';return o;}
function vMap(){const ls=myLessons(),b=ls.filter(built),d=b.filter(l=>ST.done[l.id]),r=ROLES[ST.role];
  let o="<h1>Lessons for the "+esc(r.name)+'</h1><p class="muted">'+d.length+" of "+b.length+" lessons done. "+total()+' points.</p><div class="prog"><i style="width:'+(b.length?100*d.length/b.length:0)+'%"></i></div>';
  o+='<p class="small muted">Each part has its own colour and names the role that first needs it.</p>';
  for(const p of myParts()){const P=PARTS[p];o+='<div class="part" style="--c:'+P.c+'"><h2><span class="n">'+(/\d/.test(p)?"Part "+p:"Track")+"</span> "+esc(SWON()&&SWC[P.title]||P.title)+' <span class="tag" style="--c:'+P.c+'">'+esc(SWON()&&SWC[P.who]||P.who)+"</span>"+(r.optional&&r.optional.includes(p)?' <span class="small muted">optional</span>':"")+"</h2>"+
    LESSONS.filter(l=>l.part===p).map(l=>{const dn=ST.done[l.id],pc=dn?Math.round(100*dn.pts/dn.max):0;return '<button class="les" data-lesson="'+l.id+'"'+(built(l)?"":" disabled")+'><span class="no">'+l.id+'</span><span class="t">'+esc(TR(l.title))+(lesInLang(l)?"":' <span class="small muted">(English)</span>')+'</span><span class="f">'+(built(l)?esc(TR(l.fmt))+" · "+l.mins+" min":"being written")+"</span>"+(dn?starHtml(stars(pc))+'<span class="small" style="font-weight:800;width:44px;text-align:right">'+pc+"%</span>":'<span style="width:44px"></span>')+"</button>";}).join("")+"</div>";}
  if(r.optional)o+='<div class="card"><h2>The community team\'s own lessons</h2><p class="small">Facility staff may also take the full lessons for Care Group Volunteers and CHWs. They are optional and count toward your score only if you choose them.</p><div class="row"><button data-act="opt">'+(ST.opt?"Remove the optional lessons":"Add the optional lessons (Parts 2 and 3)")+"</button></div></div>";
  return o;}
function chatHtml(){const out=[];RUN.steps.forEach((s,i)=>{if(i>RUN.i||!s.chat)return;for(const c of s.chat)out.push('<div class="msg '+c[0]+(i<RUN.i?" old":"")+'">'+(c[0]==="you"?"<small>You</small>":c[0]==="them"?"<small>"+fill(c[2]||"{first}",RUN.V).replace("{first}","Reply")+"</small>":"")+fill(c[1],RUN.V)+"</div>");});
  return out.length?'<div class="chat" aria-label="Conversation">'+out.join("")+"</div>":"";}
function fbHtml(){const f=RUN.fb;if(!f)return"";return '<div class="fb '+(f.good?"good":"bad")+'" role="status"><b class="big">'+esc(f.t)+"</b>"+f.sub+"</div>";}
function qHtml(q,inQuiz){const f=RUN.fb,done=f&&f.done,L="ABCDEFGH";let o='<div class="task"><div class="do">'+fill(q.q,RUN.V)+"</div>";
  if(q.kind==="num")o+='<div class="row"><input id="numans" type="number" inputmode="numeric" style="width:120px" value="'+esc(RUN.sel??"")+'"'+(done?" disabled":"")+">"+(done&&f.show?'<span class="small">The answer is <b>'+q.num+"</b>.</span>":"")+"</div>";
  else o+='<div class="opts">'+q.opts.map((t,i)=>{const sel=q.multi?(RUN.sel||[]).includes(i):RUN.sel===i,isA=q.multi?q.ans.includes(i):q.ans===i;return '<button class="opt'+(sel?" sel":"")+(done&&isA?" right":"")+(done&&sel&&!isA?" wrong":"")+'" data-opt="'+i+'"'+(done?" disabled":"")+'><span class="bx">'+(q.multi?(sel?"✓":""):L[i])+"</span><span>"+fill(t,RUN.V)+"</span></button>";}).join("")+"</div>";
  o+=fbHtml();
  if(done)o+='<div class="row"><button class="pri" data-act="next">Continue</button>'+(f.good?"":reviewBtn(q))+"</div>";
  else if(f&&f.retry)o+='<div class="row"><button class="pri" data-act="answer">Try again (half points)</button><button data-act="skipq">Show me the answer</button>'+reviewBtn(q)+"</div>";
  else o+='<div class="row"><button class="pri" data-act="answer">Check my answer</button></div>';
  return o+"</div>";}
const reviewBtn=q=>q.review!=null&&RUN.steps[q.review]?'<button class="link" data-act="review" data-i="'+q.review+'">Review that part of the lesson</button>':"";
function vLesson(){if(!RUN)return vMap();const l=RUN.l,P=PARTS[l.part],n=(RUN.steps||l.steps).length+(l.quiz||[]).length,at=RUN.state==="quizq"?RUN.steps.length+RUN.qi:RUN.state==="done"?n:RUN.i;
  let o='<div class="row"><button class="link" data-go="map">‹ Lessons</button><span class="grow"></span><button class="link" data-lesson="'+l.id+'">Start this lesson again</button></div>'+
    '<div><span class="tag" style="--c:'+P.c+'">'+(/\d/.test(l.part)?"Part "+l.part:P.title)+"</span> <span class='small muted'>"+esc(TR(l.fmt))+"</span></div><h1>"+l.id+" "+esc(TR(l.title))+'</h1><div class="prog" style="--c:'+P.c+'"><i style="width:'+Math.round(100*at/n)+'%"></i></div>';
  if(RUN.state==="loading")return o+'<div class="card"><p>Opening the Register and setting up the lesson…</p></div>';
  if(RUN.state==="noreg")return o+'<div class="card"><p>The Register could not be opened in the other pane, so this lesson cannot run here.</p></div>';
  if(RUN.state==="nodata")return o+'<div class="card"><p>The example data has nobody who fits this lesson today. Please tell the Administrator.</p></div>';
  if(RUN.review!=null){const s=RUN.steps[RUN.review];return o+'<div class="note">You are reviewing an earlier part of the lesson. Nothing here is scored.</div>'+
      (s.chat?'<div class="chat">'+s.chat.map(c=>'<div class="msg '+c[0]+'">'+fill(c[1],RUN.V)+"</div>").join("")+"</div>":"")+'<div class="card">'+(s.t==="ask"?"<p><b>"+fill(s.q,RUN.V)+"</b></p><p>"+fill(s.why,RUN.V)+"</p>":fill(s.html,RUN.V)+(s.hint?"<p class='small muted'>"+fill(s.hint,RUN.V)+"</p>":""))+'</div><div class="row"><button class="pri" data-act="next">Back to the question</button></div>';}
  if(RUN.state==="done"){const pc=RUN.pc,nx=myLessons().filter(built),k=nx.findIndex(x=>x.id===l.id),nl=nx[k+1];
    return o+'<div class="card result"><div class="stars">'+"★".repeat(stars(pc))+"<i>"+"★".repeat(3-stars(pc))+'</i></div><div class="big">'+pc+"%</div><p><b>"+RUN.pts+" of "+RUN.max+" points</b> in this lesson."+(RUN.best&&RUN.best.pts>RUN.pts?" Your best so far is "+RUN.best.pts+".":"")+"</p><p class='small muted'>"+(pc>=90?"Three stars: 90% or more.":pc>=70?"Two stars. 90% or more earns three.":"One star. Repeat the lesson to raise your score: your best result is the one kept.")+"</p>"+(V0.msg?'<p class="note">'+esc(V0.msg)+"</p>":"")+
      '<div class="row" style="justify-content:center">'+(nl?'<button class="pri" data-lesson="'+nl.id+'">Next: '+nl.id+" "+esc(nl.title)+"</button>":"")+'<button data-go="board">Leader board</button><button data-go="map">All lessons</button></div></div>';}
  if(RUN.state==="quizq")return o+'<p class="small muted">Questions '+(RUN.qi+1)+" of "+l.quiz.length+" to finish the lesson. A right first answer earns 10 points, a right second answer 5.</p>"+qHtml(RUN.q,true);
  const s=RUN.steps[RUN.i];o+=chatHtml();
  if(s.t==="info")return o+'<div class="card">'+fill(s.html,RUN.V)+'</div><div class="row"><button class="pri" data-act="next">Continue</button></div>';
  if(s.t==="ask")return o+qHtml(RUN.q,false);
  o+=s.t==="task"?'<div class="task turn"><div class="small" style="font-weight:800;color:var(--accent)">Your turn, from start to finish. No step-by-step help this time. Worth '+10*wOf(s)+' points.</div><div class="do" style="font-weight:600">'+fill(s.html,RUN.V)+"</div>"+fbHtml():'<div class="task"><div class="small muted">In the Register:</div><div class="do">'+fill(s.html,RUN.V)+"</div>"+fbHtml();
  if(RUN.fb&&RUN.fb.good)o+='<div class="row"><button class="pri" data-act="next">Continue</button></div>';
  else o+='<div class="row">'+(!isAuto(s)?'<button class="pri" data-act="check">Check my work</button>':"")+(s.show?'<button data-act="showme">Show me where</button>':"")+"</div>";
  return o+"</div>";}
function boardRows(){if(AUTH&&V0.board)return {real:true,rows:V0.board.map(b=>({name:b.name,role:b.role,pts:b.pts,n:b.lessons,me:b.me}))};
  const m=maxAll(),rows=DEMO.map(d=>({name:d[0],role:d[1],pts:Math.round(d[2]*m/5)*5,n:Math.max(1,Math.round(d[2]*LESSONS.filter(built).length))}));
  rows.push({name:ST.name||"You",role:ST.role,pts:total(),n:Object.keys(ST.done).length,me:true});rows.sort((a,b)=>b.pts-a.pts);return {real:false,rows};}
function vBoard(){if(AUTH&&!V0.board){rpc("cbio_train_board",{p_token:AUTH.token}).then(b=>{V0.board=b||[];if(V0.view==="board")render();}).catch(()=>{V0.board=null;AUTH&&(V0.msg="The leader board could not be read from the server.");});}
  const B=boardRows(),medal=i=>i<3?["🥇","🥈","🥉"][i]:String(i+1);
  return "<h1>Leader board</h1>"+(B.real?'<p class="muted">Everyone who has finished at least one lesson, from the project server.</p>':'<div class="note">Demonstration: the other names and scores on this board are invented examples. Only the highlighted row is real, from this device.</div>')+
    '<div class="card"><div class="tw"><table><thead><tr><th>Place</th><th>Name</th><th>Role</th><th class="n">Lessons</th><th class="n">Points</th></tr></thead><tbody>'+B.rows.map((r,i)=>'<tr class="'+(r.me?"me":"")+'"><td>'+medal(i)+"</td><td>"+esc(r.name)+(r.me?" (you)":"")+"</td><td>"+esc((ROLES[r.role]||{name:r.role}).name)+'</td><td class="n">'+r.n+'</td><td class="n">'+r.pts+"</td></tr>").join("")+"</tbody></table></div></div>"+
    '<p class="small muted">Points come from steps done right the first time and from the questions that end each lesson. Repeating a lesson can only raise your score.</p>';}
function vTeam(){if(AUTH&&!V0.team){rpc("cbio_train_report",{p_token:AUTH.token}).then(t=>{V0.team=t||[];if(V0.view==="team")render();}).catch(()=>{});}
  const B=LESSONS.filter(built),parts=["1","2","3","4","5","F","E"];let rows,real=AUTH&&V0.team;
  const row=(name,role,done)=>{const ids=Object.keys(done),pts=ids.reduce((a,k)=>a+done[k].pts,0),mx=ids.reduce((a,k)=>a+done[k].max,0);
    return "<tr><td>"+esc(name)+"</td><td>"+esc((ROLES[role]||{name:role}).name)+"</td>"+parts.map(p=>{const all=B.filter(l=>l.part===p),dn=all.filter(l=>done[l.id]);return '<td class="n" style="color:'+(dn.length?PARTS[p].c:"var(--line)")+';font-weight:800">'+(!all.length||(!dn.length&&ROLES[role]&&!ROLES[role].parts.includes(p))?"":dn.length+"/"+all.length)+"</td>";}).join("")+'<td class="n">'+(mx?Math.round(100*pts/mx)+"%":"")+'</td><td class="n">'+pts+"</td></tr>";};
  if(real)rows=V0.team.map(w=>row(w.name,w.role,Object.fromEntries(w.lessons.map(x=>[x.lesson,x]))));
  else{rows=DEMO.map((d,i)=>{const done={};B.forEach((l,k)=>{if(k<Math.round(d[2]*B.length)&&(ROLES[d[1]].parts.includes(l.part)))done[l.id]={pts:Math.round(lesMax(l)*(.7+.3*d[2])/5)*5,max:lesMax(l)};});return row(d[0],d[1],done);});rows.unshift(row((ST.name||"You")+" (you)",ST.role,ST.done));}
  return "<h1>Who has completed what</h1>"+(real?'<p class="muted">From the project server. The Administrator and the Supervisor see everyone, and a CHW sees her Care Group Volunteers.</p>':'<div class="note">Demonstration: apart from your own row, these names and results are invented examples. After signing in, an Administrator, Supervisor or CHW sees the real results of the people they supervise.</div>')+
    '<div class="card"><div class="tw"><table><thead><tr><th>Name</th><th>Role</th>'+parts.map(p=>'<th class="n"><span class="tag" style="--c:'+PARTS[p].c+'">'+p+"</span></th>").join("")+'<th class="n">Score</th><th class="n">Points</th></tr></thead><tbody>'+rows.join("")+"</tbody></table></div></div>"+
    '<p class="small muted">Each coloured column is one part of the course: lessons done out of lessons built so far. F is the facility track and E the census track. Score is the share of points earned in the lessons done.</p>';}

/* ---------- actions ---------- */
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(d.go){if(d.go!=="lesson"){clearInterval(pollT);if(V0.view==="lesson"&&d.go!=="map")RUN=null;}V0.view=d.go;V0.msg=d.go==="home"?V0.msg:"";if(d.go==="map")RUN=null;if(d.go==="board")V0.board=null;if(d.go==="team")V0.team=null;return render();}
  if(d.lang){ST.lang=d.lang;save();R.lang();return render();}
  if(d.role){ST.role=d.role;save();return render();}
  if(d.lesson)return startLesson(d.lesson);
  if(d.opt!=null&&RUN&&RUN.q&&!(RUN.fb&&RUN.fb.done)){const i=+d.opt;if(RUN.q.multi){const s=new Set(RUN.sel||[]);s.has(i)?s.delete(i):s.add(i);RUN.sel=[...s];}else RUN.sel=i;if(RUN.fb&&RUN.fb.retry)RUN.fb=Object.assign({},RUN.fb);return render();}
  const A=d.act;if(!A)return;
  if(A==="next")return next();if(A==="check")return judge(true);
  if(A==="answer"){if(RUN.q.kind!=="num"&&(RUN.sel==null||(RUN.q.multi&&!RUN.sel.length)))return;return answer();}
  if(A==="skipq")return skipQ();
  if(A==="showme"){const s=RUN&&RUN.steps[RUN.i];if(s&&s.show&&!R.show(fillRaw(s.show,RUN.V)))regMsg("That part is not on the Register's screen yet. Follow the directions step by step.");else regMsg("");return;}
  if(A==="review"){RUN.review=+d.i;return render();}
  if(A==="opt"){ST.opt=!ST.opt;save();return render();}
  if(A==="signin")return signIn();if(A==="signout")return signOut();
  if(A==="swap"){document.documentElement.style.removeProperty("--lh");document.body.classList.toggle("reg");b.textContent=document.body.classList.contains("reg")?"Show the directions":"Show the Register";}});
document.addEventListener("input",e=>{if(e.target.id==="nm"){ST.name=e.target.value.slice(0,40);save();}if(e.target.id==="numans"&&RUN)RUN.sel=e.target.value;});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="numans"){e.preventDefault();answer();}if(e.key==="Enter"&&e.target.id==="si_pin")signIn();});

/* the bar between the panes */
(()=>{const bar=$("#bar"),sh=$("#shield");let on=false;
  bar.addEventListener("pointerdown",e=>{on=true;bar.setPointerCapture(e.pointerId);sh.style.display="block";});
  const tall=()=>matchMedia("(max-width:820px)").matches,RS=document.documentElement.style;   // narrow screen: directions above the Register, the bar moves up and down
  bar.addEventListener("pointermove",e=>{if(!on)return;e.preventDefault();
    if(tall()){document.body.classList.remove("reg");const sw=$("#swap");if(sw)sw.textContent="Show the Register";RS.setProperty("--lh",Math.max(150,Math.min(innerHeight-170,e.clientY))+"px");}
    else RS.setProperty("--lw",Math.max(300,Math.min(innerWidth-290,e.clientX))+"px");});
  const end=()=>{if(!on)return;on=false;sh.style.display="none";try{localStorage.setItem(KEY+"w",getComputedStyle(document.documentElement).getPropertyValue("--lw"));}catch(e){}};
  addEventListener("resize",()=>{const h=parseFloat(RS.getPropertyValue("--lh"));if(h&&h>innerHeight-170)RS.setProperty("--lh",Math.max(150,innerHeight-170)+"px");});
  bar.addEventListener("pointerup",end);bar.addEventListener("pointercancel",end);
  bar.addEventListener("keydown",e=>{if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;const cur=$("#left").getBoundingClientRect().width+(e.key==="ArrowLeft"?-40:40);document.documentElement.style.setProperty("--lw",Math.max(300,Math.min(innerWidth-290,cur))+"px");});
  try{const w=localStorage.getItem(KEY+"w");if(w&&/px|%/.test(w))document.documentElement.style.setProperty("--lw",w.trim());}catch(e){}})();

FR().addEventListener("load",()=>R.hook());
const linked=Q_LESSON&&LESSONS.find(l=>l.id===Q_LESSON&&built(l));
if(linked)startLesson(linked.id);   // a link that names a lesson opens it at once
else R.load().then(ok=>{if(ok&&!RUN)R.role("chv|s_chv00|ke");});   // before any lesson: the practice copy, as a Care Group Volunteer
render();
