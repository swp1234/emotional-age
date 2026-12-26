// Emotional age test. Answers and results stay on this page: they are never put in a link or an event.
(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const EMOJI = ['📅', '📝', '📱', '💥', '🚶', '📸', '⭐', '💬', '🌊', '😠'];
    const TOTAL = EMOJI.length;
    const URL_NEUTRAL = 'https://dopabrain.com/emotional-age/';
    const TIERS = [
        { key: 'child', from: 0, to: 30, min: 5, max: 10 },
        { key: 'teen', from: 31, to: 43, min: 11, max: 17 },
        { key: 'young', from: 44, to: 56, min: 18, max: 30 },
        { key: 'mature', from: 57, to: 69, min: 31, max: 55 },
        { key: 'elder', from: 70, to: 100, min: 56, max: 80 }
    ];
    // Scenes by place: people close to you, being crossed by others, carrying it alone.
    const PLACES = [[0, 2, 5, 6], [1, 4, 7, 9], [3, 8]];
    const art = window.EMOTION_ART;
    const sent = new Set();
    let answers = []; // 0 = the heated reaction, 4 = the calm one
    let current = 0;
    let locked = false;

    const t = key => i18n.t(key);
    const touch = () => matchMedia('(pointer: coarse)').matches;
    // Every event is sent at most once per page load.
    function track(name, extra = {}) {
        if (sent.has(name) || typeof gtag !== 'function') return;
        sent.add(name);
        gtag('event', name, Object.assign({ app_name: 'emotional-age' }, extra));
    }
    function show(id) {
        ['startScreen', 'quizScreen', 'resultScreen'].forEach(name => { $(name).hidden = name !== id; });
        document.body.classList.toggle('playing', id === 'quizScreen');
        window.scrollTo(0, 0);
    }

    // Quiz
    function start() {
        answers = [];
        track('test_start');
        track('quiz_start');
        openQuestion(0, true);
    }
    function openQuestion(index, push) {
        current = index;
        locked = false;
        if (push) history.pushState({ step: index }, '');
        show('quizScreen');
        renderQuestion();
        $('scenarioText').focus({ preventScroll: true });
    }
    function renderQuestion() {
        const key = `scenarios.s${current + 1}`;
        $('progressText').textContent = `${current + 1} / ${TOTAL}`;
        $('progressFill').style.width = `${(current + 1) / TOTAL * 100}%`;
        $('scenarioEmoji').textContent = EMOJI[current];
        $('scenarioText').textContent = t(`${key}.text`);
        $('labelLeft').textContent = t(`${key}.left`);
        $('labelRight').textContent = t(`${key}.right`);
        $('faces').replaceChildren(...art.COLORS.map((_, level) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.innerHTML = art.face(level);
            button.setAttribute('aria-label', level === 0 ? t(`${key}.left`) : level === 4 ? t(`${key}.right`) : `${level + 1} / 5`);
            button.setAttribute('aria-pressed', String(answers[current] === level));
            button.addEventListener('click', () => answer(level));
            return button;
        }));
    }
    function answer(level) {
        if (locked) return;
        locked = true;
        answers[current] = level;
        [...$('faces').children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === level)));
        setTimeout(() => {
            if (current + 1 < TOTAL) return openQuestion(current + 1, true);
            history.pushState({ step: 'result' }, '');
            openResult();
            track('test_complete');
            track('quiz_complete');
        }, 220);
    }

    // Result
    const score = () => Math.round(answers.reduce((sum, level) => sum + level, 0) / (TOTAL * 4) * 100);
    const tierIndex = () => TIERS.findIndex(tier => score() <= tier.to);
    function age() {
        const tier = TIERS[tierIndex()];
        return Math.round(tier.min + (tier.max - tier.min) * (score() - tier.from) / (tier.to - tier.from));
    }
    // Russian texts can hold three forms for 21, 22 and 25, split by "|". Other languages have one.
    const plural = (text, value) => {
        const forms = text.split('|');
        return forms[{ one: 0, few: 1 }[new Intl.PluralRules('ru').select(value)] ?? 2] || text;
    };
    const ageLine = () => `${age()}${/^(ko|ja|zh)/.test(i18n.currentLang) ? '' : ' '}${plural(t('result.yearsOld'), age())}`;
    function openResult() {
        locked = false;
        renderResult();
        show('resultScreen');
        $('tierName').focus({ preventScroll: true });
    }
    // The calmest and the most heated answer, or nothing when every answer was in the middle.
    function moment(kind) {
        const calm = kind === 'calm';
        const value = calm ? Math.max(...answers) : Math.min(...answers);
        if (calm ? value < 3 : value > 1) return null;
        const index = answers.indexOf(value);
        const key = `scenarios.s${index + 1}`;
        const box = document.createElement('section');
        box.className = `ea-card ea-moment ${kind}`;
        box.innerHTML = `<h2></h2><div class="ea-moment-row">${art.face(value)}<div><p></p><strong></strong></div></div>`;
        box.querySelector('h2').textContent = t(`v2.${kind}`);
        box.querySelector('p').textContent = t(`${key}.text`);
        box.querySelector('strong').textContent = t(`${key}.${calm ? 'right' : 'left'}`);
        const why = document.createElement('p');
        why.className = 'ea-why';
        why.textContent = lineFor(index);
        box.append(why);
        if (!calm) {
            const tip = document.createElement('p');
            tip.className = 'ea-tip';
            const title = document.createElement('b');
            title.textContent = t('v2.tip');
            tip.append(title, document.createElement('br'), t('v2.tips')[index]);
            box.append(tip);
        }
        return box;
    }
    // One written line per answer: heated side, middle, calm side.
    const lineFor = index => t('v2.reading.lines')[index][answers[index] < 2 ? 0 : answers[index] === 2 ? 1 : 2];
    function renderReading() {
        const means = PLACES.map(list => list.reduce((sum, i) => sum + answers[i], 0) / list.length);
        const low = Math.min(...means);
        const spread = Math.max(...means) - low;
        const place = document.createElement('section');
        place.className = 'ea-card ea-places';
        place.innerHTML = '<h2></h2><ul></ul><p class="ea-why"></p><p class="ea-small"></p>';
        place.querySelector('h2').textContent = t('v2.reading.title');
        place.querySelector('ul').replaceChildren(...means.map((mean, i) => {
            const row = document.createElement('li');
            row.innerHTML = `${art.face(Math.round(mean))}<span></span>`;
            row.querySelector('span').textContent = t('v2.reading.groups')[i];
            return row;
        }));
        // Name a place only when it is clearly the lowest one; a tie or an all-calm result gets no claim.
        const single = means.filter(mean => mean === low).length === 1;
        place.querySelector('.ea-why').textContent = spread < .75 ? t('v2.reading.even') : single && low < 2.5 ? t('v2.reading.hot')[means.indexOf(low)] : '';
        place.querySelector('.ea-small').textContent = t('v2.reading.note');
        const all = document.createElement('details');
        all.className = 'ea-card ea-all';
        all.innerHTML = '<summary></summary><ol></ol>';
        all.querySelector('summary').textContent = t('v2.reading.all');
        all.querySelector('ol').replaceChildren(...answers.map((level, i) => {
            const row = document.createElement('li');
            row.innerHTML = `${art.face(level)}<div><strong></strong><p></p></div>`;
            row.querySelector('strong').textContent = t(`scenarios.s${i + 1}.text`);
            row.querySelector('p').textContent = lineFor(i);
            if (level < 2) {
                const tip = document.createElement('p');
                tip.className = 'ea-try';
                tip.textContent = `→ ${t('v2.tips')[i]}`;
                row.lastChild.append(tip);
            }
            return row;
        }));
        $('reading').replaceChildren(place, all);
    }
    function renderResult() {
        const index = tierIndex();
        $('scene').innerHTML = art.scene(index);
        $('ageNumber').textContent = ageLine();
        $('tierName').textContent = t('v2.names')[index];
        $('tierDesc').textContent = t('v2.descs')[index];
        $('strip').innerHTML = answers.map(level => art.face(level)).join('');
        $('calmCount').textContent = t('v2.count').replace('{n}', answers.filter(level => level > 2).length);
        const parts = [moment('calm'), moment('hot')].filter(Boolean);
        if (!parts.length) {
            const box = document.createElement('p');
            box.className = 'ea-card';
            box.textContent = t('v2.middle');
            parts.push(box);
        }
        $('moments').replaceChildren(...parts);
        renderReading();
        $('feedback').textContent = '';
    }

    // Share and picture
    async function share() {
        const url = new URL(URL_NEUTRAL);
        url.searchParams.set('lang', i18n.currentLang);
        const data = { title: t('app.title'), text: t('v2.share'), url: url.href };
        const copy = async () => { if (!await SaveShare.copy(`${data.text} ${data.url}`)) throw new DOMException("", "AbortError"); return t('share.copied'); };
        const native = async () => { await navigator.share(data); return ''; };
        for (const way of touch() ? [native, copy] : [copy, native]) {
            try {
                $('feedback').textContent = await way();
                track('share');
                return;
            } catch (error) {
                if (error && error.name === 'AbortError') return;
            }
        }
        $('feedback').textContent = t('v2.noCopy');
    }
    function wrap(x, text, width) {
        const parts = /[\u3040-\u30ff\u4e00-\u9fff]/.test(text) ? [...text] : text.split(/(?<= )/);
        const lines = [''];
        parts.forEach(part => {
            const next = lines[lines.length - 1] + part;
            if (x.measureText(next.trimEnd()).width > width && lines[lines.length - 1] && !/^[、。，！？!?.]$/.test(part)) lines.push(part);
            else lines[lines.length - 1] = next;
        });
        return lines.map(line => line.trim());
    }
    async function draw(x, svg, left, top, width, height) {
        const image = new Image();
        const source = svg.replace(/<svg (?!xmlns)/, '<svg xmlns="http://www.w3.org/2000/svg" ').replace('<svg ', `<svg width="${width}" height="${height}" `);
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
        await image.decode();
        x.drawImage(image, left, top, width, height);
    }
    async function savePicture() {
        const index = tierIndex();
        const canvas = document.createElement('canvas');
        canvas.width = 1080;
        canvas.height = 1350;
        const x = canvas.getContext('2d');
        x.fillStyle = '#8FD3FF';
        x.fillRect(0, 0, 1080, 1350);
        x.fillStyle = '#111';
        x.fillRect(72, 72, 960, 1230);
        x.fillStyle = '#fff';
        x.fillRect(48, 48, 960, 1230);
        x.strokeStyle = '#111';
        x.lineWidth = 8;
        await draw(x, art.scene(index), 48, 48, 960, 580);
        x.strokeRect(48, 48, 960, 1230);
        x.beginPath(); x.moveTo(48, 628); x.lineTo(1008, 628); x.stroke();
        x.textAlign = 'center';
        x.fillStyle = '#111';
        const heavy = '"Black Han Sans", "Arial Black", system-ui, sans-serif';
        const fit = (text, size, y) => {
            do { x.font = `800 ${size}px ${heavy}`; size -= 4; } while (x.measureText(text).width > 860 && size > 40);
            x.fillText(text, 528, y, 860);
        };
        x.font = '700 38px system-ui, sans-serif';
        x.fillText(t('result.title'), 528, 706, 860);
        fit(ageLine(), 104, 816);
        fit(t('v2.names')[index], 62, 906);
        x.font = '400 36px system-ui, sans-serif';
        let y = 972;
        wrap(x, t('v2.descs')[index], 860).slice(0, 4).forEach(row => { x.fillText(row, 528, y); y += 48; });
        for (let i = 0; i < TOTAL; i += 1) await draw(x, art.face(answers[i]), 98 + i * 87, 1140, 74, 80);
        x.font = '700 28px system-ui, sans-serif';
        x.fillText('dopabrain.com/emotional-age', 528, 1258);
        const url = canvas.toDataURL('image/png');
        track('save_image');
        if (!touch()) {
            const link = document.createElement('a');
            link.href = url;
            link.download = 'emotional-age.png';
            link.click();
            return;
        }
        $('cardImage').src = url;
        $('cardImage').alt = `${ageLine()}, ${t('v2.names')[index]}`;
        $('cardDialog').showModal();
    }

    // Links
    const SHOPS = { de: 'www.amazon.de', fr: 'www.amazon.fr', es: 'www.amazon.es', ja: 'www.amazon.co.jp' };
    const BOOKS = { emotionalIntelligence: '055338371X', atlasOfTheHeart: '0399592555' };
    function syncLinks() {
        const lang = i18n.currentLang;
        document.querySelectorAll('a[href^="/"]').forEach(link => {
            const url = new URL(link.getAttribute('href'), location.origin);
            url.searchParams.set('lang', lang);
            link.setAttribute('href', url.pathname + url.search);
        });
        document.querySelectorAll('.curated-item').forEach(link => {
            link.href = `https://${SHOPS[lang] || 'www.amazon.com'}/dp/${BOOKS[link.dataset.curatedKey]}?tag=dopabrain-20`;
        });
    }
    document.querySelectorAll('[data-related]').forEach(link => link.addEventListener('click', () => track('content_cta_click', { cta_surface: 'emotional_age_related', destination: link.pathname })));
    document.querySelectorAll('.curated-item').forEach(link => link.addEventListener('click', () => track('curated_resource_click', { resource_key: link.dataset.curatedKey })));

    // Theme and language
    const root = document.documentElement;
    function themeIcon() { $('themeToggle').textContent = root.dataset.theme === 'light' ? '🌙' : '☀️'; }
    try { root.dataset.theme = localStorage.getItem('theme') || root.dataset.theme; } catch (_) { /* storage is off */ }
    themeIcon();
    $('themeToggle').addEventListener('click', () => {
        root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
        try { localStorage.setItem('theme', root.dataset.theme); } catch (_) { /* storage is off */ }
        themeIcon();
    });
    const menu = $('langDropdown');
    function openMenu(open) {
        menu.hidden = !open;
        $('langBtn').setAttribute('aria-expanded', String(open));
        if (open) menu.querySelector(`[data-lang="${i18n.currentLang}"]`).focus();
    }
    $('langBtn').addEventListener('click', () => openMenu(menu.hidden));
    document.addEventListener('click', event => { if (!event.target.closest('.ea-lang')) openMenu(false); });
    menu.addEventListener('keydown', event => { if (event.key === 'Escape') { openMenu(false); $('langBtn').focus(); } });
    menu.querySelectorAll('.lang-option').forEach(option => option.addEventListener('click', async () => {
        await i18n.setLanguage(option.dataset.lang);
        openMenu(false);
        $('langBtn').focus();
        syncLinks();
        if (!$('quizScreen').hidden) renderQuestion();
        if (!$('resultScreen').hidden) renderResult();
    }));

    $('startBtn').addEventListener('click', start);
    $('backBtn').addEventListener('click', () => { if (!locked) history.back(); });
    $('retakeBtn').addEventListener('click', () => { track('test_retry'); start(); });
    $('shareBtn').addEventListener('click', share);
    $('downloadCard').addEventListener('click', () => savePicture().catch(error => console.warn('card', error)));
    $('cardClose').addEventListener('click', () => $('cardDialog').close());
    // Each question is one history entry, so the phone's back button goes to the previous question.
    window.addEventListener('popstate', event => {
        const step = event.state && event.state.step;
        const open = Array.from({ length: TOTAL }, (_, i) => answers[i]).findIndex(value => value === undefined);
        if (step === 'result' && open === -1) return openResult();
        if (typeof step === 'number' && (open === -1 || step <= open)) return openQuestion(step, false);
        show('startScreen');
    });

    $('startFaces').innerHTML = art.COLORS.map((_, level) => art.face(level)).join('');
    i18n.loadTranslations(i18n.currentLang).then(() => {
        if (!i18n.translations[i18n.currentLang]) i18n.currentLang = 'en';
        i18n.updateUI();
        syncLinks();
    }).catch(error => console.warn('i18n', error)).finally(() => $('app-loader').remove());
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
