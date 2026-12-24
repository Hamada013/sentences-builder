/* Guided workplace assessment followed by a finite, resumable practice plan. */
(() => {
    'use strict';
    const P = window.SenbProgress, M = window.SenbSessionModel;
    const $ = selector => document.querySelector(selector);
    let run = null, token = 0, audioBusy = false, watchIntro = false;
    const delays = new Map();
    const icons = {
        more: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM17 14v6M14 17h6"/>',
        hand: '<path d="M9 12V4.5a1.75 1.75 0 0 1 3.5 0V11m0-1.5a1.7 1.7 0 0 1 3.4 0V12m0-1a1.6 1.6 0 0 1 3.2 0v4.5A6 6 0 0 1 13 21.5c-2.4 0-3.8-1-5-2.8L4.700 14a1.700 1.700 0 0 1 2.700-2L9 13.8"/>',
        play: '<path d="m8 5 11 7-11 7z"/>', pause: '<path d="M8 5v14M16 5v14"/>',
        repeat: '<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
        route: '<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18h6a4 4 0 0 0 0-8h-2a4 4 0 0 1 0-8h6"/>',
        close: '<path d="m6 6 12 12M18 6 6 18"/>', next: '<path d="m15 5-7 7 7 7"/>',
        check: '<path d="m5 12 4 4L19 6"/>', test: '<path d="M8 5H6a2 2 0 0 0-2 2v13h16V7a2 2 0 0 0-2-2h-2M9 3h6v4H9zM8 12h8M8 16h5"/>',
        home: '<path d="m3 11 9-8 9 8M5 10v11h5v-7h4v7h5V10"/>',
        parents: '<circle cx="7" cy="6" r="3"/><circle cx="17" cy="6" r="3"/><path d="M1 21v-6a6 6 0 0 1 10-4M23 21v-6a6 6 0 0 0-10-4"/><circle cx="12" cy="14" r="2"/><path d="M8 22v-3a4 4 0 0 1 8 0v3"/>',
        report: '<path d="M5 3h14v18H5zM9 16v-3M12 16V9M15 16v-5"/>'
    };
    const svg = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.play}</svg>`;
    const button = (id, name, label) => `<button type="button" class="senb-session-icon" id="${id}" aria-label="${label}" title="${label}">${svg(name)}</button>`;
    const view = document.createElement('main'); view.id = 'sessionView'; view.className = 'senb-session-view'; view.hidden = true;
    view.innerHTML = `<div class="senb-session-bar"><h2 id="sessionHeading" tabindex="-1">جلسة الجمل</h2><div>${button('sessionReplay','play','أعد الاستماع')}${button('sessionPause','pause','إيقاف مؤقت')}${button('sessionStop','close','إنهاء المسار')}</div></div><progress id="senbSessionProgress" aria-label="تقدم المرحلة" max="1" value="0"></progress><div id="sessionStars" class="session-stars" role="img" hidden></div><p id="sessionStatus" role="status" aria-live="polite"></p><section id="sessionBoard" class="senb-session-board" aria-label="بطاقات الجلسة"></section><div id="sessionActions" class="senb-session-actions"></div>`;
    document.body.append(view);
    // Expression tests: a camera mirror beside the sentence for imitation (shown only in those stages).
    const mirrorToggle = window.SuiteMirror?.attach({ toggleHost: view.querySelector('.senb-session-bar > div'), card: () => $('#sessionBoard') });
    if (mirrorToggle) mirrorToggle.hidden = true;
    const curtain = document.createElement('div'); curtain.className = 'senb-session-curtain'; curtain.hidden = true; curtain.setAttribute('role','status'); curtain.setAttribute('aria-live','assertive'); document.body.append(curtain);
    const completion = document.createElement('dialog');
    completion.className = 'suite-dialog'; completion.id = 'sessionCompletion';
    completion.setAttribute('aria-labelledby','sessionCompletionTitle');
    completion.innerHTML = '<h2 id="sessionCompletionTitle">نكمل بالألعاب؟</h2><footer class="suite-text-actions"><button id="sessionPlayAgain" type="button">يلا نلعب</button><button id="sessionParents" type="button">رسالة الأهل</button><button id="sessionKeepPracticing" type="button">عودة للتدريب</button></footer>';
    document.body.append(completion);
    completion.querySelector('#sessionPlayAgain').onclick=()=>{completion.close();startAutomation();};
    completion.querySelector('#sessionParents').onclick=()=>{completion.close();window.SessionHomework?.open();};
    completion.querySelector('#sessionKeepPracticing').onclick=()=>completion.close();
    function status(message, error = false) { $('#sessionStatus').textContent = message; $('#sessionStatus').classList.toggle('error',error); }
    function wait(ms, ticket = token) { return new Promise(resolve => { const timer = setTimeout(() => { delays.delete(timer); resolve(ticket === token); },ms); delays.set(timer,resolve); }); }
    function cancel() {
        token++; for (const [timer,resolve] of delays) { clearTimeout(timer); resolve(false); } delays.clear();
        stopAllPlayback(); window.VocPrompts?.stop(); audioBusy = false; curtain.hidden = true; completion.close(); SenbFun.endParty();
        document.querySelectorAll('.fun-flying-dot').forEach(el=>el.remove());
        document.querySelectorAll('.session-demo-hand,.session-drag-copy,.session-star-fly').forEach(el=>el.remove());
        document.querySelectorAll('.session-beat.lit,.session-glow,.expression-card-playing').forEach(el=>el.classList.remove('lit','session-glow','expression-card-playing'));
    }
    function save() {
        if (run?.watch) return; // Watching is not the child's work: nothing is saved or scored.
        if (run) {
            const records=rows=>rows.map(row=>({...row,label:row.title}));
            window.SessionHomework?.capture({id:`${run.id}:dynamic:${run.currentStartedAt||run.current?.key}`,activity:'اختبار الفهم في مساحة العمل',kind:'assessment',records:records(run.dynamicRecords||[])});
            window.SessionHomework?.capture({id:`${run.id}:stage:${run.stageIndex}:${run.stageStartedAt}`,activity:'تدريب واختبار الجمل',kind:'assessment',records:records(run.stageRecords||[])});
            P.saveDraft(JSON.parse(JSON.stringify(run)));
        }
        updateResume();
    }
    function stage() { return M.stages(run.worked, run.games || null, { testsOnly: !!run.road?.testsOnly, road: !!run.road })[run.stageIndex]; }
    function sentence() { return run.phase === 'automation' ? run.worked[stage().indices[run.stagePosition]] : run.current; }
    function setProgress(value,max) { $('#senbSessionProgress').max = Math.max(1,max); $('#senbSessionProgress').value = value; }
    const originalNavigate = navigateTo;
    navigateTo = function(name) {
        // Leaving the help mode ends it; there is nothing of the child's to keep.
        if (watchIntro && name !== 'workplace' && name !== 'session') { cancel(); endWatch(); }
        if (run?.watch && name !== 'session') { cancel(); run = null; endWatch(); }
        if (state.currentView === 'session' && name !== 'session' && run && !['finished','paused','selecting'].includes(run.phase)) pause();
        view.hidden = name !== 'session'; document.body.classList.toggle('senb-session-active',name === 'session');
        originalNavigate(name);
    };
    function enter() { navigateTo('session'); view.hidden = false; $('#sessionHeading').focus({preventScroll:true}); }
    function image(src, label) {
        const img = document.createElement('img'); img.src = src || 'assets/image-fallback.svg'; img.alt = label; img.decoding = 'async';
        img.onerror = () => { img.onerror = null; img.src = 'assets/image-fallback.svg'; }; return img;
    }
    function card(src, label, action, className='') {
        const element = document.createElement('button'); element.type = 'button'; element.className = `senb-session-card ${className}`; element.setAttribute('aria-label',label);
        element.append(image(src,label)); if (action) element.onclick = action; return element;
    }
    function base(title) {
        $('#sessionHeading').textContent = title; $('#sessionBoard').replaceChildren(); $('#sessionBoard').className = 'senb-session-board'; $('#sessionBoard').removeAttribute('style');
        $('#sessionActions').replaceChildren();$('#sessionActions').classList.remove('suite-text-actions'); status(''); $('#sessionReplay').hidden = false; $('#sessionPause').hidden = false; $('#sessionStop').hidden = false;
        const speaking = run?.phase === 'automation' && stage()?.domain === 'expressive';
        if (mirrorToggle) mirrorToggle.hidden = !speaking || !navigator.mediaDevices?.getUserMedia;
        if (!speaking && window.SuiteMirror?.isOpen()) window.SuiteMirror.close();
    }
    async function segments(list,ticket=token) {
        for (const segment of list) {
            if (ticket !== token) return false;
            if (!await playAudioFilePath(segment.path,segment.text) || ticket !== token) {
                if (ticket === token) status('تعذّر إكمال الصوت. اضغط زر التشغيل للمحاولة مجدداً.',true);
                return false;
            }
        }
        return ticket === token;
    }
    function slotSegments(s,index) { return s.slotContexts?.[index]?.segments || SENBActivities.slotSegments(s,s.slots[index],index); }
    function wholeSegments(s) { return s.soundPath ? [{path:s.soundPath,text:s.title}] : s.slots.flatMap((_,i)=>slotSegments(s,i)); }
    function fillTargetImages(s) { run.targets = M.targets(s).map(target => ({...target,image:target.image || SENBActivities.imagePath(s.slots[target.index])})); }
    function targetBoard() {
        const board = $('#sessionBoard'); board.classList.add('dynamic-board');
        const words = document.createElement('div'); words.className = 'session-target-words';
        for (const index of run.targetDisplayOrder || run.targets.map((_,i)=>i)) {
            const target=run.targets[index];
            const el = card(target.image,run.phase === 'guide' ? target.title : `البطاقة ${index+1}`,()=>answerTarget(index),target.entity === 'sentence' ? 'session-advanced' : '');
            el.dataset.target = index; el.disabled = true; (target.entity === 'sentence' ? board : words).append(el);
            if (run.phase === 'guide' && run.practiced.includes(target.id)) markPracticed(el);
        }
        board.append(words);
    }
    function markPracticed(el) { el.classList.add('session-practiced'); if (!el.querySelector('.session-small-tick')) { const tick=document.createElement('span');tick.className='session-small-tick';tick.innerHTML=svg('check');el.append(tick); } }
    async function guided() {
        if (audioBusy) return;
        const ticket = token; audioBusy = true; $('#sessionReplay').disabled = true;
        while (run.guideIndex < run.targets.length && ticket === token) {
            status('');
            const target = run.targets[run.guideIndex];
            const el = $(`[data-target="${run.guideIndex}"]`);
            if (!await segments(target.segments,ticket)) { audioBusy=false;$('#sessionReplay').disabled=false;return; }
            if (ticket !== token) return;
            el.classList.add('session-glow');
            if (!await demonstrateChoice(el,null,ticket)) return;
            markPracticed(el); run.practiced.push(target.id);
            el.classList.remove('session-glow');run.guideIndex++;save();
            if (run.guideIndex < run.targets.length && !await wait(1000,ticket)) return;
        }
        if (ticket !== token) return;
        audioBusy=false;
        if(run.mode==='practice')return finishStandalone();
        run.phase='countdown';save();void countdown();
    }
    async function partyOver(ticket){while(document.querySelector('.ft-layer'))if(!await wait(80,ticket))return false;return ticket===token;}
    // A silent 1-2-3 (2026-12-20).
    async function countIn(ticket) {
        // The party between two steps clears first; the count never shows over it.
        if(!await partyOver(ticket))return false;
        const chosen=SenbFun.countStyle();
        for(const value of [1,2,3]){
            curtain.innerHTML=SenbFun.countHTML(value,chosen);curtain.hidden=false;
            if(!await wait(800,ticket))return false;
        }
        return true;
    }
    async function countdown() {
        const ticket=token; $('#sessionReplay').hidden=true;
        if(!await countIn(ticket))return;
        const words=run.targets.map((target,index)=>target.entity==='word'?index:null).filter(index=>index!==null);
        const shift=words.length>1?1+Math.floor(Math.random()*(words.length-1)):0;
        run.targetDisplayOrder=run.targets.map((target,index)=>target.entity==='word'?words[(words.indexOf(index)+shift)%words.length]:index);
        curtain.hidden=true;run.phase='dynamic-test';run.targetIndex=0;run.testOrder=SENBActivities.shuffle(run.targets.map((_,index)=>index));run.dynamicRecords=[];run.targetWrong=false;save();render();
    }
    function render() {
        if (!run) return;
        $('#sessionReplay').disabled=false;
        if (run.phase === 'selecting') { navigateTo('workplace'); return; }
        if (run.phase === 'paused') return renderPaused();
        if (run.pendingTransition === 'dynamic') return finishDynamicTrial();
        if (run.pendingTransition === 'trial') return nextTrial();
        if (run.phase === 'another') return renderAnother();
        if (run.phase === 'finished') return renderFinished();
        if (run.phase === 'automation-countdown') { base('استعد'); void automationCountdown(); return; }
        if (run.phase === 'automation') return renderAutomation();
        base(run.phase === 'guide' ? 'نجرب معاً' : 'استمع واختر');targetBoard();
        setProgress(run.phase === 'guide' ? run.guideIndex : run.targetIndex,run.targets.length);
        if (run.phase === 'guide') void guided();
        else if (run.phase === 'countdown') void countdown();
        else void playTarget();
    }
    function targetAt() { return run.targets[run.testOrder?.[run.targetIndex] ?? run.targetIndex]; }
    async function playTarget() {
        if(audioBusy)return;const ticket=token;audioBusy=true;run.answerReady=false;$('#sessionReplay').disabled=true;
        $('#sessionBoard').querySelectorAll('button').forEach(el=>el.disabled=true);
        const played=await segments(targetAt().segments,ticket);
        if(ticket!==token)return;audioBusy=false;$('#sessionReplay').disabled=false;run.answerReady=played;
        $('#sessionBoard').querySelectorAll('button').forEach(el=>el.disabled=!played);
        if(played)status('');
    }
    async function flash(correct,ticket=token) {
        $('#sessionReplay').disabled=true;
        // Praise (or "again") is heard to the end before anything else moves.
        curtain.innerHTML=SenbFun.answerHTML(correct,svg('check'),svg('repeat'));curtain.hidden=false;
        await Promise.all([SenbFun.heard(correct?'praise':'retry'),wait(correct?1300:900,ticket)]);
        const completed=ticket===token;if(completed){curtain.hidden=true;$('#sessionReplay').disabled=false;}return completed;
    }
    async function answerTarget(index) {
        if(run.phase!=='dynamic-test'||!run.answerReady||audioBusy)return;
        run.answerReady=false;$('#sessionBoard').querySelectorAll('button').forEach(el=>el.disabled=true);
        const ticket=token,target=targetAt(),correct=run.targets[index].key===target.key && run.targets[index].entity===target.entity;
        if(!correct){window.SessionHomework?.record({activity:'اختبار الفهم في مساحة العمل',label:target.title,entity:target.entity,needsHelp:true});run.targetWrong=true;save();if(await flash(false,ticket))void playTarget();return;}
        run.dynamicRecords.push({key:target.key,title:target.title,entity:target.entity,domain:'receptive',presentation:target.entity==='sentence'?'advanced':'slots',correct:Number(!run.targetWrong),total:1});
        run.targetIndex++;run.targetWrong=false;run.pendingTransition='dynamic';save();
        if(await flash(true,ticket))finishDynamicTrial();
    }
    function finishDynamicTrial() {
        run.pendingTransition=null;
        if(run.targetIndex===run.targets.length){
            log('dynamic','assessment',run.dynamicRecords);
            if(!run.worked.some(s=>s.key===run.current.key&&s.presentation===run.current.presentation))run.worked.push(run.current);
            if(run.mode==='test')return finishStandalone();
            run.phase='another';save();render();
        }else {save();render();}
    }
    function log(source,kind,records,partial=false) {
        if(run.watch)return;
        const id=`${run.id}-${source}-${run.logIndex++}`;
        const ended=new Date().toISOString();
        P.logSession({id,date:ended,started:run.stageStartedAt||run.startedAt||ended,durationMs:Math.max(0,Date.parse(ended)-Date.parse(run.stageStartedAt||run.startedAt||ended)),source,kind,partial,records});run.sessionIds.push(id);
        if(kind==='assessment'&&!partial)(run.assessed||=[]).push(...records.map(record=>({key:record.key,correct:record.correct>=record.total})));return id;
    }
    function beginDynamic(snapshot) {
        cancel();run.current=snapshot;fillTargetImages(snapshot);run.targetDisplayOrder=null;run.phase=run.mode==='test'?'countdown':'guide';run.guideIndex=0;run.practiced=[];run.targetIndex=0;run.dynamicRecords=[];run.targetWrong=false;run.pendingTransition=null;run.stageStartedAt=new Date().toISOString();run.currentStartedAt=run.stageStartedAt;
        save();enter();render();
    }
    function start(mode) {
        window.pickGlowColour?.();
        window.AppNavigation?.closeSettings();
        const snapshot=getWorkplaceSentence();
        if(!snapshot?.slots?.length){showAudioStatus('أضف بطاقات للجملة أولاً.');return;}
        if(!run){const draft=P.draft();if(draft?.phase==='selecting')run=draft;}
        if(!run||['finished','paused'].includes(run.phase))run={id:`senb-${Date.now()}-${Math.random().toString(36).slice(2)}`,startedAt:new Date().toISOString(),worked:[],sessionIds:[],logIndex:0};
        run.mode=mode;run.queue=workplaceSentences();run.queueIndex=0;
        beginDynamic(run.queue[0]||snapshot);
    }
    function workplaceSentences() {
        const split=window.SenbSplit;
        if(!split?.enabled())return [getWorkplaceSentence()].filter(s=>s?.slots?.length);
        const selected=split.snapshot().active, sentences=[];
        try { for(let index=0;index<split.count();index++){split.activate(index);const s=getWorkplaceSentence();if(s?.slots?.length)sentences.push(s);} }
        finally {split.activate(selected);}
        return sentences;
    }
    function finishStandalone() {
        if(++run.queueIndex<run.queue.length){beginDynamic(run.queue[run.queueIndex]);return;}
        cancel();run.phase='finished';P.saveDraft(null);updateResume();navigateTo('workplace');completion.showModal();
    }
    // Capture both visible boards before opening a picker; browsing never edits them.
    let automationSelection = null, automationBase = new Set();
    const automationPrompt=document.createElement('dialog');automationPrompt.id='senbAutomationPrompt';automationPrompt.className='suite-dialog';
    automationPrompt.setAttribute('aria-labelledby','senbAutomationPromptTitle');
    automationPrompt.innerHTML=`<h2 id="senbAutomationPromptTitle">نلعب أو نختار أكثر؟</h2><div class="senb-automation-actions">${button('senbAutomationPlay','play','ابدأ بالبطاقات المعروضة')}${button('senbAutomationMore','more','اختر بطاقات إضافية')}</div>`;
    document.body.append(automationPrompt);
    const selectionPlay=document.createElement('button');selectionPlay.type='button';selectionPlay.id='senbSelectionPlay';selectionPlay.className='senb-session-icon';selectionPlay.hidden=true;selectionPlay.innerHTML=svg('play');
    document.querySelector('#advancedModal .picker-header').append(selectionPlay);
    function selectionSummary(){
        selectionPlay.setAttribute('aria-label',`ابدأ اللعب · ${automationSelection.size} جمل`);selectionPlay.title=selectionPlay.getAttribute('aria-label');
        document.querySelectorAll('#advItemsGrid .picker-card').forEach((card,index)=>{
            const item=getAdvancedItemData(state.advFolder,state.advSubCatId,Number(card.dataset.automationItem)||index+1);
            const key=`s:${item.folder}/${item.subCatId}/${item.itemNum}`;card.setAttribute('aria-pressed',String(automationSelection.has(key)));card.setAttribute('aria-disabled',String(automationBase.has(key)));
        });
    }
    const renderPicker=renderAdvItemsGrid;
    renderAdvItemsGrid=function(folder,subgroup){renderPicker(folder,subgroup);if(automationSelection){
        // Filtered banks need the actual source number, not the visible index.
        const allowed=Array.from({length:24},(_,i)=>getAdvancedItemData(folder,subgroup,i+1)).filter(item=>!state.advancedLearnedFilter||isSenbLearned(`s:${item.folder}/${item.subCatId}/${item.itemNum}`,state.advancedLearnedFilter));
        document.querySelectorAll('#advItemsGrid .picker-card').forEach((card,i)=>card.dataset.automationItem=allowed[i].itemNum);selectionSummary();
    }};
    const selectSentence=selectAdvancedSentenceItem;
    selectAdvancedSentenceItem=function(item){
        if(!automationSelection){selectSentence(item);return;}
        const key=`s:${item.folder}/${item.subCatId}/${item.itemNum}`;
        if(automationBase.has(key))return;
        if(automationSelection.has(key))automationSelection.delete(key);
        else {
            const saved=workplaceBoardSnapshot();
            try{loadAdvancedSentence(item);automationSelection.set(key,getWorkplaceSentence());}
            finally{Object.assign(state,saved);}
        }
        selectionSummary();selectionPlay.disabled=!automationSelection.size;
    };
    const closeSentencePicker=closePicker;
    closePicker=function(id){closeSentencePicker(id);if(id==='advancedModal'){automationSelection=null;selectionPlay.hidden=true;}};
    function promptAutomation(){
        const sentences=workplaceSentences();if(!sentences.length){showAudioStatus('أضف بطاقات للجملة أولاً.');return;}
        window.AppNavigation?.closeSettings();automationSelection=new Map(sentences.map(s=>[s.key,s]));automationBase=new Set(automationSelection.keys());automationPrompt.showModal();
    }
    automationPrompt.querySelector('#senbAutomationPlay').onclick=()=>{const sentences=[...automationSelection.values()];automationPrompt.close();automationSelection=null;startAutomation(sentences);};
    automationPrompt.querySelector('#senbAutomationMore').onclick=()=>{automationPrompt.close();selectionPlay.hidden=false;selectionPlay.disabled=false;openAdvancedCategoryModal();selectionSummary();};
    automationPrompt.addEventListener('cancel',()=>{automationSelection=null;});
    automationPrompt.addEventListener('click',event=>{if(event.target!==automationPrompt)return;const r=automationPrompt.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom){automationPrompt.close();automationSelection=null;}});
    selectionPlay.onclick=()=>{const sentences=[...automationSelection.values()];closeAdvancedModal();startAutomation(sentences);};
    // road: { id, testsOnly, games } for a road-map day (2026-12-01); the day's games are decided by the road map.
    function startAutomation(chosen = null, road = null) {
        const sentences=Array.isArray(chosen)?chosen:workplaceSentences();
        if(!sentences.length){showAudioStatus('أضف بطاقات للجملة أولاً.');return;}
        cancel();window.AppNavigation?.closeSettings();
        run={id:`senb-${Date.now()}-${Math.random().toString(36).slice(2)}`,startedAt:new Date().toISOString(),worked:sentences,sessionIds:[],logIndex:0,phase:'automation-countdown',stageIndex:0,stagePosition:0,repeatIndex:0,stageRecords:[],trialWrong:false,stageStartedAt:new Date().toISOString(),...(road?{road,games:road.games||[]}:{})};
        save();enter();render();
    }
    async function automationCountdown() {
        const ticket=token;
        if(!await countIn(ticket))return;
        curtain.hidden=true;window.pickGlowColour?.();run.phase='automation';save();render();
    }
    function renderAnother() {
        base('نكمل التدريب؟');$('#sessionReplay').hidden=true;$('#sessionPause').hidden=true;$('#sessionStop').hidden=true;
        const p=document.createElement('p');p.className='session-question';p.textContent=`تدرّبنا على ${run.worked.length} ${run.worked.length===1?'جملة':'جمل'}.`;$('#sessionBoard').append(p);
        $('#sessionActions').classList.add('suite-text-actions');
        $('#sessionActions').innerHTML='<button type="button" id="sessionStartAutomation">يلا نلعب</button><button type="button" id="sessionChooseMore">عودة للتدريب</button>';
        $('#sessionStartAutomation').classList.add('session-confirm');
        $('#sessionStartAutomation').onclick=()=>{cancel();run.phase='automation';run.stageIndex=0;run.stagePosition=0;run.repeatIndex=0;run.stageRecords=[];run.trialWrong=false;run.stageStartedAt=new Date().toISOString();save();render();};
        $('#sessionChooseMore').onclick=()=>{cancel();run.phase='selecting';save();navigateTo('workplace');};
    }
    const stageNames={'all':'جمل اليوم','again':'نعيد سوا','close':'اسمع واختر','build':'نبني الجملة','say':'دورك تحكي','repetition':'نكرّر الجملة','missing':'الكلمة الناقصة','receptive-advanced':'فهم · صورة الجملة','receptive-slots':'فهم · بطاقات الكلمات','expressive-advanced':'تعبير · صورة الجملة','expressive-slots':'تعبير · بطاقات الكلمات'};
    function showSentence(s,presentation,container,interactive=false) {
        if(presentation==='advanced'&&s.imgPath){const el=card(s.imgPath,'صورة الجملة',interactive?()=>void playSentenceModel(s):null,'session-advanced');if(!interactive)el.disabled=true;container.append(el);}
        else {const row=document.createElement('div');row.className='session-word-row';row.style.setProperty('--words',s.slots.length);s.slots.forEach((slot,i)=>{const el=card(SENBActivities.imagePath(slot),`الكلمة ${i+1}`,interactive?()=>void segments(slotSegments(s,i)):null);if(!interactive)el.disabled=true;row.append(el);});container.append(row);}
    }
    function expressionFrame(s,container) {
        const frame=document.createElement('div');frame.className='session-word-row session-expression-frame';frame.style.setProperty('--words',s.slots.length);
        frame.tabIndex=0;frame.setAttribute('role','group');frame.setAttribute('aria-label','استمع إلى كلمات الجملة من اليمين إلى اليسار');
        frame.onclick=()=>{if(run.trialPhase==='test')void expressionModel(s,'slots');};
        frame.onkeydown=event=>{if(event.target===frame&&['Enter',' '].includes(event.key)){event.preventDefault();frame.click();}};
        s.slots.forEach((slot,i)=>{const el=card(SENBActivities.imagePath(slot),s.slotContexts?.[i]?.title||SENBActivities.slotTitle(s,slot,i),event=>{event.stopPropagation();if(run.trialPhase==='test')void expressionModel(s,'slots',i);});frame.append(el);});
        container.append(frame);
    }
    function lockTrial(locked) {
        $('#sessionBoard').querySelectorAll('button').forEach(el=>el.disabled=locked);
        const next=$('#sessionExpressionNext');if(next)next.disabled=locked;
    }
    async function trialCountdown(ticket) {
        run.trialPhase='countdown';save();$('#sessionReplay').hidden=true;
        // One count when a stage begins; the next sentences follow without it.
        if(run.stagePosition===0&&!await countIn(ticket))return false;
        curtain.hidden=true;run.trialPhase='test';save();return true;
    }
    // The hand belongs to the help mode only (2026-12-20). It presses one thing on the screen.
    async function tap(target,ticket) {
        if(!target)return true;
        const box=target.getBoundingClientRect(),finger=document.createElement('span');finger.className='session-demo-hand watch-hand';finger.setAttribute('aria-hidden','true');
        finger.style.left=`${box.left+box.width/2}px`;finger.style.top=`${box.top+box.height*.55}px`;
        finger.innerHTML='<svg viewBox="0 0 60 70"><path d="M22 39V9c0-8 10-8 10 0v21c4-8 11-3 11 2 5-5 12-1 12 5v14c0 11-9 17-20 17-7 0-11-4-15-10L8 41c-5-8 3-13 9-6l5 4Z" fill="white" stroke="#64748b" stroke-width="2"/></svg>';
        document.body.append(finger);
        const pressed=await wait(900,ticket);finger.remove();return pressed;
    }
    async function demonstrateChoice(source,destination,ticket) {
        source.classList.add('session-glow');
        if(!run.watch){const shown=await wait(900,ticket);source.classList.remove('session-glow');return shown;}
        if(!await tap(source,ticket))return false;
        if(destination){
            const from=source.getBoundingClientRect(),to=destination.getBoundingClientRect();
            const copy=source.cloneNode(true);copy.setAttribute('aria-hidden','true');copy.tabIndex=-1;copy.removeAttribute('data-missing-choice');copy.className='senb-session-card session-drag-copy';copy.style.cssText=`left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px`;document.body.append(copy);
            if(!await wait(30,ticket))return false;
            copy.style.transform=`translate(${to.left+to.width/2-from.left-from.width/2}px,${to.top+to.height/2-from.top-from.height/2}px)`;
            if(!await wait(850,ticket))return false;
            destination.replaceChildren(image(source.querySelector('img').src,'البطاقة الناقصة'));destination.classList.add('session-glow');copy.remove();
        }else markPracticed(source);
        if(!await wait(900,ticket))return false;
        source.classList.remove('session-glow');return true;
    }
    async function choiceFlow(kind) {
        if(audioBusy)return;
        const ticket=token,s=sentence();audioBusy=true;status('');run.answerReady=false;lockTrial(true);$('#sessionReplay').disabled=true;
        if(!run.watch&&run.trialPhase!=='test'&&!await trialCountdown(ticket))return;
        const played=await segments(kind==='missing'?slotSegments(s,run.missing.index):wholeSegments(s),ticket);
        if(ticket!==token)return;
        if(!played){audioBusy=false;$('#sessionReplay').hidden=false;$('#sessionReplay').disabled=false;return;}
        if(run.watch){
            const index=kind==='missing'?run.missing.choices.findIndex(slot=>M.wordKey(slot)===run.missing.wanted):run.currentChoices.findIndex(option=>M.sentenceKey(option)===M.sentenceKey(s));
            const source=$(`[data-${kind==='missing'?'missing':'sentence'}-choice="${index}"]`);
            if(!await demonstrateChoice(source,kind==='missing'?$('.session-gap'):null,ticket))return;
            run.missing=null;nextTrial();return;
        }
        audioBusy=false;run.answerReady=true;$('#sessionReplay').hidden=false;$('#sessionReplay').disabled=false;lockTrial(false);status('');
    }
    async function expressionModel(s,presentation,index) {
        if(audioBusy||run.expressionBusy)return;
        const ticket=token;audioBusy=true;status('');lockTrial(true);$('#sessionReplay').disabled=true;
        const cards=[...$('#sessionBoard').querySelectorAll(presentation==='slots'?'.session-expression-frame button':'.session-advanced')];
        const units=presentation==='slots'?(index===undefined?s.slots.map((_,i)=>i):[index]):[null];
        for(const i of units){
            const el=cards[i??0];el?.classList.add('session-glow');if(presentation==='slots')el?.classList.add('expression-card-playing');
            const played=await segments(i===null?wholeSegments(s):slotSegments(s,i),ticket);
            el?.classList.remove('session-glow','expression-card-playing');
            if(ticket!==token)return;
            if(!played){audioBusy=false;$('#sessionReplay').disabled=false;return;}
        }
        if(index===undefined){
            if(!await wait(400,ticket))return;
            for(const circle of $('#sessionBoard').querySelectorAll('.session-beat')){
                circle.classList.add('lit');const played=await segments([{path:getMetronomeAudioPath(),text:''}],ticket);
                if(ticket!==token)return;
                if(!played){circle.classList.remove('lit');audioBusy=false;$('#sessionReplay').disabled=false;return;}
                if(!await wait(500,ticket))return;circle.classList.remove('lit');
            }
        }
        if(run.watch){
            // The hand presses every circle; each one flies to its card and the word is said.
            for(const [i,mark] of [...$('#sessionBoard').querySelectorAll('.session-word-mark')].entries()){
                if(!await tap(mark,ticket))return;
                mark.mark();if(!await wait(700,ticket))return;
                if(!await segments(slotSegments(s,i),ticket)){if(ticket===token){audioBusy=false;$('#sessionReplay').disabled=false;}return;}
            }
            if(await wait(900,ticket))nextTrial();
            return;
        }
        if(run.trialPhase!=='test'&&!await trialCountdown(ticket))return;
        if(ticket!==token)return;
        audioBusy=false;$('#sessionReplay').hidden=false;$('#sessionReplay').disabled=false;lockTrial(false);
    }
    async function playSentenceModel(s) { if(audioBusy)return;audioBusy=true;await segments(wholeSegments(s));audioBusy=false; }
    function renderAutomation() {
        const currentStage=stage();if(!currentStage)return complete();
        if(run.stagePosition>=currentStage.indices.length)return advanceStage();
        const s=sentence();base(stageNames[currentStage.id]);
        const repeats=currentStage.repeats||5;setProgress(currentStage.id==='repetition'?run.stagePosition*repeats+run.repeatIndex:run.stagePosition,currentStage.indices.length*(currentStage.id==='repetition'?repeats:1));
        drawStars();
        $('#sessionBoard').classList.toggle('session-glow',currentStage.id==='repetition'||currentStage.id==='review');
        if(currentStage.id==='repetition'){showSentence(s,s.presentation==='advanced'&&s.imgPath?'advanced':'slots',$('#sessionBoard'));status(`${run.repeatIndex+1} / ${currentStage.repeats||5}`);void repetition();}
        else if(currentStage.id==='review'){
            // Only sentences answered wrong in comprehension; each plays once, then 1 second, with no buttons.
            if(!(run.failedSentences||[]).includes(currentStage.indices[run.stagePosition])){nextTrial();return;}
            showSentence(s,s.presentation==='advanced'&&s.imgPath?'advanced':'slots',$('#sessionBoard'));status('نعيد الجملة');void reviewSentence();
        }
        else if(currentStage.id==='choose'){if(run.watch)advanceStage();else showGamesBox();}
        else if(currentStage.id==='missing'){run.trialPhase ||= 'guide';renderMissing(s);void choiceFlow('missing');}
        else if(currentStage.id==='all')renderAll();
        else if(currentStage.id==='again')renderAgain(s);
        else if(currentStage.id==='build')renderBuild(s);
        else if(currentStage.id==='say')renderSay(s,currentStage);
        else if(currentStage.domain==='receptive'){run.trialPhase ||= 'guide';renderComprehension(s,currentStage);}
        else {run.trialPhase ||= 'guide';renderExpression(s,currentStage);if(run.trialPhase!=='test')void expressionModel(s,currentStage.presentation);}
    }
    async function reviewSentence() {
        if(audioBusy)return;const ticket=token,s=sentence();audioBusy=true;$('#sessionReplay').disabled=true;
        const played=await segments(wholeSegments(s),ticket);if(ticket!==token)return;audioBusy=false;
        if(played&&await wait(1000,ticket))nextTrial();
    }
    // Games box after comprehension: البطاقة الناقصة and/or the expressive tests, or finish here.
    let gamesBox;
    function showGamesBox() {
        if(!gamesBox){
            gamesBox=document.createElement('dialog');gamesBox.className='senb-games-box';gamesBox.dir='rtl';gamesBox.setAttribute('aria-labelledby','senbGamesTitle');
            gamesBox.innerHTML='<h2 id="senbGamesTitle">نكمل بالألعاب؟</h2><ol class="senb-games-list"><li style="--c:#0d9488"><span class="senb-game-num" aria-hidden="true">1</span><span class="senb-game-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="5" height="8" rx="1.5"/><rect x="9.5" y="8" width="5" height="8" rx="1.5" stroke-dasharray="2 2"/><rect x="16" y="8" width="5" height="8" rx="1.5"/></svg></span><span class="senb-game-name"><b>البطاقة الناقصة</b><small>الكلمة الناقصة في الجملة</small></span><button type="button" class="senb-game-switch" role="switch" data-game="missing" aria-pressed="true" aria-checked="true" aria-label="البطاقة الناقصة"><i></i></button></li><li style="--c:#db2777"><span class="senb-game-num" aria-hidden="true">2</span><span class="senb-game-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 18l1.3-3.5A7.5 7.5 0 1 1 8.5 18z"/><path d="M9 11h6M9 14h4"/></svg></span><span class="senb-game-name"><b>اختبار التعبير</b><small>الطفل يقول الجملة</small></span><button type="button" class="senb-game-switch" role="switch" data-game="expressive" aria-pressed="true" aria-checked="true" aria-label="اختبار التعبير"><i></i></button></li></ol><footer class="senb-games-actions"><button type="button" data-games-go><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>يلا نكمل</button><button type="button" data-games-end>إنهاء</button></footer>';
            document.body.append(gamesBox);
            gamesBox.querySelectorAll('[data-game]').forEach(button=>{button.onclick=()=>{const on=button.getAttribute('aria-pressed')!=='true';button.setAttribute('aria-pressed',String(on));button.setAttribute('aria-checked',String(on));button.closest('li').classList.toggle('off',!on);};});
            gamesBox.addEventListener('cancel',event=>event.preventDefault());
        }
        gamesBox.querySelectorAll('[data-game]').forEach(button=>{button.setAttribute('aria-pressed','true');button.setAttribute('aria-checked','true');button.closest('li').classList.remove('off');});
        gamesBox.querySelector('[data-games-go]').onclick=()=>{
            const games=[...gamesBox.querySelectorAll('[data-game][aria-pressed=true]')].map(button=>button.dataset.game);gamesBox.close();
            if(!games.length){run.games=[];complete();return;}
            run.games=games;advanceStage();
        };
        gamesBox.querySelector('[data-games-end]').onclick=()=>{gamesBox.close();run.games=[];complete();};
        if(!gamesBox.open)gamesBox.showModal();
    }
    async function repetition() {
        if(audioBusy)return;const ticket=token,s=sentence();audioBusy=true;$('#sessionReplay').disabled=true;
        // Repetition plays only the whole (++) sentence, not its separate word cards.
        const list=wholeSegments(s);
        if(run.watch&&!await tap($('#sessionBoard').firstElementChild,ticket))return;
        if(!await segments(list,ticket)){if(ticket===token){audioBusy=false;$('#sessionReplay').disabled=false;}return;}
        if(!await wait(350,ticket))return;audioBusy=false;run.repeatIndex++;
        if(run.repeatIndex>=(stage().repeats||5)){run.repeatIndex=0;log('repetition','practice',[]);run.stagePosition++;}
        save();if(run.stagePosition===stage().indices.length)advanceStage();
        // The same sentence again: keep its picture on the screen instead of drawing it anew (it used to blink).
        else if(run.repeatIndex){const repeats=stage().repeats||5;setProgress(run.stagePosition*repeats+run.repeatIndex,stage().indices.length*repeats);status(`${run.repeatIndex+1} / ${repeats}`);void repetition();}
        else render();
    }
    function renderMissing(s) {
        run.missing ||= makeMissing(s);const missing=run.missing;
        const row=document.createElement('div');row.className='session-word-row';row.style.setProperty('--words',s.slots.length);
        s.slots.forEach((slot,i)=>{const el=i===missing.index?document.createElement('div'):card(SENBActivities.imagePath(slot),`الكلمة ${i+1}`,null);if(i===missing.index){el.className='session-gap';el.textContent='؟';el.setAttribute('aria-label','الخانة الناقصة');}row.append(el);});$('#sessionBoard').append(row);
        const choices=document.createElement('div');choices.className='session-missing-options';
        missing.choices.forEach((slot,i)=>{const el=card(SENBActivities.imagePath(slot),`البطاقة ${i+1}`,()=>void answerMissing(i));el.dataset.missingChoice=i;el.disabled=true;enableMissingDrag(el,i);choices.append(el);});$('#sessionBoard').append(choices);
    }
    function enableMissingDrag(el,index) {
        let drag=null,suppressClick=false;
        const cleanup=()=>{drag?.copy?.remove();drag=null;};
        el.onclick=()=>{if(suppressClick){suppressClick=false;return;}void answerMissing(index);};
        el.onpointerdown=event=>{
            if(el.disabled||!run.answerReady||event.button!==0)return;
            drag={x:event.clientX,y:event.clientY};el.setPointerCapture(event.pointerId);
        };
        el.onpointermove=event=>{
            if(!drag)return;
            if(!drag.copy&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>8){
                const box=el.getBoundingClientRect();drag.copy=el.cloneNode(true);drag.copy.setAttribute('aria-hidden','true');drag.copy.tabIndex=-1;drag.copy.removeAttribute('data-missing-choice');drag.copy.className='senb-session-card session-drag-copy';drag.copy.style.cssText=`left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px;transition:none`;document.body.append(drag.copy);
            }
            if(drag.copy)drag.copy.style.transform=`translate(${event.clientX-drag.x}px,${event.clientY-drag.y}px)`;
        };
        el.onpointerup=event=>{
            if(!drag)return;
            const moved=Boolean(drag.copy),gap=$('.session-gap').getBoundingClientRect();cleanup();
            if(moved){suppressClick=true;if(event.clientX>=gap.left&&event.clientX<=gap.right&&event.clientY>=gap.top&&event.clientY<=gap.bottom)void answerMissing(index);}
        };
        el.onpointercancel=cleanup;el.onlostpointercapture=cleanup;
    }
    function makeMissing(s) {
        const indices=s.slots.map((slot,i)=>SENBActivities.hasMappedCard(slot)?i:-1).filter(i=>i>=0);const index=indices[Math.floor(Math.random()*indices.length)]??0;
        const wanted=SENBActivities.normalizeSlot(s.slots[index]);
        const others=SENBActivities.shuffle(ITEMS_DATABASE[wanted.categoryId]||[]).filter(slot=>slot.id!==wanted.id).slice(0,2).map(slot=>({...slot,categoryId:wanted.categoryId}));
        return {index,choices:SENBActivities.shuffle([wanted,...others]),wanted:M.wordKey(wanted)};
    }
    async function answerMissing(index) {
        if(audioBusy||!run.answerReady||run.trialPhase!=='test')return;run.answerReady=false;audioBusy=true;lockTrial(true);const ticket=token,correct=M.wordKey(run.missing.choices[index])===run.missing.wanted;
        if(!await flash(correct,ticket))return;audioBusy=false;
        if(!correct){void choiceFlow('missing');return;}
        log('missing','practice',[]);run.missing=null;nextTrial();
    }
    function choicesFor(s,presentation) {
        let pool=run.worked.filter(other=>other.key!==s.key);
        if(s.folder&&s.subCatId)pool=pool.concat(SENBActivities.sentences(String(s.folder),s.subCatId));
        const signature=other=>presentation==='advanced'?other.imgPath:other.slots.map(SENBActivities.imagePath).join('|');
        const meanings=other=>SENBActivities.meaningSignatures(other);
        const seen=new Set([signature(s),...meanings(s)]),candidates=[];
        const include=candidate=>{
            const sig=signature(candidate),signatures=[sig,...meanings(candidate)];
            if(!sig||signatures.some(value=>seen.has(value)))return;
            signatures.forEach(value=>seen.add(value));candidates.push(candidate);
        };
        // Road days: one or two pictures that differ from the sentence in one thing come first (easy level: one).
        if(stage()?.id==='close')window.SenbTraining.foils(s,P.level?.()==='easy'?1:2).forEach(include);
        for(const candidate of SENBActivities.shuffle(pool)){if(candidates.length>=3)break;include(candidate);if(candidates.length===3)break;}
        if(presentation==='slots'&&candidates.length<3){
            // Custom sentences have no preset pool. Replace one mapped card with a
            // distinct card from its own category, retaining all untouched cards.
            for(const [index,slot] of s.slots.entries()){
                const normalized=SENBActivities.normalizeSlot(slot);
                for(const replacement of SENBActivities.shuffle(ITEMS_DATABASE[normalized.categoryId]||[])){
                    if(replacement.id===normalized.id)continue;
                    const slots=s.slots.map((item,i)=>i===index?{...replacement,categoryId:normalized.categoryId}:item);
                    const title=slots.map(item=>item.title||item.titleMale||'').join(' ');
                    include({...s,key:`distractor:${s.key}:${index}:${replacement.id}`,title,slots,imgPath:null,soundPath:null});
                    if(candidates.length===3)break;
                }
                if(candidates.length===3)break;
            }
        }
        return SENBActivities.shuffle([s,...candidates]);
    }
    function renderComprehension(s,currentStage) {
        run.currentChoices ||= choicesFor(s,currentStage.presentation);run.answerReady=false;
        $('#sessionBoard').classList.add('session-choice-grid');
        run.currentChoices.forEach((option,i)=>{const choice=document.createElement('button');choice.type='button';choice.className='senb-session-card session-sentence-choice';choice.dataset.sentenceChoice=i;choice.setAttribute('aria-label',`الخيار ${i+1}`);choice.disabled=true;
            if(currentStage.presentation==='advanced')choice.append(image(option.imgPath,`الخيار ${i+1}`));
            else {const row=document.createElement('span');row.className='session-word-row';row.style.setProperty('--words',option.slots.length);option.slots.forEach(slot=>row.append(image(SENBActivities.imagePath(slot),'بطاقة الكلمة')));choice.append(row);}
            choice.onclick=()=>void answerSentence(i);$('#sessionBoard').append(choice);});
        save();void choiceFlow('sentence');
    }
    async function promptSentence() { return choiceFlow('sentence'); }
    async function answerSentence(index) {
        if(audioBusy||!run.answerReady)return;run.answerReady=false;$('#sessionBoard').querySelectorAll('button').forEach(el=>el.disabled=true);
        const ticket=token,s=sentence(),correct=M.sentenceKey(run.currentChoices[index])===M.sentenceKey(s);
        if(!correct){window.SessionHomework?.record({activity:'اختبار فهم الجمل',label:s.title,entity:'sentence',needsHelp:true});
            const sentenceIndex=stage().indices[run.stagePosition];if(!run.trialWrong&&!(run.failedSentences ||= []).includes(sentenceIndex))run.failedSentences.push(sentenceIndex);
            run.trialWrong=true;save();
            if(stage().id==='close'){void closeAnswer(index,ticket);return;}
            if(await flash(false,ticket))void promptSentence();return;}
        const currentStage=stage();run.stageRecords.push(M.record(s,'receptive',currentStage.presentation,!run.trialWrong));run.pendingTransition='trial';save();
        if(await flash(true,ticket)&&await star(!run.trialWrong,ticket))nextTrial();
    }
    function renderExpression(s,currentStage) {
        $('#sessionReplay').hidden=false;
        if(currentStage.presentation==='slots')expressionFrame(s,$('#sessionBoard'));else {showSentence(s,currentStage.presentation,$('#sessionBoard'));const scene=$('.session-advanced');if(scene){scene.disabled=false;scene.onclick=()=>{if(run.trialPhase!=='test')return;if(currentStage.id==='say')void sayReplay();else void expressionModel(s,'advanced');};}}
        run.marks ||= s.slots.map(()=>false);
        // 2026-12-19: a pressed circle flies to its word card. The picture test has no cards, so the circle opens one.
        const picture=currentStage.presentation==='advanced'&&Boolean(s.imgPath),frameCards=picture?[]:[...$('#sessionBoard').querySelectorAll('.session-word-row .senb-session-card')];
        const marks=document.createElement('div');marks.className=`session-expression-marks${picture?' has-cards':''}`;marks.style.setProperty('--words',s.slots.length);
        if(picture)$('#sessionBoard').classList.add('picture-expression');
        const showWord=(i,moved)=>{const target=picture?marks.children[i].firstChild:frameCards[i];if(!target)return;target.classList.toggle('is-said',run.marks[i]);target.classList.toggle('fun-land',moved&&run.marks[i]);target.style.setProperty('--said',getSlotColorConfig(i,s.slots.length));};
        run.marks.forEach((marked,i)=>{const el=document.createElement('button');el.type='button';el.className='session-word-mark session-beat';el.setAttribute('aria-label',`قال الكلمة ${i+1}`);el.setAttribute('aria-pressed',String(marked));el.style.setProperty('--mark-color',getSlotColorConfig(i,s.slots.length));el.disabled=run.trialPhase!=='test';el.onclick=()=>{if(!audioBusy&&run.trialPhase==='test')el.mark();};el.mark=()=>{run.marks[i]=!run.marks[i];el.setAttribute('aria-pressed',String(run.marks[i]));save();const current=run.marks;
                if(run.marks[i])SenbFun.fly(el,picture?marks.children[i].firstChild:frameCards[i],getSlotColorConfig(i,s.slots.length),()=>{if(run?.marks===current&&current[i])showWord(i,true);});else showWord(i,false);};
            if(picture){const column=document.createElement('div'),word=document.createElement('span');column.className='session-mark-column';word.className='session-built-word';word.style.setProperty('--said',getSlotColorConfig(i,s.slots.length));word.append(image(SENBActivities.imagePath(s.slots[i]),s.slotContexts?.[i]?.title||SENBActivities.slotTitle(s,s.slots[i],i)));column.append(word,el);marks.append(column);}else marks.append(el);});$('#sessionBoard').append(marks);
        run.marks.forEach((said,i)=>{if(said)showWord(i,false);});
        $('#sessionActions').innerHTML=button('sessionExpressionNext','next','سجّل الاستجابة وتابع');
        $('#sessionExpressionNext').disabled=run.trialPhase!=='test';$('#sessionExpressionNext').hidden=Boolean(run.watch);
        $('#sessionExpressionNext').onclick=async()=>{
            if(run.expressionBusy||audioBusy||run.trialPhase!=='test')return;run.expressionBusy=true;$('#sessionExpressionNext').disabled=true;const ticket=token;
            const marks=[...run.marks];
            if(currentStage.id==='say'){void sayAnswer(s,marks,ticket);return;}
            run.stageRecords.push(M.record(s,'expressive',currentStage.presentation,marks.filter(Boolean).length,marks.length));
            s.slots.forEach((slot,i)=>run.stageRecords.push({key:M.wordKey(SENBActivities.normalizeSlot(slot)),title:s.slotContexts?.[i]?.title||SENBActivities.slotTitle(s,slot,i),entity:'word',domain:'expressive',presentation:currentStage.presentation,correct:Number(marks[i]),total:1}));
            run.pendingTransition='trial';save();
            if(marks.some(Boolean)?await flash(true,ticket):await wait(250,ticket)){run.expressionBusy=false;nextTrial();}
        };
    }
    // ---- Road days (2026-12-24): close pictures, building by questions, speaking first ----
    const exact=s=>{const key=/^s:(\d)\/(\d)\/(\d+)$/.exec(s.key||'');return key?getAdvancedItemData(...key.slice(1).map(Number)):s;};
    /** A wrong picture says its own sentence, so the child hears the difference; then it fades and the question returns. */
    async function closeAnswer(index,ticket){
        audioBusy=true;$('#sessionReplay').disabled=true;const el=$(`[data-sentence-choice="${index}"]`);
        el.classList.add('session-glow');const heard=await segments(wholeSegments(run.currentChoices[index]),ticket);if(ticket!==token)return;
        el.classList.remove('session-glow');el.classList.add('is-off');
        if(heard)await SenbFun.heard('retry');if(ticket!==token)return;
        audioBusy=false;void promptSentence();
    }
    // ---- Stars: one for each sentence of a step. It lights only when the first answer was right. ----
    const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.500 2.900 6 6.600.900-4.800 4.600 1.200 6.500-5.900-3.200-5.900 3.200 1.200-6.500L2.500 9.400l6.600-.900z"/></svg>';
    const starred=()=>Boolean(run?.road)&&['close','build','say'].includes(stage()?.id);
    function drawStars(){
        const row=$('#sessionStars'),on=starred();row.hidden=!on;$('#senbSessionProgress').hidden=on;if(!on)return;
        const won=(run.stars ||= {})[stage().id] ||= [];
        row.innerHTML=stage().indices.map((_,i)=>`<span class="${won[i]?'lit':''}${i===run.stagePosition?' now':''}">${STAR}</span>`).join('');
        row.setAttribute('aria-label',`${won.filter(Boolean).length} من ${stage().indices.length} نجوم`);
    }
    async function star(right,ticket){
        if(!starred())return ticket===token;
        (run.stars[stage().id] ||= [])[run.stagePosition]=right;save();if(!right)return true;
        const slot=$('#sessionStars').children[run.stagePosition],box=slot.getBoundingClientRect(),size=Math.min(innerWidth,innerHeight)*.3;
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
            const fly=document.createElement('span');fly.className='session-star-fly';fly.setAttribute('aria-hidden','true');fly.innerHTML=STAR;fly.style.cssText=`width:${size}px;height:${size}px;left:${(innerWidth-size)/2}px;top:${(innerHeight-size)/2}px`;document.body.append(fly);
            const x=box.left+box.width/2-innerWidth/2,y=box.top+box.height/2-innerHeight/2;
            fly.animate([{transform:'scale(0) rotate(-40deg)'},{transform:'scale(1.1)',offset:.3},{transform:'scale(1)',offset:.5},{transform:`translate(${x}px,${y}px) scale(${box.width/size})`}],{duration:1000,easing:'cubic-bezier(.4,0,.3,1)',fill:'forwards'});
            const landed=await wait(980,ticket);fly.remove();if(!landed)return false;
        }
        slot.classList.add('lit','pop');SenbFun.sound('twinkle');return wait(450,ticket);
    }
    /** Keep a sentence for the last round. */
    function missed(){const index=stage().indices[run.stagePosition];if(!(run.failedSentences ||= []).includes(index))run.failedSentences.push(index);}
    // ---- After the introduction: the day's sentences on one page. A picture says its sentence; the button starts. ----
    function renderAll(){
        const board=$('#sessionBoard'),n=run.worked.length;board.classList.add('all-board');$('#sessionReplay').hidden=true;
        // Columns that give the biggest pictures in the space there is.
        const fit=()=>{const w=board.clientWidth,h=board.clientHeight,size=c=>Math.min((w-(c-1)*14)/c,((h-(Math.ceil(n/c)-1)*14)/Math.ceil(n/c))*709/387);const cols=[1,2,3].filter(c=>c<=n).sort((a,b)=>size(b)-size(a))[0];board.style.setProperty('--across',cols);board.style.setProperty('--pic',`${Math.floor(size(cols))-8}px`);};
        run.worked.forEach(s=>{const el=card(s.imgPath||SENBActivities.imagePath(s.slots[0]),s.title,async()=>{
            token++;stopAllPlayback();const ticket=token;board.querySelectorAll('.session-glow').forEach(x=>x.classList.remove('session-glow'));
            el.classList.add('session-glow');await segments(wholeSegments(s),ticket);if(ticket===token)el.classList.remove('session-glow');});board.append(el);});
        $('#sessionActions').innerHTML=button('sessionGo','play','يلا نبدأ');$('#sessionGo').classList.add('session-go');$('#sessionGo').onclick=()=>{$('#sessionGo').disabled=true;advanceStage();};
        fit();new ResizeObserver((_,watch)=>board.classList.contains('all-board')&&board.isConnected?fit():watch.disconnect()).observe(board);
    }
    // ---- The last round: each missed sentence 3 times, 2 seconds between repeats and 3 between sentences. ----
    function renderAgain(s){
        const list=stage().indices.filter(i=>(run.failedSentences||[]).includes(i)),here=list.indexOf(stage().indices[run.stagePosition]);
        if(here<0){nextTrial();return;}
        setProgress(here*3+run.repeatIndex,list.length*3);showSentence(s,s.imgPath?'advanced':'slots',$('#sessionBoard'));void again();
    }
    async function again(){
        if(audioBusy)return;const ticket=token,s=sentence(),list=stage().indices.filter(i=>run.failedSentences.includes(i)),here=list.indexOf(stage().indices[run.stagePosition]);
        audioBusy=true;$('#sessionReplay').disabled=true;if(!await partyOver(ticket))return;
        while(run.repeatIndex<3){
            status(`${run.repeatIndex+1} / 3`);const el=$('#sessionBoard').firstElementChild;el?.classList.add('session-glow');
            const played=await segments(wholeSegments(s),ticket);if(ticket!==token)return;el?.classList.remove('session-glow');
            if(!played){audioBusy=false;$('#sessionReplay').disabled=false;return;}
            run.repeatIndex++;save();setProgress(here*3+run.repeatIndex,list.length*3);
            if(run.repeatIndex<3&&!await wait(2000,ticket))return;
        }
        if(here<list.length-1&&!await wait(3000,ticket))return;
        audioBusy=false;run.repeatIndex=0;log('again','practice',[]);nextTrial();
    }
    const buildPart=()=>run.build.parts[run.build.at];
    /** At most three questions a sentence; the other words arrive by themselves. */
    function makeBuild(s){
        const parts=window.SenbTraining.parts(exact(s)),asked=SENBActivities.shuffle(parts.filter(part=>part.type!=='free')).slice(0,3);
        if(!asked.length)return null;
        return {at:0,wrong:0,parts:parts.map(part=>asked.includes(part)?{...part,choices:SENBActivities.shuffle([part.right,...part.others])}:{...part,type:'free'})};
    }
    // The workplace's own colours, by the word's place in the sentence.
    const partColour=part=>getSlotColorConfig(part.at[0],sentence().slots.length);
    function renderBuild(s){
        run.build ||= makeBuild(s);if(!run.build){nextTrial();return;}
        const board=$('#sessionBoard'),{parts,at}=run.build;board.classList.add('build-board');board.style.setProperty('--n',parts.length);
        const picture=card(s.imgPath||SENBActivities.imagePath(s.slots[0]),s.title,null,'session-advanced');picture.disabled=true;
        const row=document.createElement('div');row.className='build-slots';
        parts.forEach((part,i)=>{const tile=document.createElement('div');tile.className='build-slot';tile.style.setProperty('--c',partColour(part));row.append(tile);if(i<at)fillTile(tile,part);else tile.textContent=part.type==='free'?'…':part.label;});
        const tray=document.createElement('div');tray.className='build-tray';board.append(picture,row,tray);save();void buildStep();
    }
    function fillTile(tile,part){tile.classList.remove('now');tile.classList.add('full');const word=document.createElement('span');word.textContent=part.right.text;tile.replaceChildren(image(part.right.image,''),word);}
    async function buildStep(){
        const ticket=token;if(run.build.at===0&&run.stagePosition===0&&!run.build.counted){$('#sessionReplay').hidden=true;audioBusy=true;if(!await countIn(ticket))return;curtain.hidden=true;audioBusy=false;run.build.counted=true;}
        const tiles=[...document.querySelectorAll('.build-slot')],tray=$('.build-tray');
        while(run.build.at<run.build.parts.length&&buildPart().type==='free'){
            // Small words (و، هذا، مبارح) are given: they only need to be heard in their place.
            const part=buildPart(),tile=tiles[run.build.at];audioBusy=true;$('#sessionReplay').disabled=true;tray.replaceChildren();fillTile(tile,part);tile.classList.add('session-glow');
            await segments(part.right.segments,ticket);if(ticket!==token)return;tile.classList.remove('session-glow');audioBusy=false;run.build.at++;save();
        }
        if(run.build.at>=run.build.parts.length){void buildDone();return;}
        const part=buildPart(),tile=tiles[run.build.at];tiles.forEach(el=>el.classList.toggle('now',el===tile));$('#sessionReplay').hidden=false;
        tray.style.setProperty('--c',partColour(part));tray.replaceChildren();
        part.choices.forEach((choice,i)=>{const el=card(choice.image,choice.text,()=>void answerBuild(i));el.dataset.buildChoice=i;const word=document.createElement('span');word.textContent=choice.text;el.append(word);if(run.build.off?.includes(i))el.classList.add('is-off');tray.append(el);});
        void buildAsk();
    }
    function lockBuild(locked){document.querySelectorAll('.build-tray button').forEach(el=>el.disabled=locked||el.classList.contains('is-off'));}
    async function buildAsk(){
        if(audioBusy||!run.build||run.build.at>=run.build.parts.length)return;const ticket=token;audioBusy=true;status('');lockBuild(true);$('#sessionReplay').disabled=true;
        await segments(buildPart().sound,ticket);if(ticket!==token)return;
        // Even when the sound could not play, the coloured question is on the screen: the child may still answer.
        audioBusy=false;lockBuild(false);$('#sessionReplay').disabled=false;
    }
    async function answerBuild(i){
        if(audioBusy)return;const ticket=token,part=buildPart(),choice=part.choices[i],right=choice.text===part.right.text,el=$(`[data-build-choice="${i}"]`);
        audioBusy=true;lockBuild(true);$('#sessionReplay').disabled=true;
        if(right){
            const tile=document.querySelectorAll('.build-slot')[run.build.at];fillTile(tile,part);tile.classList.add('session-glow');el.classList.add('is-gone');
            await segments(choice.segments,ticket);if(ticket!==token)return;tile.classList.remove('session-glow');audioBusy=false;run.build.at++;run.build.off=null;save();void buildStep();return;
        }
        el.classList.add('session-glow');await segments(choice.segments,ticket);if(ticket!==token)return;el.classList.remove('session-glow');el.classList.add('is-off');
        run.build.missed=true;(run.build.off ||= []).push(i);save();await SenbFun.heard('retry');if(ticket!==token)return;audioBusy=false;void buildAsk();
    }
    async function buildDone(){
        const ticket=token,s=sentence();audioBusy=true;$('.build-tray').replaceChildren();$('#sessionReplay').disabled=true;
        const tiles=[...document.querySelectorAll('.build-slot')];
        for(const [i,tile] of tiles.entries()){tile.classList.add('session-glow');await segments(run.build.parts[i].right.segments,ticket);if(ticket!==token)return;tile.classList.remove('session-glow');}
        if(!await wait(250,ticket))return;
        tiles.forEach(tile=>tile.classList.add('session-glow'));await segments(wholeSegments(s),ticket);if(ticket!==token)return;tiles.forEach(tile=>tile.classList.remove('session-glow'));
        log('build','practice',[]);const right=!run.build.missed;if(!right)missed();run.pendingTransition='trial';save();
        if(await flash(true,ticket)&&await star(right,ticket))nextTrial();
    }
    // The child speaks first. The adult presses a circle for every word heard; missing words come back in the full
    // sentence, then there is a second turn. Only the first turn is scored.
    function renderSay(s,currentStage){run.trialPhase ||= 'guide';renderExpression(s,currentStage);if(run.say==='model')void sayModel(s,run.sayMarks||run.marks,token);else if(run.trialPhase!=='test')void sayAsk();}
    async function sayAsk(){
        if(audioBusy)return;const ticket=token;audioBusy=true;lockTrial(true);
        if(!await trialCountdown(ticket))return;
        $('#sessionReplay').hidden=false;$('#sessionReplay').disabled=true;await SenbFun.heard('ask-turn');if(ticket!==token)return;
        audioBusy=false;$('#sessionReplay').disabled=false;lockTrial(false);
    }
    async function sayReplay(){
        if(audioBusy||run.expressionBusy)return;const ticket=token;audioBusy=true;$('#sessionReplay').disabled=true;
        // The first turn has no model: only «دورك». After it, the sentence may be heard again.
        if(run.say==='again')await segments(wholeSegments(sentence()),ticket);else await SenbFun.heard('ask-turn');
        if(ticket===token){audioBusy=false;$('#sessionReplay').disabled=false;}
    }
    async function sayAnswer(s,marks,ticket){
        const all=marks.every(Boolean),first=run.say!=='again';lockTrial(true);
        if(first){
            run.stageRecords.push(M.record(s,'expressive','advanced',marks.filter(Boolean).length,marks.length));
            s.slots.forEach((slot,i)=>run.stageRecords.push({key:M.wordKey(SENBActivities.normalizeSlot(slot)),title:s.slotContexts?.[i]?.title||SENBActivities.slotTitle(s,slot,i),entity:'word',domain:'expressive',presentation:'advanced',correct:Number(marks[i]),total:1}));
            if(!all){missed();run.say='model';run.sayMarks=marks;save();void sayModel(s,marks,ticket);return;}
        }
        run.pendingTransition='trial';save();
        if(marks.some(Boolean)&&!await flash(true,ticket))return;
        await segments(wholeSegments(s),ticket);if(ticket!==token||!await wait(400,ticket))return;
        if(!await star(first&&all,ticket))return;
        run.expressionBusy=false;nextTrial();
    }
    async function sayModel(s,marks,ticket){
        audioBusy=true;run.expressionBusy=true;lockTrial(true);$('#sessionReplay').disabled=true;$('#sessionActions').classList.add('is-waiting');
        const cards=[...document.querySelectorAll('.session-built-word')];
        cards.forEach((el,i)=>{el.classList.toggle('is-said',!!marks[i]);el.classList.toggle('is-new',!marks[i]);});
        for(const [i,el] of cards.entries()){el.classList.add('is-said','session-glow');await segments(slotSegments(s,i),ticket);if(ticket!==token)return;el.classList.remove('session-glow');}
        if(!await wait(300,ticket))return;
        const scene=$('.session-advanced');scene?.classList.add('session-glow');await segments(wholeSegments(s),ticket);if(ticket!==token)return;scene?.classList.remove('session-glow');
        run.say='again';run.sayMarks=null;run.marks=null;run.expressionBusy=false;run.trialPhase='test';save();
        audioBusy=false;$('#sessionActions').classList.remove('is-waiting');render();void sayTurn();
    }
    async function sayTurn(){const ticket=token;audioBusy=true;lockTrial(true);await SenbFun.heard('ask-turn');if(ticket!==token)return;audioBusy=false;lockTrial(false);}
    function nextTrial() {
        cancel();run.build=null;run.say=null;run.pendingTransition=null;run.trialPhase=null;run.answerReady=false;run.expressionBusy=false;run.currentChoices=null;run.marks=null;run.trialWrong=false;run.stagePosition++;save();
        if(run.stagePosition===stage().indices.length)advanceStage();else render();
    }
    function advanceStage() {
        cancel();const currentStage=stage();if(currentStage.kind==='assessment')log(currentStage.id,'assessment',run.stageRecords);
        run.stageIndex++;run.trialPhase=null;run.answerReady=false;run.stagePosition=0;run.repeatIndex=0;run.stageRecords=[];run.missing=null;run.currentChoices=null;run.marks=null;run.trialWrong=false;run.stageStartedAt=new Date().toISOString();save();
        // Nothing was missed: there is no last round.
        if(stage()?.id==='again'&&!run.failedSentences?.length){run.stageIndex++;save();}
        // A short party between the steps of a route (assets/fun-transitions.js from the language battery).
        if(window.FunTransitions&&!run.watch&&stage())window.FunTransitions.play(render);else render();
    }
    function complete() {
        if(run.watch){run.phase='finished';cancel();run=null;endWatch();navigateTo('workplace');return;}
        window.SuiteMirror?.close();cancel();run.phase='finished';save();P.saveDraft(null);updateResume();
        // Saved before the party, so leaving early never loses the family lesson.
        if(!run.road)window.SenbSessionReports?.prepareLesson?.({sentences:run.worked,sessionIds:run.sessionIds});
        void finale();
    }
    async function finale() {
        // A small party with «خلصنا! برافو عليك», heard to the end, before the next window.
        const ticket=token;$('#sessionBoard').replaceChildren();$('#sessionActions').replaceChildren();
        const party=SenbFun.celebrate('done-1',true);
        if(run.road){
            // The road-map day is done: keep which sentences were missed in the tests, then back to the map.
            const map=P.roadmap(),day=map.list.find(entry=>entry.id===run.road.id);
            if(day){const wrong=new Set((run.assessed||[]).filter(r=>!r.correct).map(r=>r.key.replace(/^s:/,'')));day.done=new Date().toISOString();day.wrong=day.keys.filter(key=>wrong.has(key));if(day.type!=='review'&&day.station)map.plays[day.station]=(map.plays[day.station]||0)+1;P.saveRoadmap(map);}
            await party;if(ticket===token)location.href='roadmap.html';return;
        }
        await party;if(ticket!==token||!run)return;
        navigateTo('workplace');completion.showModal();
    }
    function renderFinished() {
        base('أحسنت! انتهت الجلسة');$('#sessionReplay').hidden=true;$('#sessionPause').hidden=true;$('#sessionStop').hidden=true;setProgress(1,1);
        const p=document.createElement('p');p.className='session-question';p.textContent=`${run.worked.length} ${run.worked.length===1?'جملة':'جمل'} · اكتمل التدريب`;$('#sessionBoard').append(p);
        $('#sessionActions').innerHTML=button('sessionReport','report','تقرير التقدم PDF')+button('sessionFamily','parents','درس البيت للأهل')+button('sessionHome','home','الرئيسية');
        $('#sessionReport').onclick=()=>window.SenbSessionReports?.openReport();$('#sessionFamily').onclick=()=>window.SenbSessionReports?.openLesson({sentences:run.worked,sessionIds:run.sessionIds});$('#sessionHome').onclick=()=>navigateTo('home');
    }
    function pause() {
        if(!run||['paused','finished'].includes(run.phase))return;
        if(run.phase==='selecting'){cancel();save();return;}
        run.resumePhase=run.phase;run.phase='paused';cancel();save();if(state.currentView==='session')renderPaused();
    }
    function renderPaused() {
        run.expressionBusy=false;
        base('استراحة قصيرة');$('#sessionReplay').hidden=true;$('#sessionPause').hidden=true;
        $('#sessionActions').innerHTML=button('sessionContinue','play','متابعة الجلسة')+button('sessionExit','home','العودة للرئيسية');
        $('#sessionContinue').onclick=()=>{cancel();run.phase=run.resumePhase||'guide';save();render();};$('#sessionExit').onclick=()=>navigateTo('home');
    }
    function stop() {
        if(!run)return;
        if(run.watch){run.phase='finished';cancel();run=null;endWatch();navigateTo('workplace');return;}
        const effectivePhase=run.phase==='paused'?run.resumePhase:run.phase;
        const records=effectivePhase==='automation'&&stage()?.kind==='assessment'?run.stageRecords:effectivePhase==='dynamic-test'?run.dynamicRecords:[];
        if(records?.length)log('interrupted','assessment',records,true);
        window.SuiteMirror?.close();cancel();P.saveDraft(null);run=null;updateResume();navigateTo('workplace');
    }
    $('#sessionPause').onclick=pause;$('#sessionStop').onclick=stop;
    $('#sessionReplay').onclick=()=>{
        if(!run||audioBusy)return;
        if(run.phase==='guide')void guided();else if(run.phase==='dynamic-test')void playTarget();
        else if(run.phase==='automation'){const currentStage=stage();if(currentStage.id==='repetition')void repetition();else if(currentStage.id==='review')void reviewSentence();else if(currentStage.id==='choose')showGamesBox();else if(currentStage.id==='missing')void choiceFlow('missing');else if(currentStage.id==='build')void buildAsk();else if(currentStage.id==='again')void again();else if(currentStage.id==='say')void sayReplay();else if(currentStage.domain==='receptive')void promptSentence();else void expressionModel(sentence(),currentStage.presentation);}
    };
    const startButton=document.createElement('button');startButton.type='button';startButton.id='workplaceDynamicTest';startButton.className='senb-session-icon';startButton.setAttribute('aria-label','اختبار الجملة');startButton.title='اختبار الجملة';startButton.innerHTML=svg('test');startButton.onclick=()=>start('test');$('#workplaceHeaderToolbar').append(startButton);
    const practiceButton=document.createElement('button');practiceButton.type='button';practiceButton.id='workplacePractice';practiceButton.className='senb-session-icon';practiceButton.setAttribute('aria-label','تدريب الجملة');practiceButton.title='تدريب الجملة';practiceButton.innerHTML=svg('repeat');practiceButton.onclick=()=>{window.AppNavigation?.closeSettings();start('practice');};$('#workplaceHeaderToolbar').append(practiceButton);
    const playButton=$('#sequencePlayBtn');playButton.onclick=promptAutomation;playButton.innerHTML=svg('route');playButton.setAttribute('aria-label','تشغيل التدريب التلقائي');playButton.title='تشغيل التدريب التلقائي';
    const resume=document.createElement('button');resume.id='resumeSenbSession';resume.type='button';resume.className='senb-session-icon';resume.setAttribute('aria-label','متابعة الجلسة المحفوظة');resume.title='متابعة الجلسة المحفوظة';resume.innerHTML=svg('play');$('#homeHeaderTools').append(resume);
    function updateResume(){resume.hidden=!P.draft();}
    resume.onclick=()=>{cancel();run=P.draft();if(!run)return;if(run.phase==='selecting'){navigateTo('workplace');return;}run.resumePhase=run.phase==='paused'?run.resumePhase:run.phase;run.phase='paused';enter();render();};updateResume();
    window.addEventListener('senb-profile-memorychange',()=>{cancel();run=null;state.basicLearnedFilter=null;state.advancedLearnedFilter=null;document.querySelectorAll('.picker-learned-button').forEach(button=>button.setAttribute('aria-pressed','false'));initializeWorkplace();renderWorkplace();updateResume();navigateTo('home');});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('pagehide',pause);window.addEventListener('senb-profile-open',pause);window.addEventListener('senb-profile-beforechange',()=>{pause();cancel();automationPrompt.close();if(automationSelection)closeAdvancedModal();automationSelection=null;});
    document.addEventListener('keydown',event=>{if(state.currentView==='session'&&event.key==='Escape'&&!document.querySelector('dialog[open]')){event.preventDefault();pause();}});
    // ---- Help mode (2026-12-20): the hand shows everything by itself, from the sentences on the workplace to the end of
    // the automatic route. No counting, praise, questions or scores; the children only watch. ----
    const watchButton=document.createElement('button');watchButton.type='button';watchButton.id='workplaceWatch';watchButton.className='senb-session-icon';watchButton.title='المساعدة: اليد تعرض كل شيء وحدها';watchButton.setAttribute('aria-label',watchButton.title);watchButton.dataset.short='مساعدة';watchButton.setAttribute('aria-pressed','false');watchButton.innerHTML=svg('hand');$('#workplaceHeaderToolbar').append(watchButton);
    function endWatch(){watchIntro=false;document.body.classList.remove('senb-watching');watchButton.setAttribute('aria-pressed','false');}
    async function startWatch(){
        if(watchIntro){cancel();endWatch();return;}
        const sentences=workplaceSentences();if(!sentences.length){showAudioStatus('أضف بطاقات للجملة أولاً.');return;}
        cancel();window.AppNavigation?.closeSettings();SenbFun.dismiss();window.pickGlowColour?.();
        watchIntro=true;document.body.classList.add('senb-watching');watchButton.setAttribute('aria-pressed','true');
        const ticket=token,split=window.SenbSplit;
        for(let index=0;index<split.count();index++){
            split.activate(index);if(!getWorkplaceSentence()?.slots?.length)continue;
            if(!await tap(workplaceElement(state.isAdvancedMode&&state.featuredAdvancedCard?'featuredCard':'workplaceWordFrame'),ticket))return;
            if(!await playSentenceSequence()||ticket!==token){if(ticket===token){cancel();endWatch();}return;}
            if(!await wait(500,ticket))return;
        }
        watchIntro=false;
        run={id:`senb-watch-${Date.now()}`,watch:true,startedAt:new Date().toISOString(),worked:sentences,sessionIds:[],logIndex:0,phase:'automation',stageIndex:0,stagePosition:0,repeatIndex:0,stageRecords:[],trialWrong:false,stageStartedAt:new Date().toISOString(),games:['missing','expressive']};
        enter();render();
    }
    watchButton.onclick=()=>void startWatch();
    window.SenbSession={start,startAutomation,startWatch,pause,stop,state:()=>run,resume:()=>resume.click()};
    // ---- Road-map day (2026-12-01): roadmap.html opens index.html?road=1; one tap (sound needs it), then the route. ----
    function sentencesFromKeys(keys){
        const saved=workplaceBoardSnapshot(),out=[];
        try{for(const key of keys){const [folder,sub,item]=key.split('/').map(Number);const data=getAdvancedItemData(folder,sub,item);if(!data?.slots?.length)continue;loadAdvancedSentence(data);const s=getWorkplaceSentence();if(s?.slots?.length)out.push(s);}}
        finally{Object.assign(state,saved);}
        return out;
    }
    function startRoadDay(){
        const map=P.roadmap(),day=map.list.at(-1);if(!day||day.done)return;
        const sentences=sentencesFromKeys(day.keys);if(!sentences.length)return;
        const go=document.createElement('button');go.type='button';go.className='senb-road-go';go.setAttribute('aria-label','يلا نبدأ');
        go.innerHTML=`<span class="senb-road-go-art"><span class="senb-road-go-ring" aria-hidden="true"></span><img src="${document.querySelector('link[rel=apple-touch-icon]')?.href||'assets/icons/icon-192.png'}" alt=""></span><b>يلا نبدأ</b>`;
        go.onclick=()=>{go.remove();startAutomation(sentences,{id:day.id,testsOnly:day.type==='review',games:day.games||[]});};
        document.body.append(go);go.focus();
    }
    if(new URLSearchParams(location.search).has('road')){history.replaceState(null,'',location.pathname);if(document.readyState==='complete')startRoadDay();else window.addEventListener('load',startRoadDay,{once:true});}
})();
