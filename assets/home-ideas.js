/* The parents' message after a session (2026-12-24): the goal in plain words, what was trained, and real-life
 * activities without the app, so the child uses the new sentences with other people, things and places.
 * No scores or percentages: parents see the path and stars only. The therapist can edit it before sending. */
((root) => {
    'use strict';
    // Each theme: the goal as parents say it, and activities from the family's normal day.
    const THEMES = {
        understand: { goal: 'نفهم الجملة كاملة لمّا نسمعها', ideas: [
            'وقت الأكل: اطلبوا شي بجملة كاملة، متل «جيب الملعقة الكبيرة»، بدون ما تأشّروا عليها.',
            'وقت الترتيب: «حطّ الكتاب على الطاولة»، وبعدها «حطّ الكتاب تحت الطاولة».',
            'بالشارع: «شوف الولد عم يركض!»، واستنّوا شوي قبل ما تأشّروا عليه.',
            'بألبوم صور العيلة: «وين تيتا عم تضحك؟».',
            'وقت اللعب: قولوا جملة ومثّلوها سوا بالدمى، وبعدين بدّلوا كلمة وحدة.',
            'وقت اللبس: «جيب الكنزة الزرقا»، والمرة الجاية بدّلوا اللون أو القطعة.' ] },
        speak: { goal: 'نقول جملة بدل كلمة وحدة', ideas: [
            'وقت الأكل: لمّا نسمع «تفاحة»، قولوا «بدّي تفاحة» أو «ماما تقطّع تفاحة»، وكمّلوا عادي.',
            'بالشارع: احكوا عن شي شايفينه سوا: «الكلب عم يركض». اسكتوا شوي واتركوا دور للحكي.',
            'وقت الحمّام: احكوا شو عم يصير خطوة خطوة: «عم نغسل الشعر»، «البطة عم تسبح».',
            'بالتلفون: خلّوا تيتا أو جدّو يسألوا «شو عم تعملوا؟».',
            'وقت الطبخ: اسألوا «مين عم يطبخ؟» و«شو عم نطبخ؟»، وجاوبوا سوا بجملة.',
            'قبل النوم: تفرّجوا على كتاب صور واحكوا جملة عن كل صورة، مرة إنتو ومرة الطفل.' ] },
        past: { goal: 'نحكي عن شي صار وخلص: «أكل، شرب، لعب»', ideas: [
            'بعد الأكل: «شو أكلنا؟»، «أكلنا رز».',
            'بعد مشوار: احكوا لحدا بالبيت شو صار: «رحنا عالحديقة ولعبنا».',
            'قبل النوم: تذكّروا سوا شغلتين صاروا اليوم.',
            'بصور الموبايل: افتحوا صورة قديمة واسألوا «شو عملنا هون؟».',
            'وقت اللعب: وقّعوا لعبة وقولوا «وقعت!»، سكّروا الباب وقولوا «سكّرنا الباب».' ] },
        future: { goal: 'نحكي عن شي رح يصير: «بدّو ياكل، بدنا نروح»', ideas: [
            'قبل كل شغلة: «بدنا نلبس»، «بدنا ناكل»، وبعدين اعملوها.',
            'بالمطبخ: «شو بدنا نعمل؟»، «بدنا نقطّع بندورة».',
            'قبل الطلعة: خطّطوا سوا: «وين بدنا نروح؟ شو بدنا ناخد؟».',
            'بالدكّان: اعطوا خيارين: «بدّك موز ولا تفاح؟»، وجاوبوا بجملة كاملة.',
            'وقت اللعب: «الدب بدّو ينام»، «السيارة بدها تمشي».' ] },
        agree: { goal: 'نقول الفعل متل صاحبه: «هو ياكل، هي تاكل، هنن ياكلوا»', ideas: [
            'وقت الأكل: احكوا عن كل واحد: «بابا ياكل، ماما تاكل، نحنا ناكل».',
            'بصور العيلة: «هي عم تضحك»، «هو عم يلعب»، «هنن عم ياكلوا».',
            'بالشارع: احكوا عن ناس وحيوانات: «البنت تركض»، «الولد يركض»، «الولاد يركضوا».',
            'وقت اللعب: دمية ولد ودمية بنت يعملوا نفس الشغلة، واحكوا عن كل وحدة.',
            'وقت الترتيب: «بابا عم يكنس، ماما عم تمسح».' ] },
        describe: { goal: 'نوصف الأشياء: «تفاحة حمرا، ولد طويل»', ideas: [
            'وقت اللبس: «الكنزة الحمرا ولا الزرقا؟».',
            'بالدكّان: دوّروا سوا على «موزة كبيرة» و«موزة صغيرة».',
            'وقت الغسيل: افرزوا الجوارب: «جوارب بيضا»، «جوارب سودا».',
            'بالشارع: لعبة «شايف سيارة بيضا!»، وكل مرة بلون جديد.',
            'وقت الأكل: احكوا عن الأكل: «شوربة سخنة»، «عصير بارد».' ] },
        place: { goal: 'نقول وين الأشياء: «فوق، تحت، جنب، على»', ideas: [
            'خبّوا لعبة ودوّروا عليها سوا: «تحت المخدة؟ جنب الباب؟».',
            'وقت الترتيب: «الصحن على الطاولة»، «الحذاء جنب الباب».',
            'بالحديقة: «نحنا فوق الزحليطة»، «الطابة تحت الشجرة».',
            'وقت الحمّام: «البطة فوق المي»، «الصابونة جنب البانيو».',
            'قبل الطلعة: اسألوا «وين المفاتيح؟»، وجاوبوا بجملة: «المفاتيح على الطاولة».' ] },
        join: { goal: 'نربط كلمتين بـ«و»: «ولد وبنت»', ideas: [
            'وقت الأكل: «بدنا خبز وجبنة».',
            'وقت اللبس: «لبسنا كنزة وبنطال».',
            'بالدكّان: «اشترينا موز وتفاح».',
            'وقت اللعب: «الكلب والقطة ناموا».',
            'بصور العيلة: «هون بابا وتيتا».' ] },
        own: { goal: 'نقول لمين الشي: «غرفة النوم، كتاب بابا»', ideas: [
            'وقت الغسيل: «كنزة بابا»، «بنطال ماما»، وكل واحد ياخد قطعته.',
            'وقت الترتيب: «هي فرشاية مين؟»، «فرشاية ماما».',
            'وقت الأكل: وزّعوا الصحون: «صحن تيتا»، «كاسة بابا».',
            'بالبيت: سمّوا الأماكن: «باب الغرفة»، «شباك المطبخ».',
            'قبل الطلعة: «وين حذاء بابا؟».' ] }
    };
    const BY_GOAL = { 'S1.5': 'place', 'S3.1': 'past', 'S3.2': 'future', 'S3.3': 'agree', 'S3.4': 'describe', 'S3.5': 'place', 'S3.6': 'join', 'S3.7': 'own' };
    // A session started by hand has no goal: the sentences' own subgroup tells what it was about.
    const BY_GROUP = { '2/2': 'agree', '2/3': 'own', '2/4': 'future', '2/5': 'past', '2/6': 'describe', '2/8': 'place', '3/2': 'agree', '3/3': 'join', '3/4': 'future', '3/5': 'past', '3/6': 'describe', '3/8': 'place', '4/4': 'future', '4/5': 'past', '4/8': 'place', '5/4': 'future', '5/5': 'past', '6/4': 'future' };
    const LENGTH = { 2: 'كلمتين', 3: 'تلات كلمات', 4: 'أربع كلمات', 5: 'خمس كلمات', 6: 'ست كلمات' };
    const clean = key => String(key || '').replace(/^s:/, '');
    function themeOf(goalId, keys) {
        if (BY_GOAL[goalId]) return BY_GOAL[goalId];
        if (/^S1\./.test(goalId || '')) return 'understand';
        if (/^S\d/.test(goalId || '')) return 'speak';
        const count = {}; for (const key of keys) { const theme = BY_GROUP[clean(key).split('/').slice(0, 2).join('/')] || 'speak'; count[theme] = (count[theme] || 0) + 1; }
        const [theme, n] = Object.entries(count).sort((a, b) => b[1] - a[1])[0] || ['speak', 0];
        return n * 2 > keys.length ? theme : 'speak';
    }
    function goalText(theme, keys) {
        const lengths = [...new Set(keys.map(key => Number(clean(key).split('/')[0])))].filter(n => LENGTH[n]);
        const long = lengths.length === 1 && ['understand', 'speak'].includes(theme) ? ` (جملة من ${LENGTH[lengths[0]]})` : '';
        return THEMES[theme].goal + long;
    }
    const quote = list => list.map(title => `«${title}»`).join('، ');
    /** { name, goalId?, items: [{ key, title }], missed?: [title], turn? } → the message. "turn" moves to other activities each time. */
    function message({ name, goalId = null, items, missed = [], turn = 0 }) {
        const keys = items.map(item => item.key), theme = themeOf(goalId, keys), pool = THEMES[theme].ideas;
        const ideas = [0, 1, 2].map(i => pool[(turn * 3 + i) % pool.length]);
        const titles = [...new Set(items.map(item => item.title))], again = [...new Set(missed)].filter(title => titles.includes(title)).slice(0, 3);
        return ['مرحباً،', `اليوم تدرّبنا سوا بالجلسة${name ? ` (${name})` : ''}.`, '',
            `الهدف: ${goalText(theme, keys)}.`,
            `تدرّبنا على: ${quote(titles.slice(0, 6))}${titles.length > 6 ? ' وغيرها' : ''}.`,
            ...(again.length ? [`خلّونا نسمعها أكتر بالبيت: ${quote(again)}.`] : []), '',
            'بالبيت، بدون التطبيق:', ...ideas.map((idea, i) => `${i + 1}. ${idea}`), '',
            'كيف نساعد: إذا نقصت كلمة، قولوا الجملة كاملة بهدوء وكمّلوا الحكي، بدون ما تطلبوا الإعادة.',
            'استعملوا نفس الفكرة مع ناس وأشياء وأماكن جديدة، مو بس جمل التطبيق.'].join('\n');
    }
    const api = { THEMES, themeOf, message };
    root.HomeIdeas = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
