/* Plans only the sentences used in this child's workplace session. */
((root) => {
    'use strict';
    const sentenceKey = sentence => sentence.key || `s:${sentence.folder}/${sentence.subCatId}/${sentence.itemNum}`;
    const wordKey = slot => `w:${slot.categoryId}/${slot.id}`;
    // Keep the demonstrated answer from remaining in the same choice position.
    function shuffleAfterDemo(choices, targetIndex, random = Math.random) {
        if (choices.length < 2 || targetIndex < 0 || targetIndex >= choices.length) return [...choices];
        const result = [...choices], target = choices[targetIndex];
        for (let i = result.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [result[i], result[j]] = [result[j], result[i]]; }
        if (result.indexOf(target) === targetIndex) {
            const next = (targetIndex + 1 + Math.floor(random() * (result.length - 1))) % result.length;
            [result[targetIndex], result[next]] = [result[next], result[targetIndex]];
        }
        return result;
    }
    // Automatic plan: repetition → comprehension → failed sentences repeated → games box → the chosen
    // practice game (missing word) and/or the expressive tests. `games` is set by the box; before it,
    // every later stage is listed so stage numbers stay stable.
    // options.testsOnly: the road map's review day (comprehension and expression tests only).
    // options.road: a road-map day has its own steps and no games box ('choose').
    function stages(sentences, games = null, options = {}) {
        const all = sentences.map((_, index) => index), illustrated = all.filter(index => sentences[index].imgPath);
        const chosen = id => !games || games.includes(id);
        if (options.testsOnly) return [
            { id: 'receptive-advanced', domain: 'receptive', presentation: 'advanced', kind: 'assessment', indices: illustrated },
            { id: 'receptive-slots', domain: 'receptive', presentation: 'slots', kind: 'assessment', indices: all },
            { id: 'expressive-advanced', domain: 'expressive', presentation: 'advanced', kind: 'assessment', indices: illustrated },
            { id: 'expressive-slots', domain: 'expressive', presentation: 'slots', kind: 'assessment', indices: all }
        ].filter(stage => stage.indices.length);
        // 2026-12-24: a road-map learn day. Comprehension asks among close pictures, the missing word became building the
        // sentence by questions, and the child speaks first and then hears the fuller sentence (assets/training-model.js).
        if (options.road) return [
            { id: 'repetition', kind: 'practice', indices: all, repeats: 3 },
            { id: 'all', kind: 'practice', indices: [0] }, // every sentence of the day on one page, then the go button
            { id: 'close', domain: 'receptive', presentation: 'advanced', kind: 'assessment', indices: illustrated },
            ...(chosen('missing') ? [{ id: 'build', kind: 'practice', indices: all }] : []),
            ...(chosen('expressive') ? [{ id: 'say', domain: 'expressive', presentation: 'advanced', kind: 'assessment', indices: illustrated }] : []),
            { id: 'again', kind: 'practice', indices: all, repeats: 3 } // the missed sentences, at the end of the day
        ].filter(stage => stage.indices.length);
        return [
            // 2026-12-01: 3 repeats (was 5), shorter for young children.
            { id: 'repetition', kind: 'practice', indices: all, repeats: 3 },
            { id: 'receptive-advanced', domain: 'receptive', presentation: 'advanced', kind: 'assessment', indices: illustrated },
            { id: 'receptive-slots', domain: 'receptive', presentation: 'slots', kind: 'assessment', indices: all },
            { id: 'review', kind: 'practice', indices: all },
            { id: 'choose', kind: 'practice', indices: [0] },
            ...(chosen('missing') ? [{ id: 'missing', kind: 'practice', indices: all }] : []),
            ...(chosen('expressive') ? [
                { id: 'expressive-advanced', domain: 'expressive', presentation: 'advanced', kind: 'assessment', indices: illustrated },
                { id: 'expressive-slots', domain: 'expressive', presentation: 'slots', kind: 'assessment', indices: all }] : [])
        ].filter(stage => stage.indices.length);
    }
    function targets(sentence) {
        const cards = sentence.slots.map((slot, index) => ({ id: `word-${index}`, key: wordKey(slot), entity: 'word', index,
            title: sentence.slotContexts?.[index]?.title || slot.title || slot.titleMale || '',
            image: slot.customImgPath || null, segments: sentence.slotContexts?.[index]?.segments || [] }));
        if (sentence.presentation === 'advanced' && sentence.imgPath) cards.unshift({ id: 'sentence', key: sentenceKey(sentence), entity: 'sentence',
            title: sentence.title, image: sentence.imgPath, segments: [{ path: sentence.soundPath, text: sentence.title }] });
        return cards;
    }
    function record(sentence, domain, presentation, correct, total = 1) {
        return { key: sentenceKey(sentence), title: sentence.title, entity: 'sentence', domain, presentation, correct: Number(correct), total };
    }
    const api = { shuffleAfterDemo, stages, targets, record, sentenceKey, wordKey };
    root.SenbSessionModel = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
