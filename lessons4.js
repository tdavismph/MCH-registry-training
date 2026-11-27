/* Part 4 (the Supervisor) and Part 5 (the Administrator). */
const QGROUP={no:["g14","g28","g41"],na:["g2","g25","g27"]};   // the observed Care Group meeting of lesson 4.2
LESSONS.push(
/* ---------------- Part 4: Supervisor ---------------- */
{id:"4.1",part:"4",title:"The Supervisor's Due list",fmt:"Guided steps, then questions",mins:5,role:SUP,
 setup:`(()=>{${PRE}return {me:me.name,n:S.staff.filter(x=>x.role==="chw").length}})()`,
 steps:[
  {t:"info",html:`<p>For this part you are <b>{me}</b>, the Supervisor. You supervise the {n} CHWs of the programme. You do not visit households yourself, so your Register has no visit forms.</p><p>Your tabs are <b>Due list</b>, <b>Referrals</b>, <b>QIVC</b>, <b>Reports</b>, <b>Counselling pages</b>, <b>Census map</b> and <b>Settings</b>.</p>`},
  {t:"info",html:`<p>Your Due list is the list of <b>priority supervision visits</b>. The Register plans them.</p><p>Each CHW has one home-visit QIVC and one Care Group meeting QIVC <b>every three months</b>. A CHW who scored <b>below 80%</b> is observed again on the same checklist after four weeks, ahead of the others.</p><p>The Register asks you for at most <b>three supervision visits a week and twelve a month</b>. The labels beside the heading show how many CHWs are below target, how many visits are due, and how many you have done this week.</p>`},
  {t:"do",html:`Touch <b>Observe</b> on the first card.`,ok:`UI.view==="qform"&&!!UI.f.wid`,hint:`Each card names a CHW and what to observe. Observe is the button on the right of the card.`,sol:`await c('#app button[data-act="qnew"][data-id]')`},
  {t:"info",html:`<p>The checklist opens with that CHW and the kind of observation already chosen. You will fill one in during the next lesson.</p>`},
  {t:"do",html:`Touch <b>Cancel</b>, beside the heading New QIVC.`,ok:`UI.view==="qivc"`,hint:`Cancel is at the top right of the form.`,sol:`await c('#app button[data-go="qivc"]')`}],
 quiz:[
  {q:"How often is each CHW observed on each checklist?",opts:["Every month","Every three months","Once a year"],ans:1,why:"One home-visit QIVC and one Care Group meeting QIVC every three months.",review:1},
  {q:"What score is the target for a CHW?",opts:["70% or more","80% or more","95% or more"],ans:1,why:"The target is 80% for CHWs and 70% for Care Group Volunteers.",review:1},
  {q:"What is the most supervision the Register asks of a Supervisor?",opts:["One visit a week","Three visits a week and twelve a month","One a day"],ans:1,why:"The limits keep the plan realistic.",review:1}]},

{id:"4.2",part:"4",title:"Observing a CHW's Care Group meeting (QIVC)",fmt:"Dialogue",mins:20,role:SUP,
 setup:`(()=>{${PRE}const w=by("staff","s_chw1");return {wid:w.id,wname:w.name,first:w.name.split(" ")[0]}})()`,
 steps:[
  {t:"info",html:`<p>Every two weeks a CHW meets her Care Group Volunteers and teaches them the lesson they will take to their households. The <b>Group session</b> checklist has 42 steps on how she sets up, communicates, and moves the group from talk to action.</p><p>Today you observed the meeting led by <b>{wname}</b>, the CHW of Care Group 2.</p>`},
  TAB("qivc","QIVC"),
  {t:"do",html:`Touch <b>New QIVC</b>.`,ok:`UI.view==="qform"`,hint:`New QIVC is the blue button beside the heading.`,sol:`await c('button[data-act="qnew"]')`},
  {t:"do",auto:false,k:"who",html:`Under <b>Worker observed</b>, choose <b>CHW · {wname}</b>. Under <b>What was observed</b>, choose <b>Group session</b>. Then touch <b>Check my work</b>.`,ok:`UI.view==="qform"&&UI.f.wid===V.wid&&UI.f.kind==="group"`,hint:`Choose the CHW first. Then touch the second box and choose Group session (Care Group meeting).`,sol:`await ty("#f_qwho",V.wid);await ty("#f_qkind","group")`},
  {t:"do",auto:false,k:"steps",chat:[["narr","{first} seated the volunteers in a circle and sat with them. He followed the lesson plan, spoke clearly, and used a role play. He asked many questions and gave time for answers."],["narr","Three things he did <b>not</b> do. Two volunteers did nearly all the talking, and he did not draw in the others. He did not explore what makes the practice hard for families. He did not ask about the commitments from the last lesson."],["narr","Three steps did not apply. Opening in prayer was not appropriate here. He used no pictures with key messages. The persuasion principles are optional and have not been taught."],["narr","Everything else he did."]],
   html:`Mark all 42 steps. <b>No</b>: steps 14, 28 and 41. <b>N/A</b>: steps 2, 25 and 27. <b>Yes</b>: every other step. Then touch <b>Check my work</b>.`,
   ok:`(()=>{const F=UI.f;if(UI.view!=="qform"||F.wid!==V.wid||F.kind!=="group")return false;const no=${JSON.stringify(QGROUP.no)},na=${JSON.stringify(QGROUP.na)};return qItems("group","chw").every(i=>F.a[i[0]]===(no.includes(i[0])?0:na.includes(i[0])?2:1))})()`,
   hint:`The line under the checklist counts the steps not yet marked. No: 14 (domination by one or two people), 28 (barriers) and 41 (commitments from previous lessons). N/A: 2 (prayer), 25 (pictures) and 27 (persuasion principles). Yes: all the others.`,
   sol:`for(const i of qItems("group","chw")){const id=i[0];await ans(id,${JSON.stringify(QGROUP.no)}.includes(id)?0:${JSON.stringify(QGROUP.na)}.includes(id)?2:1);}`},
  {t:"info",html:`<p>The score is <b>92%</b>: 36 yes of 39 that applied. That is above the CHW target of 80%.</p><p>Step 16 has a small box, <b>Which method?</b>, for the participatory method used. Under the steps, the four ratings from 1 to 10 are your judgment of the content and of the session as a whole. They are kept beside the score.</p>`},
  {t:"do",auto:false,k:"save",html:`In the box <b>Recommendations, suggestions for action, comments</b>, type: <b>Good role play. Next time, ask the quiet volunteers by name, and start with last lesson's commitments.</b> Touch <b>Save</b>, then <b>Check my work</b>.`,ok:`UI.view==="qw"&&S.q.some(q=>q.wid===V.wid&&q.date===TODAY&&q.kind==="group"&&q.score===92&&(q.notes||"").trim().length>5)`,bad:[{when:`S.q.some(q=>q.wid===V.wid&&q.date===TODAY&&q.kind==="group"&&q.score===92)`,msg:`The QIVC is saved with no comment. In this practice copy, touch Start this lesson again and add the comment.`}],hint:`The comment box is in the card Content and overall rating. Type in it, then touch the blue Save button.`,sol:`await ty("#f_qnotes","Good role play. Next time, ask the quiet volunteers by name, and start with last lesson's commitments.");await c('button[data-act="qsave"]')`}],
 quiz:[
  {q:"A CHW scored 92% on the Care Group meeting. Is he at target?",opts:["Yes: the target for CHWs is 80%","No: the target is 95%"],ans:0,why:"80% or more is at target for a CHW.",review:5},
  {q:"Opening in prayer was not appropriate in this group. How do you mark that step?",opts:["No","N/A","Yes"],ans:1,why:"A step that did not apply is left out of the score.",review:4}]},

{id:"4.3",part:"4",title:"Closing a referral",fmt:"Dialogue",mins:10,role:SUP,
 setup:`(()=>{${PRE}const cg=S.staff.find(x=>x.role==="chv"&&x.chwId==="s_chw2"),h=S.hh.find(h=>h.chvId===cg.id),w=mk("w",{hhId:h.id,name:"Bonareri Mokaya",age:34,preg:true,edd:addD(TODAY,70),reg:addD(TODAY,-90),anc:2}),r=put("r",{id:uid("r"),subj:w.id,kind:"w",hhId:h.id,date:addD(TODAY,-18),reason:"Vaginal bleeding",by:cg.id,st:"open",fl:[{d:addD(TODAY,-16),by:cg.id,st:2,why:[],act:null,note:"Says she went to the county hospital."},{d:addD(TODAY,-9),by:cg.id,st:2,why:[],act:null,note:"Showed a discharge paper from the county hospital."}]});return Object.assign(O(w,"a"),{rid:r.id,sur:"Mokaya"})})()`,
 steps:[
  {t:"info",html:`<p>Your Referrals tab lists every referral in the programme, with the open ones first, and has a search box. Under each referral you can read the follow-up entries made by the volunteer and the CHW.</p><p>A Supervisor can close a referral in two ways: <b>Declined</b>, when the family has decided not to go, and <b>Seen elsewhere</b>, when the family reports care at another facility.</p>`},
  TAB("refs","Referrals"),
  {t:"do",html:`Type <b>{sur}</b> in the search box.`,ok:`UI.view==="refs"&&!!UI.f&&(UI.f.q||"").trim().toLowerCase()===V.sur.toLowerCase()`,hint:`The search box is under the heading Referrals. Type {sur}.`,sol:`await ty("#regq",V.sur)`},
  {t:"do",html:`Read the two follow-up lines under the referral of <b>{aname}</b>. Then touch <b>Close the referral</b>.`,ok:`UI.view==="fu"&&UI.f.id===V.rid`,hint:`Close the referral is the button on her card.`,sol:`await c('button[data-act="fu"][data-id="'+V.rid+'"]')`},
  {t:"do",auto:false,k:"cl",chat:[["narr","She was referred 18 days ago for bleeding. She went to the county hospital in Kisii town, not to the programme's health centre, so nobody has confirmed her arrival. The CHW has seen her discharge paper."]],
   html:`Under Close as, touch <b>Seen elsewhere</b>. In the box that appears, type the name of the facility: <b>Kisii County Hospital</b>. Add the note <b>CHW saw the discharge paper.</b> Touch <b>Close the referral</b>, then <b>Check my work</b>.`,ok:`(()=>{const r=by("r",V.rid);return r.st==="elsewhere"&&!!r.closed&&/kisii/i.test(r.closed.fac||"")})()`,bad:[{when:`by("r",V.rid).st==="refused"`,msg:`The referral was closed as Declined. She did get care, at another facility. In this practice copy, touch Start this lesson again and choose Seen elsewhere.`},{when:`by("r",V.rid).st==="elsewhere"`,msg:`The referral is closed, but the name of the facility is missing. In this practice copy, touch Start this lesson again and type the name.`}],hint:`Touch Seen elsewhere. A box named Name of the other facility appears: type Kisii County Hospital. Type the note in Note (optional). Then touch the button Close the referral.`,sol:`await ans("fclose",1);await ty("#f_fufac","Kisii County Hospital");await ty("#f_fucnote","CHW saw the discharge paper.");await c('button[data-act="closefu"]')`},
  {t:"info",html:`<p>The referral now carries the label <b>Seen elsewhere</b>, the date, the facility and your note. The reports count it apart from the referrals that reached the programme's facility, and mark it as self-reported.</p><p>The Reports tab also lists the reasons families give for not yet going. Read them every month: they show whether transport, cost or mistrust is the main obstacle in each area.</p>`}],
 quiz:[
  {q:"A woman was treated at a hospital outside the programme. How do you close her referral?",opts:["Declined","Seen elsewhere, with the name of the facility","You leave it open for ever"],ans:1,why:"Seen elsewhere records care that the programme's facility did not see.",review:0},
  {q:"Where do you read what the volunteer and the CHW found when they followed up?",opts:["In the lines under the referral","In Settings","Nowhere"],ans:0,why:"Each follow-up adds a dated line with the name of the worker, the reasons and what was agreed.",review:0}]},

{id:"4.4",part:"4",title:"Reports",fmt:"Guided steps, then questions",mins:10,role:SUP,
 setup:`(()=>{${PRE}REP.per="m";REP.area="";return {me:me.name}})()`,
 steps:[
  TAB("rep","Reports"),
  {t:"info",html:`<p>The Reports page puts the programme's records into seven numbered sections: <b>1. Programme summary</b>, <b>2. Coverage and practices</b>, <b>3. Mortality</b>, <b>4. Worker activity</b>, <b>5. Quality of work (QIVC)</b>, <b>6. Action lists</b> and <b>7. Monthly report for DHIS2</b>.</p><p>Two boxes open the page. <b>Period</b> chooses the time covered. <b>Area</b> chooses all areas or one Care Group.</p>`},
  {t:"do",auto:false,k:"per",html:`Set <b>Period</b> to <b>Last quarter</b>. Then touch <b>Check my work</b>.`,ok:`UI.view==="rep"&&REP.per==="q"`,hint:`Touch the box under Period and choose Last quarter.`,sol:`await ty("#rp_per","q")`},
  {t:"do",auto:false,k:"area",html:`Set <b>Area</b> to <b>Care Group 2</b>. Then touch <b>Check my work</b>.`,ok:`UI.view==="rep"&&REP.area==="s_chw1"`,hint:`Touch the box under Area and choose Care Group 2.`,sol:`await ty("#rp_area","s_chw1")`},
  {t:"info",html:`<p>Every table now covers Care Group 2 in the last quarter. Coverage is shown for the period beside the period before it and the baseline, so you can see the direction of change.</p><p><b>Worker activity</b> shows the visits made and the share made on time. <b>Quality of work</b> shows QIVC scores, the steps most often not done, and the workers who need the most support. <b>Action lists</b> are as of today: for example the open referrals and the children with no vaccine.</p><p>Each table has a link to download it as a file for a spreadsheet. <b>Print or save as PDF</b> prints the whole page.</p>`}],
 quiz:[
  {q:"Which section tells you which QIVC steps are most often not done?",opts:["3. Mortality","5. Quality of work (QIVC)","7. Monthly report for DHIS2"],ans:1,why:"Those steps are the subjects for refresher training.",review:4},
  {q:"You want the report for one Care Group only. What do you change?",opts:["Period","Area","Nothing: it is not possible"],ans:1,why:"Area chooses all areas or one Care Group.",review:1},
  {q:"The action lists cover which time?",opts:["The period chosen","Today","The last 12 months"],ans:1,why:"An action list shows what needs doing now, whatever period the other tables cover.",review:4}]},

{id:"4.5",part:"4",title:"The census map",fmt:"Questions",mins:5,role:SUP,
 setup:`(()=>{${PRE}return {me:me.name}})()`,
 steps:[
  TAB("cmap","Census map"),
  {t:"info",html:`<p>Your map shows every household of the programme that has a recorded location. The legend explains the colours of the squares.</p><p>Each <b>coloured boundary</b> is one Care Group area, served by one CHW. The <b>dashed outlines</b> inside it are its Neighbor Groups, one for each volunteer; zoom in to read their numbers.</p><p>Touch a square to see whose house it is, how to find it, and the volunteer who visits it. The words <b>© OpenStreetMap contributors</b> under the map credit the source of the roads and buildings.</p>`}],
 quiz:[
  {q:"On your map, what is inside each coloured boundary?",opts:["One household","One Care Group area, served by one CHW","The whole county"],ans:1,why:"The dashed outlines inside a Care Group area are its Neighbor Groups.",review:1},
  {q:"How do you find out which volunteer visits a house on the map?",opts:["Touch its square","Ask the Administrator","It cannot be seen"],ans:0,why:"Touching a square shows the head of the household, how to find the house, and its volunteer.",review:1}]},

{id:"4.6",part:"4",title:"Supervisor check",fmt:"Check",mins:5,role:SUP,
 setup:`(()=>{${PRE}const cg=S.staff.find(x=>x.role==="chv"&&x.chwId==="s_chw3"),h=S.hh.find(h=>h.chvId===cg.id),c=mk("c",{hhId:h.id,mId:"",name:"Emmanuel Nyakundi",sex:"m",dob:addD(TODAY,-400),reg:addD(TODAY,-300),place:"h",vax:VX(400)}),r=put("r",{id:uid("r"),subj:c.id,kind:"c",hhId:h.id,date:addD(TODAY,-25),reason:"Severe acute malnutrition",by:cg.id,st:"open",fl:[{d:addD(TODAY,-20),by:cg.id,st:0,why:[3,5],act:3,note:""},{d:addD(TODAY,-6),by:"s_chw3",st:0,why:[3],act:5,note:"CHW visited with the grandmother present. The family will not go."}]});return Object.assign(O(c,"a"),{rid:r.id})})()`,
 steps:[
  {t:"task",w:3,k:"task",html:`The referral of <b>{aname}</b>, made 25 days ago, is still open. Find it in the Referrals tab and read the follow-up lines. The CHW has visited, and the family has decided not to go. Close the referral in the right way, with the note <b>Family declined after the CHW's visit.</b> Then touch <b>Check my work</b>.`,
   ok:`(()=>{const r=by("r",V.rid);return r.st==="refused"&&!!r.closed&&(r.closed.note||"").trim().length>3})()`,
   hint:[`The referral of {aname} is not yet closed in the way the story calls for, with a note. If it was closed another way, touch Start this lesson again.`,`Referrals tab. Type Nyakundi in the search box. Touch Close the referral on his card. Under Close as, touch Declined. Type the note in Note (optional). Touch the button Close the referral.`],
   sol:`await c('button[data-go="refs"]');await c('button[data-act="fu"][data-id="'+V.rid+'"]');await ans("fclose",0);await ty("#f_fucnote","Family declined after the CHW's visit.");await c('button[data-act="closefu"]')`}],
 quiz:[
  {q:"A referral was closed as Declined. Later the child has a new danger sign. What happens?",opts:["Nothing, because the referral is closed","The Register makes a new referral"],ans:1,why:"Closing a referral never hides a later danger sign.",review:0}]},

/* ---------------- Part 5: Administrator ---------------- */
{id:"5.1",part:"5",title:"The Overview",fmt:"Questions",mins:10,role:ADM,
 setup:`(()=>{${PRE}return {n:S.staff.filter(x=>x.role==="chw").length}})()`,
 steps:[
  {t:"info",html:`<p>For this part you are the <b>Administrator</b> of the Kenya programme in the example data. You see every household and every worker, and you set the programme up. You do not make visits.</p><p>Your Register opens on the <b>Overview</b>.</p>`},
  {t:"info",html:`<p>The boxes that begin the page give the programme at a glance: <b>Lives saved (modelled)</b> with its range and the DALYs averted, deaths averted <b>per 1,000 live births</b>, the number of <b>households</b>, the share of <b>visits on time</b>, and the number of <b>open referrals</b>.</p><p>Lives saved is an estimate. The Register compares coverage of each practice now with coverage at baseline and applies published effect sizes to the deaths expected at baseline mortality.</p>`},
  {t:"ask",kind:"num",q:"How many referrals are open today? Read the box Open referrals.",ans:`S.r.filter(x=>x.st==="open").length`,why:"An open referral is one where the woman or child has not yet been confirmed at a facility and the referral has not been closed."},
  {t:"info",html:`<p>Below the boxes are four tables.</p><p><b>Measured mortality (vital events)</b> counts the deaths recorded and compares them with the deaths expected at baseline mortality. A yellow note warns when fewer than 500 live births are under observation: rates at that size are unstable and should not be reported as results.</p><p><b>Baseline mortality from the census</b> comes from the births and deaths that families reported for the last five years.</p><p><b>Delays found in verbal autopsies</b> counts the four delays across all the deaths reviewed.</p><p><b>By CHW area</b> has one line for each Care Group: volunteers, households, children, pregnant women, visits on time, urgent cases and lives saved.</p>`}],
 quiz:[
  {q:"The Overview warns that fewer than 500 live births are under observation. What should you do with the mortality rates?",opts:["Report them as results","Treat them as unstable, and do not report them as results","Delete them"],ans:1,why:"With few births, one death more or less changes the rate a great deal.",review:3},
  {q:"Where does the figure for lives saved come from?",opts:["A count of people who would have died","A model: coverage now against baseline, with published effect sizes","The health facility"],ans:1,why:"It is a modelled estimate with a range, never a count.",review:1},
  {q:"Which table shows one line for each Care Group?",opts:["By CHW area","Measured mortality","Delays found in verbal autopsies"],ans:0,why:"Use it to see which Care Group is behind on visits or has the most urgent cases.",review:3}]},

{id:"5.2",part:"5",title:"Workers, sign-in names and PINs",fmt:"Reading, then guided steps",mins:10,role:ADM,
 setup:`(()=>{${PRE}return {chw:by("staff","s_chw2").name}})()`,
 steps:[
  TAB("staff","Workers"),
  {t:"info",html:`<p>The Workers page lists each <b>CHW</b> with her Care Group, and under her the <b>Care Group Volunteers</b> with the number of households each one serves.</p><p>Adding a CHW starts a new Care Group. A volunteer is always added under one CHW. The last card is for <b>supervisors, facility staff and census pairs</b>.</p><p>When you are signed in for your real work, each form also asks for a <b>sign-in name</b> and a <b>PIN of six or more digits</b>. Give them to the worker in person, and never to anyone else. After five wrong PINs the worker waits 15 minutes. The practice copy has no sign-in, so those two boxes are not shown here.</p>`},
  {t:"do",auto:false,k:"add",chat:[["narr","A new volunteer has been chosen by the women of a Neighbor Group in Bobaracho: Dorcas Nyanchoka. Her CHW is {chw}."]],
   html:`In the card <b>Add a Care Group Volunteer</b>, type the name <b>Dorcas Nyanchoka</b> and the village <b>Bobaracho 13</b>, and choose the CHW <b>{chw}</b>. Touch <b>Save</b> in that card, then <b>Check my work</b>.`,ok:`S.staff.some(x=>x.role==="chv"&&x.name.trim().toLowerCase()==="dorcas nyanchoka"&&x.chwId==="s_chw2")`,bad:[{when:`S.staff.some(x=>x.name.trim().toLowerCase()==="dorcas nyanchoka"&&x.chwId!=="s_chw2")`,msg:`She is saved, but under a different CHW or as a CHW. In this practice copy, touch Start this lesson again and choose {chw} in the box CHW.`}],hint:`Scroll down to the card Add a Care Group Volunteer. It has three boxes: Name, Village and CHW. The Save button is inside the same card.`,sol:`await ty("#f_vname","Dorcas Nyanchoka");await ty("#f_vvil","Bobaracho 13");await ty("#f_vchw","s_chw2");await c('button[data-act="addcgv"]')`},
  {t:"info",html:`<p>She now appears under {chw}, with 0 households. A volunteer receives her households when the Neighbor Groups are set, which is the subject of lesson 5.5.</p><p>A worker who has forgotten her PIN comes to you. You set a new one on this page; the old one stops working at once.</p>`}],
 quiz:[
  {q:"What does adding a CHW start?",opts:["A new programme","A new Care Group","A new census"],ans:1,why:"Each CHW leads one Care Group of volunteers.",review:1},
  {q:"How do you give a worker her sign-in name and PIN?",opts:["In person, to her alone","On a list posted at the facility","Through another worker"],ans:0,why:"The PIN protects the families' records.",review:1}]},

{id:"5.3",part:"5",title:"Settings",fmt:"Guided steps",mins:10,role:ADM,
 setup:`(()=>{${PRE}return {}})()`,
 steps:[
  TAB("set","Settings"),
  {t:"info",html:`<p>Settings holds the choices that fit the Register to the place. Only the Administrator can change them, and a change reaches every tablet at its next sync.</p><p>The card <b>Area settings</b> has three switches: whether the area is <b>malaria-endemic</b>, and whether the <b>malaria vaccine</b> and the <b>yellow fever vaccine</b> are in the schedule here.</p>`},
  {t:"do",html:`Remove the tick from <b>Malaria-endemic area</b>.`,ok:`S.cfg.malaria===false`,hint:`In the card Area settings, touch the small box beside Malaria-endemic area so that the tick disappears.`,sol:`await c('input[data-opt="malaria"]')`},
  {t:"info",html:`<p>With the switch off, the visit forms no longer ask about treated nets or about a malaria test for fever, and nets are left out of the lives-saved model. Use it for a highland area with no malaria.</p>`},
  {t:"do",html:`The example area does have malaria. Put the tick back.`,ok:`S.cfg.malaria===true`,hint:`Touch the same small box again.`,sol:`await c('input[data-opt="malaria"]')`},
  {t:"info",html:`<p>Further down are the <b>Visit schedule</b> and the <b>Immunization schedule</b> of the country, and the <b>DHIS2 codes</b>: the codes your county's health records officer uses, so that the monthly report can be sent in the form the national system accepts.</p><p>The card <b>Neighbor Groups and Care Groups</b> has two numbers: the households with a pregnant woman or a child under 24 months for each volunteer, her own included (<b>10</b>), and the volunteers for each CHW (<b>12</b>). Together they give about 120 such households for each CHW.</p>`}],
 quiz:[
  {q:"You turn off Malaria-endemic area. What changes on the visit forms?",opts:["Nothing","The questions on treated nets and malaria testing are no longer asked","All questions disappear"],ans:1,why:"The Register asks only what applies in the area.",review:3},
  {q:"With the standard numbers, about how many households with a pregnant woman or young child does one CHW's Care Group serve?",opts:["12","120","1,200"],ans:1,why:"Ten for each volunteer, and twelve volunteers for each CHW.",review:5}]},

{id:"5.4",part:"5",title:"The census and the map area",fmt:"Reading, then questions",mins:10,role:ADM,
 setup:`(()=>{${PRE}return {}})()`,
 steps:[
  {t:"info",html:`<p>A programme starts with a <b>census</b>. Enumerators, working in pairs, visit every house in the area. They record where each house is, and list its pregnant women and children under 24 months. The lessons of the Census track teach their work.</p><p>The census needs a map of the area on every tablet. The Register comes with a built-in map, and the Administrator can replace it.</p>`},
  TAB("cmap","Census map"),
  {t:"info",html:`<p>Under the map and its legend is the card <b>Census map area</b>. It names the map in use and gives its size and the number of buildings, roads and landmarks.</p><p><b>Choose a new map area</b> lets you draw a rectangle around the programme's area and fetch its roads and buildings from OpenStreetMap. This needs a connection to the internet. <b>Instructions (PDF)</b> opens a guide.</p><p>Only the Administrator changes the map area, and the Register records who changed it and when. Every map view shows the credit <b>© OpenStreetMap contributors</b>.</p><p>Do not change the map area after the census has started unless the area itself has changed: households recorded outside the new area would be drawn on a blank background.</p>`}],
 quiz:[
  {q:"Who can change the census map area?",opts:["Any worker","Only the Administrator","The Supervisor"],ans:1,why:"The map is shared by every tablet, so one person is responsible for it.",review:2},
  {q:"What does choosing a new map area need?",opts:["A connection to the internet","A new tablet","Nothing"],ans:0,why:"The roads and buildings are fetched once. After that the map works with no connection.",review:2}]},

{id:"5.5",part:"5",title:"Neighbor Groups and Care Group areas",fmt:"Guided steps, then questions",mins:10,role:ADM,
 setup:`(()=>{${PRE}return {}})()`,
 steps:[
  TAB("ngs","Neighbor Groups"),
  {t:"info",html:`<p>After the census, the households are formed into groups.</p><p>A <b>Neighbor Group</b> is the set of neighbouring households that one Care Group Volunteer visits: about ten households with a pregnant woman or a child under 24 months, her own included. A <b>Care Group area</b> is the set of Neighbor Groups served by one CHW: twelve of them.</p><p>The page has numbered cards. In card 1 the Register <b>proposes</b> the Neighbor Groups from the locations of the houses, putting neighbours together and keeping the groups about equal. You can move single households, and then you <b>fix</b> the groups. In card 2 you set and fix the Care Group areas the same way.</p>`},
  {t:"info",html:`<p>In the example data both are already <b>Fixed</b>, as the green labels show. Fixed groups stay as they are until the Administrator changes them, and the Register asks for your PIN before any change. In the practice copy it asks for a password instead.</p><p>Card 3 is for the <b>Care Group Volunteers</b>. The volunteer of each Neighbor Group is <b>chosen by the women of the group</b>, and you record her there. When she is recorded, the households of the group become hers on her tablet.</p><p>Fixing matters because it moves households between workers. Before you fix, the Register tells you how many households would change volunteer.</p>`}],
 quiz:[
  {q:"Who chooses the Care Group Volunteer of a Neighbor Group?",opts:["The Administrator","The women of the group","The Supervisor"],ans:1,why:"The Administrator records the woman they chose.",review:2},
  {q:"How does the Register form the Neighbor Groups it proposes?",opts:["By alphabetical order","From the locations of the houses, putting neighbours together","At random"],ans:1,why:"A volunteer should be able to walk to every household in her group.",review:1},
  {q:"What does the Register ask for before you change groups that are fixed?",opts:["Nothing","Your PIN","A payment"],ans:1,why:"A change moves households between workers, so it is protected.",review:2}]},

{id:"5.6",part:"5",title:"Indicators and the Model",fmt:"Questions",mins:5,role:ADM,
 setup:`(()=>{${PRE}return {}})()`,
 steps:[
  TAB("ind","Indicators"),
  {t:"info",html:`<p>The Indicators page lists every behaviour and coverage indicator the Register measures, in groups. Each line gives the count (for example 41 / 60), the percentage, and a bar. The small vertical mark on a bar, and the last column, show <b>baseline coverage</b> where one is set.</p><p><b>Copy as CSV</b> copies the table so that you can paste it into a spreadsheet.</p>`},
  TAB("model","Model"),
  {t:"info",html:`<p>The Model page shows how lives saved is worked out, and the numbers it uses: baseline mortality rates, the share of deaths from each cause, the effectiveness of each practice, and baseline coverage.</p><p>The note that opens the page gives the formula. It follows the approach of the Lives Saved Tool, with fewer interventions. Values without a national survey source are assumptions, and the page says so.</p><p>Change a number here only with the programme's technical adviser. Every change alters the lives-saved figure on every tablet.</p>`}],
 quiz:[
  {q:"On the Indicators page, what does the small vertical mark on a bar show?",opts:["The target","Baseline coverage","Last month's value"],ans:1,why:"It lets you compare coverage now with coverage at the start.",review:1},
  {q:"Who should be consulted before a number on the Model page is changed?",opts:["Nobody","The programme's technical adviser","Each volunteer"],ans:1,why:"The numbers drive the lives-saved estimate for the whole programme.",review:3}]},

{id:"5.7",part:"5",title:"Administrator check",fmt:"Check",mins:5,role:ADM,
 setup:`(()=>{${PRE}REP.per="m";REP.area="";return {}})()`,
 steps:[
  {t:"task",w:2,k:"task",html:`The county asks for the programme's results for <b>Care Group 3</b> over the <b>last 12 months</b>. Open the Reports page and set it to show exactly that. Then touch <b>Check my work</b>.`,ok:`UI.view==="rep"&&REP.per==="y"&&REP.area==="s_chw2"`,hint:[`The Reports page is not yet showing Care Group 3 for the last 12 months.`,`Touch the Reports tab. Set Period to Last 12 months and Area to Care Group 3.`],sol:`await c('button[data-go="rep"]');await ty("#rp_per","y");await ty("#rp_area","s_chw2")`}],
 quiz:[
  {q:"Which page do you open to add a new Care Group Volunteer?",opts:["Settings","Workers","Model"],ans:1,why:"Workers lists every CHW and volunteer and has the forms to add them.",review:0}]}
);
