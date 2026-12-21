import test from 'node:test';
import assert from 'node:assert/strict';
import { mandarinReading, pagePinyin } from '../src/mandarin.js';
import { enrichDictionaryEntries } from '../src/dictionary.js';
import { addWiktDetails } from '../src/wikt-editions.js';
import { save } from '../src/privacy.js';

const reading = (zhPron, ipa) => ({ sounds: [
    { zh_pron: 'cie²', tags: ['Cantonese', 'Pinyin'] },
    { zh_pron: zhPron, tags: ['Mandarin', 'Pinyin'] },
    { ipa, tags: ['Mandarin', 'Standard-Chinese', 'Sinological-IPA'] }
] });
const entries = [{ sounds: [] }, reading('qiě (qie³)', '/t͡ɕʰi̯ɛ²¹⁴/'), reading('jū', '/t͡ɕy⁵⁵/')];

test('the first Mandarin reading keeps tone marks and its corresponding IPA', () => {
    const entry = { sourceLanguage: 'zh', meanings: [] };
    addWiktDetails(entry, { entries });
    assert.equal(entry.pinyin, 'qiě');
    assert.equal(entry.phonetic, '/t͡ɕʰi̯ɛ²¹⁴/');
    assert.equal(mandarinReading([reading('wénzì', '')]).pinyin, 'wénzì');
    assert.equal(mandarinReading(entries, '/unknown/'), null);
});

test('missing pinyin and non-Chinese entries retain phonetic notation', () => {
    const entry = { sourceLanguage: 'zh', meanings: [] };
    addWiktDetails(entry, { entries: [{ sounds: [{ ipa: '/ipa/' }] }] });
    assert.equal(entry.phonetic, '/ipa/');
    assert.equal(entry.pinyin, undefined);
    const other = { sourceLanguage: 'ja', meanings: [] };
    addWiktDetails(other, { entries });
    assert.equal(other.pinyin, undefined);
});

test('raw Chinese page fallback uses only the first Mandarin field', () => {
    assert.equal(pagePinyin('==漢語==\n====發音====\n{{zh-pron\n|m=qiě\n|c=ce2\n}}\n{{zh-pron|m=jū}}'), 'qiě');
    assert.equal(pagePinyin('==汉语==\n{{zh-pron|c=ce2}}\n==日語==\n{{zh-pron|m=jū}}'), '');
});

test('a shared lookup matches homographs by IPA and respects disabled providers', async () => {
    const words = ['/t͡ɕy⁵⁵/', '/t͡ɕʰi̯ɛ²¹⁴/'].map(phonetic => ({
        word: '且', source: 'freedictionaryapi', sourceLanguage: 'zh', phonetic, meanings: []
    }));
    const calls = [];
    const request = options => {
        calls.push(options.url);
        options.onload({ status: 200, responseText: JSON.stringify({ entries }) });
    };
    const results = await enrichDictionaryEntries(words, 'fr', request);
    assert.deepEqual(results.map(entry => entry.pinyin), ['jū', 'qiě']);
    save('wiktApi', false);
    try {
        assert.deepEqual(await enrichDictionaryEntries(words, 'fr', request), words);
        assert.equal(calls.length, 1);
    } finally { save('wiktApi', true); }
});

test('localized Chinese definitions use pinyin even when only the transcription system is tagged', async () => {
    const entry = { word: '选择', source: 'wiktapi', sourceLanguage: 'zh', definitionLanguage: 'fr', meanings: [] };
    const calls = [];
    const sounds = [{ zh_pron: 'cing', tags: ['Cantonese', 'Pinyin'] }, { zh_pron: 'xuǎnzé', tags: ['Pinyin'] }];
    const request = options => {
        calls.push(decodeURIComponent(options.url));
        options.onload({ status: 200, responseText: JSON.stringify({ entries: [{ sounds }] }) });
    };
    const [result] = await enrichDictionaryEntries([entry], 'fr', request);
    assert.deepEqual(calls, ['https://api.wiktapi.dev/v1/fr/word/选择?lang=zh']);
    assert.equal(result.pinyin, 'xuǎnzé');
    assert.equal(mandarinReading([{ sounds }, reading('qiě', '/ipa/')]).pinyin, 'qiě');
    assert.equal(mandarinReading([{ sounds: [sounds[0]] }]), null);
});

test('pronunciation follows the resolved traditional spelling while the displayed word stays simplified', async () => {
    const entry = { word: '选定', lookupWord: '選定', source: 'wiktapi', sourceLanguage: 'zh', definitionLanguage: 'en', meanings: [] };
    const request = options => {
        const match = decodeURIComponent(options.url).endsWith('/en/word/選定?lang=zh');
        options.onload({ status: match ? 200 : 404, responseText: JSON.stringify({ entries: [reading('xuǎndìng', '/ipa/')] }) });
    };
    const [result] = await enrichDictionaryEntries([entry], 'fr', request);
    assert.equal(result.pinyin, 'xuǎndìng');
    assert.equal(result.word, '选定');
});

test('the Chinese Wiktionary fallback follows one local redirect and rejects external destinations', async () => {
    const entry = { word: '翻译', source: 'wiktionary', sourceLanguage: 'zh', meanings: [{ definitions: [{ definition: 'translation' }] }] };
    const urls = [];
    const request = options => {
        const url = decodeURIComponent(options.url);
        urls.push(url);
        const responseText = url.includes('title=翻译') ? '#REDIRECT [[翻譯]]' : '==漢語==\n{{zh-pron|m=fānyì}}';
        options.onload({ status: 200, responseText });
    };
    save('wiktApi', false);
    try {
        const [result] = await enrichDictionaryEntries([entry], 'fr', request);
        assert.equal(result.pinyin, 'fānyì');
        assert.equal(urls.length, 2);
        assert.ok(urls[1].startsWith('https://zh.wiktionary.org/w/index.php?title=翻譯&'));
        for (const target of ['翻譯', 'https://example.com']) {
            let count = 0;
            await enrichDictionaryEntries([entry], 'fr', options => {
                count++;
                options.onload({ status: 200, responseText: '#REDIRECT [[' + target + ']]' });
            });
            assert.equal(count, target === '翻譯' ? 2 : 1);
        }
    } finally { save('wiktApi', true); }
});
