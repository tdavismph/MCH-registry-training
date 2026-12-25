/* Writes lessons.json: the number, part, title and minutes of every lesson, in the order the training shows them.
   Run from the repository folder after any change to the lessons:  node tools/make_lessons_json.js
   It loads the lessons*.js files in the order index.html lists them, so the list matches what learners see. */
const fs=require("fs"),path=require("path"),vm=require("vm");
const root=path.join(__dirname,"..");
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
const files=[...html.matchAll(/<script src="(lessons\d*\.js)(?:\?[^"]*)?"><\/script>/g)].map(m=>m[1]);
let src="";for(const f of files)src+=fs.readFileSync(path.join(root,f),"utf8")+"\n;\n";
src+="this.__out={LESSONS,PARTS};";
const ctx={};vm.createContext(ctx);vm.runInContext(src,ctx);
const {LESSONS,PARTS}=ctx.__out;
const ids=new Set();for(const l of LESSONS){if(ids.has(l.id))throw new Error("Two lessons share the number "+l.id);ids.add(l.id);}
const out={about:"Lessons of the CBIO+ MCH Register Training, written by tools/make_lessons_json.js from the lessons*.js files. Do not edit by hand.",
  made:new Date().toISOString().slice(0,10),files,
  parts:Object.fromEntries(Object.entries(PARTS).map(([k,p])=>[k,{title:p.title,who:p.who}])),
  count:LESSONS.length,
  lessons:LESSONS.map(l=>({id:l.id,part:l.part,title:l.title,mins:l.mins}))};
fs.writeFileSync(path.join(root,"lessons.json"),JSON.stringify(out,null,1)+"\n");
console.log("lessons.json: "+out.count+" lessons from "+files.length+" files");
