/* Goal bank of «جملة» / Sentences, in the same shape as the other apps. The clinic board, the parents' board and the specialists'
 * portal load this file on its own, so it needs no other script and no page.
 * 36 stops, 18 for each language, one short-term goal for each stop. Arabic and English keep their own goals and progress: English
 * ids start with «en-». A goal is achieved when every day of its stop was finished at 80% or more, or when a test of that stop with
 * sentences that were never practised reached 80%. 80% is the user's own criterion, not a published norm, and the order of the
 * stops is a clinical decision. Until 2027 the goals were S1.1 to S6.3: they stay known here (OLD) and keep their percentages. */
((root) => {
    'use strict';
    const APP = { id: 'senb', name: 'جملة', therapistKey: 'sentences-builder-therapist', rule: 'كل أيام المحطة فوق 80%', progress: () => root.SenbProgress };
    const SOURCES = {
        "asha-sld": {
            "label": "ASHA Practice Portal: Spoken Language Disorders",
            "url": "https://www.asha.org/practice-portal/clinical-topics/spoken-language-disorders/",
            "note": "Morphology and syntax targets: \"Facilitating the acquisition and use of age-appropriate morphemes\", \"Increasing sentence length and complexity\", \"Increasing use of varied sentence types\", \"Improving the ability to understand and formulate more complex sentence structures\" and \"Judging the correctness of grammar\"; carryover \"beyond the treatment setting\"."
        },
        "asha-lle": {
            "label": "ASHA Practice Portal: Late Language Emergence",
            "url": "https://www.asha.org/practice-portal/clinical-topics/late-language-emergence/",
            "note": "Treatment includes \"providing spoken language models for the child\" and \"imitating or expanding the child's actions or words\"."
        },
        "cleave-2015": {
            "label": "Cleave, P. L., Becker, S. D., Curran, M. K., Owen Van Horne, A. J., & Fey, M. E. (2015). The efficacy of recasts in language intervention: A systematic review and meta-analysis. American Journal of Speech-Language Pathology, 24(2), 237–255.",
            "url": "https://doi.org/10.1044/2015_AJSLP-14-0105",
            "note": "Recasts (repeating the child's utterance in a corrected or expanded form) supported grammatical gains; average effects .96 (proximal) and .76 (distal); evidence quality varied."
        }
    };
    // [id, level, name, goal]: the same as in assets/lessons.js (tests/model.cjs compares them)
    const STOPS = {
        ar: [
            ['a1', 0, 'مين عم يعمل؟', 'يقول من يفعل وماذا يفعل، ويغيّر الفعل مع «هو» و«هي».'],
            ['a2', 0, 'كيف شكله؟', 'يصف الشيء بصفة مناسبة للمذكر والمؤنث.'],
            ['where', 0, 'وين؟', 'يقول مكان الشيء بكلمة مكان: تحت، على، جنب، جوّا.'],
            ['a4', 0, 'لمين؟', 'يقول لمن الشيء: اسمان معاً، ثم كتابي وكتابك وكتابها.'],
            ['a5', 0, 'هاد وهي وهدول', 'يشير ويسمّي: هاد للولد، هي للبنت، هدول للكثير.'],
            ['a6', 0, 'واحد ولّا كتير؟', 'يستعمل المفرد والمثنى والجمع مع الفعل المناسب.'],
            ['b1', 1, 'مين عم يعمل شو؟', 'يقول الفاعل والفعل والمفعول به.'],
            ['when', 1, 'خلص، هلأ، بدّو', 'يغيّر الفعل بين الماضي والحاضر والمستقبل.'],
            ['b3', 1, 'وين عم يعملها؟', 'يضيف المكان إلى الجملة.'],
            ['b4', 1, 'معو ومعها', 'يستعمل «مع» مع الضمير المناسب.'],
            ['b5', 1, 'لا، ما…', 'ينفي الفعل والشيء: ما عم ياكل، ما في، مو كبير.'],
            ['b6', 1, 'هو وهي سوا', 'يربط شخصين بـ«و» ويجمع الفعل.'],
            ['c1', 2, 'إيمتى؟', 'يضيف الزمان: مبارح، الصبح، بكرا.'],
            ['c2', 2, 'جملة كاملة', 'يقول مين وشو ووين وإيمتى في جملة واحدة.'],
            ['c3', 2, 'هي عم… وهو عم…', 'يربط جملتين بـ«و» ثم بـ«بس».'],
            ['c4', 2, 'أسأل أنا', 'يسأل: مين؟ شو؟ وين؟ إيمتى؟ ليش؟'],
            ['c5', 2, 'ليش؟ لأنو…', 'يشرح السبب بـ«لأنو» و«مشان».'],
            ['c6', 2, 'احكي الحكاية', 'يحكي ما جرى بثلاث جمل مرتبة.']],
        en: [
            ['e1', 0, 'Who is doing it?', 'Says who and what they are doing with “is” and “-ing”.'],
            ['e2', 0, 'He, she, they', 'Uses he, she and they with is and are.'],
            ['where', 0, 'Where is it?', 'Says where with in, on, under and next to.'],
            ['e4', 0, 'One or many?', 'Uses the plural -s, then children, feet and mice.'],
            ['e5', 0, 'What is it like?', 'Puts a describing word before the noun.'],
            ['e6', 0, 'Whose is it?', 'Uses ’s, my, your, his and her.'],
            ['f1', 1, 'Who does what?', 'Says who, what they do and to what.'],
            ['when', 1, 'Done, now, next', 'Uses ate, is eating and is going to eat.'],
            ['f3', 1, 'Every day', 'Uses the -s on the verb for habits.'],
            ['f4', 1, 'No, it isn’t', 'Uses not, isn’t, can’t and doesn’t.'],
            ['f5', 1, 'The whole scene', 'Adds the place to the sentence.'],
            ['f6', 1, 'I ask', 'Asks with is, can, what and where.'],
            ['g1', 2, 'And, but', 'Joins two sentences with and, then but.'],
            ['g2', 2, 'Because', 'Gives a reason with because and so.'],
            ['g3', 2, 'When', 'Starts with when, before and after.'],
            ['g4', 2, 'The one who…', 'Uses who and that to say which one.'],
            ['g5', 2, 'If', 'Says what could happen with if and will.'],
            ['g6', 2, 'Tell the story', 'Tells what happened in three sentences or more.']]
    };
    const LEVEL = { ar: [['جمل أولى', 'يقول الطفل جملاً من كلمتين ويغيّر فيها كلمة.'], ['جمل أطول', 'يقول الطفل جملاً من 3 أو 4 كلمات، ويغيّر الفعل والمكان.'], ['جمل مركّبة وحكاية', 'يربط الطفل الجمل، ويسأل، ويحكي ما جرى.']],
        en: [['First sentences', 'Says sentences of 3 or 4 words and changes one of them.'], ['Longer sentences', 'Says sentences of 4 to 6 words, and changes the verb and the place.'], ['Joined sentences and stories', 'Joins sentences, gives reasons and tells what happened.']] };
    const DAILY = { ar: ['الاستعمال اليومي', 'يستعمل الطفل جمله الجديدة خارج التطبيق ولا ينساها.', ['يصف صوراً جديدة من كتاب أو صور العائلة.', 'يقول جمله الجديدة في البيت (حسب الأهل).', 'يحتفظ بجمله بعد أسبوعين بدون تدريب.'], 'خارج التطبيق · يقيّمه المعالج'],
        en: ['Every day', 'Uses the new sentences outside the app and keeps them.', ['Describes new pictures from a book or from the family.', 'Says the new sentences at home (reported by the family).', 'Keeps the sentences after two weeks without practice.'], 'Outside the app · the therapist rates it'] };
    const pre = lang => lang === 'en' ? 'en-' : '', langOf = id => String(id).startsWith('en-') ? 'en' : 'ar', stopOf = id => String(id).replace(/^en-/, '');
    const GOALS = ['ar', 'en'].flatMap(lang => [
        ...LEVEL[lang].map(([title, text], n) => ({ id: `${pre(lang)}L${n + 1}`, lang, level: n, area: 'language', title: (lang === 'en' ? 'English: ' : '') + title, text, sources: n ? ['asha-sld', 'cleave-2015'] : ['asha-lle', 'asha-sld', 'cleave-2015'],
            short: STOPS[lang].filter(s => s[1] === n).map(s => ({ id: pre(lang) + s[0], text: s[3], where: (lang === 'en' ? 'Stop: ' : 'محطة ') + s[2] })) })),
        { id: `${pre(lang)}daily`, lang, area: 'language', title: (lang === 'en' ? 'English: ' : '') + DAILY[lang][0], text: DAILY[lang][1], sources: ['asha-sld'], short: DAILY[lang][2].map((text, i) => ({ id: `${pre(lang)}daily-${['new', 'home', 'keep'][i]}`, text, where: DAILY[lang][3] })) }
    ]);
    const PLANS = ['ar', 'en'].flatMap(lang => [0, 1, 2].map(n => ({ id: `${pre(lang)}P${n + 1}`, lang, level: n, title: (lang === 'en' ? ['Beginning', 'Intermediate', 'Advanced'] : ['بداية', 'متوسط', 'متقدم'])[n], text: LEVEL[lang][n][0], goals: [...STOPS[lang].filter(s => s[1] === n).map(s => pre(lang) + s[0]), `${pre(lang)}daily-home`] })));
    const LEVELS = [20, 40, 60, 80], ACHIEVED = 80, DAYS = 3;

    // ---- Before 2027: only read ----
    const OLD = [
        ['L1', 'فهم الجمل', { 'S1.1': 'يختار صورة جملة من كلمتين (من 4 صور).', 'S1.2': 'يختار صورة جملة من 3 كلمات (من 4 صور).', 'S1.3': 'يختار صورة جملة من 4 كلمات (من 4 صور).', 'S1.4': 'يختار صورة جملة من 5 أو 6 كلمات (من 4 صور).', 'S1.5': 'يختار صورة جملة فيها مكان: «الولد عالكرسي».' }],
        ['L2', 'قول الجمل', { 'S2.1': 'يكرّر جملة من كلمتين بعد سماعها.', 'S2.2': 'يكرّر جملة من 3 أو 4 كلمات بعد سماعها.', 'S2.3': 'يكرّر جملة من 5 أو 6 كلمات بعد سماعها.', 'S2.4': 'يصف الصورة وحده بكلمتين: «ولد ياكل».', 'S2.5': 'يصف الصورة وحده بثلاث كلمات: «ولد ياكل تفاحة».', 'S2.6': 'يصف الصورة وحده بأربع كلمات أو أكثر.' }],
        ['L3', 'القواعد', { 'S3.1': 'يقول الفعل الماضي: «أكل، شرب».', 'S3.2': 'يقول المستقبل: «بدّو ياكل».', 'S3.3': 'يطابق الفعل مع الفاعل: «هو ياكل، هي تاكل».', 'S3.4': 'يطابق الصفة مع الاسم: «ولد صغير، بنت صغيرة».', 'S3.5': 'يستعمل حرف الجر مع المكان: «على الطاولة».', 'S3.6': 'يربط كلمتين بـ«و»: «ولد وبنت».', 'S3.7': 'يعبّر عن الملكية: «كتاب الولد، كتابي».', 'S3.8': 'يختار البطاقة الناقصة في الجملة (من 3 بطاقات).' }],
        ['L4', 'كلمات الجملة', { 'S4.1': 'يضغط دائرة لكل كلمة في جملة من 2 أو 3 كلمات.', 'S4.2': 'يضغط دائرة لكل كلمة في جملة من 4 إلى 6 كلمات.' }],
        ['L5', 'الأسئلة', { 'S5.1': 'يجيب عن «مين؟» و«شو عم يعمل؟».', 'S5.2': 'يجيب عن «وين؟» و«إيمتى؟».', 'S5.3': 'يسأل سؤالاً: «شو هاد؟ وين الطابة؟».' }],
        ['L6', 'الاستعمال اليومي', { 'S6.1': 'يصف صوراً جديدة من كتاب أو صور العائلة.', 'S6.2': 'يقول جمله الجديدة في البيت (حسب الأهل).', 'S6.3': 'يتذكّر جمله بعد أسبوعين بدون تدريب.' }]
    ];
    const byId = new Map([...OLD.flatMap(([id, title, short]) => { const long = { id, area: 'language', title, text: title, old: true }; return Object.entries(short).map(([key, text]) => [key, { id: key, text, where: 'قبل 2027', old: true, long }]); }),
        ...GOALS.flatMap(goal => goal.short.map(item => [item.id, { ...item, long: goal }]))]);

    // ---- What was practised: child.senb.sessions. Since 2027 a session has st or mode and its keys are «<stop>/<sentence>» ----
    const pct = (a, b) => b ? Math.round(a / b * 100) : null, isNew = s => !!s && Array.isArray(s.records) && ['road', 'practice', 'test'].includes(s.mode) && !!s.lang;
    /** One stop in one session: understanding, building and saying count the same, whatever the number of words. */
    function score(session, stop) {
        const sums = {}; let answers = 0;
        for (const r of session.records || []) { if (!(r.total > 0) || stop && String(r.key).split('/')[0] !== stop) continue; const d = sums[r.domain] ||= [0, 0]; d[0] += r.correct; d[1] += r.total; answers++; }
        const parts = Object.values(sums).map(([a, b]) => a / b); return answers < 3 ? null : { percent: Math.round(parts.reduce((a, b) => a + b, 0) / parts.length * 100), answers, parts: Object.fromEntries(Object.entries(sums).map(([d, [a, b]]) => [d, pct(a, b)])) };
    }
    const sorted = child => (child?.senb?.sessions || []).filter(s => s && !s.partial && Array.isArray(s.records)).map(s => ({ ...s, time: Date.parse(s.date || s.startedAt) || 0 })).sort((a, b) => a.time - b.time);
    /** Finished days: { '<goal id>:<day>': { plays, passed, best, last } } */
    function days(child) {
        const out = {}; for (const s of sorted(child)) if (isNew(s) && s.st && s.d != null && s.done && s.mode !== 'test') { const d = out[`${pre(s.lang)}${s.st}:${s.d}`] ||= { plays: 0, passed: false, best: null, last: '' }, p = score(s, s.st)?.percent ?? null; d.plays++; d.last = s.date; if (p != null) { d.best = Math.max(d.best ?? 0, p); d.passed ||= p >= ACHIEVED; } } return out;
    }
    const DAY = 864e5, lengthOf = key => Number(/^s:(\d+)\//.exec(String(key))?.[1]) || 0, test = (domain, lengths) => (r, c) => c.kind === 'assessment' && r.entity === 'sentence' && r.domain === domain && r.total > 0 && lengths.includes(lengthOf(r.key));
    const MEASURES = { 'S1.1': test('receptive', [2]), 'S1.2': test('receptive', [3]), 'S1.3': test('receptive', [4]), 'S1.4': test('receptive', [5, 6]), 'S2.4': test('expressive', [2]), 'S2.5': test('expressive', [3]), 'S2.6': test('expressive', [4, 5, 6]), 'S6.3': (r, c) => c.kind === 'assessment' && r.entity === 'sentence' && r.total > 0 && c.gapDays(r.key + r.domain) >= 14 };
    /** Each session moves a goal halfway toward that session's score. */
    function estimate(child) {
        const out = {}, lastTested = new Map(), goal = id => out[id] ||= { percent: null, sessions: 0, streak: 0, achieved: null, history: [] };
        const count = (id, value, date) => { const g = goal(id); g.percent = g.percent == null ? value : Math.round((g.percent + value) / 2); g.sessions++; g.streak = value >= ACHIEVED ? g.streak + 1 : 0; g.last = date; g.history.push({ date, score: value, percent: g.percent }); return g; };
        for (const s of sorted(child)) {
            const date = new Date(s.time).toISOString();
            if (isNew(s)) { for (const stop of new Set(s.records.map(r => String(r.key).split('/')[0]))) { const p = score(s, stop); if (p && byId.has(pre(s.lang) + stop)) { const g = count(pre(s.lang) + stop, p.percent, date); if (s.mode === 'test' && p.answers >= 6 && p.percent >= ACHIEVED) g.achieved ||= date; } } continue; }
            const context = { kind: s.kind, gapDays: id => lastTested.has(id) ? (s.time - lastTested.get(id)) / DAY : -1 };
            for (const [id, counts] of Object.entries(MEASURES)) { let right = 0, total = 0; for (const r of s.records) if (counts(r, context)) { right += Number(r.correct) || 0; total += Number(r.total) || 0; } if (total) { const g = count(id, pct(right, total), date); if (g.streak >= 3) g.achieved ||= date; } }
            if (s.kind === 'assessment') for (const r of s.records) lastTested.set(r.key + r.domain, s.time);
        }
        const done = days(child); for (const id of Object.keys(out)) { const mine = Array.from({ length: DAYS }, (_, d) => done[`${id}:${d}`]); if (!out[id].achieved && mine.every(d => d?.passed)) out[id].achieved = mine.map(d => d.last).sort().at(-1); }
        return out;
    }
    /** After an achieved goal, the next one of the same long-term goal that is not in the plan yet. */
    function suggest(planIds, achievedIds, limit = 4) {
        const inPlan = new Set(planIds), done = new Set(achievedIds);
        return GOALS.flatMap(goal => { const ids = goal.short.map(item => item.id), next = ids.some(id => done.has(id)) && ids.find(id => !inPlan.has(id)); return next ? [next] : []; }).slice(0, limit);
    }
    const api = { APP, SOURCES, STOPS, GOALS, OLD, PLANS, LEVELS, ACHIEVED, DAYS, MEASURES, pre, langOf, stopOf, isNew, score, days, estimate, suggest, short: id => byId.get(id) || null };
    if (typeof module !== 'undefined' && module) module.exports = api;
    root.InterventionGoals = api;
})(globalThis);
