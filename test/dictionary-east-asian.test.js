import test from 'node:test';
import assert from 'node:assert/strict';
import { dictionaryLanguage, traditionalTitle } from '../src/dictionary-east-asian.js';
import { enrichDictionaryEntries, lookupWithCaseFallback } from '../src/dictionary.js';
import { save } from '../src/privacy.js';

test('dictionary editions follow the text, including regional Chinese codes and Japanese kanji', () => {
    for (const code of ['zh-CN', 'zh-TW', 'zh-Hant', 'zh_Hans', 'auto']) {
        assert.equal(dictionaryLanguage(code, '选定'), 'zh');
    }
    assert.equal(dictionaryLanguage('ja-JP', '猫'), 'ja');
    assert.equal(dictionaryLanguage('auto', '食べる'), 'ja');
});

test('title conversion only accepts a different Han spelling and never follows markup', async () => {
    for (const html of ['<p>选定</p>', '<p>選定/other</p>', '<p><b>選定</b></p>', '<p>English</p>']) {
        assert.equal(await traditionalTitle('选定', async () => ({ parse: { text: html } })), null);
    }
});

function chineseLookup(word, variant, edition) {
    const urls = [];
    function request(options) {
        const url = decodeURIComponent(options.url);
        urls.push(url);
        let data;
        if (url.startsWith('https://zh.wiktionary.org/w/api.php?')) data = { parse: { text: '<div><p>' + variant + '\n</p></div>' } };
        if (url.endsWith('/zh/word/' + word + '/definitions?lang=zh')) {
            data = { definitions: [{ lang_code: 'zh', senses: [{ glosses: [], tags: ['no-gloss'] }] }] };
        }
        if (url.endsWith('/' + edition + '/word/' + variant + '/definitions?lang=zh')) {
            data = { definitions: [{ lang_code: 'zh', senses: [{ glosses: ['meaning'], examples: [{ text: variant }, { text: word }] }] }] };
        }
        options.onload({ status: data ? 200 : 404, responseText: JSON.stringify(data) });
    }
    return { urls, request };
}

test('missing simplified entries retry the traditional title and retain the clicked spelling', async () => {
    for (const args of [['选定', '選定', 'en'], ['即时', '即時', 'zh']]) {
        const [word, variant, edition] = args;
        const { urls, request } = chineseLookup(...args);
        const [entry] = await lookupWithCaseFallback(word, 'zh-CN', 'fr', String, {}, undefined, request);
        assert.equal(entry.word, word);
        assert.equal(entry.lookupWord, variant);
        assert.equal(entry.definitionLanguage, edition);
        assert.equal(entry.meanings[0].definitions[0].example, word);
        assert.ok(urls[0].endsWith('/zh/word/' + word + '/definitions?lang=zh'));
        assert.equal(urls.filter(url => url.includes('action=parse')).length, 1);
    }
});

test('turning off Wiktionary prevents title conversion', async () => {
    const { urls, request } = chineseLookup('即时', '即時', 'zh');
    save('wiktionary', false);
    try {
        assert.deepEqual(await lookupWithCaseFallback('即时', 'zh-TW', 'fr', String, {}, undefined, request), []);
        assert.ok(!urls.some(url => url.includes('wiktionary.org')));
    } finally { save('wiktionary', true); }
});

test('Jisho retains its reading and receives a Japanese Wiktionary example from the kana entry', async () => {
    const entry = { word: '食べる', phonetic: 'たべる', sourceLanguage: 'ja', definitionLanguage: 'en', source: 'jisho',
        meanings: [{ partOfSpeech: 'verb', definitions: [{ definition: 'to eat' }] }] };
    const request = options => {
        const match = decodeURIComponent(options.url).endsWith('/ja/word/たべる/definitions?lang=ja');
        const sense = { glosses: ['食事をする'], examples: [{ text: '朝ご飯を食べた。' }] };
        options.onload({ status: match ? 200 : 404, responseText: JSON.stringify({ definitions: [{ pos: 'verb', lang_code: 'ja', senses: [sense] }] }) });
    };
    const [result] = await enrichDictionaryEntries([entry], 'fr', request);
    assert.equal(result.phonetic, 'たべる');
    assert.equal(result.supplement.word, 'たべる');
    assert.equal(result.supplement.meanings[0].definitions[0].example, '朝ご飯を食べた。');
});
