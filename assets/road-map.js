/* Road map and today's training for جملة (2026-12-01, same model as كلمة).
 * A path of training days. Each day works on the current station: one short-term goal of the child's plan (or the
 * ready plan for the account level: سهل→بداية, متوسط→متوسط, متقدم→متقدم), with sentences from that goal's groups.
 * - The account level sets the number of sentences a day: سهل 2, متوسط 4, متقدم 6. Every test and game of the day
 *   uses the same sentences (one automatic route in index.html).
 * - Learn day: repetition (3×), the comprehension test, then the goal's games (age is never used).
 * - After every 4 learn days: a review day with the comprehension and expression tests only, on all their sentences.
 * - Sentences missed in a review come back as the next day («نعيد»).
 * Parents see the path and stars only (no goal text, no percentages). */
((root) => {
    'use strict';
    const $ = selector => document.querySelector(selector);
    const P = root.SenbProgress, G = root.InterventionGoals;
    const SIZE = { easy: 2, moderate: 4, advanced: 6 };
    const LEVEL_TO_PLAN = { easy: 'P1', moderate: 'P2', advanced: 'P3' };
    const REVIEW_EVERY = 4;
    const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    const ICON = {
        L1: svg('<path d="M7 10a5 5 0 0 1 10 0c0 3-3 3.5-3 6.5a2.5 2.5 0 0 1-5 0"/><path d="M10 10a2 2 0 0 1 4 0"/>'),
        L2: svg('<path d="M4 18l1.3-3.5A7.5 7.5 0 1 1 8.5 18z"/><path d="M9 11h6M9 14h4"/>'),
        L3: svg('<rect x="3" y="8" width="5" height="8" rx="1.5"/><rect x="9.5" y="8" width="5" height="8" rx="1.5"/><rect x="16" y="8" width="5" height="8" rx="1.5"/>'),
        review: svg('<path d="M9 4h6v3H9zM8 5H6v15h12V5h-2"/><path d="m9 13 2 2 4-4"/>'),
        repeat: svg('<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>'),
        star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" fill="#facc15" stroke="#d97706" stroke-width="1.2" stroke-linejoin="round"/></svg>',
        lock: svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
        check: svg('<path d="m5 12 4 4L19 6"/>')
    };
    const FRIENDLY = { L1: 'نفهم الجمل', L2: 'نقول الجمل', L3: 'نركّب الجملة صح' };
    const COLORS = { L1: '#0ea5e9', L2: '#f97316', L3: '#22c55e' };
    // Each short-term goal: [sentence lengths (folders), subgroups (null = all 8), extra games after comprehension].
    const ALL = null, BOTH = ['missing', 'expressive'];
    const TRACK = {
        'S1.1': [[2], ALL, BOTH], 'S1.2': [[3], ALL, BOTH], 'S1.3': [[4], ALL, BOTH], 'S1.4': [[5, 6], ALL, BOTH], 'S1.5': [[2, 3], [8], BOTH],
        'S2.1': [[2], ALL, ['expressive', 'missing']], 'S2.2': [[3, 4], ALL, ['expressive', 'missing']], 'S2.3': [[5, 6], ALL, ['expressive', 'missing']],
        'S2.4': [[2], ALL, ['expressive', 'missing']], 'S2.5': [[3], ALL, ['expressive', 'missing']], 'S2.6': [[4, 5, 6], ALL, ['expressive', 'missing']],
        'S3.1': [[2, 3], [5], BOTH], 'S3.2': [[2, 3, 4], [4], BOTH], 'S3.3': [[2, 3], [1, 2], BOTH], 'S3.4': [[2, 3], [6], BOTH],
        'S3.5': [[2, 3], [8], BOTH], 'S3.6': [[3], [3], BOTH], 'S3.7': [[2], [3], BOTH], 'S3.8': [[2, 3], ALL, ['missing', 'expressive']]
    };
    const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const entry = (() => { try { return JSON.parse(localStorage.getItem('speech-entry-v1')); } catch { return null; } })();
    const parent = entry?.mode === 'parent';
    const therapist = () => { if (parent) return false; try { return localStorage.getItem(G.APP.therapistKey) === 'on' || sessionStorage.getItem(G.APP.therapistKey) === 'on'; } catch { return false; } };
    function ageYears() {
        let births = {}, map = {}; try { births = JSON.parse(localStorage.getItem('speech-child-birth-v1')) || {}; map = JSON.parse(localStorage.getItem('speech-sync-map-v1'))?.senb || {}; } catch {}
        const id = parent ? entry.child?.id : map[P.active()?.id], b = id && births[id];
        const ms = b ? Date.now() - Date.parse(b) : NaN; return Number.isFinite(ms) && ms > 0 ? ms / (365.25 * 864e5) : null;
    }
    // 2026-12-01: age never decides how much a child does: every road day has the goal's games.
    const gamesForAge = games => games;

    function stations() {
        try { root.PlanAuto?.run(); } catch (error) { console.error(error); } // achieved goals bring the next ones (assets/plan-auto.js)
        const saved = P.intervention(), level = P.level();
        let ids = (saved?.goals || []).map(goal => goal.id);
        if (!ids.some(id => TRACK[id])) ids = G.PLANS.find(plan => plan.id === LEVEL_TO_PLAN[level])?.goals || [];
        const order = G.GOALS.flatMap(goal => goal.short.map(item => item.id));
        let est = {}; try { est = G.estimate(P.active()) || {}; } catch {}
        return ids.filter(id => TRACK[id]).sort((a, b) => order.indexOf(a) - order.indexOf(b)).map(id => {
            const short = G.short(id), goal = saved?.goals?.find(entry => entry.id === id), e = est[id];
            const manualAt = goal?.history?.length ? goal.history.at(-1).date : null;
            const manualFirst = goal?.rating != null && (!e?.last || (manualAt && manualAt >= e.last));
            const percent = manualFirst ? goal.rating : e?.percent ?? goal?.rating ?? null;
            return { id, long: short.long.id, title: short.long.title, text: short.text, percent, achieved: !!(goal?.achieved || e?.achieved) || (percent != null && percent >= G.ACHIEVED) };
        });
    }
    const currentStation = list => list.find(station => !station.achieved) || list.at(-1) || null;
    // Sentences for a learn day: the goal's groups in turn, a different slice each time the station is played.
    function sentencesFor(station, map, size) {
        const [folders, subs] = TRACK[station.id], plays = map.plays[station.id] || 0, pool = [];
        for (const folder of folders) for (const sub of subs || [1, 2, 3, 4, 5, 6, 7, 8]) for (let item = 1; item <= 24; item++) pool.push(`${folder}/${sub}/${item}`);
        // Spread across subgroups: item 1 of every group, then item 2 …, so a day mixes groups of the goal.
        pool.sort((a, b) => Number(a.split('/')[2]) - Number(b.split('/')[2]) || a.localeCompare(b));
        const start = (plays * size) % pool.length;
        return Array.from({ length: Math.min(size, pool.length) }, (_, i) => pool[(start + i) % pool.length]);
    }
    function nextDay(map, list) {
        const last = map.list.at(-1);
        if (last && !last.done) return last;
        const size = SIZE[P.level()] || 2, station = currentStation(list), age = ageYears();
        const n = map.list.filter(day => day.type !== 'review').length + 1;
        if (last?.type === 'review' && last.wrong?.length) {
            const keys = [...last.wrong]; for (const key of last.keys) { if (keys.length >= size) break; if (!keys.includes(key)) keys.push(key); }
            return { type: 'repeat', n, station: station?.id || null, keys, games: gamesForAge(BOTH, age) };
        }
        const since = []; for (let i = map.list.length - 1; i >= 0 && map.list[i].type !== 'review'; i--) since.unshift(map.list[i]);
        if (since.filter(day => day.type === 'learn').length >= REVIEW_EVERY)
            return { type: 'review', n: null, station: station?.id || null, keys: [...new Set(since.flatMap(day => day.keys))], games: [] };
        if (!station) return null;
        return { type: 'learn', n, station: station.id, keys: sentencesFor(station, map, size), games: gamesForAge(TRACK[station.id][2], age) };
    }
    function start(map, next) {
        const day = { ...next, id: next.id || `day-${Date.now()}`, started: new Date().toISOString() }; delete day.now;
        if (map.list.at(-1) && !map.list.at(-1).done) map.list[map.list.length - 1] = day; else map.list.push(day);
        P.saveRoadmap(map); location.href = 'index.html?road=1';
    }

    const stationOf = (list, id) => list.find(station => station.id === id);
    const dayTitle = day => day.type === 'review' ? 'مراجعة' : day.type === 'repeat' ? `اليوم ${day.n} · نعيد` : `اليوم ${day.n}`;
    const dayIcon = (day, list) => day.type === 'review' ? ICON.review : day.type === 'repeat' ? ICON.repeat : ICON[stationOf(list, day.station)?.long] || ICON.L1;
    const dayColor = (day, list) => day.type === 'review' ? '#eab308' : day.type === 'repeat' ? '#ef4444' : COLORS[stationOf(list, day.station)?.long] || '#0ea5e9';
    const stationName = station => therapist() ? station.text : FRIENDLY[station.long] || station.title;
    function sentenceCards(keys) {
        return keys.map(key => { const [f, s, i] = key.split('/').map(Number); return getAdvancedItemData(f, s, i); }).filter(Boolean)
            .map(item => `<figure class="road-card"><img src="${escape(item.imgPath)}" alt="" loading="lazy"><figcaption>${escape(item.title)}</figcaption></figure>`).join('');
    }
    function openDone(day) {
        const sheet = $('#road-sheet');
        sheet.querySelector('.road-sheet-body').innerHTML = `<h2>${escape(dayTitle(day))}</h2><div class="road-cards">${sentenceCards(day.keys)}</div>
            ${day.wrong?.length ? `<p class="road-note">${day.type === 'review' ? 'هالجمل رجعت على الطريق:' : 'احتجنا مساعدة بـ'} ${day.wrong.map(key => { const [f, s, i] = key.split('/').map(Number); return escape(getAdvancedItemData(f, s, i)?.title); }).join('، ')}</p>` : '<p class="road-note good">كل الجمل تمام</p>'}`;
        sheet.showModal();
    }
    // 2026-12-01: the parents' message after today's road day (share or copy), shown on top of the map.
    function parentsCard(map, before, text) {
        document.querySelector('.road-parents')?.remove();
        const day = map.list.filter(d => d.done).at(-1); if (!day || String(day.done).slice(0, 10) !== new Date().toISOString().slice(0, 10)) return;
        const message = text(day);
        const card = document.createElement('section'); card.className = 'road-parents'; card.setAttribute('aria-label', 'رسالة الأهل');
        card.innerHTML = '<h2>رسالة الأهل لليوم</h2><textarea dir="rtl" rows="9" aria-label="رسالة الأهل، يمكنك تعديلها قبل الإرسال"></textarea><div><button type="button" data-share>مشاركة</button><button type="button" data-copy>نسخ</button></div>';
        const input = card.querySelector('textarea'), sentHome = () => root.SuiteChild?.sentHome?.('senb', P.active()?.id, input.value); input.value = message; // sent = also on the parents' board
        card.querySelector('[data-share]').onclick = () => navigator.share ? navigator.share({ text: input.value }).then(sentHome).catch(() => {}) : sentHome() || window.open(`https://wa.me/?text=${encodeURIComponent(input.value)}`, '_blank', 'noopener');
        card.querySelector('[data-copy]').onclick = async event => { try { await navigator.clipboard.writeText(input.value); sentHome(); event.target.textContent = 'نُسخ'; } catch {} };
        before.before(card);
    }
    function renderMap(map, list, next) {
        parentsCard(map, $('#road-path'), day => {
            const items = day.keys.map(key => ({ key, title: getAdvancedItemData(...key.split('/').map(Number))?.title })).filter(item => item.title);
            const goalId = day.type === 'learn' ? day.station : null; // a review or «نعيد» day mixes goals: the sentences decide
            return root.HomeIdeas.message({ name: P.active()?.name || '', goalId, items, missed: items.filter(item => day.wrong?.includes(item.key)).map(item => item.title), turn: map.list.indexOf(day) });
        });
        const host = $('#road-path'); host.replaceChildren();
        const future = []; let learns = 0;
        for (let i = map.list.length - 1; i >= 0 && map.list[i].type !== 'review'; i--) if (map.list[i].type === 'learn' && map.list[i].done) learns++;
        let n = next?.n || map.list.filter(day => day.type !== 'review').length + 1;
        if (next?.type === 'learn') learns++;
        for (let i = 0; i < 3; i++) {
            if (next?.type === 'review' && i === 0) { future.push({ type: 'learn', n, station: next.station, future: true }); learns = 1; n++; continue; }
            if (learns >= REVIEW_EVERY) { future.push({ type: 'review', station: next?.station, future: true }); learns = 0; }
            else { n++; future.push({ type: 'learn', n, station: next?.station, future: true }); learns++; }
        }
        const days = [...map.list.filter(day => day.done), ...(next ? [{ ...next, now: true }] : []), ...future];
        let lastStation = null;
        days.forEach((day, index) => {
            if (day.station && day.station !== lastStation && day.type === 'learn') {
                const station = stationOf(list, day.station);
                if (station) {
                    const sign = document.createElement('div'); sign.className = 'road-sign'; sign.style.setProperty('--c', COLORS[station.long]);
                    sign.innerHTML = `<span class="road-sign-icon">${ICON[station.long]}</span><span><strong>${escape(stationName(station))}</strong>${therapist() && station.percent != null ? `<small dir="ltr">${station.percent}%</small>` : ''}</span>${station.achieved ? `<i class="road-star">${ICON.star}</i>` : ''}`;
                    host.append(sign);
                }
                lastStation = day.station;
            }
            const node = document.createElement('button'); node.type = 'button';
            node.className = `road-day ${day.done ? 'done' : day.now ? 'now' : 'future'} side-${index % 2 ? 'b' : 'a'} type-${day.type}`;
            node.style.setProperty('--c', dayColor(day, list)); node.style.setProperty('--i', index);
            node.innerHTML = `<span class="road-dot">${day.future ? ICON.lock : dayIcon(day, list)}${day.done ? `<i class="road-check">${ICON.check}</i>` : ''}</span><span class="road-label">${escape(dayTitle(day))}${day.done ? `<small>${new Intl.DateTimeFormat('ar', { day: 'numeric', month: 'short' }).format(new Date(day.done))}</small>` : day.now ? '<small>نحن هنا</small>' : ''}</span>`;
            node.setAttribute('aria-label', `${dayTitle(day)}${day.done ? '، تم' : day.now ? '، اليوم' : '، لاحقاً'}`);
            if (day.future) node.disabled = true; else node.onclick = () => day.now ? start(map, next) : openDone(day);
            host.append(node);
        });
        $('#road-empty').hidden = !!days.length;
        requestAnimationFrame(() => document.querySelector('.road-parents') ? scrollTo(0, 0) : host.querySelector('.road-day.now')?.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }));
    }
    function render() {
        if (!P.active()) { $('#road-empty').textContent = 'اختر الطفل أولاً.'; $('#road-empty').hidden = false; return; }
        const map = P.roadmap(), list = stations(), next = nextDay(map, list), child = P.active();
        $('#road-child').textContent = child.name;
        const chip = root.SuiteAccounts?.avatarFor?.(child); if (chip) $('#road-avatar').replaceChildren(chip);
        renderMap(map, list, next);
        // «اليوم» starts the day at once.
        if (location.hash === '#today' && next?.keys?.length) { history.replaceState(null, '', location.pathname); start(map, next); }
    }
    function init() {
        $('#road-sheet').addEventListener('click', event => { if (event.target.matches('#road-sheet, [data-close]')) $('#road-sheet').close(); });
        render();
        root.addEventListener('hashchange', () => { if (location.hash === '#today') render(); });
    }
    root.SenbRoadMap = { TRACK, stations, nextDay, sentencesFor, gamesForAge };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(globalThis);
