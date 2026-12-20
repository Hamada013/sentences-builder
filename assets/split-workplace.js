/* Up to four independent sentence boards, sharing the existing grammar and audio engine.
 * 2026-12-19: opened from «المزيد» (sentence-wizard.js). Boards show word cards only, centred on the screen;
 * the single board is kept aside and comes back when the therapist returns to one sentence. */
(() => {
    const clone = value => JSON.parse(JSON.stringify(value));
    const MAX = 4, NAMES = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة'];
    const view = document.getElementById('workplaceView');
    const first = view.querySelector('.workplace-content');
    const contents = WORKPLACE_PREFIXES.map((prefix, index) => {
        if (!index) return first;
        const copy = first.cloneNode(true);
        for (const element of copy.querySelectorAll('[id]')) element.id = prefix + element.id;
        return copy;
    });
    const grid = document.createElement('div'); grid.className = 'split-workplaces';
    const panels = contents.map((content, index) => {
        const panel = document.createElement('section'); panel.className = 'sentence-workplace'; panel.dataset.workplace = index;
        panel.setAttribute('aria-label', `مساحة الجملة ${NAMES[index]}`);
        panel.append(content);
        // Capture switches context before a card's existing click/keyboard handler runs. A card that is being said keeps its turn.
        for (const event of ['pointerdown', 'focusin', 'click']) panel.addEventListener(event, () => { if (event === 'click' || !isCardSoundPlaying()) activate(index); }, true);
        panel.setAttribute('role', 'group');
        // 2026-12-20: with several sentences, pressing any card (or the space around it) plays the whole sentence.
        panel.addEventListener('click', event => {
            if (!enabled || state.deleteMode || event.target.closest('.slot-cover-toggle,.workplace-metronome-frame')) return;
            const card = event.target.closest('.slot-card');
            if (card && !card.querySelector('.workplace-slot-image')) return; // An empty place still opens the card picker.
            event.stopPropagation(); void playSentenceSequence();
        }, true);
        grid.append(panel); return panel;
    });
    view.append(grid);
    let enabled = false, boards = [], single = null, rendering = false, renderedDeleteMode = false;

    const valid = board => Boolean(board && [2, 3, 4, 5, 6].includes(board.slotCount) && Array.isArray(board.row1Slots));
    const count = () => enabled ? boards.length : 1;
    function apply(board) {
        for (const field of Object.keys(workplaceBoardSnapshot())) if (Object.hasOwn(board, field)) state[field] = clone(board[field]);
        state.isPlayingSequence = false;
    }
    /** One board of word cards only. */
    function cardBoard(slots, slotCount) {
        return { ...workplaceBoardSnapshot(), slotCount, isAdvancedMode: false, isMultiline: false, showColoredCircles: false, featuredAdvancedCard: null,
            row1Slots: Array.from({ length: 6 }, (_, i) => slots[i] ? { ...slots[i] } : null), row2Slots: Array(6).fill(null),
            row1Covered: Array(6).fill(false), row2Covered: Array(6).fill(false) };
    }
    function snapshot() {
        if (!rendering) boards[activeWorkplace] = workplaceBoardSnapshot();
        return clone({ enabled, active: activeWorkplace, boards, single, plain: true });
    }
    function refresh() {
        if (rendering) return;
        boards[activeWorkplace] = workplaceBoardSnapshot();
        if (enabled && renderedDeleteMode !== state.deleteMode) { renderAll(); return; }
        grid.classList.toggle('is-split', enabled); grid.dataset.count = count();
        panels.forEach((panel, index) => { panel.hidden = index >= count(); });
        fit();
    }
    function activate(index) {
        if (rendering || index === activeWorkplace || index >= count()) return;
        stopAllPlayback(); boards[activeWorkplace] = workplaceBoardSnapshot(); activeWorkplace = index; apply(boards[index]);
        syncToolbar(); syncWorkplaceDeleteMode(); refresh(); SenbProgress.saveWorkspace(workplaceStateSnapshot());
    }
    function renderAll() {
        const selected = activeWorkplace; rendering = true;
        for (let index = 0; index < count(); index++) { activeWorkplace = index; apply(boards[index]); renderWorkplace({ persist: false }); }
        for (let index = count(); index < MAX; index++) for (const id of ['slotsRow1', 'workplaceMetronomeFrame']) document.getElementById(WORKPLACE_PREFIXES[index] + id).replaceChildren();
        activeWorkplace = selected; apply(boards[selected]); syncToolbar(); renderedDeleteMode = state.deleteMode; rendering = false;
        document.body.classList.toggle('senb-many-sentences', enabled); refresh(); updateWorkplaceNavigationPosition();
    }
    function restore(saved) {
        state.deleteMode = false;
        stopAllPlayback();
        const current = workplaceBoardSnapshot(), stored = (saved?.boards || []).filter(valid).slice(0, MAX);
        enabled = saved?.enabled === true && stored.length > 1;
        single = valid(saved?.single) ? clone(saved.single) : enabled ? clone(stored[0]) : null;
        // Words and circles start hidden; «الدوائر» shows them. Boards saved before 2026-12-20 are hidden once.
        boards = enabled ? clone(stored).map(board => ({ ...board, isAdvancedMode: false, ...(saved.plain ? {} : { showColoredCircles: false }) })) : [valid(saved?.boards?.[0]) ? clone(saved.boards[0]) : current];
        activeWorkplace = enabled && Number.isInteger(saved?.active) ? Math.max(0, Math.min(boards.length - 1, saved.active)) : 0;
        renderAll();
    }
    /** Show several sentences: sentences = array of slot arrays, all with slotCount cards. */
    function open(sentences, slotCount) {
        stopAllPlayback(); state.deleteMode = false;
        if (!enabled) { activeWorkplace = 0; single = workplaceBoardSnapshot(); }
        boards = sentences.slice(0, MAX).map(slots => cardBoard(slots, slotCount)); enabled = boards.length > 1; activeWorkplace = 0;
        renderAll(); SenbProgress.saveWorkspace(workplaceStateSnapshot());
    }
    /** Back to one sentence, exactly as it was. */
    function close() {
        if (!enabled) return;
        stopAllPlayback(); state.deleteMode = false; enabled = false; boards = [single || boards[0]]; single = null; activeWorkplace = 0;
        renderAll(); SenbProgress.saveWorkspace(workplaceStateSnapshot());
    }
    function updateSettings(patch) {
        boards[activeWorkplace] = workplaceBoardSnapshot();
        for (const board of boards) for (const [key, value] of Object.entries(patch)) {
            if (Object.hasOwn(board, key) && !(enabled && key === 'isAdvancedMode')) board[key] = clone(value);
        }
        renderAll();
        SenbProgress.saveWorkspace(workplaceStateSnapshot());
    }
    async function playAll() {
        for (let index = 0; index < count(); index++) {
            activate(index);
            if (!await playSentenceSequence()) return;
        }
    }
    /** The biggest cards that still fit without scrolling. */
    function fit() {
        if (!enabled || view.classList.contains('hidden')) return;
        const box = getComputedStyle(view), width = view.clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight), height = view.clientHeight - parseFloat(box.paddingTop) - parseFloat(box.paddingBottom);
        if (width <= 0 || height <= 0) return;
        const words = state.slotCount, gap = 12, side = 20, cardGap = 6;
        // Wide screens follow the drawn templates (three = two above, one in the middle under them); upright ones use one column.
        const columns = width > height ? 2 : 1, rows = Math.ceil(boards.length / columns);
        const arrange = under => ({ columns, size: Math.floor(Math.min((width - gap * (columns - 1)) / columns - side - cardGap * (words - 1), ((height - gap * (rows - 1)) / rows - under) * words) / words) });
        const labels = state.showColoredCircles, beats = state.showMetronome;
        let best = arrange((labels ? 64 : 0) + (beats ? 62 : 0) + 22);
        // Very little height (a phone on its side with the beats on): leave out the small cover dots so the cards stay big enough.
        const tight = best.size < 56; if (tight) best = arrange((labels ? 26 : 0) + (beats ? 54 : 0) + 22);
        grid.classList.toggle('is-tight', tight);
        grid.style.setProperty('--many-card', `${Math.max(40, Math.min(320, best.size))}px`); grid.dataset.columns = best.columns;
    }
    new ResizeObserver(fit).observe(view);
    window.SenbSplit = { MAX, snapshot, restore, refresh, activate, updateSettings, playAll, open, close, count, orientation: fit, enabled: () => enabled };
    for (const prefix of WORKPLACE_PREFIXES.slice(1)) for (const id of ['workplaceWordFrame', 'advancedImageStage']) workplaceNavigationObserver.observe(document.getElementById(prefix + id));
    restore(SenbProgress.workspace()?.splitWorkplace);
})();
