const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium,webkit}=require(process.env.SENB_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.m4a':'audio/mp4','.svg':'image/svg+xml','.json':'application/json','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}fs.readFile(file,(e,data)=>{if(e){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(data);});});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const engine=process.env.SENB_ENGINE==='webkit'?webkit:chromium;
 const browser=await engine.launch({headless:true,...(engine===chromium?{channel:'chrome'}:{})});
 try{
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 await context.addInitScript(()=>{
  if(!localStorage.getItem('sentences-builder-v1'))localStorage.setItem('sentences-builder-v1',JSON.stringify({schema:1,active:'qa',children:[{id:'qa',name:'ليان',words:{},sessions:[]}]}));
  window.clipStages=[];window.clips=[];HTMLMediaElement.prototype.play=function(){if(/^data:|\/sounds\/prompts\//.test(this.src)){clearTimeout(this.qaTimer);this.qaTimer=setTimeout(()=>this.dispatchEvent(new Event('ended')),30);return Promise.resolve();}const el=this;if(window.denyNextAudio){window.denyNextAudio=false;return Promise.reject(new DOMException('Gesture','NotAllowedError'));}clearTimeout(el.qaTimer);window.clips.push(el.src);const r=window.SenbSession?.state();window.clipStages.push({src:el.src,stage:r?.phase==='automation'?SenbSessionModel.stages(r.worked)[r.stageIndex]?.id:r?.phase});el.qaTimer=setTimeout(()=>el.dispatchEvent(new Event('ended')),35);return Promise.resolve();};
  HTMLMediaElement.prototype.pause=function(){clearTimeout(this.qaTimer);};
 });
 await context.route('https://**',route=>route.abort());
 // Exercise the offline system-font fallback without waiting on an external font service.
 await context.route('**/index.html',route=>route.fulfill({contentType:'text/html',body:fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/<link[^>]+(?:googleapis|gstatic)[^>]*>/g,'')}));
 const page=await context.newPage(),errors=[];
 // This test blocks the service worker, so updates.js times out after 45 s with exactly this message.
 page.on('pageerror',e=>{if(e.message!=="Cannot read properties of undefined (reading 'removeEventListener')")errors.push(e.message);});page.setDefaultTimeout(20000);
 const origin=`http://127.0.0.1:${server.address().port}/index.html`;
 await page.goto(origin,{waitUntil:'domcontentloaded'});await page.evaluate(()=>navigateTo('workplace'));
 assert.equal(await page.evaluate(()=>state.slotCount),2);assert.equal(await page.evaluate(()=>state.isAdvancedMode),true);
 await page.evaluate(()=>window.denyNextAudio=true);await page.evaluate(()=>document.getElementById('workplacePractice').click());
 await page.locator('#sessionStatus.error').waitFor();assert.equal(await page.locator('.session-practiced').count(),0);
 await page.locator('#sessionReplay').click();await page.locator('.session-glow').first().waitFor();assert.equal(await page.locator('.session-demo-hand').count(),0,'No hand outside the help mode');
 await page.screenshot({path:'/private/tmp/senb-guided-hand.png'});
 assert.equal(await page.locator('[data-target]:not(:disabled)').count(),0);
 await page.locator('#sessionPause').click();await page.reload({waitUntil:'domcontentloaded'});await page.locator('#resumeSenbSession').click();await page.locator('#sessionContinue').click();
 await page.waitForFunction(()=>SenbSession.state()?.phase==='finished',null,{timeout:60000});
 // Practice ends with its own completion window; the test is a separate button with 1-2-3 first.
 await page.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close()));
 await page.evaluate(()=>document.getElementById('workplaceDynamicTest').click());
 await page.locator('.session-count').first().waitFor();await page.waitForFunction(()=>SenbSession.state().phase==='dynamic-test');
 const layout=await page.evaluate(()=>{const scene=document.querySelector('.dynamic-board .session-advanced').getBoundingClientRect(),row=document.querySelector('.session-target-words').getBoundingClientRect(),cards=[...document.querySelectorAll('.session-target-words button')].map(el=>el.getBoundingClientRect());return {below:row.top>=scene.bottom,center:Math.abs((cards[0].right+cards.at(-1).left)/2-(scene.left+scene.right)/2),gap:cards[0].left-cards[1].right};});
 assert.equal(layout.below,true);assert.ok(layout.center<2);assert.ok(layout.gap<20);
 await page.screenshot({path:'/private/tmp/senb-countdown.png'});
 let pausedFeedback=false;
 async function answerDynamic(wrong=false){
  while(await page.evaluate(()=>!['another','finished'].includes(SenbSession.state().phase))){
   await page.waitForFunction(()=>['another','finished'].includes(SenbSession.state().phase)||document.querySelector('[data-target]:not(:disabled)'));
   if(await page.evaluate(()=>['another','finished'].includes(SenbSession.state().phase)))break;
   const state=await page.evaluate(()=>SenbSession.state());
   const target=state.testOrder?.[state.targetIndex]??state.targetIndex;
   if(wrong){const bad=state.targets.findIndex(item=>item.key!==state.targets[target].key||item.entity!==state.targets[target].entity);await page.locator(`[data-target="${bad}"]`).click();await page.locator('.session-answer.no').waitFor();assert.equal(await page.locator('#sessionReplay').isDisabled(),true,'Replay cannot interrupt answer feedback');await page.screenshot({path:'/private/tmp/senb-wrong-feedback.png'});wrong=false;await page.waitForFunction(()=>document.querySelector('[data-target]:not(:disabled)'));}
   await page.locator(`[data-target="${target}"]`).click();
   if(!pausedFeedback&&state.targetIndex===state.targets.length-1){
    pausedFeedback=true;await page.locator('.session-answer.yes').waitFor();await page.locator('#sessionPause').click();await page.reload({waitUntil:'domcontentloaded'});await page.locator('#resumeSenbSession').click();await page.locator('#sessionContinue').click();
   }
  }
 }
 await answerDynamic(true);assert.equal(await page.evaluate(()=>SenbProgress.sessions()[0].records[0].correct),0);
 // The automatic plan (repetition → comprehension → review → games box → chosen games) on two worked sentences.
 await page.evaluate(()=>{
  document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close());navigateTo('workplace');
  const worked=[1,9].map(n=>{loadAdvancedSentence(getAdvancedItemData('2',1,n));renderWorkplace();return getWorkplaceSentence();});
  SenbProgress.saveDraft({id:`qa-plan-${Date.now()}`,phase:'automation',worked,sessionIds:[],logIndex:0,stageIndex:0,stagePosition:0,repeatIndex:0,stageRecords:[],startedAt:new Date().toISOString()});
  window.clipStages=[];SenbSession.resume();
 });
 await page.locator('#sessionContinue').click();
 assert.equal(await page.evaluate(()=>SenbSession.state().worked.length),2);
 const repetitionClips=await page.evaluate(()=>SenbSession.state().worked.reduce((sum,s)=>sum+3*(s.soundPath?1:s.slotContexts.flatMap(context=>context.segments).length),0));
 let countedRepetitions=false;
 const observed=new Set();let pausedSentence=false;
 while(await page.evaluate(()=>SenbSession.state().phase!=='finished')){
  const run=await page.evaluate(()=>SenbSession.state());
  if(run.phase!=='automation'){await page.waitForTimeout(50);continue;}
  const stages=await page.evaluate(()=>SenbSessionModel.stages(SenbSession.state().worked,SenbSession.state().games||null));const stage=stages[run.stageIndex];if(!stage){await page.waitForTimeout(50);continue;}observed.add(stage.id);
  if(stage.id==='repetition'||stage.id==='review'){await page.waitForTimeout(150);continue;}
  if(!countedRepetitions){countedRepetitions=true;assert.equal(await page.evaluate(()=>window.clipStages.filter(clip=>clip.stage==='repetition').length),repetitionClips,'Every worked sentence plays only its whole sentence, three times');}
  if(stage.id==='choose'){
   const box=page.locator('dialog.senb-games-box[open]');await box.waitFor();assert.equal(await box.locator('[data-game][aria-pressed=true]').count(),2,'Both games are chosen by default');
   await page.screenshot({path:'/private/tmp/senb-games-box.png'});await box.locator('[data-games-go]').click();await page.waitForTimeout(150);continue;
  }
  if(stage.id==='missing'){
   await page.waitForFunction(()=>SenbSession.state().trialPhase==='test'&&SenbSession.state().answerReady&&document.querySelector('[data-missing-choice]:not(:disabled)'));const current=await page.evaluate(()=>SenbSession.state());const correct=current.missing.choices.findIndex(slot=>`w:${slot.categoryId}/${slot.id}`===current.missing.wanted);await page.locator(`[data-missing-choice="${correct}"]`).click();await page.waitForFunction(([stage,position])=>{const r=SenbSession.state();return r.phase!=='automation'||r.stageIndex!==stage||r.stagePosition!==position;},[run.stageIndex,run.stagePosition]);
  }else if(stage.domain==='receptive'){
   await page.waitForFunction(()=>document.querySelector('[data-sentence-choice]:not(:disabled)'));
   const state=await page.evaluate(()=>{const r=SenbSession.state(),st=SenbSessionModel.stages(r.worked,r.games||null)[r.stageIndex];return {choices:r.currentChoices,target:r.worked[st.indices[r.stagePosition]].key};});
   const correct=state.choices.findIndex(s=>s.key===state.target);await page.locator(`[data-sentence-choice="${correct}"]`).click();
   if(!pausedSentence){pausedSentence=true;await page.locator('.session-answer.yes').waitFor();await page.locator('#sessionPause').click();await page.reload({waitUntil:'domcontentloaded'});await page.locator('#resumeSenbSession').click();await page.locator('#sessionContinue').click();}
   // Praise is heard to the end first, so wait for the real move and not a fixed time.
   await page.waitForFunction(([stage,position])=>{const r=SenbSession.state();return r.phase!=='automation'||r.stageIndex!==stage||r.stagePosition!==position;},[run.stageIndex,run.stagePosition]);
  }else{
   await page.waitForFunction(()=>SenbSession.state().trialPhase==='test'&&!document.querySelector('#sessionExpressionNext')?.disabled);
   if(stage.presentation==='slots'){
    const expected=await page.evaluate(()=>{const r=SenbSession.state(),st=SenbSessionModel.stages(r.worked,r.games||null)[r.stageIndex],s=r.worked[st.indices[r.stagePosition]];return s.slotContexts.flatMap(c=>c.segments).map(seg=>new URL(seg.path,location.href).href);});
    await page.evaluate(()=>window.clips=[]);await page.locator('.session-expression-frame').click({position:{x:5,y:5}});
    await page.waitForFunction(()=>!document.querySelector('#sessionExpressionNext').disabled);
    assert.deepEqual(await page.evaluate(()=>window.clips.filter(src=>!src.startsWith('blob:'))),expected,'Frame plays contextual word clips in RTL order');
    const single=await page.evaluate(()=>{const r=SenbSession.state(),st=SenbSessionModel.stages(r.worked,r.games||null)[r.stageIndex];return r.worked[st.indices[r.stagePosition]].slotContexts[0].segments.map(seg=>new URL(seg.path,location.href).href);});
    await page.evaluate(()=>window.clips=[]);await page.locator('.session-expression-frame button').first().click();await page.waitForTimeout(200);assert.deepEqual(await page.evaluate(()=>window.clips),single,'A word click does not bubble into frame playback');
   }
   const buttons=page.locator('.session-word-mark');await buttons.nth(0).click();await page.locator('#sessionExpressionNext').click();await page.waitForFunction(([stage,position])=>{const r=SenbSession.state();return r.phase!=='automation'||r.stageIndex!==stage||r.stagePosition!==position;},[run.stageIndex,run.stagePosition]);
  }
 }
 for(const id of ['repetition','receptive-advanced','receptive-slots','choose','missing','expressive-advanced','expressive-slots'])assert.ok(observed.has(id),`Plan reaches ${id}`);assert.deepEqual([...observed].filter(id=>id!=='review'),['repetition','receptive-advanced','receptive-slots','choose','missing','expressive-advanced','expressive-slots'],'Repetition → comprehension → games box → chosen games');const sessions=await page.evaluate(()=>SenbProgress.sessions());
 assert.ok(sessions.some(s=>s.source==='repetition'));
 for(const source of ['receptive-advanced','receptive-slots','expressive-advanced','expressive-slots'])assert.equal(sessions.find(s=>s.source===source).records.filter(r=>r.entity==='sentence').length,2);
 assert.ok(await page.evaluate(()=>SenbProgress.lesson()));
 await page.locator('#sessionCompletion[open]').waitFor();
 await page.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close()));await page.evaluate(()=>{const r=SenbSession.state();SenbSessionReports.openLesson({sentences:r.worked,sessionIds:r.sessionIds});});await page.locator('dialog[open] textarea').waitFor();const lesson=await page.locator('dialog[open] textarea').inputValue();assert.ok(lesson.includes('ليان'));assert.ok(lesson.includes('ماما'));await page.screenshot({path:'/private/tmp/senb-family-lesson.png'});await page.keyboard.press('Escape');
 await page.evaluate(()=>SenbSessionReports.openReport());await page.locator('dialog[open]').waitFor();assert.equal(await page.locator('[data-period]').count(),6);await page.screenshot({path:'/private/tmp/senb-period-report.png'});
 // Browser report PDF download is also covered by reports-browser.cjs.
 assert.deepEqual(errors,[]);console.log('PASS: blocked-audio recovery, guided ticks, countdown, first-answer errors, practice then test, exact plan with review and games box, three whole-sentence repetitions, four assessment formats, saved family lesson and period report.');
 }finally{await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});await browser.close();}
})().catch(error=>{console.error(error);server.closeAllConnections();server.close();process.exitCode=1;});
