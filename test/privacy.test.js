import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { save, blocked, cacheTTL, bindDictionaryTrigger } from '../src/privacy.js';
import { createTranslationService } from '../src/translation-service.js';
import { createUserscriptApi } from '../src/userscript-api.js';
import { serviceLabels } from '../src/locales/services.js';
import { privacyLabels } from '../src/locales/privacy.js';
import { translationLibrary } from '../src/locales/translation.js';

test('blocking stops active and queued requests and prevents retries', async () => {
    let calls = 0, aborted = 0;
    const service = createTranslationService({
        request() { calls++; return { abort() { aborted++; } }; },
        getErrorMessages: () => ({ connection: 'network' }),
        blockedMessage: () => blocked() ? 'blocked' : ''
    });
    const run = text => new Promise(resolve => service.translateText(text, 'en', 'fr', (_text, _lang, error) => resolve(error.message)));
    const pending = run(Array.from({ length: 900 }, (_, i) => 'word' + i).join(' '));
    assert.equal(calls, 3);
    save('global', true);
    service.clearCache(true);
    assert.equal(await pending, 'blocked');
    assert.equal(await run('hello'), 'blocked');
    assert.equal(aborted, 3);
    assert.equal(calls, 3);
    save('global', false);
});

test('translation cache can be cleared or disabled', async () => {
    let requests = 0;
    const service = createTranslationService({
        request(options) {
            requests++;
            options.onload({ status: 200, responseText: '[[["été"]],null,"en"]' });
        },
        getTTL: cacheTTL, onDetectedLanguage() {}, isSupportedDetectedLanguage: () => true
    });
    const run = () => new Promise(resolve => service.translateText('summer', 'en', 'fr', resolve));
    await run(); await run();
    assert.equal(requests, 1);
    service.clearCache();
    await run();
    assert.equal(requests, 2);
    save('cache', 0);
    await run(); await run();
    assert.equal(requests, 4);
    save('cache', 5);
});

test('dictionary trigger ignores other events, disabled mode and global blocking', () => {
    const editor = new EventTarget();
    editor.selectionStart = 0;
    editor.getRootNode = () => ({ activeElement: editor });
    let count = 0;
    bindDictionaryTrigger(editor, () => count++, () => true);
    for (const mode of ['click', 'dblclick', 'selection', 'off']) {
        save('trigger', mode);
        const before = count;
        for (const type of ['click', 'dblclick', 'select']) editor.dispatchEvent(new Event(type));
        assert.equal(count - before, mode === 'off' ? 0 : 1);
    }
    save('trigger', 'click');
    editor.dispatchEvent(Object.assign(new Event('keyup'), { key: 'Enter' }));
    assert.equal(count, 3);
    save('global', true);
    editor.dispatchEvent(new Event('click'));
    assert.equal(count, 3);
    save('global', false);
});

test('remote settings update the local value before notifying active controls', () => {
    let notify, value;
    const api = createUserscriptApi({ observe: (_key, update) => { notify = update; } });
    api.watch('privacyMode', () => { value = api.getValue('privacyMode'); });
    notify('privacyMode', false, true, true);
    assert.equal(value, true);
});

test('every UI language has complete privacy controls', () => {
    for (const language of translationLibrary.supportedUiLanguages) {
        const labels = privacyLabels(language);
        assert.ok(Object.values(labels).every(value => value?.trim()), language);
        if (language !== 'en') assert.notEqual(labels.global, privacyLabels('en').global, language);
    }
});

test('third-party tools have a localized warning in every interface language', () => {
    for (const language of translationLibrary.supportedUiLanguages) {
        const { tools, toolsWarning } = serviceLabels(language);
        assert.ok(tools.trim(), language);
        assert.match(toolsWarning, /UTST/, language);
        if (language !== 'en') assert.notEqual(toolsWarning, serviceLabels('en').toolsWarning, language);
    }
});

test('dictionary lookup skips disabled sources and stops when all sources are off', async () => {
    const { lookupWithCaseFallback } = await import('../src/dictionary.js');
    const { dictionarySources, activeSources } = await import('../src/privacy.js');
    const calls = [];
    const providers = Object.fromEntries(Object.keys(dictionarySources).map(key =>
        [key, () => { calls.push(key); return [{ source: key }]; }]));
    try {
        for (const key of Object.keys(dictionarySources)) save(key, false);
        assert.equal(activeSources().length, 0);
        assert.deepEqual(await lookupWithCaseFallback('hello', 'en', 'fr', String, providers), []);
        for (const key of Object.keys(dictionarySources)) {
            save(key, true);
            if (key === 'jisho') await lookupWithCaseFallback('猫', 'ja', 'fr', String, providers);
            else await lookupWithCaseFallback('hello', 'en', 'fr', String, providers);
            save(key, false);
        }
        assert.deepEqual(calls, Object.keys(dictionarySources));
    } finally {
        for (const key of Object.keys(dictionarySources)) save(key, true);
    }
});

test('with no sources, the dictionary explains how to restore lookups before language detection', async () => {
    const { createDictionaryPanel } = await import('../src/dictionary.js');
    const { dictionarySources } = await import('../src/privacy.js');
    const elements = [];
    const documentRef = { createElement: element, addEventListener() {} };
    function element() {
        const node = Object.assign(new EventTarget(), {
            ownerDocument: documentRef, children: [],
            classList: { add() {}, remove() {} }, setAttribute() {},
            append(...items) { this.children.push(...items); },
            appendChild(item) { this.append(item); },
            replaceChildren(...items) { this.children = items; }
        });
        elements.push(node);
        return node;
    }
    let calls = 0;
    const panel = createDictionaryPanel({
        documentRef, container: element(),
        getLanguage: () => 'fr', speechApi: { getSpeechState: () => null }, speakerId: 'test',
        translateDictionary: () => { calls++; }
    });
    try {
        for (const key of Object.keys(dictionarySources)) save(key, false);
        await panel.search('bonjour');
        const result = elements.find(node => node.className === 'utst-dictionary-results');
        const [text, close] = result.children[0].children;
        assert.equal(text.textContent, serviceLabels('fr').noSources);
        assert.equal(close.title, 'Fermer');
        close.dispatchEvent(new Event('click'));
        assert.equal(result.children.length, 0);
        assert.equal(calls, 0);
    } finally {
        for (const key of Object.keys(dictionarySources)) save(key, true);
    }
});

test('the privacy policy lists every userscript network permission', () => {
    const source = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
    const policy = readFileSync(new URL('../docs/PRIVACY.md', import.meta.url), 'utf8');
    const domains = [...source.matchAll(/^\/\/ @connect\s+(\S+)/gm)].map(match => match[1]);
    assert.ok(domains.length);
    for (const domain of domains) {
        assert.ok(policy.includes('`' + domain + '`'), 'Missing network permission in privacy policy: ' + domain);
    }
});
