/* «المزيد» (three dots, 2026-12-19): build two to four sentences step by step.
 * 1 how many sentences, 2 how many words, 3 one card at a time: the same card for all, for the chosen sentences, or one by one.
 * «جمل جاهزة» offers the ten most useful first sentences for that length, made from the app's own cards. */
(() => {
    'use strict';
    const svg = path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
    const ICON = {
        dots: svg('<circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/>'),
        close: svg('<path d="m6 6 12 12M18 6 6 18"/>'), back: svg('<path d="m9 5 7 7-7 7"/>'), check: svg('<path d="m5 12 4 4L19 6"/>'),
        all: svg('<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>'),
        ready: svg('<path d="M4 6h10M4 12h7M4 18h5"/><path d="m17 9 1.5 3.4L22 14l-3.500 1.600L17 19l-1.500-3.400L12 14l3.500-1.600z"/>'), play: svg('<path d="m8 5 11 7-11 7z" fill="currentColor"/>'), one: svg('<rect x="3" y="8" width="18" height="8" rx="2.500"/>')
    };
    const S = '01 subject', V = '02 verbs', O = '03 object', PL = '04 place', P = '07 Pronoun', L = '08 linking', PR = '09 Prepositions', Q = '12 questions';
    const WANT = [V, 15];
    // Requests, questions and daily needs come first: they help the child most outside the session.
    const READY = {
        2: [[WANT, [O, 129]], [WANT, [V, 1]], [WANT, [V, 2]], [WANT, [PL, 7]], [WANT, [V, 6]], [WANT, [V, 30]], [WANT, [O, 121]], [[Q, 4], [S, 6]], [[Q, 1], [P, 2]], [[Q, 2], [P, 2]]],
        3: [[[P, 1], WANT, [O, 129]], [[P, 1], WANT, [PL, 7]], [WANT, [V, 2], [O, 59]], [WANT, [V, 1], [O, 5]], [[P, 1], WANT, [V, 6]], [[P, 1], WANT, [V, 30]], [WANT, [V, 8], [O, 126]], [WANT, [V, 7], [O, 58]], [WANT, [V, 50], [O, 36]], [WANT, [V, 62], [O, 25]]],
        4: [[[P, 1], WANT, [V, 2], [O, 129]], [[P, 1], WANT, [V, 1], [O, 3]], [[P, 1], WANT, [V, 4], [O, 145]], [[P, 1], WANT, [V, 7], [O, 98]], [WANT, [V, 30], [L, 14], [S, 6]], [WANT, [V, 30], [L, 11], [PL, 4]], [WANT, [V, 14], [PR, 9], [O, 28]], [[P, 1], WANT, [V, 8], [O, 126]], [[P, 1], WANT, [V, 62], [O, 11]], [[P, 1], WANT, [V, 50], [O, 36]]]
    };
    const ORDINAL = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة'], FIRST_CATEGORY = [S, V, O, '05 adjectives'];
    const makeCard = (categoryId, id, verbTense = 'present') => { const item = (ITEMS_DATABASE[categoryId] || []).find(entry => entry.id === id); return item && { ...item, categoryId, verbTense, pronounModifier: 'standard' }; };
    const readySentences = words => READY[words].map(parts => parts.map(([categoryId, id]) => makeCard(categoryId, id)));
    /** Names and recordings depend on the neighbours (he/she, colours), so they are read with the sentence in place. */
    function inSentence(slots, read) {
        const saved = state.row1Slots; state.row1Slots = Array.from({ length: 6 }, (_, i) => slots[i] || null);
        try { return read(); } finally { state.row1Slots = saved; }
    }
    const title = (slots, index) => slots[index] ? inSentence(slots, () => getDisplayedItemTitle(slots[index], 1, index)) : '';
    const sentenceTitle = slots => slots.map((_, index) => title(slots, index)).join(' ');
    const segments = (slots, index) => inSentence(slots, () => getSlotAudioSegments(slots[index], 1, index));
    const text = value => String(value).replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[char]));
    const picture = (item, label = '') => `<img src="${getBasicImagePath(item)}" alt="${text(label)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='assets/image-fallback.svg'">`;

    const dialog = document.createElement('dialog'); dialog.id = 'senbMany'; dialog.className = 'many'; dialog.dir = 'rtl'; dialog.setAttribute('aria-labelledby', 'manyTitle');
    dialog.innerHTML = `<header class="many-head"><button type="button" class="many-icon" data-back aria-label="رجوع">${ICON.back}</button><div><h2 id="manyTitle" tabindex="-1"></h2><ol class="many-steps" aria-hidden="true"><li></li><li></li><li></li></ol></div><button type="button" class="many-icon" data-close aria-label="إغلاق">${ICON.close}</button></header><section class="many-body"></section>`;
    const ready = document.createElement('dialog'); ready.id = 'senbReady'; ready.className = 'many many-ready'; ready.dir = 'rtl'; ready.setAttribute('aria-labelledby', 'readyTitle');
    document.body.append(dialog, ready);
    const body = dialog.querySelector('.many-body'), $ = selector => dialog.querySelector(selector);
    let build = null;

    const boxes = { 2: [[8, 22], [50, 22]], 3: [[8, 10], [50, 10], [29, 36]], 4: [[8, 10], [50, 10], [8, 36], [50, 36]] };
    const layoutArt = count => `<svg viewBox="0 0 96 64" aria-hidden="true">${boxes[count].map(([x, y]) => `<rect x="${x}" y="${y}" width="38" height="20" rx="6" fill="#fff" stroke="#7cc4e8" stroke-width="2"/><circle cx="${x + 13}" cy="${y + 10}" r="5" fill="#eab308"/><circle cx="${x + 26}" cy="${y + 10}" r="5" fill="#f97316"/>`).join('')}</svg>`;
    const wordArt = count => `<span class="many-words" aria-hidden="true">${Array.from({ length: count }, (_, i) => `<i style="--c:${getSlotColorConfig(i, count)}"></i>`).join('')}</span>`;

    function head(step, label) {
        build.step = step; $('#manyTitle').textContent = label; $('[data-back]').style.visibility = step === 1 ? 'hidden' : '';
        dialog.querySelectorAll('.many-steps li').forEach((dot, index) => dot.classList.toggle('on', index < step)); dialog.dataset.step = step;
        if (dialog.open) $('#manyTitle').focus({ preventScroll: true });
    }
    function chooseCount() {
        head(1, 'كم جملة على الشاشة؟');
        body.innerHTML = `<div class="many-tiles">${[2, 3, 4].map(count => `<button type="button" class="many-tile" data-count="${count}">${layoutArt(count)}<b>${count}</b><span>جمل</span></button>`).join('')}</div>${SenbSplit.enabled() ? `<button type="button" class="many-text" data-single>${ICON.one}رجوع لجملة واحدة</button>` : ''}`;
        body.querySelectorAll('[data-count]').forEach(tile => { tile.onclick = () => { build.count = Number(tile.dataset.count); chooseWords(); }; });
        const single = body.querySelector('[data-single]'); if (single) single.onclick = () => { dialog.close(); SenbSplit.close(); };
    }
    function chooseWords() {
        head(2, 'كم كلمة في كل جملة؟');
        body.innerHTML = `<div class="many-tiles">${[2, 3, 4].map(words => `<button type="button" class="many-tile" data-words="${words}">${wordArt(words)}<b>${words}</b><span>كلمات</span></button>`).join('')}</div>`;
        body.querySelectorAll('[data-words]').forEach(tile => { tile.onclick = () => {
            build.words = Number(tile.dataset.words); build.rows = Array.from({ length: build.count }, () => Array(build.words).fill(null));
            build.column = 0; build.picked = new Set([0]); build.category = FIRST_CATEGORY[0]; chooseCards();
        }; });
    }
    const complete = () => build.rows.every(row => row.every(Boolean));
    function chooseCards() {
        head(3, ''); body.innerHTML = `<div class="many-cards"><div class="many-side"><div class="many-sentences" role="group" aria-label="الجمل"></div><p class="many-hint">المس رقم كل جملة تريد لها البطاقة نفسها</p><div class="many-tools"><button type="button" data-all>${ICON.all}<span>كل الجمل</span></button><button type="button" data-ready>${ICON.ready}<span>جمل جاهزة</span></button></div><button type="button" class="many-go" data-go>${ICON.check}<span>اعرض الجمل</span></button></div><div class="many-picker"><div class="many-categories" role="group" aria-label="المجموعات"></div><div class="many-tenses" role="group" aria-label="زمن الفعل"></div><div class="many-grid"></div></div></div>`;
        body.querySelector('[data-all]').onclick = () => { build.picked = build.picked.size === build.count ? new Set([firstEmpty(build.column)]) : new Set(build.rows.keys()); sentences(); };
        body.querySelector('[data-ready]').onclick = openReady;
        body.querySelector('[data-go]').onclick = () => { stopAllPlayback(); const { rows, words } = build; dialog.close(); SenbSplit.open(rows, words); };
        sentences(); categories();
    }
    const firstEmpty = column => Math.max(0, build.rows.findIndex(row => !row[column]));
    function sentences() {
        $('#manyTitle').textContent = complete() ? 'الجمل جاهزة' : `اختر البطاقة ${ORDINAL[build.column]}`;
        const host = body.querySelector('.many-sentences'); host.dataset.count = build.count; host.style.setProperty('--words', build.words);
        host.innerHTML = build.rows.map((row, index) => { const on = build.picked.has(index); return `<div class="many-sentence${on ? ' on' : ''}"><button type="button" class="many-number" data-row="${index}" aria-pressed="${on}" aria-label="الجملة ${index + 1}">${index + 1}${on ? `<i>${ICON.check}</i>` : ''}</button>${row.map((item, column) => `<button type="button" class="many-cell${column === build.column ? ' now' : ''}${item ? ' full' : ''}" data-row="${index}" data-column="${column}" style="--c:${getSlotColorConfig(column, build.words)}" aria-label="${text(item ? title(row, column) : `الجملة ${index + 1}، البطاقة ${column + 1}`)}">${item ? picture(item) : '<b aria-hidden="true">+</b>'}</button>`).join('')}</div>`; }).join('');
        host.querySelectorAll('.many-number').forEach(button => { button.onclick = () => {
            const row = Number(button.dataset.row);
            if (build.picked.has(row) && build.picked.size > 1) build.picked.delete(row); else build.picked.add(row);
            sentences(); host.querySelector(`.many-number[data-row="${row}"]`)?.focus({ preventScroll: true });
        }; });
        // Press any card to change only that one.
        host.querySelectorAll('.many-cell').forEach(cell => { cell.onclick = () => { const column = Number(cell.dataset.column), moved = column !== build.column; build.column = column; build.picked = new Set([Number(cell.dataset.row)]); if (moved) build.category = build.rows[cell.dataset.row][column]?.categoryId || FIRST_CATEGORY[column]; sentences(); if (moved) categories(); }; });
        const all = body.querySelector('[data-all]'); all.setAttribute('aria-pressed', String(build.picked.size === build.count));
        const go = body.querySelector('[data-go]'); go.disabled = !build.rows.some(row => row.some(Boolean)); go.classList.toggle('is-ready', complete());
    }
    function categories() {
        const host = body.querySelector('.many-categories');
        host.innerHTML = CATEGORIES.map(category => `<button type="button" data-category="${category.id}" aria-pressed="${category.id === build.category}"><i class="${category.color}"></i>${text(category.name)}</button>`).join('');
        host.querySelectorAll('button').forEach(button => { button.onclick = () => { build.category = button.dataset.category; categories(); }; });
        host.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
        const tenses = body.querySelector('.many-tenses'); tenses.hidden = build.category !== V;
        tenses.innerHTML = [['past', 'ماضي'], ['present', 'مضارع'], ['future', 'مستقبل']].map(([id, label]) => `<button type="button" data-tense="${id}" aria-pressed="${id === build.tense}">${label}</button>`).join('');
        tenses.querySelectorAll('button').forEach(button => { button.onclick = () => { build.tense = button.dataset.tense; categories(); }; });
        cards();
    }
    function cards() {
        const host = body.querySelector('.many-grid'), row = build.rows[[...build.picked][0]]; host.scrollTop = 0;
        host.innerHTML = (ITEMS_DATABASE[build.category] || []).map(item => { const card = makeCard(build.category, item.id, build.tense), slots = row.map((old, index) => index === build.column ? card : old), name = title(slots, build.column); return `<button type="button" data-item="${item.id}" aria-label="${text(name)}">${picture(card)}<span>${text(name)}</span></button>`; }).join('');
        host.querySelectorAll('button').forEach(button => { button.onclick = () => place(makeCard(build.category, Number(button.dataset.item), build.tense)); });
    }
    function place(item) {
        const rows = [...build.picked], column = build.column;
        for (const index of rows) build.rows[index][column] = { ...item };
        void speak(segments(build.rows[rows[0]], column));
        next(column);
    }
    async function speak(list) {
        stopAllPlayback();
        for (const part of list) { const playing = playAudioFilePath(part.path, part.text), id = playbackRequestId; if (!await playing || id !== playbackRequestId) return; }
    }
    /** The next empty place: the same card in the next sentence, then the next card. */
    function next(column) {
        const columns = Array.from({ length: build.words }, (_, step) => (column + step) % build.words), open = columns.find(index => build.rows.some(row => !row[index]));
        if (open === undefined) { sentences(); return; }
        const moved = open !== build.column; build.column = open; build.picked = new Set([firstEmpty(open)]);
        if (moved) build.category = FIRST_CATEGORY[open];
        sentences(); if (moved) categories();
    }
    function openReady() {
        const list = readySentences(build.words), chosen = [];
        const draw = () => {
            ready.querySelectorAll('[data-sentence]').forEach(button => { const place = chosen.indexOf(Number(button.dataset.sentence)); button.setAttribute('aria-pressed', String(place >= 0)); button.querySelector('em').textContent = place >= 0 ? place + 1 : ''; });
            const go = ready.querySelector('[data-use]'); go.disabled = !chosen.length; go.querySelector('span').textContent = chosen.length ? `استخدم ${chosen.length} من ${build.count}` : `اختر حتى ${build.count} جمل`;
        };
        ready.innerHTML = `<header class="many-head"><span></span><div><h2 id="readyTitle">جمل جاهزة</h2></div><button type="button" class="many-icon" data-close aria-label="إغلاق">${ICON.close}</button></header><div class="many-ready-list">${list.map((slots, index) => `<button type="button" data-sentence="${index}" aria-pressed="false"><em></em><span class="many-strip">${slots.map(item => picture(item)).join('')}</span><b>${text(sentenceTitle(slots))}</b></button>`).join('')}</div><button type="button" class="many-go is-ready" data-use>${ICON.check}<span></span></button>`;
        ready.querySelector('[data-close]').onclick = () => ready.close();
        ready.querySelectorAll('[data-sentence]').forEach(button => { button.onclick = () => { const index = Number(button.dataset.sentence), at = chosen.indexOf(index); if (at >= 0) chosen.splice(at, 1); else if (chosen.length < build.count) chosen.push(index); draw(); }; });
        ready.querySelector('[data-use]').onclick = () => {
            // Empty sentences are filled first, so cards already chosen are kept when there is room.
            const order = [...build.rows.keys()].sort((a, b) => build.rows[a].filter(Boolean).length - build.rows[b].filter(Boolean).length || a - b).slice(0, chosen.length).sort((a, b) => a - b);
            order.forEach((row, index) => { build.rows[row] = list[chosen[index]].map(item => ({ ...item })); });
            ready.close(); next(0); categories();
        };
        draw(); ready.showModal();
    }
    function open() {
        window.AppNavigation?.closeSettings(); stopAllPlayback();
        build = { step: 1, tense: 'present' }; dialog.showModal(); chooseCount();
    }
    $('[data-back]').onclick = () => build.step === 3 ? chooseWords() : chooseCount();
    $('[data-close]').onclick = () => dialog.close();
    dialog.addEventListener('close', () => stopAllPlayback());

    const button = document.createElement('button'); button.type = 'button'; button.id = 'manySentencesBtn'; button.className = 'suite-icon'; button.innerHTML = ICON.dots;
    button.title = 'أكثر من جملة على الشاشة'; button.setAttribute('aria-label', button.title); button.setAttribute('aria-haspopup', 'dialog'); button.dataset.short = 'المزيد'; button.onclick = open;
    document.getElementById('workplaceHeaderToolbar').append(button);
    window.SenbMany = { open, readySentences, sentenceTitle, segments };
})();
