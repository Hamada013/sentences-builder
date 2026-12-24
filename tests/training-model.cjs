/* The new road-day steps over the whole sentence bank: every sentence keeps its words in order, every sound and
 * picture exists, no wrong card equals the right one, and a close picture never fits the sentence that is heard. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),box={console};box.window=box;box.state={row1Slots:[],row2Slots:[]};vm.createContext(box);
vm.runInContext(['data','grammar','activities-model','training-model'].map(f=>fs.readFileSync(`${root}/assets/${f}.js`,'utf8')).join('\n')+';globalThis.T={SenbTraining,getAdvancedItemData}',box);
const {SenbTraining,getAdvancedItemData}=box.T,exists=file=>fs.existsSync(path.join(root,file));let asked=0,close=0,none=0;
for(let f=2;f<=6;f++)for(let g=1;g<=8;g++)for(let i=1;i<=24;i++){
  const s=getAdvancedItemData(f,g,i),name=`${f}/${g}/${i} ${s.title}`,parts=SenbTraining.parts(s);
  assert.equal(parts.flatMap(p=>p.at).join(),s.slots.map((_,n)=>n).join(),name);
  const questions=parts.filter(p=>p.type!=='free');asked+=questions.length;if(!questions.length)none++;
  for(const p of parts)for(const file of [...p.right.segments,...(p.sound||[]),...p.others.flatMap(o=>o.segments)])assert.ok(exists(file.path),`${name}: ${file.path}`);
  for(const p of questions){assert.ok(p.label&&p.sound.length&&p.others.length,name);for(const c of [p.right,...p.others])assert.ok(exists(c.image),`${name}: ${c.image}`);for(const o of p.others){assert.notEqual(o.text,p.right.text,name);assert.notEqual(o.image,p.right.image,name);}}
  const foils=SenbTraining.foils(s,2);if(foils.length)close++;for(const o of foils){assert.notEqual(o.title,s.title,name);assert.notEqual(o.imgPath,s.imgPath,name);assert.ok(exists(o.imgPath)&&exists(o.soundPath),name);}
}
assert.ok(none<=2);console.log(`PASS training model: 960 sentences, ${asked} questions, ${close} with a checked close picture.`);
const H=require('../assets/home-ideas.js'),TRACK_IDS=['S1.1','S1.5','S2.1','S3.1','S3.2','S3.3','S3.4','S3.5','S3.6','S3.7','S3.8'];
for(const goalId of TRACK_IDS)for(let turn=0;turn<6;turn++){const text=H.message({name:'ليان',goalId,items:[{key:'2/8/1',title:'فوق الشجرة'}],turn});
  assert.match(text,/الهدف: .+/);assert.match(text,/«فوق الشجرة»/);assert.equal(new Set(text.match(/^\d\. .+$/gm)).size,3);assert.doesNotMatch(text,/[%٪]|undefined/);}
assert.equal(H.themeOf(null,['s:3/8/1','s:3/8/2']),'place');assert.equal(H.themeOf('S3.7',[]),'own');console.log('PASS parents message: goal, sentences, three different real-life activities, no percentages.');
