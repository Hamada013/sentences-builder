/* Training days of the road map (2026-12-24): what the three newer steps need, without any screen code.
 * - foils(sentence): one or two pictures that differ from the sentence's picture in one thing («فوق / تحت الشجرة»).
 * - parts(sentence): the sentence cut into questions (مين؟ شو عم يعمل؟ شو؟ وين؟) with the right card and two others.
 * The picture pairs below were each checked by eye: the sentence must never fit both pictures. Do not add a pair unseen. */
((root) => {
    'use strict';
    const PAIRS = [
        '3/2/12 6/1/10', '3/2/3 6/1/11', '6/1/12 6/1/19', '6/1/22 5/5/22', '2/3/1 2/3/3', '2/3/20 2/3/21', '3/6/9 3/6/5', '3/6/6 3/6/8',
        '2/7/4 2/7/1', '4/8/2 2/3/11', '4/8/7 4/8/8', '3/3/1 3/3/19', '3/3/15 3/3/4', '3/7/19 3/7/4', '3/7/23 3/7/24', '4/2/24 4/2/14',
        '5/6/7 5/6/8', '4/7/23 4/7/24', '6/7/1 6/7/2', '6/7/24 6/7/14', '6/1/5 6/1/15', '6/1/5 5/5/19', '6/1/7 3/2/2', '3/2/20 6/1/13',
        '5/5/9 5/5/10', '2/3/9 2/3/23', '2/3/9 2/3/24', '3/6/22 3/6/21', '3/6/13 3/6/11', '3/6/23 3/6/11', '2/7/6 2/7/3', '2/7/3 2/7/17',
        '2/7/8 2/7/9', '2/7/21 2/7/19', '4/8/2 4/8/1', '4/8/18 4/8/15', '4/8/4 4/8/13', '3/7/21 3/7/3', '6/1/4 5/5/6', '5/5/8 5/5/18',
        '3/2/17 6/1/9', '3/2/22 5/5/12', '6/1/14 6/1/21', '3/2/10 6/1/16', '3/2/11 6/1/17', '2/7/2 2/7/5', '2/7/14 2/7/18', '2/7/16 2/7/20',
        '4/8/20 4/8/21', '4/8/24 4/8/23', '3/2/13 6/1/1', '5/5/16 6/1/2', '5/5/2 5/5/21', '6/1/3 5/5/17', '5/5/5 5/5/23', '6/1/8 3/2/4',
        '4/8/9 4/8/16', '4/8/10 4/8/22', '5/5/1 5/5/15', '5/5/3 5/5/20', '6/1/1 5/5/24', '6/1/2 5/5/4', '5/5/8 5/5/7', '4/8/18 4/8/19',
        '6/1/7 3/2/1', '3/2/5 3/2/8', '2/7/10 2/7/7', '2/7/11 2/7/12', '2/7/15 2/7/13', '2/7/23 2/7/7', '6/1/9 3/2/6', '3/2/5 3/2/21',
        '4/8/14 6/1/3', '6/4/2 6/4/13', '6/4/5 6/4/1', '6/4/15 6/4/10', '6/4/3 6/4/22', '6/4/4 6/4/6', '6/4/7 6/4/17', '6/4/8 6/4/20',
        '6/4/11 6/4/9', '6/4/12 6/4/14', '6/4/16 6/4/18', '6/4/21 6/4/19', '6/4/24 6/4/23', '6/1/15 5/5/19', '3/2/1 3/2/2', '3/2/4 3/2/20',
        '6/1/13 5/5/9', '6/1/14 5/5/10', '2/3/23 2/3/24', '3/6/8 3/6/21', '3/6/23 3/6/13', '2/7/6 2/7/17', '2/7/21 2/7/8', '2/7/19 2/7/9',
        '4/8/1 4/8/11', '4/8/2 4/8/15', '4/8/14 4/8/13', '3/7/19 3/7/3', '3/7/21 3/7/19', '6/1/4 5/5/18', '6/1/8 3/2/3', '3/2/17 3/2/9',
        '3/2/22 6/1/10', '3/2/6 6/1/21', '3/2/10 6/1/17', '3/2/11 6/1/16', '2/7/2 2/7/14', '2/7/5 2/7/18', '2/7/24 2/7/20', '4/8/20 4/8/23',
        '4/8/24 4/8/21', '3/2/13 6/1/2', '5/5/16 5/5/2', '5/5/4 5/5/21', '5/5/5 5/5/17', '5/5/7 5/5/23', '5/5/8 5/5/6', '4/8/10 4/8/16',
        '4/8/19 4/8/9', '4/8/9 4/8/22', '5/5/3 5/5/15', '5/5/1 5/5/20', '5/5/1 5/5/24', '5/5/11 5/5/12', '3/2/7 3/2/21', '2/7/10 2/7/12',
        '2/7/23 2/7/13', '6/4/3 6/4/13', '6/4/24 6/4/1', '6/4/5 6/4/10', '6/4/15 6/4/22', '6/4/14 6/4/2', '6/4/4 6/4/7', '6/4/6 6/4/8',
        '6/4/12 6/4/9', '6/4/11 6/4/16', '6/4/23 6/4/17', '6/4/18 6/4/19', '6/4/21 6/4/20', '5/5/8 6/1/4', '5/5/6 5/5/18', '3/2/3 3/2/4',
        '3/2/17 3/2/19', '3/2/9 3/2/22', '3/2/4 6/1/13', '3/2/21 6/1/21', '3/2/10 3/2/11', '6/1/17 6/1/16', '2/7/2 2/7/18', '2/7/14 2/7/5',
        '2/7/21 2/7/9', '2/7/16 2/7/24', '4/8/2 4/8/18', '4/8/20 4/8/24', '4/8/21 4/8/23', '3/2/13 6/1/8', '5/5/16 5/5/4', '6/1/2 5/5/21',
        '5/5/7 5/5/17', '6/1/3 5/5/23', '6/1/7 3/2/7', '6/1/10 5/5/12', '3/2/6 6/1/14', '4/8/19 4/8/16', '4/8/16 4/8/22', '4/8/9 4/8/10',
        '6/1/1 5/5/15', '5/5/20 5/5/24', '5/5/2 5/5/1', '3/2/1 6/1/1', '5/5/3 5/5/24', '6/1/7 3/2/8', '6/1/9 3/2/5', '2/7/10 2/7/11',
        '2/7/12 2/7/7', '2/7/7 2/7/13', '2/7/23 2/7/15', '6/4/4 6/4/13', '6/4/10 6/4/1', '6/4/5 6/4/15', '6/4/2 6/4/22', '6/4/3 6/4/6',
        '6/4/23 6/4/7', '6/4/9 6/4/8', '6/4/11 6/4/12', '6/4/14 6/4/16', '6/4/17 6/4/18', '6/4/19 6/4/20', '6/4/21 6/4/24'
    ];
    const A = () => SENBActivities, shuffle = list => A().shuffle(list);
    const plain = text => String(text || '').normalize('NFKC').replace(/[\u064b-\u065f\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').trim();
    const tokens = text => plain(text).split(/\s+/).filter(Boolean).map(word => word.replace(/^ال(?=..)/, ''));
    const short = path => String(path || '').replace(/^images\/advanced\//, '').replace(/\.webp$/, '');
    const stem = word => word.replace(/^[يتنب](?=...)/, '').replace(/(وا|ين|ات|ه|ت)$/, '') || word;
    const alike = (a, b) => { const other = new Set(b.map(stem)); return a.filter(word => other.has(stem(word))).length / Math.max(a.length, b.length); };
    let near = null, byPicture = null;
    function index() {
        if (near) return; near = new Map(); byPicture = new Map();
        for (const pair of PAIRS) { const [a, b] = pair.split(' '); for (const [x, y] of [[a, b], [b, a]]) near.set(x, [...(near.get(x) || []), y]); }
        for (let folder = 2; folder <= 6; folder++) for (let sub = 1; sub <= 8; sub++) for (let item = 1; item <= 24; item++) {
            const s = getAdvancedItemData(folder, sub, item), key = short(s?.imgPath); if (near.has(key)) byPicture.set(key, [...(byPicture.get(key) || []), s]);
        }
    }
    /** Up to "limit" sentences whose picture is close to this one. Empty when there is no checked pair. */
    function foils(sentence, limit = 1) {
        index(); if (!sentence?.imgPath || !sentence.folder) return [];
        const said = tokens(sentence.title), found = new Map(), words = Number(sentence.folder);
        for (const picture of shuffle(near.get(short(sentence.imgPath)) || [])) {
            const same = byPicture.get(picture) || [], known = new Set(same.flatMap(s => tokens(s.title)));
            if (!same.length || said.every(word => known.has(word))) continue; // every word also fits the other picture
            const other = [...same].sort((a, b) => Math.abs(a.folder - words) - Math.abs(b.folder - words))[0], name = plain(other.title);
            if (name !== plain(sentence.title) && !found.has(name)) found.set(name, { other, like: alike(said, tokens(other.title)) });
        }
        // The closest first: the fewer words differ, the more the child has to listen to the difference.
        return [...found.values()].sort((a, b) => b.like - a.like).slice(0, limit).map(entry => entry.other);
    }

    const ANIMALS = new Set([70, 71, 73, 74, 76, 77, 79, 83, 84, 86, 88, 90, 92, 93, 96, 97, 100, 110, 111, 114, 115, 117]);
    const SMALL = new Set([2, 8, 10, 13, 153, 154]); // animals kept with the objects: «مين؟» when they do something
    const THINGS = new Set([118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135]);
    const OPPOSITE = { 43: 44, 44: 43, 5: 6, 6: 5, 31: 32, 32: 31, 7: 8, 8: 7, 11: 12, 12: 11 };
    const PLACE_PREP = { '09 Prepositions/9': [10, 8], '09 Prepositions/10': [9, 8], '09 Prepositions/8': [9, 10], '09 Prepositions/5': [9, 10], '09 Prepositions/1': [9, 10], '09 Prepositions/2': [9, 10], '05 adjectives/38': [10, 8], '05 adjectives/23': [9, 10], '05 adjectives/24': [9, 10], '08 linking/11': [9, 10] };
    const HOME = new Set([7, 9, 35, 46, 60, 63]), VERBS = [6, 94, 57, 17, 26], CLASH = { 1: [26], 30: [17], 16: [17], 20: [17], 19: [17], 25: [26], 55: [57], 77: [57], 58: [57], 95: [17], 73: [94], 5: [94], 22: [17], 65: [17], 40: [6] };
    const OBJECTS = [5, 4, 25, 17, 24], COLORS = [10, 3, 6, 2, 4], DAY = { 15: 17, 17: 15 };
    const TONE = { who: 'who', verb: 'do', what: 'what', where: 'where', how: 'how', free: 'free' };

    function parts(sentence) {
        // Two sentences in one («ولد ياكل تفاحة، ولد أكل تفاحة»): each half keeps its own subject and verb form.
        if (Number(sentence.folder) === 6 && [5, 6].includes(Number(sentence.subCatId))) {
            const at = sentence.slots.findIndex((slot, i) => i > 1 && slot.categoryId === sentence.slots[0].categoryId && slot.id === sentence.slots[0].id);
            if (at > 0) return [[0, at], [at, sentence.slots.length]].flatMap(([from, to]) => half({ ...sentence, slots: sentence.slots.slice(from, to), slotContexts: sentence.slotContexts?.slice(from, to) })
                .map(part => ({ ...part, at: part.at.map(i => i + from) })));
        }
        return half(sentence);
    }
    function half(sentence) {
        const slots = sentence.slots.map(slot => A().normalizeSlot(slot)), used = new Set(slots.map(slot => slot.categoryId + '/' + slot.id)), out = [];
        const genitive = Number(sentence.folder) === 2 && Number(sentence.subCatId) === 3;
        // One card: the words at "at" (more than one when a preposition or «بدو» belongs to it), with "swap" changing one of them.
        const card = (at, change = {}) => {
            const s = { ...sentence, slotContexts: null, slots: sentence.slots.map((slot, i) => change[i] || slot) }, changed = Object.keys(change).length > 0;
            const word = i => (!changed || !change[i]) && sentence.slotContexts?.[i]?.title || A().slotTitle(s, s.slots[i], i);
            const sound = i => (!changed || !change[i]) && sentence.slotContexts?.[i]?.segments || A().slotSegments(s, s.slots[i], i);
            return { at, text: at.map(word).join(' '), segments: at.flatMap(sound), image: null };
        };
        const item = (categoryId, id, from) => { const base = ITEMS_DATABASE[categoryId]?.find(entry => entry.id === id); return base && { ...base, categoryId, ...(categoryId === '02 verbs' ? { verbTense: from.verbTense, conjugation: from.conjugation } : {}) }; };
        const add = (type, label, at, asked, ids, sound = null, categoryId = slots[asked].categoryId) => {
            const right = card(at); right.image = A().imagePath(slots[asked]);
            const others = ids.filter(id => !used.has(categoryId + '/' + id)).map(id => { const other = item(categoryId, id, slots[asked]); if (!other) return null; const c = card(at, { [asked]: other }); c.image = A().imagePath(other); return c; })
                .filter(c => c && c.text !== right.text && c.image !== right.image && !/fallback/.test(c.image)).slice(0, 2);
            if (!others.length || !A().hasMappedCard(slots[asked])) return free(at);
            out.push({ type, tone: TONE[type], label, at, right, others, sound });
        };
        const free = at => { const right = card(at); right.image = A().imagePath(slots[at.at(-1)]); out.push({ type: 'free', tone: 'free', label: '', at, right, others: [], sound: null }); };
        const ask = id => [{ path: 'sounds/questions/' + id + '.m4a', text: { 1: 'شو', 2: 'مين', 4: 'وين', 5: 'ايمت' }[id] }];
        const before = at => sentence.slots.slice(0, at).flatMap((_, i) => card([i]).segments); // the words so far, then a pause: the child finishes it
        const people = slot => slot.categoryId !== '01 subject' || THINGS.has(slot.id) ? null : ANIMALS.has(slot.id) ? [1, 2, 5] : slot.genderCode === 'she' || slot.gender === 'female' || [9, 11].includes(slot.id) ? [1, 74, 111] : [2, 74, 111];
        const verbAt = i => { for (let j = i - 1; j >= 0; j--) if (slots[j].categoryId === '02 verbs') return j; return -1; };
        const noun = (i, at, label = null) => {
            const slot = slots[i], verb = verbAt(i), acts = verb < 0 && slot.categoryId === '03 object' && SMALL.has(slot.id) && (label || i === 0 || slots[i - 1].categoryId === '08 linking'), who = acts ? [1, 2, 5] : people(slot), after = verb >= 0 && at.length === 1 ? card([verb]).segments : [];
            if (slot.categoryId === '04 place') return add('where', 'وين؟', at, i, HOME.has(slot.id) ? [50, 47] : [35, 60], ask(4));
            if (who) return add('who', label ? 'مع مين؟' : 'مين؟', at, i, shuffle(who), label ? before(i) : [...ask(2), ...after], '01 subject');
            return add('what', label ? 'مع شو؟' : 'شو؟', at, i, shuffle(OBJECTS), label ? before(i) : [...ask(1), ...after], '03 object');
        };
        for (let i = 0; i < slots.length; i++) {
            const slot = slots[i], next = slots[i + 1], key = slot.categoryId + '/' + slot.id;
            if (genitive) { if (i === 0) { free([0]); continue; }
                const others = shuffle(A().sentences(2, 3)).map(s => A().normalizeSlot(s.slots[1])).filter(other => other.categoryId === slot.categoryId && other.id !== slot.id && plain(other.title) !== plain(slot.title)).map(other => other.id);
                add('what', '؟', [i], i, [...new Set(others)], before(1)); continue; }
            if (slot.categoryId === '02 verbs') {
                const future = slot.id === 15 && next?.categoryId === '02 verbs', at = future ? [i, i + 1] : [i], asked = at.at(-1), target = slots[asked];
                const doing = card([asked], { [asked]: item('02 verbs', 66, target) }), want = future ? card([i]) : null;
                const label = future ? 'شو ' + want.text + ' ' + doing.text + '؟' : target.verbTense === 'past' ? 'شو ' + doing.text + '؟' : 'شو عم ' + doing.text + '؟';
                const clash = new Set(CLASH[target.id] || []);
                add('verb', label, at, asked, shuffle(VERBS.filter(id => !clash.has(id))), [...ask(1), ...(want?.segments || []), ...doing.segments]); i = asked; continue;
            }
            if (next && PLACE_PREP[key]) {
                if (next.categoryId === '04 place' && slot.categoryId === '08 linking') { noun(i + 1, [i, i + 1]); i++; continue; }
                add('where', 'وين؟', [i, i + 1], i, PLACE_PREP[key], ask(4), '09 Prepositions'); i++; continue;
            }
            if (next && key === '08 linking/14') { noun(i + 1, [i, i + 1], true); i++; continue; }
            if (next && key === '08 linking/7') { noun(i + 1, [i, i + 1]); i++; continue; }
            if (slot.categoryId === '05 adjectives' && OPPOSITE[slot.id]) { add('how', 'كيف؟', [i], i, [OPPOSITE[slot.id]], before(i)); continue; }
            if (slot.categoryId === '10 colors' && slot.id !== 1) { add('how', 'شو اللون؟', [i], i, shuffle(COLORS), before(i)); continue; }
            if (slot.categoryId === '06 time' && DAY[slot.id]) { add('where', 'إيمتى؟', [i], i, [DAY[slot.id]], ask(5)); continue; }
            if (['01 subject', '03 object', '04 place'].includes(slot.categoryId)) { noun(i, [i]); continue; }
            free([i]);
        }
        return out;
    }
    const api = { PAIRS, foils, parts };
    root.SenbTraining = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
