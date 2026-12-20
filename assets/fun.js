/* Kid-friendly moments (2026-12-19): drawn friends, the silent 1-2-3 count-in, praise that is
 * always heard to the end, surprises that visit now and then, and circles that fly to their word card. */
(root => {
    'use strict';
    const INK = '#4a3528';
    const art = (body, extra = '') => `<svg class="fun-svg" viewBox="0 0 120 120" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" ${extra}>${body}</svg>`;
    const eyes = (x1, x2, y, r = 5) => `<g class="fun-eyes"><circle cx="${x1}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x1 + 1.7}" cy="${y - 1.7}" r="${r * .36}" fill="#fff"/><circle cx="${x2 + 1.7}" cy="${y - 1.7}" r="${r * .36}" fill="#fff"/></g>`;
    const cheeks = (x1, x2, y, c = '#ff9d9d') => `<circle cx="${x1}" cy="${y}" r="5" fill="${c}" opacity=".7"/><circle cx="${x2}" cy="${y}" r="5" fill="${c}" opacity=".7"/>`;
    const petals = [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="60" cy="24" rx="13" ry="17" transform="rotate(${a} 60 44)"/>`).join('');
    const rays = [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M60 8v13" transform="rotate(${a} 60 60)"/>`).join('');
    const ART = {
        cat: art(`<path d="M88 98c20 2 22-22 12-28" fill="none" stroke="${INK}" stroke-width="11"/><path d="M88 98c20 2 22-22 12-28" fill="none" stroke="#f6a03d" stroke-width="6"/>
            <path d="M36 112c-4-26 6-42 24-42s28 16 24 42z" fill="#f6a03d" stroke="${INK}" stroke-width="3"/><path d="M50 112c-2-16 2-26 10-26s12 10 10 26z" fill="#fff1dc"/>
            <path d="M29 44 27 12l21 13a42 42 0 0 1 24 0l21-13-2 32c4 22-12 36-31 36S25 66 29 44z" fill="#f6a03d" stroke="${INK}" stroke-width="3"/><path d="m33 21 1 13 9-7zM87 21l-1 13-9-7z" fill="#ffc9b5"/>
            <path d="M60 24v10M50 26v7M70 26v7" stroke="#d97b1c" stroke-width="4"/>${eyes(46, 74, 48, 6)}${cheeks(37, 83, 59)}<path d="M56 57h8l-4 5z" fill="#e8636a"/><path d="M60 62c0 6-9 7-11 2M60 62c0 6 9 7 11 2" fill="none" stroke="${INK}" stroke-width="2.6"/>
            <path d="M18 52l12 3M18 63l12-2M102 52l-12 3M102 63l-12-2" stroke="${INK}" stroke-width="2"/>`),
        dog: art(`<path d="M87 94c14-2 18-14 14-22" fill="none" stroke="${INK}" stroke-width="11"/><path d="M87 94c14-2 18-14 14-22" fill="none" stroke="#c98a55" stroke-width="6"/>
            <path d="M35 112c-4-26 6-40 25-40s29 14 25 40z" fill="#c98a55" stroke="${INK}" stroke-width="3"/><path d="M49 112c-2-16 2-24 11-24s13 8 11 24z" fill="#fff1dc"/>
            <path d="M60 14c22 0 33 14 33 34S80 82 60 82 27 68 27 48s11-34 33-34z" fill="#c98a55" stroke="${INK}" stroke-width="3"/><path d="M60 14c-6 14-6 24-4 32h8c2-8 2-18-4-32z" fill="#fff1dc"/>
            <path d="M36 20C18 18 12 38 16 56c2 10 14 10 17 0 3-12 2-24 3-36zM84 20c18-2 24 18 20 36-2 10-14 10-17 0-3-12-2-24-3-36z" fill="#7a4b2a" stroke="${INK}" stroke-width="3"/>
            <ellipse cx="60" cy="62" rx="17" ry="14" fill="#fff1dc"/>${eyes(46, 74, 45, 6)}<path d="M53 54c0-5 14-5 14 0s-7 8-7 8-7-3-7-8z" fill="${INK}"/><path d="M54 69h12v6c0 8-12 8-12 0z" fill="#f2787c" stroke="${INK}" stroke-width="2"/><path d="M60 62v5M49 66c3 5 8 4 11 1 3 3 8 4 11-1" fill="none" stroke="${INK}" stroke-width="2.6"/>`),
        frog: art(`<path d="M34 92c-18-4-28 8-22 18h26zM86 92c18-4 28 8 22 18H82z" fill="#4fae4a" stroke="${INK}" stroke-width="3"/><path d="M28 110c-4-30 8-46 32-46s36 16 32 46z" fill="#6cc95f" stroke="${INK}" stroke-width="3"/><path d="M42 110c-2-20 4-30 18-30s20 10 18 30z" fill="#e6f8cf"/>
            <path d="M60 24c26 0 42 12 42 30S84 82 60 82 18 72 18 54s16-30 42-30z" fill="#6cc95f" stroke="${INK}" stroke-width="3"/>
            <circle cx="38" cy="24" r="15" fill="#6cc95f" stroke="${INK}" stroke-width="3"/><circle cx="82" cy="24" r="15" fill="#6cc95f" stroke="${INK}" stroke-width="3"/><circle cx="38" cy="24" r="10" fill="#fff"/><circle cx="82" cy="24" r="10" fill="#fff"/>${eyes(39, 81, 25, 6)}
            ${cheeks(32, 88, 58)}<path d="M38 56c10 16 34 16 44 0" fill="#c9444d" stroke="${INK}" stroke-width="3"/><path d="M38 56h44" stroke="${INK}" stroke-width="3"/><path d="M56 46h.1M64 46h.1" stroke="${INK}" stroke-width="3.5"/>`),
        bird: art(`<path d="M88 70l24-10-4 14 6 8-24 4z" fill="#2f86c9" stroke="${INK}" stroke-width="3"/><path d="M50 98v12M66 98v12M44 111h12M60 111h12" stroke="#e58a1f" stroke-width="4"/>
            <path d="M56 22c26 0 40 18 40 42S80 102 56 102 16 86 16 62s14-40 40-40z" fill="#56b4ea" stroke="${INK}" stroke-width="3"/><path d="M46 62c18-2 28 10 26 24-4 10-14 13-22 12-16-2-24-14-22-26 4-6 10-10 18-10z" fill="#f2fbff"/>
            <path class="fun-wing" d="M62 56c20-8 34 4 32 22-16 6-32-2-32-22z" fill="#2f86c9" stroke="${INK}" stroke-width="3"/><path d="M50 22c-4-10 4-16 8-12 4-6 12-2 8 6" fill="#56b4ea" stroke="${INK}" stroke-width="3"/>
            <path d="M20 50 2 58l18 8z" fill="#f9b233" stroke="${INK}" stroke-width="3"/><path d="M4 58h14" stroke="${INK}" stroke-width="2"/>${eyes(31, 54, 45, 5.5)}${cheeks(27, 60, 57)}`),
        flower: art(`<path d="M60 70v44" stroke="#3f8f3a" stroke-width="7"/><path d="M60 98c-6-14-22-14-28-8 6 12 18 14 28 8zM60 104c6-14 22-14 28-8-6 12-18 14-28 8z" fill="#6cc95f" stroke="${INK}" stroke-width="2.6"/>
            <g class="fun-head"><g fill="#ff8fb3" stroke="${INK}" stroke-width="2.8">${petals}</g><circle cx="60" cy="44" r="17" fill="#ffd34d" stroke="${INK}" stroke-width="2.8"/>${eyes(54, 66, 42, 3.2)}<path d="M54 49c3 4 9 4 12 0" fill="none" stroke="${INK}" stroke-width="2.4"/></g>`),
        sun: art(`<g class="fun-rays" stroke="#f59e0b" stroke-width="8">${rays}</g><circle cx="60" cy="60" r="31" fill="#ffd34d" stroke="${INK}" stroke-width="3"/>${eyes(49, 71, 55, 5)}${cheeks(41, 79, 66, '#ff9a6b')}<path d="M49 67c5 8 17 8 22 0" fill="none" stroke="${INK}" stroke-width="3"/>`),
        cloud: art(`<g class="fun-drops" stroke="#38a3e0" stroke-width="5"><path d="M40 92v9M60 95v11M80 92v9"/></g><path d="M32 84a19 19 0 0 1-2-38 24 24 0 0 1 44-10 20 20 0 0 1 20 15 17 17 0 0 1-4 33z" fill="#fff" stroke="#5b8db0" stroke-width="3.5"/>${eyes(50, 72, 58, 4.6)}${cheeks(41, 81, 67)}<path d="M54 67c4 6 10 6 14 0" fill="none" stroke="${INK}" stroke-width="3"/>`),
        bubble: art(`<circle cx="60" cy="60" r="45" fill="#c8efff" fill-opacity=".65" stroke="#4fb6e3" stroke-width="3.5"/><path d="M96 74a38 38 0 0 1-28 24" fill="none" stroke="#f5a3d3" stroke-width="5"/><path d="M28 50a36 36 0 0 1 22-24" fill="none" stroke="#fff" stroke-width="8"/><circle cx="26" cy="64" r="4" fill="#fff"/>`),
        balloon: art(`<path d="M60 84c-8 10 8 16 0 32" fill="none" stroke="#7c6a5f" stroke-width="3"/><path d="m60 78-8 9h16z" fill="var(--fun-color,#f2555a)" stroke="${INK}" stroke-width="3"/><path d="M60 6c21 0 35 16 35 36 0 22-18 38-35 38S25 64 25 42C25 22 39 6 60 6z" fill="var(--fun-color,#f2555a)" stroke="${INK}" stroke-width="3"/><path d="M39 38c1-10 7-16 14-18" fill="none" stroke="#fff" stroke-width="6" opacity=".8"/>`),
        butterfly: art(`<g class="fun-flutter" stroke="${INK}" stroke-width="3"><path d="M57 54C44 18 8 16 12 42c2 16 24 22 45 18z" fill="#b48cf0"/><path d="M63 54c13-36 49-38 45-12-2 16-24 22-45 18z" fill="#b48cf0"/><path d="M57 62c-24-2-38 12-32 28 8 14 28 2 32-20zM63 62c24-2 38 12 32 28-8 14-28 2-32-20z" fill="#ffc04d"/><circle cx="32" cy="40" r="6" fill="#fff"/><circle cx="88" cy="40" r="6" fill="#fff"/></g><path d="M56 40c-2-12-8-16-13-17M64 40c2-12 8-16 13-17" fill="none" stroke="${INK}" stroke-width="3"/><path d="M60 38c7 0 8 8 7 16-1 20-3 38-7 38s-6-18-7-38c-1-8 0-16 7-16z" fill="#7a4b2a" stroke="${INK}" stroke-width="3"/>`),
        star: art(`<path d="m60 10 15 32 35 5-25 25 6 35-31-17-31 17 6-35L10 47l35-5z" fill="#ffd34d" stroke="#d48a0b" stroke-width="5"/>`),
        light: art(`<rect x="34" y="2" width="52" height="116" rx="18" fill="#3d4f5c" stroke="#22323d" stroke-width="3"/><circle data-lamp="1" cx="60" cy="23" r="16" fill="#6d3436"/><circle data-lamp="2" cx="60" cy="60" r="16" fill="#6b5a2a"/><circle data-lamp="3" cx="60" cy="97" r="16" fill="#2c5a3c"/>`)
    };
    const COLORS = ['#f2555a', '#3fa7e0', '#57bb5b', '#f5b22e', '#a779e8', '#ff8fb3'];
    const ANIMALS = ['frog', 'cat', 'bird', 'dog'];
    const pick = list => list[Math.floor(Math.random() * list.length)];
    const calm = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    // ---- soft drawn-in sounds (Web Audio, nothing to download) ----
    let audio = null;
    function tone(from, to, start, length, type = 'sine', gain = .12) {
        const t = audio.currentTime + start, osc = audio.createOscillator(), vol = audio.createGain();
        osc.type = type; osc.frequency.setValueAtTime(from, t); osc.frequency.exponentialRampToValueAtTime(to, t + length);
        vol.gain.setValueAtTime(.0001, t); vol.gain.exponentialRampToValueAtTime(gain, t + .012); vol.gain.exponentialRampToValueAtTime(.0001, t + length);
        osc.connect(vol).connect(audio.destination); osc.start(t); osc.stop(t + length + .03);
    }
    const SOUNDS = {
        pop: () => tone(260, 900, 0, .09, 'sine', .2),
        boing: () => { tone(180, 520, 0, .16, 'triangle'); tone(520, 240, .16, .2, 'triangle', .08); },
        chirp: () => [0, .13, .26].forEach(s => tone(1500, 2300, s, .09, 'sine', .07)),
        twinkle: () => [660, 880, 1170].forEach((f, i) => tone(f, f * 1.01, i * .09, .22, 'sine', .09)),
        rain: () => [900, 700, 1000, 760].forEach((f, i) => tone(f, f * .6, i * .07, .08, 'sine', .07))
    };
    function sound(name) {
        if (!audio || audio.state !== 'running' || cardsBusy()) return; // A word that is being said always comes first.
        try { SOUNDS[name]?.(); } catch {}
    }
    function cardsBusy() { return typeof isCardSoundPlaying === 'function' && isCardSoundPlaying(); }
    function unlock() {
        root.removeEventListener('pointerup', unlock, true);
        try { audio ||= new (root.AudioContext || root.webkitAudioContext)(); void audio.resume?.(); } catch {}
        root.VocPrompts?.unlock?.(); // Praise and the count-in must also be allowed to play on iPhone and iPad.
    }
    root.addEventListener('pointerup', unlock, true);

    // ---- what the session curtain shows ----
    const burst = (names, count) => Array.from({ length: count }, (_, i) => `<i class="fun-bit" style="--a:${Math.round(360 / count * i + Math.random() * 16)}deg;--far:${32 + Math.round(Math.random() * 12)}vmin;--fun-color:${COLORS[i % COLORS.length]};--wait:${(i % 4) * 60}ms">${ART[names[i % names.length]]}</i>`).join('');
    /** right: a happy friend with a tick and things flying out; wrong: a gentle friend that says "again". */
    function answerHTML(correct, tick, again) {
        return `${correct ? `<span class="fun-burst" aria-hidden="true">${burst(pick([['star', 'balloon'], ['flower', 'star'], ['bubble', 'star', 'butterfly']]), 12)}</span>` : ''}<span class="session-answer fun-answer ${correct ? 'yes' : 'no'}">${ART[pick(ANIMALS)]}<em>${correct ? tick : again}</em></span>`;
    }
    let lastStyle = null;
    /** One style for the whole 1-2-3: animals that hold the number, or a traffic light. */
    function countStyle() { lastStyle = pick(['animals', 'light']); return { style: lastStyle, animals: [...ANIMALS].sort(() => Math.random() - .5) }; }
    // Drawn digits: a font puts them a little high or low, these always sit in the middle.
    const DIGITS = { 1: 'M10 8.4 14 5v14', 2: 'M8 9a4 4 0 1 1 7.3 2.3C13.8 13.7 8 15.6 8 19h8', 3: 'M8.9 6.9A3.5 3.5 0 1 1 12 12a3.5 3.5 0 1 1-3.1 5.1' };
    function countHTML(value, chosen) {
        return `<span class="session-count fun-count fun-count-${chosen.style}" data-count="${value}">${chosen.style === 'light' ? ART.light : ART[chosen.animals[value - 1]]}<b><span class="fun-read">${value}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${DIGITS[value]}"/></svg></b></span>`;
    }
    /** Resolves when the recorded word has been heard to the end (or after a safe limit). Never rejects. */
    function heard(name) {
        const prompts = root.VocPrompts; if (!prompts) return Promise.resolve(false);
        const saying = name === 'praise' ? prompts.praise() : name === 'retry' ? prompts.retry()
            : prompts.say(name);
        return Promise.race([saying, new Promise(resolve => setTimeout(() => resolve(false), 6000))]);
    }
    /** A small stand-alone party for screens without the session curtain. */
    let party = null;
    async function celebrate(name = 'praise', big = false) {
        endParty();
        const layer = party = document.createElement('div'); layer.className = 'fun-party' + (big ? ' is-big' : ''); layer.setAttribute('aria-hidden', 'true');
        layer.innerHTML = `<span class="fun-burst">${burst(['balloon', 'star', 'flower', 'bubble'], big ? 18 : 12)}</span><span class="fun-answer">${big ? ['cat', 'frog', 'dog'].map(n => ART[n]).join('') : ART[pick(ANIMALS)]}</span>`;
        document.body.append(layer);
        await Promise.all([heard(name), new Promise(resolve => setTimeout(resolve, big ? 2200 : 1300))]);
        layer.remove(); if (party === layer) party = null;
    }
    function endParty() { party?.remove(); party = null; }

    // ---- a circle that flies to its card ----
    /** Fly a copy of a coloured circle onto another element; `land` runs when it arrives. */
    function fly(from, to, color, land) {
        if (!from || !to || calm()) { land?.(); return; }
        const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), dot = document.createElement('span');
        dot.className = 'fun-flying-dot'; dot.setAttribute('aria-hidden', 'true'); dot.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;background:${color}`;
        document.body.append(dot); sound('boing');
        const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2;
        const flight = dot.animate([{ transform: 'none' }, { transform: `translate(${x * .45}px,${Math.min(y, 0) * .6 - 46}px) scale(1.25)`, offset: .5 }, { transform: `translate(${x}px,${y}px) scale(.7)` }], { duration: 560, easing: 'cubic-bezier(.4,0,.3,1)' });
        const done = () => { if (!dot.isConnected) return; dot.remove(); land?.(); };
        flight.onfinish = done; flight.oncancel = done;
    }

    // ---- surprises: at most one, never closer than a minute ----
    const GUESTS = {
        cat: ['bottom', 'run', 'boing'], dog: ['bottom', 'run', 'boing'], frog: ['bottom', 'jump', 'boing'], flower: ['bottom', 'spin', 'twinkle'],
        bird: ['top', 'fly', 'chirp'], butterfly: ['top', 'fly', 'twinkle'], sun: ['top', 'spin', 'twinkle'], cloud: ['top', 'rain', 'rain'],
        bubble: ['float', 'pop', 'pop'], balloon: ['float', 'pop', 'pop']
    };
    const GAP = 60000, STAY = 10000;
    let guest = null, lastLeft = -Infinity, extra = 0, lastName = '';
    function surprise(name = pick(Object.keys(GUESTS).filter(n => n !== lastName))) {
        if (guest) return null;
        const [place, exit, effect] = GUESTS[name], side = pick(['left', 'right']); lastName = name;
        const node = guest = document.createElement('button'); node.type = 'button'; node.tabIndex = -1; node.className = `fun-guest at-${place} on-${side}`; node.dataset.guest = name;
        node.setAttribute('aria-label', 'مفاجأة'); node.style.setProperty('--fun-color', pick(COLORS)); node.innerHTML = `<span>${ART[name]}</span>`;
        let left = false;
        const leave = played => {
            if (left) return; left = true; clearTimeout(timer);
            node.classList.add(played ? `go-${exit}` : 'go-away');
            if (played) { sound(effect); node.insertAdjacentHTML('beforeend', `<span class="fun-burst is-small">${burst(['star'], 7)}</span>`); }
            setTimeout(() => { node.remove(); if (guest === node) guest = null; lastLeft = Date.now(); extra = Math.random() * 25000; }, calm() ? 250 : 900);
        };
        const timer = setTimeout(() => leave(false), STAY);
        node.addEventListener('pointerdown', event => { event.preventDefault(); event.stopPropagation(); leave(true); });
        node.addEventListener('click', event => { event.stopPropagation(); leave(true); });
        // Never over the top buttons: start below the app header and the practice toolbar.
        const bars = [...document.querySelectorAll('header, .senb-session-bar')].filter(bar => bar.getClientRects().length).map(bar => bar.getBoundingClientRect().bottom).filter(bottom => bottom < innerHeight * .4);
        node.style.setProperty('--guest-top', `${Math.round(Math.max(66, ...bars)) + 8}px`);
        document.body.append(node); return node;
    }
    function dismiss() { if (guest) { guest.remove(); guest = null; lastLeft = Date.now(); } }
    function mayVisit() {
        if (document.body.classList.contains('senb-watching')) return false; // The hand is showing the route: nothing else appears.
        if (document.hidden || guest || party || typeof state === 'undefined') return false;
        if (document.querySelector('dialog[open],[role="dialog"]:not(.hidden):not([hidden]),.suite-settings-panel:not([hidden]),.senb-road-go,.senb-session-curtain:not([hidden]),.session-drag-copy,.game-drag-ghost,.session-demo-hand,.mirror-split.is-recording,.suite-welcome')) return false;
        if (state.deleteMode || state.currentView === 'activity' && typeof activity !== 'undefined' && activity?.mount !== 'session') return false;
        return true;
    }
    let readySince = 0;
    setInterval(() => {
        if (!mayVisit()) { readySince = 0; return; }
        readySince ||= Date.now();
        const waited = Date.now() - lastLeft;
        if (waited < GAP + extra || Date.now() - readySince < 1500) return;
        // Wait for a quiet moment, but not for ever: long routes have sound almost all the time.
        if (cardsBusy() && waited < GAP + extra + 30000) return;
        surprise();
    }, 1000);

    root.SenbFun = { ART, GUESTS, answerHTML, countStyle, countHTML, heard, celebrate, endParty, fly, sound, surprise, dismiss };
})(globalThis);
