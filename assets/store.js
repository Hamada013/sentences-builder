/* People, their level and everything they practise, saved in this browser under sentences-builder-v1 (the shape that
 * assets/accounts.js and assets/speech-sync.js read). This app owns child.senb:
 *   app           { v, at, level: {ar,en}, start: {ar,en}, note, sent, read }   the therapist's choices since 2027
 *   sessions      every practice and test. Since 2027: { id, date, lang, mode: road | practice | test, st, d, kind, by, done, records },
 *                 a record is { key: '<stop>/<sentence>', domain: receptive | build | expressive, correct, total, m: [question places missed] }.
 *                 Older ones, and the ones of board.html, keep their own shape: they are only read here, never changed
 *   intervention  one plan for both languages (the English goals have ids of their own)
 * child.level (easy, moderate, advanced) is the Arabic level, as before.
 * Who is using it is decided by the link that opened the device, never by a lock (assets/suite-child.js):
 *   mine      the owner       pro   a specialist       parents   the family
 * Between devices: the therapist's choices carry a time, the newest one counts.
 *   - the family's phone reads them, the finished days and the message from the clinic's own page of the child: children/{id}.senb,
 *     written by the owner only;
 *   - what was practised on other devices is read from children/{id}/records: the family's is only added for reading (Store.sessions).
 * Messages are the ones of the parents' board: { id, at, mood, text } under family-notes-v1, sent as records/family_{device}.
 * They go between a family and the owner only: a specialist has no families in the apps, so no messages and no inbox. */
((root) => {
    'use strict';
    const KEY = 'sentences-builder-v1', APP = 'senb', NAMES = ['easy', 'moderate', 'advanced'], LANGS = ['ar', 'en'], NOTES = 'family-notes-v1', HEARTS = 'family-hearts-v1', INBOX = 'senb-inbox-v1';
    const json = (key, or) => { try { return JSON.parse(localStorage.getItem(key)) ?? or; } catch { return or; } }, put = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch { return false; } }, copy = v => v == null ? v : JSON.parse(JSON.stringify(v)), now = () => new Date().toISOString(), newId = () => crypto.randomUUID?.() || `c${Date.now()}${Math.random().toString(36).slice(2, 8)}`;
    const normalize = name => String(name || '').normalize('NFKC').replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim().toLocaleLowerCase();
    const read = () => { const d = json(KEY, null); return d?.schema === 1 && Array.isArray(d.children) ? d : { schema: 1, active: null, children: [], deletedChildren: {} }; };
    const children = () => { const d = read(); return d.children.filter(c => !d.deletedChildren?.[c.id] && c.role !== 'admin'); }, active = () => { const id = read().active; return children().find(c => c.id === id) || null; };
    const role = () => root.SuiteChild?.family ? 'parents' : root.SuiteChild?.pro ? 'pro' : 'mine', looking = () => { try { return !!sessionStorage.getItem('suite-family-view'); } catch { return false; } };
    const G = () => root.InterventionGoals, lang = () => root.AppLang?.lang === 'en' ? 'en' : 'ar';

    // ---- The open account, kept in memory and written after every change ----
    const owner = active()?.id || null, senb = copy(active()?.senb) || {}, app = senb.app ||= { v: 1 }; let arabic = active()?.level || senb.level || 'easy';
    senb.sessions ||= []; app.level ||= {}; app.start ||= {};
    function save() {
        if (!owner) return false; // nobody is open: one can look around, nothing is kept
        const d = read(), child = d.children.find(c => c.id === owner); if (!child) return false;
        while (senb.sessions.length > 400 || senb.sessions.length > 60 && JSON.stringify(senb).length > 7e5) senb.sessions.shift(); // the clinic takes up to a million letters a child
        child.senb = senb; child.level = arabic; return put(KEY, d); // speech-sync.js sends it when the practice ends
    }

    // ---- Level: the therapist's choice, one for each language ----
    const level = (l = lang()) => l === 'ar' ? Math.max(0, NAMES.indexOf(arabic)) : app.level.en || 0, about = () => { const c = active(); return c ? { ...root.SuiteChild?.of?.(c.name), ...(role() === 'parents' ? root.SuiteChild?.active?.() : {}) } : {}; };
    /** Every choice of the therapist goes through here: it gets a time, and goes to the family's phone. */
    function tune(change) { change(app, senb); app.at = now(); save(); send(); }
    const setLevel = (n, l = lang()) => tune(() => { if (l === 'ar') arabic = NAMES[n]; else app.level.en = n; delete app.start[l]; });
    const choices = () => ({ at: app.at || '', level: { ar: level('ar'), en: level('en') }, start: app.start });
    function adopt(c) { if (!c?.at || c.at <= (app.at || '')) return false; arabic = NAMES[c.level?.ar] || arabic; app.level = { en: c.level?.en || 0 }; app.start = copy(c.start) || {}; app.at = c.at; return true; }

    // ---- What was practised, on every device ----
    let home = [], page = null;
    const isNew = s => G().isNew(s), sessions = () => [...senb.sessions, ...home], older = () => senb.sessions.filter(s => s && !isNew(s) && Array.isArray(s.records));
    /** Finished days: { 'a1:0': { plays, passed, last } } of one language. A family's phone adds the days finished in the clinic. */
    function days(l = lang()) { const out = {}, all = G().days({ senb: { sessions: sessions() } }), pre = G().pre(l); for (const [k, v] of Object.entries(all)) if (G().langOf(k) === l) out[k.slice(pre.length)] = v; if (role() === 'parents') for (const [k, [plays, passed]] of Object.entries(page?.senb?.road?.[l] || {})) { const d = out[k]; out[k] = { last: '', ...d, plays: Math.max(d?.plays || 0, plays), passed: !!passed || !!d?.passed }; } return out; }
    const road = () => Object.fromEntries(LANGS.map(l => { const all = { ...page?.senb?.road?.[l] }; for (const [k, d] of Object.entries(days(l))) all[k] = [Math.max(d.plays, all[k]?.[0] || 0), d.passed || all[k]?.[1] ? 1 : 0]; return [l, all]; })); // a day known from another device stays
    /** The day to do now, among the stops of a level: the first that was not passed, at most two times in a row; then the weakest. */
    function today(stops, l = lang()) { const D = days(l), at = Math.max(0, stops.indexOf(app.start[l])), order = [...stops.slice(at), ...stops.slice(0, at)].flatMap(st => [0, 1, 2].map(d => ({ st, d, x: D[`${st}:${d}`] }))); return order.find(o => !o.x?.passed && (o.x?.plays || 0) < 2) || order.filter(o => !o.x?.passed).sort((a, b) => a.x.plays - b.x.plays)[0] || [...order].sort((a, b) => a.x.last < b.x.last ? -1 : 1)[0]; }
    /** One practice. It is kept with its first answer, so closing the app in the middle loses nothing; done() marks the end. */
    function begin(mode, st, d) { const s = { id: newId(), date: now(), lang: lang(), mode, st, ...(d == null ? {} : { d }), kind: mode === 'test' ? 'assessment' : 'practice', by: role(), records: [] }; let kept = false;
        return { s, mark(domain, key, correct, total, m) { s.records.push({ key, domain, correct, total, ...(m?.length ? { m } : {}) }); if (!kept) { kept = true; senb.sessions.push(s); } save(); }, done() { if (!kept) return; s.done = 1; save(); send(); } }; }

    // ---- The clinic ----
    let notes = json(INBOX, {})[owner] || []; const clinicId = () => role() === 'parents' ? json('speech-entry-v1', null)?.child?.id : json('speech-sync-map-v1', {})[APP]?.[owner], changed = () => root.Store.onchange?.();
    async function connect() { const S = root.SpeechSync, id = clinicId(); if (!S?.state?.() || !id || !owner) return null; const { store, a, db } = await S.load(); return a.currentUser ? { store, db, id, user: a.currentUser } : null; }
    const mineToSend = () => ({ ...choices(), road: road(), ...(app.sent ? { note: app.sent } : page?.senb?.note ? { note: page.senb.note } : {}) });
    /** Called with the clinic's list, at the start and with every change (speech-sync.js gives it to SpeechEntry.refresh). */
    function clinic(list) { const mine = list?.find(c => c.id === clinicId()); if (!mine) return; const before = JSON.stringify([page?.senb, page?.family]); page = mine; const fresh = adopt(mine.senb); if (fresh) save(); if (fresh || role() === 'parents' && before !== JSON.stringify([mine.senb, mine.family])) changed(); else if (role() === 'mine' && ((app.at || '') > (mine.senb?.at || '') || (app.sent?.at || '') > (mine.senb?.note?.at || ''))) send(); }
    /** The owner's choices, finished days and message, for the family's phone. A specialist has no such page; their own devices use the records. */
    async function send() { if (role() !== 'mine') return; try { const c = await connect(); if (!c || c.user.isAnonymous) return; const value = copy(mineToSend()); if (JSON.stringify(value) === JSON.stringify(page?.senb)) return; await c.store.setDoc(c.store.doc(c.db, 'children', c.id), { senb: value }, { mergeFields: ['senb'] }); if (page) page.senb = value; } catch { /* no connection: sent with the next look at the clinic */ } }
    /** What other devices saved: the family's practice for the graphs, and the therapist's own work from another device. */
    async function pull() {
        if (role() === 'parents') return; try { const c = await connect(); if (!c) return;
            const docs = (await c.store.getDocs(c.store.collection(c.db, 'children', c.id, 'records'))).docs.map(d => d.data()), parsed = d => { try { return JSON.parse(d.data); } catch { return null; } }, look = () => JSON.stringify([home.length, home.at(-1), notes, app.at, app.sent, senb.sessions.length]), before = look(), have = new Map(senb.sessions.map(s => [s.id, s])), list = [];
            notes = docs.filter(d => d.app === 'family').flatMap(d => parsed(d)?.notes || []).filter(n => n?.at); const box = json(INBOX, {}); box[owner] = notes.slice(-60); put(INBOX, box);
            for (const d of docs.filter(d => d.app === APP)) { const child = parsed(d), x = child?.senb; if (!x) continue; const fresh = (x.sessions || []).filter(s => s?.id && isNew(s)); if (d.role === 'parents') { list.push(...fresh.filter(s => !have.has(s.id))); continue; }
                for (const s of fresh) { const own = have.get(s.id); if (!own) { senb.sessions.push(s); have.set(s.id, s); } else if (s.records.length > own.records.length || s.done && !own.done) Object.assign(own, s); }
                if (x.app?.at && x.app.at >= (app.at || '')) { /* the same time: the clinic's page came first, without plan and note */ adopt({ at: x.app.at, start: x.app.start, level: { ar: NAMES.indexOf(child.level), en: x.app.level?.en } }); if (x.intervention) senb.intervention = x.intervention; if (x.app.note != null) app.note = x.app.note; } if ((x.app?.sent?.at || '') > (app.sent?.at || '')) app.sent = x.app.sent; }
            senb.sessions.sort((a, b) => String(a.date || a.startedAt).localeCompare(String(b.date || b.startedAt))); home = list; if (look() !== before) { save(); changed(); send(); }
        } catch { /* no connection: what is on this device is shown */ }
    }

    // ---- Messages ----
    const mine = () => role() === 'parents' ? json(NOTES, {})[clinicId()] || [] : notes, readAt = () => page?.family?.read || app.read || '';
    async function post() { // the family's messages, in the same record as their board's: what the board keeps there stays
        if (looking()) return; try { const c = await connect(), id = clinicId(); if (!c || !c.user.isAnonymous) return; const list = json(NOTES, {})[id] || []; if (!list.some(n => !n.sent)) return;
            await c.store.setDoc(c.store.doc(c.db, 'children', id, 'records', `family_${c.user.uid}`), { app: 'family', device: c.user.uid, label: 'لوحة الأهل', role: 'parents', updated: now(), data: JSON.stringify({ v: 1, name: active()?.name || '', opened: now(), notes: list.slice(-60).map(({ id, at, mood, text }) => ({ id, at, mood, text })), hearts: json(HEARTS, {})[id] || {} }) });
            const box = json(NOTES, {}); (box[id] || []).forEach(n => { if (list.some(x => x.id === n.id)) n.sent = true; }); put(NOTES, box); changed();
        } catch { /* no connection: sent on the next visit, from here or from the board */ }
    }
    function write(mood, text) { const id = clinicId(); if (!id || looking()) return false; const box = json(NOTES, {}); (box[id] ||= []).push({ id: Date.now().toString(36), at: now(), mood, text }); box[id] = box[id].slice(-60); const ok = put(NOTES, box); post(); return ok; }
    async function markRead() { const last = mine().map(n => n.at).sort().at(-1); if (!last || role() !== 'mine') return; app.read = last; save(); if (page) page.family = { ...page.family, read: last }; try { const c = await connect(); if (c && !c.user.isAnonymous) await c.store.setDoc(c.store.doc(c.db, 'children', c.id), { family: { read: last } }, { mergeFields: ['family.read'] }); } catch { /* kept on this device */ } }
    function sendHome(text) { text = String(text).trim().slice(0, 2500); if (!text || role() !== 'mine') return; app.sent = { at: now(), text }; save(); root.SuiteChild?.sentHome?.(APP, owner, text); send(); root.SpeechSync?.run?.(); }
    /** The newest message from the therapist, sent from this app or from the clinic board. */
    const fromTherapist = () => role() === 'parents' ? [page?.senb?.note, page?.family?.note].filter(n => n?.text).sort((a, b) => String(b.at).localeCompare(String(a.at)))[0] || null : app.sent || null;

    // ---- The suite's view of this store (sync, start screen, accounts) ----
    function signIn(name) {
        name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 60); if (!name) return null; const d = read(); let child = d.children.find(c => !d.deletedChildren?.[c.id] && normalize(c.name) === normalize(name));
        if (!child) { child = { id: newId(), name, role: 'child', level: 'easy', created: now(), senb: { sessions: [] } }; d.children.push(child); }
        d.active = child.id; return put(KEY, d) ? child : null;
    }
    const select = id => { const d = read(); if (!d.children.some(c => c.id === id)) return false; d.active = id; return put(KEY, d); };
    root.SenbProgress = { STORAGE: KEY, children, active, select, signIn, intervention: () => copy(active()?.senb?.intervention || null), saveIntervention: plan => { senb.intervention = copy(plan); return save(); } };
    root.SoundProgress = root.SenbProgress; // the name under which the shared accounts.js (the same copy in every app) finds the open account
    root.Store = { KEY, role, senb, app, save, level, setLevel, tune, sessions, older, days, today, begin, about, active, children, select, notes: mine, readAt, write, markRead, sendHome, fromTherapist, looking, pull, post, onchange: null };
    addEventListener('storage', e => { if (e.key === KEY && e.newValue) try { if (JSON.parse(e.newValue).active !== owner) location.reload(); } catch { /* not ours */ } });
    addEventListener('pageshow', e => { if (e.persisted) location.reload(); }); // back from board.html, which saves too
    document.addEventListener('DOMContentLoaded', () => {
        const E = root.SpeechEntry, old = E?.refresh; if (E) E.refresh = list => { old?.(list); clinic(list); pull(); post(); };
        const P = root.SpeechSync; if (root.SuiteChild?.pro) { setTimeout(pull, 2500); document.addEventListener('visibilitychange', () => { if (!document.hidden) pull(); }); } if (P?.sync?.children?.length) clinic(P.sync.children);
    });
})(globalThis);
