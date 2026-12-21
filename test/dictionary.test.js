import test from 'node:test';
import assert from 'node:assert/strict';
import { isDictionaryWord, normalizeDictionaryWord, wordRangeAtOffset } from '../src/dictionary-selection.js';
import { lookupDictionary, createDictionaryPanel, parseWiktionary, extractInflectionLemma, parseWiktApi, lookupWiktApi, exampleSegments, lookupFreeDictionary, lookupWithCaseFallback, createDictionaryCache, createAbortableDictionaryRequest } from '../src/dictionary.js';

test('dictionary accepts one bounded word and does not send arbitrary text', async () => {
    assert.equal(isDictionaryWord('mother-in-law'), true);
    assert.equal(isDictionaryWord('two words'), false);
    assert.equal(isDictionaryWord('a'.repeat(81)), false);
    await assert.rejects(lookupDictionary('private text', () => assert.fail('must not send')));
});

test('dictionary handles results, missing entries and service errors', async () => {
    const request = response => options => { assert.equal(options.anonymous, true); assert.match(options.url, /entries\/en\/hello$/); options.onload(response); };
    assert.deepEqual(await lookupDictionary('hello', request({ status: 200, responseText: '[{"word":"hello"}]' })), [{ word: 'hello' }]);
    assert.deepEqual(await lookupDictionary('hello', request({ status: 404 })), []);
    await assert.rejects(lookupDictionary('hello', request({ status: 500 })));
    await assert.rejects(lookupDictionary('hello', request({ status: 200, responseText: '{}' })));
});


test('word at the cursor uses the source position and excludes surrounding punctuation', () => {
    assert.equal(wordRangeAtOffset('A lovely, small world!', 4)?.word, 'lovely');
    assert.equal(wordRangeAtOffset('A lovely, small world!', 9)?.word, undefined);
    assert.equal(wordRangeAtOffset("don't stop", 3)?.word, "don't");
    assert.equal(wordRangeAtOffset('hello', 5)?.word, 'hello');
    assert.equal(wordRangeAtOffset('hello', null)?.word, undefined);
});


test('dictionary initialization does not read speech state before it is ready', () => {
    const element = () => ({ classList: { add() {} }, setAttribute() {}, append() {}, appendChild() {}, replaceChildren() {} });
    const speechApi = { getSpeechState: () => { throw new Error('speech state not initialized'); } };
    assert.doesNotThrow(() => createDictionaryPanel({ documentRef: { createElement: element, addEventListener() {} }, container: element(), getLanguage: () => 'en', speechApi, speakerId: 'dictionary' }));
});


test('Wiktionary selects the requested language and preserves examples', () => {
    const data = { en: [{ partOfSpeech: 'Noun', definitions: [{ definition: 'wrong language' }] }], fr: [{ partOfSpeech: 'Noun', definitions: [{ definition: '<b>greeting</b>', parsedExamples: [{ example: '<b>Bonjour</b> !' }] }] }] };
    const result = parseWiktionary(data, 'bonjour', 'fr', value => value.replace(/<[^>]*>/g, ''));
    assert.equal(result[0].sourceLanguage, 'fr');
    assert.equal(result[0].meanings[0].definitions[0].definition, 'greeting');
    assert.equal(result[0].meanings[0].definitions[0].example, 'Bonjour !');
    assert.deepEqual(parseWiktionary(data, 'bonjour', 'de', value => value), []);
});

test('inflected entries use the explicit Wiktionary lemma link', () => {
    const html = '<span class="form-of-definition use-with-mention">plural of <span class="form-of-definition-link"><i><a href="/wiki/outil#French">outil</a></i></span></span>';
    assert.equal(extractInflectionLemma(html, 'outils'), 'outil');
    assert.equal(extractInflectionLemma(html, 'outil'), null);
    assert.equal(extractInflectionLemma('<a href="/wiki/outil">outil</a>', 'outils'), null);
    assert.equal(extractInflectionLemma(html.replace('/wiki/outil#French', '/wiki/%E0%A4%A'), 'outils'), null);
});


test('WiktAPI preserves the definition language, examples and structured inflections', async () => {
    const definitions = { definitions: [{ pos: 'noun', senses: [{ glosses: ['Pluriel de outil.'], tags: ['form-of'], examples: [{ text: 'Des outils utiles.', bold_text_offsets: [[4, 10]], ref: 'Nom, ouvrage, 2020' }] }] }] };
    const full = { entries: [{ senses: [{ tags: ['form-of'], glosses: ['Pluriel de outil.'], form_of: [{ word: 'outil' }] }] }] };
    const request = options => options.onload({ status: 200, responseText: JSON.stringify(options.url.includes('/definitions?') ? definitions : full) });
    const entries = await lookupWiktApi('outils', 'fr', 'fr', request);
    assert.equal(entries[0].definitionLanguage, 'fr');
    assert.equal(entries[0].meanings[0].definitions[0].lemma, 'outil');
    assert.deepEqual(entries[0].meanings[0].definitions[0].exampleOffsets, [[4, 10]]);
    assert.equal(entries[0].meanings[0].definitions[0].exampleReference, 'Nom, ouvrage, 2020');
    assert.throws(() => parseWiktApi({}, 'outils', 'fr', 'fr'));
});

test('example highlighting uses safe text segments and whole words', () => {
    assert.deepEqual(exampleSegments('😀 Des outils utiles.', 'outils', [[6, 12]]), [
        { text: '😀 Des ', bold: false }, { text: 'outils', bold: true }, { text: ' utiles.', bold: false }
    ]);
    assert.deepEqual(exampleSegments('Un outil et des outils.', 'outil').filter(part => part.bold).map(part => part.text), ['outil']);
    assert.equal(exampleSegments('<img src=x>', 'outil').some(part => part.bold), false);
});


test('word selection handles elision by language and preserves contractions and hyphens', () => {
    assert.equal(wordRangeAtOffset('l’ingénierie', 5, 'fr')?.word, 'ingénierie');
    assert.equal(wordRangeAtOffset("l'ingénierie-logicielle", 8, 'fr')?.word, 'ingénierie-logicielle');
    assert.equal(wordRangeAtOffset("don't stop", 3, 'en')?.word, "don't");
    assert.equal(wordRangeAtOffset("I'm here", 1, 'en')?.word, "I'm");
    assert.equal(wordRangeAtOffset("aujourd'hui", 4, 'fr')?.word, "aujourd'hui");
    assert.equal(wordRangeAtOffset("l'amore", 4, 'it')?.word, 'amore');
    assert.equal(normalizeDictionaryWord('d’art', 'fr'), 'art');
    assert.equal(wordRangeAtOffset('cafe\u0301 noir', 3, 'fr')?.word, 'cafe\u0301');
});

test('FreeDictionaryAPI data is parsed as a fallback with attribution', async () => {
    const data = { entries: [{ partOfSpeech: 'noun', pronunciations: [{ type: 'ipa', text: '/test/' }], senses: [{ definition: 'A test', examples: ['A test example'], synonyms: ['trial'] }] }] };
    const request = options => { assert.match(options.url, /freedictionaryapi\.com\/api\/v1\/entries\/en\/test$/); options.onload({ status: 200, responseText: JSON.stringify(data) }); };
    const entries = await lookupFreeDictionary('test', 'en', request);
    assert.equal(entries[0].source, 'freedictionaryapi');
    assert.equal(entries[0].phonetic, '/test/');
    assert.equal(entries[0].meanings[0].definitions[0].example, 'A test example');
    assert.deepEqual(entries[0].meanings[0].definitions[0].synonyms, ['trial']);
});


test('case fallback preserves exact matches and retries lowercase only if needed', async () => {
    const calls = [];
    const providers = {
        openDictionary: async () => [],
        dictionary: async word => { calls.push(`dictionary:${word}`); return word === 'selection' ? [{ word }] : []; },
        freeDictionary: async word => { calls.push(`free:${word}`); return []; },
        wiktionary: async word => { calls.push(`wiki:${word}`); return []; }
    };
    assert.deepEqual(await lookupWithCaseFallback('Selection', 'en', 'fr', value => value, providers), [{ word: 'selection' }]);
    assert.deepEqual(calls, ['dictionary:Selection', 'free:Selection', 'wiki:Selection', 'dictionary:selection']);
    calls.length = 0;
    providers.dictionary = async word => { calls.push(word); return [{ word }]; };
    assert.deepEqual(await lookupWithCaseFallback('US', 'en', 'fr', value => value, providers), [{ word: 'US' }]);
    assert.deepEqual(calls, ['US']);
});

test('dictionary lookup stops after cancellation and distinguishes missing entries from service errors', async () => {
    let active = true;
    const calls = [];
    const providers = {
        openDictionary: async () => [],
        dictionary: async () => { calls.push('dictionary'); active = false; return []; },
        freeDictionary: async () => { calls.push('fallback'); return []; },
        wiktionary: async () => { calls.push('wiktionary'); return []; }
    };
    assert.deepEqual(await lookupWithCaseFallback('hello', 'en', 'fr', value => value, providers, () => active), []);
    assert.deepEqual(calls, ['dictionary']);

    const unavailable = async () => { throw new Error('offline'); };
    await assert.rejects(lookupWithCaseFallback('hello', 'en', 'fr', value => value, {
        openDictionary: unavailable, dictionary: unavailable, freeDictionary: unavailable, wiktionary: unavailable
    }), /Dictionary unavailable/);
    assert.deepEqual(await lookupWithCaseFallback('hello', 'en', 'fr', value => value, {
        openDictionary: unavailable, dictionary: unavailable, freeDictionary: async () => [], wiktionary: unavailable
    }), []);
});


test('dictionary cache is bounded, keyed by word and languages, and expires entries', () => {
    let now = 0;
    const cache = createDictionaryCache(2, 100, () => now);
    const entry = word => [{ word }];
    cache.set('bonjour', 'fr', 'en', entry('one'));
    cache.set('bonjour', 'fr', 'es', entry('two'));
    assert.equal(cache.get('bonjour', 'fr', 'en')[0].word, 'one');
    cache.set('hello', 'en', 'fr', entry('three'));
    assert.equal(cache.get('bonjour', 'fr', 'es'), null);
    assert.equal(cache.get('bonjour', 'en', 'en'), null);
    cache.set('missing', 'fr', 'en', []);
    assert.equal(cache.get('missing', 'fr', 'en'), null);
    now = 100;
    assert.equal(cache.get('bonjour', 'fr', 'en'), null);
});

test('aborting a dictionary lookup aborts the HTTP handle and ignores late responses', async () => {
    const controller = new AbortController();
    let requestOptions, aborted = 0, calls = 0;
    const request = createAbortableDictionaryRequest(controller.signal, options => {
        requestOptions = options;
        return { abort() { aborted++; } };
    });
    const result = lookupDictionary('hello', request);
    controller.abort();
    await assert.rejects(result, /Cancelled/);
    requestOptions.onload({ status: 200, responseText: '[]' });
    assert.equal(aborted, 1);
    const alreadyAborted = createAbortableDictionaryRequest(controller.signal, () => { calls++; });
    await assert.rejects(lookupDictionary('hello', alreadyAborted), /Cancelled/);
    assert.equal(calls, 0);
});

test('unknown Wiktionary language does not guess English for ambiguous entries', () => {
    const data = { en: [{ partOfSpeech: 'noun', definitions: [] }], fr: [{ partOfSpeech: 'nom', definitions: [] }] };
    assert.deepEqual(parseWiktionary(data, 'brave', 'auto', value => value), []);
    assert.equal(parseWiktionary({ fr: data.fr }, 'bonjour', 'auto', value => value)[0].sourceLanguage, 'fr');
    assert.equal(parseWiktionary(data, 'brave', 'fr', value => value)[0].sourceLanguage, 'fr');
});

test('a slow preferred provider is cancelled when a fallback finds the word', async t => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const calls = [];
    let aborted = 0;
    const request = options => {
        calls.push(new URL(options.url).hostname);
        if (calls.length === 2) options.onload({ status: 200, responseText: JSON.stringify([{
            word: 'hello', meanings: [{ partOfSpeech: 'noun', definitions: [{ definition: 'a greeting' }] }]
        }]) });
        return { abort() { aborted++; } };
    };
    const pending = lookupWithCaseFallback('hello', 'en', 'fr', String, {}, () => true, request);
    await Promise.resolve();
    assert.deepEqual(calls, ['api.opendictionary.dev']);
    t.mock.timers.tick(350);
    assert.equal((await pending)[0].word, 'hello');
    t.mock.timers.tick(10000);
    assert.deepEqual(calls, ['api.opendictionary.dev', 'api.dictionaryapi.dev']);
    assert.equal(aborted, 1);
});

test('the lookup deadline aborts all stalled HTTP requests', async t => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    let aborted = 0;
    const request = () => ({ abort() { aborted++; } });
    const lookup = lookupWithCaseFallback('hello', 'en', 'fr', String, {}, () => true, request);
    await Promise.resolve();
    for (const delay of [350, 350, 350, 2950]) {
        t.mock.timers.tick(delay);
        await Promise.resolve();
    }
    await assert.rejects(lookup, /Dictionary unavailable/);
    assert.equal(aborted, 4);
});

test('rapid clicks only detect the last word and clearing cancels pending clicks', t => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const element = () => ({ classList: { add() {}, remove() {} }, setAttribute() {}, append() {}, appendChild() {}, replaceChildren() {} });
    const calls = [];
    let active = false;
    const panel = createDictionaryPanel({
        documentRef: { createElement: element, addEventListener() {} }, container: element(),
        getLanguage: () => 'en', speechApi: { getSpeechState: () => null }, speakerId: 'test',
        onActivityChange: value => { active = value; },
        translateDictionary: word => { calls.push(word); }
    });
    panel.searchOnClick('...');
    assert.equal(active, false);
    panel.searchOnClick('one');
    assert.equal(active, true);
    t.mock.timers.tick(100);
    panel.searchOnClick('two');
    t.mock.timers.tick(149);
    assert.deepEqual(calls, []);
    t.mock.timers.tick(1);
    panel.searchOnClick('three');
    panel.clear();
    assert.equal(active, false);
    t.mock.timers.tick(3000);
    assert.deepEqual(calls, ['two']);
});

test('WiktAPI can identify a single language without a source filter', async () => {
    const definition = lang_code => ({ lang_code, pos: 'noun', senses: [{ glosses: ['sens'] }] });
    const definitions = [definition('fr')];
    const request = options => {
        assert.equal(new URL(options.url).search, '');
        options.onload({ status: 200, responseText: JSON.stringify({ definitions }) });
    };
    assert.equal((await lookupWiktApi('raffinement', 'auto', 'fr', request))[0].sourceLanguage, 'fr');
    definitions.push(definition('en'));
    assert.deepEqual(await lookupWiktApi('brave', 'auto', 'fr', request), []);
});

test('grammar labels use dictionary language and expand provider abbreviations', async () => {
    const { grammarLabel } = await import('../src/locales/grammar.js');
    const { dictionaryMessages } = await import('../src/locales/dictionary-locales.js');
    for (const language of Object.keys(dictionaryMessages)) {
        for (const tag of ['noun', 'verb', 'adj', 'adv', 'pron', 'prep', 'conj', 'intj', 'article', 'det', 'name', 'num']) {
            assert.equal(grammarLabel(tag, language).source, language);
        }
    }
    assert.equal(grammarLabel('Noun', 'fr').text, 'nom');
    assert.equal(grammarLabel('adj.', 'fr').text, 'adjectif');
    assert.deepEqual(grammarLabel('adj', 'sv'), { text: 'adjektiv', source: 'sv' });
    assert.deepEqual(grammarLabel('adj', 'is'), { text: 'adjective', source: 'en' });
    assert.equal(grammarLabel('locution', 'es').source, 'auto');
});
